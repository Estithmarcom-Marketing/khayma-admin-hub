import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CreateStaticPageRequest } from "@/types/api";
import { staticPageService } from "@/services/staticPageService";
import { useToast } from "@/hooks/use-toast";

export interface StaticPageFormData {
  title_ar: string;
  title_en: string;
  content_ar: string;
  content_en: string;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
}

export interface FormErrors extends Partial<
  Record<keyof StaticPageFormData, string>
> {}

const INITIAL_FORM_DATA: StaticPageFormData = {
  title_ar: "",
  title_en: "",
  content_ar: "",
  content_en: "",
  meta_title_ar: "",
  meta_title_en: "",
  meta_description_ar: "",
  meta_description_en: "",
};

export function useStaticPageForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!id;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] =
    useState<StaticPageFormData>(INITIAL_FORM_DATA);
  const [errors, setErrors] = useState<FormErrors>({});

  // Fetch page data when editing
  useEffect(() => {
    if (isEdit && id) {
      fetchPageData(Number(id));
    }
  }, [id, isEdit]);

  const fetchPageData = useCallback(
    async (pageId: number) => {
      setIsLoading(true);
      try {
        const page = await staticPageService.getById(pageId);
        setFormData({
          title_ar: page.title_ar || "",
          title_en: page.title_en || "",
          content_ar: page.content_ar || "",
          content_en: page.content_en || "",
          meta_title_ar: page.meta_title_ar || "",
          meta_title_en: page.meta_title_en || "",
          meta_description_ar: page.meta_description_ar || "",
          meta_description_en: page.meta_description_en || "",
        });
      } catch (err) {
        const errorMessage =
          (err as any)?.response?.data?.message || "فشل في تحميل البيانات";
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
        navigate("/static-pages");
      } finally {
        setIsLoading(false);
      }
    },
    [navigate, toast],
  );

  const handleInputChange = useCallback(
    (field: keyof StaticPageFormData, value: string) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
      // Clear error for this field
      if (errors[field]) {
        setErrors((prev) => ({
          ...prev,
          [field]: undefined,
        }));
      }
    },
    [errors],
  );

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.title_ar.trim()) {
      newErrors.title_ar = "الاسم بالعربية مطلوب";
    }
    if (!formData.title_en.trim()) {
      newErrors.title_en = "الاسم بالإنجليزية مطلوب";
    }
    if (!formData.content_ar.trim()) {
      newErrors.content_ar = "المحتوى بالعربية مطلوب";
    }
    if (!formData.content_en.trim()) {
      newErrors.content_en = "المحتوى بالإنجليزية مطلوب";
    }
    if (!formData.meta_title_ar.trim()) {
      newErrors.meta_title_ar = "عنوان البيانات الوصفية بالعربية مطلوب";
    }
    if (!formData.meta_title_en.trim()) {
      newErrors.meta_title_en = "عنوان البيانات الوصفية بالإنجليزية مطلوب";
    }
    if (!formData.meta_description_ar.trim()) {
      newErrors.meta_description_ar = "وصف البيانات الوصفية بالعربية مطلوب";
    }
    if (!formData.meta_description_en.trim()) {
      newErrors.meta_description_en = "وصف البيانات الوصفية بالإنجليزية مطلوب";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast({
        title: "خطأ في التحقق",
        description: "يرجى ملء جميع الحقول المطلوبة",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      if (isEdit && id) {
        await staticPageService.update(Number(id), formData);
        toast({
          title: "نجح",
          description: "تم تحديث الصفحة بنجاح",
        });
      } else {
        await staticPageService.create(formData as CreateStaticPageRequest);
        toast({
          title: "نجح",
          description: "تم إضافة الصفحة بنجاح",
        });
      }
      navigate("/static-pages");
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ البيانات";
      setErrors(err?.response?.data?.errors || {});
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    isEdit,
    isLoading,
    isSubmitting,
    formData,
    errors,
    navigate,
    handleSubmit,
    handleInputChange,
  };
}
