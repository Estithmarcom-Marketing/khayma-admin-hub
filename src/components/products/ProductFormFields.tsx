import { Brand, CreateProductVariationPayload } from "@/types/api";
import { Category } from "@/types/category";
import { FormTextField } from "@/components/ui/form-text-field";
import { FormTextareaField } from "@/components/ui/form-textarea-field";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { FormSelectField } from "@/components/ui/form-select-field";
import { FormSwitchField } from "@/components/ui/form-switch-field";
import { VariationFormRepeater } from "@/components/products/VariationFormRepeater";
import { ProductFormData, FormErrors } from "@/hooks/products/useProductForm";

interface ProductFormFieldsProps {
  formData: ProductFormData;
  errors: FormErrors;
  isSubmitting: boolean;
  isEdit?: boolean;
  /** Required in edit mode to wire up live variation API calls */
  productId?: number | null;
  selectedParentCategory: number | null;
  selectedBrand: number | null;
  parentCategories: Category[];
  subCategories: Category[];
  brands: Brand[];
  onInputChange: (
    field: keyof ProductFormData,
    value: string | number | boolean | null,
  ) => void;
  onNameArChange: (value: string) => void;
  onNameEnChange: (value: string) => void;
  onParentCategoryChange: (value: string) => void;
  onVariationsChange: (variations: CreateProductVariationPayload[]) => void;
}

export function ProductFormFields({
  formData,
  errors,
  isSubmitting,
  isEdit = false,
  productId,
  selectedParentCategory,
  selectedBrand,
  parentCategories,
  subCategories,
  brands,
  onInputChange,
  onNameArChange,
  onNameEnChange,
  onParentCategoryChange,
  onVariationsChange,
}: ProductFormFieldsProps) {
  return (
    <div className="space-y-8">
      {/* Section: Names & Slugs */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          الأسماء والروابط
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextField
            id="name_ar"
            label="الاسم بالعربية"
            required
            value={formData.name_ar}
            onChange={(e) => onNameArChange(e.target.value)}
            placeholder="مثال: قميص رجالي"
            disabled={isSubmitting}
            error={errors.name_ar}
          />
          <FormTextField
            id="name_en"
            label="الاسم بالإنجليزية"
            required
            value={formData.name_en}
            onChange={(e) => onNameEnChange(e.target.value)}
            placeholder="Example: Men's Shirt"
            disabled={isSubmitting}
            error={errors.name_en}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextField
            id="slug_ar"
            label="الرابط بالعربية"
            required
            value={formData.slug_ar}
            onChange={(e) => onInputChange("slug_ar", e.target.value)}
            placeholder="مثال: mens-shirt-ar"
            disabled={isSubmitting}
            error={errors.slug_ar}
          />
          <FormTextField
            id="slug_en"
            label="الرابط بالإنجليزية"
            required
            value={formData.slug_en}
            onChange={(e) => onInputChange("slug_en", e.target.value)}
            placeholder="Example: mens-shirt"
            disabled={isSubmitting}
            error={errors.slug_en}
          />
        </div>
      </section>

      {/* Section: Descriptions */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          الوصف
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <label
              htmlFor="description_ar"
              className="text-sm font-medium leading-none"
            >
              الوصف بالعربية
            </label>
            <RichTextEditor
              value={formData.description_ar}
              onChange={(value) => onInputChange("description_ar", value)}
              placeholder="أدخل وصف المنتج بالعربية..."
              dir="rtl"
            />
          </div>
          <div className="space-y-2">
            <label
              htmlFor="description_en"
              className="text-sm font-medium leading-none"
            >
              الوصف بالإنجليزية
            </label>
            <RichTextEditor
              value={formData.description_en}
              onChange={(value) => onInputChange("description_en", value)}
              placeholder="Enter product description in English..."
              dir="ltr"
            />
          </div>
        </div>
      </section>

      {/* Section: Category, Brand & Status */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          التصنيف والعلامة التجارية
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <FormSelectField
            id="parent_category"
            label="التصنيف الرئيسي"
            required={!isEdit}
            value={selectedParentCategory?.toString() || ""}
            placeholder="اختر التصنيف الرئيسي"
            options={parentCategories.map((c) => ({
              value: c.id.toString(),
              label: c.name_ar,
            }))}
            onValueChange={onParentCategoryChange}
            disabled={isSubmitting}
            error={errors.parent_category_id}
          />
          <FormSelectField
            key={`subcategory-${selectedParentCategory}-${subCategories.length}`}
            id="category_id"
            label="التصنيف الفرعي"
            required={!isEdit}
            value={formData.category_id?.toString() || ""}
            placeholder={
              selectedParentCategory
                ? "اختر التصنيف الفرعي"
                : "اختر التصنيف الرئيسي أولاً"
            }
            options={subCategories.map((c) => ({
              value: c.id.toString(),
              label: c.name_ar,
            }))}
            onValueChange={(value) =>
              onInputChange("category_id", Number(value))
            }
            disabled={isSubmitting || !selectedParentCategory}
            error={errors.category_id}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormSelectField
            key={`brand-${selectedBrand}-${brands.length}`}
            id="brand_id"
            label="العلامة التجارية"
            required
            value={formData.brand_id?.toString() || ""}
            placeholder="اختر العلامة التجارية"
            options={brands.map((b) => ({
              value: b.id.toString(),
              label: b.name_ar,
            }))}
            onValueChange={(value) => onInputChange("brand_id", Number(value))}
            disabled={isSubmitting}
            error={errors.brand_id}
          />
          <div className="space-y-2">
            <p className="text-sm font-medium leading-none">حالة النشر</p>
            <div className="flex h-10 items-center">
              <FormSwitchField
                id="is_published"
                label={formData.is_published ? "منشور" : "مخفي"}
                checked={formData.is_published}
                onCheckedChange={(checked) =>
                  onInputChange("is_published", checked)
                }
                disabled={isSubmitting}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Section: SEO */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          تحسين محركات البحث (SEO)
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextField
            id="meta_title_ar"
            label="عنوان SEO بالعربية"
            value={formData.meta_title_ar}
            onChange={(e) => onInputChange("meta_title_ar", e.target.value)}
            placeholder="عنوان صفحة المنتج للمحركات البحث"
            disabled={isSubmitting}
          />
          <FormTextField
            id="meta_title_en"
            label="عنوان SEO بالإنجليزية"
            value={formData.meta_title_en}
            onChange={(e) => onInputChange("meta_title_en", e.target.value)}
            placeholder="Product page title for search engines"
            disabled={isSubmitting}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextareaField
            id="meta_description_ar"
            label="وصف SEO بالعربية"
            value={formData.meta_description_ar}
            onChange={(e) =>
              onInputChange("meta_description_ar", e.target.value)
            }
            placeholder="وصف صفحة المنتج للمحركات البحث..."
            disabled={isSubmitting}
            rows={3}
          />
          <FormTextareaField
            id="meta_description_en"
            label="وصف SEO بالإنجليزية"
            value={formData.meta_description_en}
            onChange={(e) =>
              onInputChange("meta_description_en", e.target.value)
            }
            placeholder="Product page description for search engines..."
            disabled={isSubmitting}
            rows={3}
          />
        </div>
      </section>

      {/* Section: Variations
          - Add mode  → local state, submitted with the product form
          - Edit mode → live API calls via useVariationManagement inside the repeater
      */}
      <section className="space-y-4">
        <VariationFormRepeater
          variations={formData.variations}
          onVariationChange={onVariationsChange}
          isEdit={isEdit}
          productId={productId ?? undefined}
        />
      </section>
    </div>
  );
}
