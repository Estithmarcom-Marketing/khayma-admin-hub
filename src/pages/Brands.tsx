import { useState, useEffect, useCallback, useRef } from "react";
import { Brand, CreateBrandRequest } from "@/types/api";
import { brandService } from "@/services/brandService";
import { PaginationMeta } from "@/types/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import { BrandFormDialog } from "@/components/admin/BrandFormDialog";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, Trash2, Tag, Loader2 } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Brands() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("العلامات التجارية");
  }, [setPageTitle]);

  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 12,
    to: 0,
    total: 0,
  });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    brand: Brand | null;
  }>({
    open: false,
    brand: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    brand: Brand | null;
  }>({
    open: false,
    brand: null,
  });

  const observerRef = useRef<IntersectionObserver | null>(null);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);
  const { toast } = useToast();

  const fetchBrands = useCallback(
    async (page: number = 1, append: boolean = false) => {
      if (append) {
        setIsLoadingMore(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const response = await brandService.getAll(page);
        console.log("Brands API Response:", response);

        if (response?.brands && Array.isArray(response.brands)) {
          if (append) {
            setBrands((prev) => [...prev, ...response.brands]);
          } else {
            setBrands(response.brands);
          }
          setPaginationMeta(response.meta);
        } else {
          console.error("Invalid response structure:", response);
          setBrands([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل العلامات التجارية";
        setError(errorMessage);
        if (!append) {
          setBrands([]);
        }
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
        setIsLoadingMore(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    fetchBrands();
  }, [fetchBrands]);

  // Infinite scroll setup
  useEffect(() => {
    if (isLoading || isLoadingMore) return;

    if (observerRef.current) {
      observerRef.current.disconnect();
    }

    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          paginationMeta.current_page < paginationMeta.last_page
        ) {
          fetchBrands(paginationMeta.current_page + 1, true);
        }
      },
      { threshold: 0.5 },
    );

    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }

    return () => {
      if (observerRef.current) {
        observerRef.current.disconnect();
      }
    };
  }, [
    isLoading,
    isLoadingMore,
    paginationMeta.current_page,
    paginationMeta.last_page,
    fetchBrands,
  ]);

  const filteredBrands = (brands ?? []).filter(
    (brand) =>
      brand.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      brand.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleOpenCreateDialog = () => {
    setFormDialog({ open: true, brand: null });
  };

  const handleOpenEditDialog = (brand: Brand) => {
    setFormDialog({ open: true, brand });
  };

  const handleOpenDeleteDialog = (brand: Brand) => {
    setDeleteDialog({ open: true, brand });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, brand: null });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, brand: null });
  };

  const handleSubmitForm = async (data: CreateBrandRequest) => {
    setIsSubmitting(true);

    try {
      const isUpdate = !!formDialog.brand;

      if (isUpdate) {
        const response = await brandService.update(formDialog.brand.id, data);
        console.log("Update response:", response);
        toast({
          title: "نجح",
          description: "تم تحديث العلامة التجارية بنجاح",
        });
      } else {
        const response = await brandService.create(data);
        console.log("Create response:", response);
        toast({
          title: "نجح",
          description: "تم إضافة العلامة التجارية بنجاح",
        });
      }

      handleCloseFormDialog();

      const targetPage = isUpdate ? paginationMeta.current_page : 1;
      await fetchBrands(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message ||
        (formDialog.brand
          ? "فشل في تحديث العلامة التجارية"
          : "فشل في إضافة العلامة التجارية");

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
    if (!deleteDialog.brand) return;

    setIsSubmitting(true);

    try {
      await brandService.delete(deleteDialog.brand.id);
      toast({
        title: "نجح",
        description: "تم حذف العلامة التجارية بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchBrands(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حذف العلامة التجارية";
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
              placeholder="بحث عن علامة تجارية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={handleOpenCreateDialog}>
            <Plus className="h-4 w-4" />
            إضافة علامة تجارية
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchBrands(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Brands Grid */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredBrands.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد علامات تجارية"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة علامة تجارية جديدة"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة علامة تجارية",
                        onClick: handleOpenCreateDialog,
                        icon: Plus,
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                  {filteredBrands.map((brand: Brand) => (
                    <Card
                      key={brand.id}
                      className="group transition-all duration-200 hover:shadow-card-hover"
                    >
                      <CardContent className="p-6">
                        <div className="flex flex-col gap-4">
                          {/* Brand Image/Icon */}
                          <div className="flex items-start justify-between">
                            {brand.image ? (
                              <img
                                src={brand.image}
                                alt={brand.name_ar}
                                className="h-14 w-14 rounded-xl object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                                <Tag className="h-7 w-7" />
                              </div>
                            )}
                            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8"
                                onClick={() => handleOpenEditDialog(brand)}
                              >
                                <Edit className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-8 w-8 text-destructive hover:text-destructive"
                                onClick={() => handleOpenDeleteDialog(brand)}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          {/* Brand Details */}
                          <div>
                            <h3 className="font-semibold text-foreground">
                              {brand.name_ar}
                            </h3>
                            <p className="text-sm text-muted-foreground">
                              {brand.name_en}
                            </p>
                            {brand.description_ar && (
                              <p className="mt-2 text-xs text-muted-foreground line-clamp-2">
                                {brand.description_ar}
                              </p>
                            )}
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                {/* Infinite Scroll Trigger */}
                {!searchQuery &&
                  paginationMeta.current_page < paginationMeta.last_page && (
                    <div
                      ref={loadMoreRef}
                      className="flex items-center justify-center py-8"
                    >
                      {isLoadingMore && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <Loader2 className="h-5 w-5 animate-spin" />
                          <span>جاري تحميل المزيد...</span>
                        </div>
                      )}
                    </div>
                  )}

                {/* Pagination Info */}
                {!searchQuery && (
                  <div className="border-t border-border p-4">
                    <p className="text-center text-sm text-muted-foreground">
                      عرض {paginationMeta.from} - {paginationMeta.to} من أصل{" "}
                      {paginationMeta.total} علامة تجارية
                    </p>
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Form Dialog */}
      <BrandFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleSubmitForm}
        brand={formDialog.brand}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف العلامة التجارية"
        description={`هل أنت متأكد من حذف العلامة التجارية "${deleteDialog.brand?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
