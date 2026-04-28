import { useState, useEffect, useCallback } from "react";
import { DeliveryMethod, CreateDeliveryMethodRequest } from "@/types/api";
import { deliveryMethodService } from "@/services/deliveryMethodService";
import { PaginationMeta } from "@/types/pagination";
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
import { Pagination } from "@/components/admin/Pagination";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { DeliveryMethodFormDialog } from "@/components/admin/DeliveryMethodFormDialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Truck,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function DeliveryMethods() {
  const [deliveryMethods, setDeliveryMethods] = useState<DeliveryMethod[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("طرق التوصيل");
  }, [setPageTitle]);

  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    deliveryMethod: DeliveryMethod | null;
  }>({
    open: false,
    deliveryMethod: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    deliveryMethod: DeliveryMethod | null;
  }>({
    open: false,
    deliveryMethod: null,
  });

  const { toast } = useToast();

  const fetchDeliveryMethods = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await deliveryMethodService.getAll(page);

        if (
          response?.deliveryMethods &&
          Array.isArray(response.deliveryMethods)
        ) {
          setDeliveryMethods(response.deliveryMethods);
          setPaginationMeta(response.meta);
        } else {
          setDeliveryMethods([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل طرق التوصيل";
        setError(errorMessage);
        setDeliveryMethods([]);
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    fetchDeliveryMethods();
  }, [fetchDeliveryMethods]);

  const filteredDeliveryMethods = (deliveryMethods ?? []).filter(
    (method) =>
      method.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      method.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchDeliveryMethods(page);
  };

  const handleOpenFormDialog = (deliveryMethod?: DeliveryMethod) => {
    setFormDialog({ open: true, deliveryMethod: deliveryMethod || null });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, deliveryMethod: null });
  };

  const handleFormSubmit = async (data: CreateDeliveryMethodRequest) => {
    setIsSubmitting(true);

    try {
      if (formDialog.deliveryMethod) {
        await deliveryMethodService.update(formDialog.deliveryMethod.id, data);
        toast({
          title: "نجح",
          description: "تم تحديث طريقة التوصيل بنجاح",
        });
      } else {
        await deliveryMethodService.create(data);
        toast({
          title: "نجح",
          description: "تم إضافة طريقة التوصيل بنجاح",
        });
      }

      handleCloseFormDialog();
      await fetchDeliveryMethods(paginationMeta.current_page);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ طريقة التوصيل";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (deliveryMethod: DeliveryMethod) => {
    setDeleteDialog({ open: true, deliveryMethod });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, deliveryMethod: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.deliveryMethod) return;

    setIsSubmitting(true);

    try {
      await deliveryMethodService.delete(deleteDialog.deliveryMethod.id);
      toast({
        title: "نجح",
        description: "تم حذف طريقة التوصيل بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchDeliveryMethods(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حذف طريقة التوصيل";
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
              placeholder="بحث عن طريقة توصيل..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={() => handleOpenFormDialog()}>
            <Plus className="h-4 w-4" />
            إضافة طريقة توصيل
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchDeliveryMethods(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Delivery Methods Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredDeliveryMethods.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد طرق توصيل"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة طريقة توصيل جديدة"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة طريقة توصيل",
                        onClick: () => handleOpenFormDialog(),
                        icon: Plus,
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">
                        طريقة التوصيل
                      </TableHead>
                      <TableHead className="text-right">
                        الاسم بالإنجليزية
                      </TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">تكلفة الشحن</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredDeliveryMethods.map((method) => (
                      <TableRow
                        key={method.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Truck className="h-5 w-5" />
                            </div>
                            <span className="font-medium">
                              {method.name_ar}
                            </span>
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
                          {method.has_shipping_cost ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                              <CheckCircle className="h-3 w-3" />
                              نعم
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                              <XCircle className="h-3 w-3" />
                              لا
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenFormDialog(method)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(method)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {!searchQuery && (
                  <Pagination
                    currentPage={paginationMeta.current_page}
                    totalPages={paginationMeta.last_page}
                    onPageChange={handlePageChange}
                    totalItems={paginationMeta.total}
                    itemsPerPage={paginationMeta.per_page}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <DeliveryMethodFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        deliveryMethod={formDialog.deliveryMethod}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف طريقة التوصيل"
        description={`هل أنت متأكد من حذف طريقة التوصيل "${deleteDialog.deliveryMethod?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
