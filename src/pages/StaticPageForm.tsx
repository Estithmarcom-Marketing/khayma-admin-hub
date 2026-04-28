import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { StaticPageFormFields } from "@/components/staticPages/StaticPageFormFields";
import { useStaticPageForm } from "@/hooks/staticPages/useStaticPageForm";
import { Loader2, ArrowRight } from "lucide-react";
import { useEffect } from "react";
import { useLayout } from "@/contexts/LayoutContext";

export default function StaticPageForm() {
  const {
    isEdit,
    isLoading,
    isSubmitting,
    formData,
    errors,
    navigate,
    handleSubmit,
    handleInputChange,
  } = useStaticPageForm();
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle(isEdit ? "تعديل الصفحة" : "إضافة صفحة جديدة");
  }, [setPageTitle, isEdit]);

  if (isLoading) {
    return (
        <LoadingState />
    );
  }

  return (
      <div className="animate-fade-in">
        <Button
          variant="ghost"
          onClick={() => navigate("/static-pages")}
          className="mb-6 gap-2"
        >
          <ArrowRight className="h-4 w-4" />
          العودة
        </Button>

        <form onSubmit={handleSubmit} className="space-y-6">
          <StaticPageFormFields
            formData={formData}
            errors={errors}
            isSubmitting={isSubmitting}
            isEdit={isEdit}
            onInputChange={handleInputChange}
          />

          <div className="flex items-center justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate("/static-pages")}
              disabled={isSubmitting}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isSubmitting} className="gap-2">
              {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
              {isEdit ? "تحديث" : "إضافة"}
            </Button>
          </div>
        </form>
      </div>
  );
}
