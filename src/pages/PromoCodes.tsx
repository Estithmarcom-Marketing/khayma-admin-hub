import { useState, useEffect, useCallback } from "react";
import { PromoCode, CreatePromoCodeRequest } from "@/types/api";
import { promoCodeService } from "@/services/promoCodeService";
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
import { PromoCodeFormDialog } from "@/components/admin/PromoCodeFormDialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Ticket,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLayout } from "@/contexts/LayoutContext";

export default function PromoCodes() {
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("أكواد الخصم");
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
    promoCode: PromoCode | null;
  }>({
    open: false,
    promoCode: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    promoCode: PromoCode | null;
  }>({
    open: false,
    promoCode: null,
  });

  const { toast } = useToast();

  const fetchPromoCodes = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await promoCodeService.getAll(page);

        if (response?.promoCodes && Array.isArray(response.promoCodes)) {
          setPromoCodes(response.promoCodes);
          setPaginationMeta(response.meta);
        } else {
          setPromoCodes([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل أكواد الخصم";
        setError(errorMessage);
        setPromoCodes([]);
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
    fetchPromoCodes();
  }, [fetchPromoCodes]);

  const filteredPromoCodes = (promoCodes ?? []).filter((code) =>
    code.code.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchPromoCodes(page);
  };

  const handleOpenFormDialog = (promoCode?: PromoCode) => {
    setFormDialog({ open: true, promoCode: promoCode || null });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, promoCode: null });
  };

  const handleFormSubmit = async (data: CreatePromoCodeRequest) => {
    setIsSubmitting(true);

    try {
      if (formDialog.promoCode) {
        await promoCodeService.update(formDialog.promoCode.id, data);
        toast({
          title: "نجح",
          description: "تم تحديث كود الخصم بنجاح",
        });
      } else {
        await promoCodeService.create(data);
        toast({
          title: "نجح",
          description: "تم إضافة كود الخصم بنجاح",
        });
      }

      handleCloseFormDialog();
      await fetchPromoCodes(paginationMeta.current_page);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ كود الخصم";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (promoCode: PromoCode) => {
    setDeleteDialog({ open: true, promoCode });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, promoCode: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.promoCode) return;

    setIsSubmitting(true);

    try {
      await promoCodeService.delete(deleteDialog.promoCode.id);
      toast({
        title: "نجح",
        description: "تم حذف كود الخصم بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchPromoCodes(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حذف كود الخصم";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isExpired = (date: string) => new Date(date) < new Date();

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن كود خصم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={() => handleOpenFormDialog()}>
            <Plus className="h-4 w-4" />
            إضافة كود خصم
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchPromoCodes(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Promo Codes Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredPromoCodes.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد أكواد خصم"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة كود خصم جديد"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة كود خصم",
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
                      <TableHead className="text-right">الكود</TableHead>
                      <TableHead className="text-right">القيمة</TableHead>
                      <TableHead className="text-right">
                        تاريخ الانتهاء
                      </TableHead>
                      <TableHead className="text-right">الاستخدام</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPromoCodes.map((code) => (
                      <TableRow
                        key={code.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Ticket className="h-5 w-5" />
                            </div>
                            <span className="font-mono font-semibold">
                              {code.code}
                            </span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium text-primary">
                            {code.is_percentage
                              ? `${code.value}%`
                              : `${code.value} ر.س`}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span
                            className={cn(
                              isExpired(code.expires_at)
                                ? "text-destructive"
                                : "text-muted-foreground",
                            )}
                          >
                            {new Date(code.expires_at).toLocaleDateString(
                              "ar-SA",
                            )}
                          </span>
                        </TableCell>
                        <TableCell>
                          <span className="text-muted-foreground">
                            {code.times_used} / {code.usage_limit}
                          </span>
                        </TableCell>
                        <TableCell>
                          {code.is_active && !isExpired(code.expires_at) ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                              <CheckCircle className="h-3 w-3" />
                              مفعل
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive">
                              <XCircle className="h-3 w-3" />
                              {isExpired(code.expires_at) ? "منتهي" : "معطل"}
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenFormDialog(code)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(code)}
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
      <PromoCodeFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        promoCode={formDialog.promoCode}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف كود الخصم"
        description={`هل أنت متأكد من حذف كود الخصم "${deleteDialog.promoCode?.code}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
