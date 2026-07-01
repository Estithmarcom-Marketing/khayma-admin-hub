import { useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { ProductDetailsCard } from "@/components/products/ProductDetailsCard";
import { VariationsTable } from "@/components/products/VariationsTable";
import { VariationFormDialog } from "@/components/products/VariationFormDialog";
import { useProductData } from "@/hooks/products/useProductData";
import { useVariationManagement } from "@/hooks/products/useVariationManagement";
import { Pagination } from "@/components/admin/Pagination";
import { ArrowRight, Edit, Plus } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function ProductView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = id ? Number(id) : undefined;
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("تفاصيل المنتج");
  }, [setPageTitle]);

  // Fetch product data
  const { product, colors, sizes, isLoading } = useProductData(productId);

  // Manage variations
  const {
    variations,
    variationDialog,
    variationForm,
    variationErrors,
    deleteDialog,
    isSubmitting,
    currentPage,
    lastPage,
    totalItems,
    perPage,
    fetchVariations,
    handleOpenVariationDialog,
    handleCloseVariationDialog,
    handleSubmitVariation,
    handleVariationInputChange,
    handleOpenDeleteDialog,
    handleCloseDeleteDialog,
    handleConfirmDelete,
  } = useVariationManagement(productId || 0);

  // Fetch variations when product is loaded
  useEffect(() => {
    if (productId) {
      fetchVariations();
    }
  }, [productId, fetchVariations]);

  const handlePageChange = useCallback(
    (page: number) => fetchVariations(page),
    [fetchVariations],
  );

  if (isLoading) {
    return (
        <LoadingState />
    );
  }

  if (!product) {
    return null;
  }

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للمنتجات
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/products/${id}/edit`)}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            تعديل المنتج
          </Button>
        </div>

        {/* Product Details */}
        <ProductDetailsCard product={product} />

        {/* Variations Section */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <h2 className="text-xl font-semibold">
              التنويعات ({variations.length})
            </h2>
          </div>

          <div className="rounded-xl border border-border bg-card">
            <VariationsTable variations={variations} />
            {lastPage > 1 && (
              <Pagination
                currentPage={currentPage}
                totalPages={lastPage}
                onPageChange={handlePageChange}
                totalItems={totalItems}
                itemsPerPage={perPage}
              />
            )}
          </div>
        </div>
      </div>

      {/* Variation Form Dialog */}
      <VariationFormDialog
        open={variationDialog.open}
        variation={variationDialog.variation}
        formData={variationForm}
        colors={colors}
        sizes={sizes}
        errors={variationErrors}
        isSubmitting={isSubmitting}
        onClose={handleCloseVariationDialog}
        onSubmit={handleSubmitVariation}
        onChange={handleVariationInputChange}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف التنويع"
        description={`هل أنت متأكد من حذف التنويع "${deleteDialog.variation?.sku}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
