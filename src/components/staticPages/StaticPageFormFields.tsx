import { FormTextField } from "@/components/ui/form-text-field";
import { FormTextareaField } from "@/components/ui/form-textarea-field";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import {
  StaticPageFormData,
  FormErrors,
} from "@/hooks/staticPages/useStaticPageForm";

interface StaticPageFormFieldsProps {
  formData: StaticPageFormData;
  errors: FormErrors;
  isSubmitting: boolean;
  isEdit?: boolean;
  onInputChange: (field: keyof StaticPageFormData, value: string) => void;
}

export function StaticPageFormFields({
  formData,
  errors,
  isSubmitting,
  isEdit = false,
  onInputChange,
}: StaticPageFormFieldsProps) {
  return (
    <div className="space-y-8">
      {/* Section: Titles */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          العناوين
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextField
            id="title_ar"
            label="العنوان بالعربية"
            required
            value={formData.title_ar}
            onChange={(e) => onInputChange("title_ar", e.target.value)}
            placeholder="مثال: سياسة الإرجاع"
            disabled={isSubmitting}
            error={errors.title_ar}
          />
          <FormTextField
            id="title_en"
            label="العنوان بالإنجليزية"
            required
            value={formData.title_en}
            onChange={(e) => onInputChange("title_en", e.target.value)}
            placeholder="Example: Return Policy"
            disabled={isSubmitting}
            error={errors.title_en}
          />
        </div>
      </section>

      {/* Section: Content */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          المحتوى
        </h3>
        <div className="grid gap-4">
          <div className="space-y-2">
            <label htmlFor="content_ar" className="text-sm font-medium">
              المحتوى بالعربية <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              id="content_ar"
              value={formData.content_ar}
              onChange={(value) => onInputChange("content_ar", value)}
              placeholder="اكتب محتوى الصفحة بالعربية..."
            />
            {errors.content_ar && (
              <p className="text-sm text-red-500">{errors.content_ar}</p>
            )}
          </div>
        </div>
        <div className="grid gap-4">
          <div className="space-y-2">
            <label htmlFor="content_en" className="text-sm font-medium">
              المحتوى بالإنجليزية <span className="text-red-500">*</span>
            </label>
            <RichTextEditor
              id="content_en"
              value={formData.content_en}
              onChange={(value) => onInputChange("content_en", value)}
              placeholder="Write the page content in English..."
            />
            {errors.content_en && (
              <p className="text-sm text-red-500">{errors.content_en}</p>
            )}
          </div>
        </div>
      </section>

      {/* Section: Meta Tags */}
      <section className="space-y-4">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide border-b border-border pb-2">
          البيانات الوصفية (SEO)
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextField
            id="meta_title_ar"
            label="عنوان SEO بالعربية"
            required
            value={formData.meta_title_ar}
            onChange={(e) => onInputChange("meta_title_ar", e.target.value)}
            placeholder="عنوان يظهر في محرك البحث"
            disabled={isSubmitting}
            error={errors.meta_title_ar}
          />
          <FormTextField
            id="meta_title_en"
            label="عنوان SEO بالإنجليزية"
            required
            value={formData.meta_title_en}
            onChange={(e) => onInputChange("meta_title_en", e.target.value)}
            placeholder="Title to appear in search engine"
            disabled={isSubmitting}
            error={errors.meta_title_en}
          />
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <FormTextareaField
            id="meta_description_ar"
            label="وصف SEO بالعربية"
            required
            value={formData.meta_description_ar}
            onChange={(e) =>
              onInputChange("meta_description_ar", e.target.value)
            }
            placeholder="وصف يظهر تحت العنوان في محرك البحث"
            disabled={isSubmitting}
            error={errors.meta_description_ar}
            rows={3}
          />
          <FormTextareaField
            id="meta_description_en"
            label="وصف SEO بالإنجليزية"
            required
            value={formData.meta_description_en}
            onChange={(e) =>
              onInputChange("meta_description_en", e.target.value)
            }
            placeholder="Description to appear in search engine"
            disabled={isSubmitting}
            error={errors.meta_description_en}
            rows={3}
          />
        </div>
      </section>
    </div>
  );
}
