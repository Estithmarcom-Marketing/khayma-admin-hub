import { AdminLayout } from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { ProductFormFields } from "@/components/products/ProductFormFields";
import { ProductImagesUpload } from "@/components/products/ProductImagesUpload";
import { useProductForm } from "@/hooks/products/useProductForm";
import { Loader2, ArrowRight } from "lucide-react";

export default function ProductForm() {
  const {
    isEdit,
    isLoading,
    isSubmitting,
    formData,
    imagePreviews,
    existingImages,
    errors,
    parentCategories,
    subCategories,
    brands,
    selectedParentCategory,
    selectedBrand,
    navigate,
    handleSubmit,
    handleInputChange,
    handleNameArChange,
    handleNameEnChange,
    handleParentCategoryChange,
    handleImageChange,
    handleRemoveNewImage,
    handleRemoveExistingImage,
    handleAddVariation,
    handleUpdateVariation,
    handleRemoveVariation,
  } = useProductForm();

  if (isLoading) {
    return (
      <AdminLayout title={isEdit ? "تعديل المنتج" : "إضافة منتج جديد"}>
        <LoadingState />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={isEdit ? "تعديل المنتج" : "إضافة منتج جديد"}>
      <div className="animate-fade-in">
        <Button
          variant="ghost"
          onClick={() => navigate("/products")}
          className="mb-6 gap-2"
        >
          <ArrowRight className="h-4 w-4" />
          العودة للمنتجات
        </Button>

        <div className="rounded-xl border border-border bg-card p-4 sm:p-6">
          <form onSubmit={handleSubmit} className="space-y-8">
            <ProductFormFields
              formData={formData}
              errors={errors}
              isSubmitting={isSubmitting}
              isEdit={isEdit}
              selectedBrand={selectedBrand}
              selectedParentCategory={selectedParentCategory}
              parentCategories={parentCategories}
              subCategories={subCategories}
              brands={brands}
              onInputChange={handleInputChange}
              onNameArChange={handleNameArChange}
              onNameEnChange={handleNameEnChange}
              onParentCategoryChange={handleParentCategoryChange}
              onVariationsChange={(variations) =>
                handleInputChange("variations", variations)
              }
            />

            <ProductImagesUpload
              existingImages={existingImages}
              imagePreviews={imagePreviews}
              isSubmitting={isSubmitting}
              onImageChange={handleImageChange}
              onRemoveExisting={handleRemoveExistingImage}
              onRemoveNew={handleRemoveNewImage}
            />

            <div className="flex flex-wrap items-center gap-4 border-t border-border pt-4">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[120px]"
              >
                {isSubmitting && (
                  <Loader2 className="ml-2 h-4 w-4 animate-spin" />
                )}
                {isEdit ? "حفظ التعديلات" : "إضافة المنتج"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate("/products")}
                disabled={isSubmitting}
              >
                إلغاء
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AdminLayout>
  );
}
