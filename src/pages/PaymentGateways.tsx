import { useState, useEffect, useCallback } from "react";
import { PaymentGateway, UpdatePaymentGatewayRequest } from "@/types/api";
import { paymentGatewayService } from "@/services/paymentGatewayService";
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
import { PaymentGatewayFormDialog } from "@/components/admin/PaymentGatewayFormDialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Edit, ShieldCheck, CheckCircle, XCircle } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function PaymentGateways() {
  const [paymentGateways, setPaymentGateways] = useState<PaymentGateway[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("بوابات الدفع");
  }, [setPageTitle]);

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    paymentGateway: PaymentGateway | null;
  }>({
    open: false,
    paymentGateway: null,
  });

  const { toast } = useToast();

  const fetchPaymentGateways = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await paymentGatewayService.getAll();
      const gateways =
        (response.data as any)?.payment_gateways ?? response.data ?? [];
      setPaymentGateways(Array.isArray(gateways) ? gateways : []);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل بوابات الدفع";
      setError(errorMessage);
      setPaymentGateways([]);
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
    fetchPaymentGateways();
  }, [fetchPaymentGateways]);

  const filteredPaymentGateways = (paymentGateways ?? []).filter(
    (gateway) =>
      gateway.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      gateway.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleOpenFormDialog = (paymentGateway: PaymentGateway) => {
    setFormDialog({ open: true, paymentGateway });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, paymentGateway: null });
  };

  const handleFormSubmit = async (data: UpdatePaymentGatewayRequest) => {
    if (!formDialog.paymentGateway) return;

    setIsSubmitting(true);

    try {
      await paymentGatewayService.update(formDialog.paymentGateway.id, data);
      toast({
        title: "نجح",
        description: "تم تحديث بوابة الدفع بنجاح",
      });

      handleCloseFormDialog();
      await fetchPaymentGateways();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ بوابة الدفع";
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
              placeholder="بحث عن بوابة دفع..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={fetchPaymentGateways} />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Payment Gateways Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredPaymentGateways.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد بوابات دفع"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "لا توجد بوابات دفع متاحة"
                }
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">بوابة الدفع</TableHead>
                    <TableHead className="text-right">
                      الاسم بالإنجليزية
                    </TableHead>
                    <TableHead className="text-right">الموفر</TableHead>
                    <TableHead className="text-right">الحالة</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredPaymentGateways.map((gateway) => (
                    <TableRow
                      key={gateway.id}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                            <ShieldCheck className="h-5 w-5" />
                          </div>
                          <span className="font-medium">{gateway.name_ar}</span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {gateway.name_en}
                      </TableCell>
                      <TableCell>
                        <span className="inline-flex items-center rounded-full bg-secondary/20 px-3 py-1 text-xs font-medium text-secondary-foreground">
                          {gateway.gateway}
                        </span>
                      </TableCell>
                      <TableCell>
                        {gateway.is_active ? (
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
                          onClick={() => handleOpenFormDialog(gateway)}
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
      <PaymentGatewayFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        paymentGateway={formDialog.paymentGateway}
        isLoading={isSubmitting}
      />
    </>
  );
}
