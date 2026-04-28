import { useState, useEffect, useCallback } from "react";
import { PaymentMethod, UpdatePaymentMethodRequest } from "@/types/api";
import { paymentMethodService } from "@/services/paymentMethodService";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { PaymentMethodFormDialog } from "@/components/admin/PaymentMethodFormDialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Edit, CreditCard, CheckCircle, XCircle } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function PaymentMethods() {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("وسائل الدفع");
  }, [setPageTitle]);

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    paymentMethod: PaymentMethod | null;
  }>({
    open: false,
    paymentMethod: null,
  });

  const { toast } = useToast();

  const fetchPaymentMethods = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentMethodService.getAll();
      const methods =
        (response.data as any)?.payment_methods ?? response.data ?? [];
      setPaymentMethods(Array.isArray(methods) ? methods : []);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل وسائل الدفع";
      setError(errorMessage);
      setPaymentMethods([]);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchPaymentMethods();
  }, [fetchPaymentMethods]);

  const filteredPaymentMethods = (paymentMethods ?? []).filter(
    (method) =>
      method.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      method.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleOpenFormDialog = (paymentMethod: PaymentMethod) => {
    setFormDialog({ open: true, paymentMethod });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, paymentMethod: null });
  };

  const handleFormSubmit = async (data: UpdatePaymentMethodRequest) => {
    if (!formDialog.paymentMethod) return;

    setIsSubmitting(true);

    try {
      await paymentMethodService.update(formDialog.paymentMethod.id, data);
      toast({
        title: "نجح",
        description: "تم تحديث وسيلة الدفع بنجاح",
      });

      handleCloseFormDialog();
      await fetchPaymentMethods();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ وسيلة الدفع";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن وسيلة دفع..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchPaymentMethods} />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Payment Methods Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredPaymentMethods.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد وسائل دفع"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "لا توجد وسائل دفع متاحة"
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">وسيلة الدفع</TableHead>
                    <TableHead className="text-right">
                      الاسم بالإنجليزية
                    </TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPaymentMethods.map((method) => (
                    <TableRow
                      key={method.id}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <CreditCard className="h-5 w-5" />
                          </div>
                          <span className="font-medium">{method.name_ar}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {method.name_en}
                      </TableCell>
                      <TableCell>
                        {method.is_active ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                            <CheckCircle className="h-3 w-3" />
                            مفعل
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive">
                            <XCircle className="h-3 w-3" />
                            معطل
                          </span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleOpenFormDialog(method)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <PaymentMethodFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        paymentMethod={formDialog.paymentMethod}
        isLoading={isSubmitting}
      />
    </>
  );
}
