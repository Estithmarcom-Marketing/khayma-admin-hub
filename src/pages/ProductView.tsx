import { useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { ProductDetailsCard } from '@/components/products/ProductDetailsCard';
import { VariationsTable } from '@/components/products/VariationsTable';
import { VariationFormDialog } from '@/components/products/VariationFormDialog';
import { useProductData } from '@/hooks/products/useProductData';
import { useVariationManagement } from '@/hooks/products/useVariationManagement';
import { ArrowRight, Edit, Plus } from 'lucide-react';

export default function ProductView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const productId = id ? Number(id) : undefined;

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

  if (isLoading) {
    return (
      <AdminLayout title="تفاصيل المنتج">
        <LoadingState />
      </AdminLayout>
    );
  }

  if (!product) {
    return null;
  }

  return (
    <AdminLayout title={`تفاصيل المنتج: ${product.name_ar}`}>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate('/products')}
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
            <h2 className="text-xl font-semibold">التنويعات ({variations.length})</h2>
            <Button onClick={() => handleOpenVariationDialog()} className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة تنويع
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-card">
            <VariationsTable
              variations={variations}
              onEdit={handleOpenVariationDialog}
              onDelete={handleOpenDeleteDialog}
              onAdd={() => handleOpenVariationDialog()}
            />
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
    </AdminLayout>
  );
}
