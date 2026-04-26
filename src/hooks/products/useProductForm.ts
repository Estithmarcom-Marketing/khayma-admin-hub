import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  CreateProductRequest,
  Brand,
  CreateProductVariationPayload,
} from "@/types/api";
import { Category } from "@/types/category";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
import { brandService } from "@/services/brandService";
import { useToast } from "@/hooks/use-toast";
import { VariationFormData } from "@/components/products/VariationFormFields";

export interface ProductFormData {
  name_ar: string;
  name_en: string;
  slug_ar: string;
  slug_en: string;
  description_ar: string;
  description_en: string;
  category_id: number | null;
  brand_id: number | null;
  is_published: boolean;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
  images: File[];
  variations: CreateProductVariationPayload[];
}

export interface FormErrors extends Partial<
  Record<keyof ProductFormData, string>
> {
  parent_category_id?: string;
}

const INITIAL_FORM_DATA: ProductFormData = {
  name_ar: "",
  name_en: "",
  slug_ar: "",
  slug_en: "",
  description_ar: "",
  description_en: "",
  category_id: null,
  brand_id: null,
  is_published: true,
  meta_title_ar: "",
  meta_title_en: "",
  meta_description_ar: "",
  meta_description_en: "",
  images: [],
  variations: [],
};

function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function useProductForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const isEdit = !!id;

  const [isLoading, setIsLoading] = useState(isEdit);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>(INITIAL_FORM_DATA);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [existingImages, setExistingImages] = useState<
    Array<{ name: string; url: string }>
  >([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [selectedParentCategory, setSelectedParentCategory] = useState<
    number | null
  >(null);
  const [selectedBrand, setSelectedBrand] = useState<number | null>(null);

  const fetchParentCategories = useCallback(async () => {
    try {
      const categories = await categoryService.getCategoriesNoPagination();
      setParentCategories(Array.isArray(categories) ? categories : []);
    } catch (err) {
      console.error("Failed to fetch parent categories:", err);
    }
  }, []);

  const fetchSubCategories = useCallback(async (categoryId: number) => {
    try {
      const subs =
        await categoryService.getSubCategoriesNoPagination(categoryId);
      setSubCategories(Array.isArray(subs) ? subs : []);
    } catch (err) {
      console.error("Failed to fetch subcategories:", err);
      setSubCategories([]);
    }
  }, []);

  const fetchBrands = useCallback(async () => {
    try {
      const brandsList = await brandService.getBrandsNoPagination();
      setBrands(Array.isArray(brandsList) ? brandsList : []);
    } catch (err) {
      console.error("Failed to fetch brands:", err);
    }
  }, []);

  const fetchProduct = useCallback(
    async (productId: number) => {
      setIsLoading(true);
      try {
        const product = await productService.getById(productId);

        // Map existing variations to form payload format
        const existingVariations = product.variations
          ? product.variations.map((v) => ({
              color_id: v.color?.id || v.color_id,
              size_id: v.size?.id || v.size_id,
              sku: v.sku,
              price: v.price,
              stock_quantity: v.stock_quantity,
              is_active: v.is_active,
              offer: v.offer && v.offer > 0 ? v.offer : null,
              offer_started_date: v.offer_started_date || null,
              offer_expired_date: v.offer_expired_date || null,
            }))
          : [];

        setFormData({
          name_ar: product.name_ar || "",
          name_en: product.name_en || "",
          slug_ar: product.slug_ar || "",
          slug_en: product.slug_en || "",
          description_ar: product.description_ar || "",
          description_en: product.description_en || "",
          category_id: product.category_id || product.category?.id || null,
          brand_id: product.brand_id || product.brand?.id || null,
          is_published: product.is_published ?? true,
          meta_title_ar: product.meta_title_ar || "",
          meta_title_en: product.meta_title_en || "",
          meta_description_ar: product.meta_description_ar || "",
          meta_description_en: product.meta_description_en || "",
          images: [],
          variations: existingVariations,
        });

        if (product.category?.parent_id) {
          setSelectedParentCategory(product.category.parent_id);
        }
        const brandId = product.brand_id || product.brand?.id;
        if (brandId) {
          setSelectedBrand(brandId);
        }

        if (product.images && product.images.length > 0) {
          setExistingImages(
            product.images.map((img) => ({
              name: img.name || "image",
              url: img.url || img.image || "",
            })),
          );
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل بيانات المنتج";
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
        navigate("/products");
      } finally {
        setIsLoading(false);
      }
    },
    [toast, navigate],
  );

  useEffect(() => {
    fetchParentCategories();
    fetchBrands();
    if (isEdit && id) {
      fetchProduct(Number(id));
    }
  }, [isEdit, id, fetchProduct, fetchParentCategories, fetchBrands]);

  useEffect(() => {
    if (selectedParentCategory) {
      fetchSubCategories(selectedParentCategory);
    } else {
      setSubCategories([]);
    }
  }, [selectedParentCategory, fetchSubCategories]);

  const handleInputChange = useCallback(
    (
      field: keyof ProductFormData,
      value: string | number | boolean | null | CreateProductVariationPayload[],
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const handleParentCategoryChange = useCallback((value: string) => {
    setSelectedParentCategory(Number(value));
    setFormData((prev) => ({ ...prev, category_id: null }));
    setErrors((prev) => ({ ...prev, parent_category_id: undefined }));
  }, []);

  const handleNameArChange = useCallback((value: string) => {
    setFormData((prev) => ({
      ...prev,
      name_ar: value,
      slug_ar:
        !prev.slug_ar || prev.slug_ar === generateSlug(prev.name_ar)
          ? generateSlug(value)
          : prev.slug_ar,
    }));
    setErrors((prev) => ({ ...prev, name_ar: undefined }));
  }, []);

  const handleNameEnChange = useCallback((value: string) => {
    setFormData((prev) => ({
      ...prev,
      name_en: value,
      slug_en:
        !prev.slug_en || prev.slug_en === generateSlug(prev.name_en)
          ? generateSlug(value)
          : prev.slug_en,
    }));
    setErrors((prev) => ({ ...prev, name_en: undefined }));
  }, []);

  const handleImageChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []);
      if (files.length === 0) return;

      setFormData((prev) => ({ ...prev, images: [...prev.images, ...files] }));

      files.forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews((prev) => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    },
    [],
  );

  const handleRemoveNewImage = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index),
    }));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleRemoveExistingImage = useCallback((index: number) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  }, []);

  const handleAddVariation = useCallback(
    (variation: CreateProductVariationPayload) => {
      setFormData((prev) => ({
        ...prev,
        variations: [...prev.variations, variation],
      }));
    },
    [],
  );

  const handleUpdateVariation = useCallback(
    (index: number, variation: CreateProductVariationPayload) => {
      setFormData((prev) => ({
        ...prev,
        variations: prev.variations.map((v, i) =>
          i === index ? variation : v,
        ),
      }));
    },
    [],
  );

  const handleRemoveVariation = useCallback((index: number) => {
    setFormData((prev) => ({
      ...prev,
      variations: prev.variations.filter((_, i) => i !== index),
    }));
  }, []);

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name_ar.trim()) newErrors.name_ar = "الاسم بالعربية مطلوب";
    if (!formData.name_en.trim()) newErrors.name_en = "الاسم بالإنجليزية مطلوب";
    if (!formData.slug_ar.trim()) newErrors.slug_ar = "الرابط بالعربية مطلوب";
    if (!formData.slug_en.trim())
      newErrors.slug_en = "الرابط بالإنجليزية مطلوب";
    if (!isEdit && !selectedParentCategory)
      newErrors.parent_category_id = "التصنيف الرئيسي مطلوب";
    if (!isEdit && !formData.category_id)
      newErrors.category_id = "التصنيف الفرعي مطلوب";
    if (!formData.brand_id) newErrors.brand_id = "العلامة التجارية مطلوبة";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();

      if (!validateForm()) return;

      setIsSubmitting(true);

      try {
        const requestData: CreateProductRequest & { images?: File[] } = {
          name_ar: formData.name_ar,
          name_en: formData.name_en,
          slug_ar: formData.slug_ar,
          slug_en: formData.slug_en,
          description_ar: formData.description_ar,
          description_en: formData.description_en,
          category_id: formData.category_id!,
          brand_id: formData.brand_id!,
          is_published: formData.is_published,
          meta_title_ar: formData.meta_title_ar || undefined,
          meta_title_en: formData.meta_title_en || undefined,
          meta_description_ar: formData.meta_description_ar || undefined,
          meta_description_en: formData.meta_description_en || undefined,
          variations:
            formData.variations.length > 0 ? formData.variations : undefined,
        };

        if (formData.images.length > 0) {
          requestData.images = formData.images;
        }

        if (isEdit && id) {
          await productService.update(Number(id), requestData);
          toast({ title: "نجح", description: "تم تحديث المنتج بنجاح" });
        } else {
          await productService.create(requestData);
          toast({ title: "نجح", description: "تم إضافة المنتج بنجاح" });
        }

        navigate("/products");
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message ||
          (isEdit ? "فشل في تحديث المنتج" : "فشل في إضافة المنتج");
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
      // eslint-disable-next-line react-hooks/exhaustive-deps
    },
    [formData, selectedParentCategory, isEdit, id, toast, navigate],
  );

  return {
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
  };
}
