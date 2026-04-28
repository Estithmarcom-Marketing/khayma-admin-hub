import { useState, useEffect, useCallback } from "react";
import { Color, CreateColorRequest } from "@/types/api";
import { colorService } from "@/services/colorService";
import { PaginationMeta } from "@/types/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/admin/Pagination";
import { ColorFormDialog } from "@/components/admin/ColorFormDialog";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { ColorCard } from "@/components/colors";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Colors() {
  const [colors, setColors] = useState<Color[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("الألوان");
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
    color: Color | null;
  }>({
    open: false,
    color: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    color: Color | null;
  }>({
    open: false,
    color: null,
  });

  const { toast } = useToast();

  const fetchColors = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await colorService.getAll(page);
        console.log("Colors API Response:", response);

        if (response?.colors && Array.isArray(response.colors)) {
          setColors(response.colors);
          setPaginationMeta(response.meta);
        } else {
          console.error("Invalid response structure:", response);
          setColors([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل الألوان";
        setError(errorMessage);
        setColors([]);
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
    fetchColors();
  }, [fetchColors]);

  const filteredColors = (colors ?? []).filter(
    (color) =>
      color.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      color.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      color.code.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchColors(page);
  };

  const handleOpenCreateDialog = () => {
    setFormDialog({ open: true, color: null });
  };

  const handleOpenEditDialog = (color: Color) => {
    setFormDialog({ open: true, color });
  };

  const handleOpenDeleteDialog = (color: Color) => {
    setDeleteDialog({ open: true, color });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, color: null });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, color: null });
  };

  const handleSubmitForm = async (data: CreateColorRequest) => {
    setIsSubmitting(true);

    try {
      const isUpdate = !!formDialog.color;

      if (isUpdate) {
        const response = await colorService.update(formDialog.color.id, data);
        console.log("Update response:", response);
        toast({
          title: "نجح",
          description: "تم تحديث اللون بنجاح",
        });
      } else {
        const response = await colorService.create(data);
        console.log("Create response:", response);
        toast({
          title: "نجح",
          description: "تم إضافة اللون بنجاح",
        });
      }

      handleCloseFormDialog();

      // After creating, go to page 1 to see the new item
      // After updating, stay on current page
      const targetPage = isUpdate ? paginationMeta.current_page : 1;
      await fetchColors(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        (formDialog.color ? "فشل في تحديث اللون" : "فشل في إضافة اللون");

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
    if (!deleteDialog.color) return;

    setIsSubmitting(true);

    try {
      await colorService.delete(deleteDialog.color.id);
      toast({
        title: "نجح",
        description: "تم حذف اللون بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchColors(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف اللون";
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
              placeholder="بحث عن لون..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={handleOpenCreateDialog}>
            <Plus className="h-4 w-4" />
            إضافة لون
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchColors(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Colors Grid */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredColors.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد ألوان"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة لون جديد"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة لون",
                        onClick: handleOpenCreateDialog,
                        icon: Plus,
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <div className="grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
                  {filteredColors.map((color) => (
                    <ColorCard
                      key={color.id}
                      color={color}
                      onEdit={handleOpenEditDialog}
                      onDelete={handleOpenDeleteDialog}
                    />
                  ))}
                </div>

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
      <ColorFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleSubmitForm}
        color={formDialog.color}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف اللون"
        description={`هل أنت متأكد من حذف اللون "${deleteDialog.color?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
