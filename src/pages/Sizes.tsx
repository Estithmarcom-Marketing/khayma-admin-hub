import { useState, useEffect, useCallback } from "react";
import { Size, CreateSizeRequest } from "@/types/size";
import { sizeService } from "@/services/sizeService";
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
import { SizeFormDialog } from "@/components/admin/sizes";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, Trash2, Ruler } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Sizes() {
  const [sizes, setSizes] = useState<Size[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("المقاسات");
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
    size: Size | null;
  }>({
    open: false,
    size: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    size: Size | null;
  }>({
    open: false,
    size: null,
  });

  const { toast } = useToast();

  const fetchSizes = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await sizeService.getAll(page);
        console.log("Sizes API Response:", response);

        if (response?.sizes && Array.isArray(response.sizes)) {
          setSizes(response.sizes);
          setPaginationMeta(response.meta);
        } else {
          console.error("Invalid response structure:", response);
          setSizes([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل المقاسات";
        setError(errorMessage);
        setSizes([]);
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
    fetchSizes();
  }, [fetchSizes]);

  const filteredSizes = (sizes ?? []).filter(
    (size) =>
      size.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      size.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchSizes(page);
  };

  const handleOpenCreateDialog = () => {
    setFormDialog({ open: true, size: null });
  };

  const handleOpenEditDialog = (size: Size) => {
    setFormDialog({ open: true, size });
  };

  const handleOpenDeleteDialog = (size: Size) => {
    setDeleteDialog({ open: true, size });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, size: null });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, size: null });
  };

  const handleSubmitForm = async (data: CreateSizeRequest) => {
    setIsSubmitting(true);

    try {
      const isUpdate = !!formDialog.size;

      if (isUpdate) {
        const response = await sizeService.update(formDialog.size.id, data);
        console.log("Update response:", response);
        toast({
          title: "نجح",
          description: "تم تحديث المقاس بنجاح",
        });
      } else {
        const response = await sizeService.create(data);
        console.log("Create response:", response);
        toast({
          title: "نجح",
          description: "تم إضافة المقاس بنجاح",
        });
      }

      handleCloseFormDialog();

      const targetPage = isUpdate ? paginationMeta.current_page : 1;
      await fetchSizes(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        (formDialog.size ? "فشل في تحديث المقاس" : "فشل في إضافة المقاس");

      console.error("Submit error:", err);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.size) return;

    setIsSubmitting(true);

    try {
      await sizeService.delete(deleteDialog.size.id);
      toast({
        title: "نجح",
        description: "تم حذف المقاس بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchSizes(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف المقاس";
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
              placeholder="بحث عن مقاس..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={handleOpenCreateDialog}>
            <Plus className="h-4 w-4" />
            إضافة مقاس
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchSizes(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Sizes Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredSizes.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد مقاسات"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة مقاس جديد"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة مقاس",
                        onClick: handleOpenCreateDialog,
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
                      <TableHead className="text-right">المقاس</TableHead>
                      <TableHead className="text-right">
                        الاسم بالإنجليزية
                      </TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredSizes.map((size) => (
                      <TableRow
                        key={size.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Ruler className="h-5 w-5" />
                            </div>
                            <span className="font-medium">{size.name_ar}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {size.name_en}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenEditDialog(size)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(size)}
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
      <SizeFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleSubmitForm}
        size={formDialog.size}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف المقاس"
        description={`هل أنت متأكد من حذف المقاس "${deleteDialog.size?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
