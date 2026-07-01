import { useState, useCallback } from "react";
import { ProductVariation, CreateProductVariationRequest } from "@/types/api";
import { productService } from "@/services/productService";
import { useToast } from "@/hooks/use-toast";
import { VariationFormData } from "@/components/products/VariationFormFields";

export const initialVariationForm: VariationFormData = {
  color_id: null,
  size_id: null,
  sku: "",
  price: "",
  stock_quantity: "",
  is_active: true,
  tax: "",
  offer: "",
  offer_started_date: "",
  offer_expired_date: "",
};

export function useVariationManagement(productId: number) {
  const { toast } = useToast();
  const [variations, setVariations] = useState<ProductVariation[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [variationDialog, setVariationDialog] = useState<{
    open: boolean;
    variation: ProductVariation | null;
  }>({
    open: false,
    variation: null,
  });

  const [variationForm, setVariationForm] =
    useState<VariationFormData>(initialVariationForm);
  const [variationErrors, setVariationErrors] = useState<
    Partial<Record<keyof VariationFormData, string>>
  >({});

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    variation: ProductVariation | null;
  }>({
    open: false,
    variation: null,
  });

  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [perPage, setPerPage] = useState(10);

  // Fetch variations
  const fetchVariations = useCallback(
    async (page: number = 1) => {
      try {
        const response = await productService.getVariations(productId, page);
        const variationsArray = Array.isArray(response.product_variations)
          ? response.product_variations
          : [];
        setVariations(variationsArray);
        setCurrentPage(response.meta.current_page);
        setLastPage(response.meta.last_page);
        setTotalItems(response.meta.total);
        setPerPage(response.meta.per_page);
        return variationsArray;
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل التنويعات";
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
        return [];
      }
    },
    [productId, toast],
  );

  // Open variation dialog
  const handleOpenVariationDialog = useCallback(
    (variation?: ProductVariation) => {
      if (variation) {
        const formData: VariationFormData = {
          color_id: variation.color_id || variation.color?.id || null,
          size_id: variation.size_id || variation.size?.id || null,
          sku: variation.sku,
          price: variation.price.toString(),
          stock_quantity: variation.stock_quantity.toString(),
          is_active: variation.is_active,
          tax: variation.tax ? variation.tax.toString() : "",
          offer: variation.offer ? Math.round((variation.price - variation.offer) * 100) / 100 + "" : "",
          offer_started_date: variation.offer_started_date
            ? variation.offer_started_date.split("T")[0]
            : "",
          offer_expired_date: variation.offer_expired_date
            ? variation.offer_expired_date.split("T")[0]
            : "",
        };

        setVariationForm(formData);
        setVariationDialog({ open: true, variation });
      } else {
        setVariationForm(initialVariationForm);
        setVariationDialog({ open: true, variation: null });
      }
      setVariationErrors({});
    },
    [],
  );

  // Close variation dialog
  const handleCloseVariationDialog = useCallback(() => {
    setVariationDialog({ open: false, variation: null });
    setVariationForm(initialVariationForm);
    setVariationErrors({});
  }, []);

  // Validate form
  const validateVariationForm = useCallback((): boolean => {
    const errors: Partial<Record<keyof VariationFormData, string>> = {};

    if (!variationForm.color_id) {
      errors.color_id = "اللون مطلوب";
    }
    if (!variationForm.size_id) {
      errors.size_id = "المقاس مطلوب";
    }
    if (!variationForm.sku.trim()) {
      errors.sku = "رمز المنتج مطلوب";
    }
    if (!variationForm.price || parseFloat(variationForm.price) < 0) {
      errors.price = "السعر مطلوب ويجب أن يكون رقم صحيح";
    }
    if (
      !variationForm.stock_quantity ||
      parseInt(variationForm.stock_quantity) < 0
    ) {
      errors.stock_quantity = "الكمية مطلوبة ويجب أن تكون رقم صحيح";
    }
    if (
      variationForm.offer &&
      variationForm.price &&
      parseFloat(variationForm.offer) > parseFloat(variationForm.price)
    ) {
      errors.offer = "السعر بعد الخصم يجب أن يكون أقل من أو يساوي السعر الأصلي";
    }

    setVariationErrors(errors);
    return Object.keys(errors).length === 0;
  }, [variationForm]);

  // Submit variation
  const handleSubmitVariation = useCallback(async () => {
    if (!validateVariationForm()) return;

    setIsSubmitting(true);

    try {
      const data: CreateProductVariationRequest = {
        color_id: variationForm.color_id!,
        size_id: variationForm.size_id!,
        sku: variationForm.sku,
        price: parseFloat(variationForm.price),
        stock_quantity: parseInt(variationForm.stock_quantity),
        is_active: variationForm.is_active,
        tax: variationForm.tax ? parseFloat(variationForm.tax) : 0,
      };

      if (variationForm.offer) {
        (data as any).offer = Math.round(
          (parseFloat(variationForm.price) - parseFloat(variationForm.offer)) * 100,
        ) / 100;
      }
      if (variationForm.offer_started_date) {
        (data as any).offer_started_date = variationForm.offer_started_date;
      }
      if (variationForm.offer_expired_date) {
        (data as any).offer_expired_date = variationForm.offer_expired_date;
      }

      if (variationDialog.variation) {
        await productService.updateVariation(
          productId,
          variationDialog.variation.id,
          data,
        );
        toast({
          title: "نجح",
          description: "تم تحديث التنويع بنجاح",
        });
      } else {
        await productService.createVariation(productId, data);
        toast({
          title: "نجح",
          description: "تم إضافة التنويع بنجاح",
        });
      }

      handleCloseVariationDialog();
      await fetchVariations(currentPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حفظ التنويع";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    validateVariationForm,
    variationForm,
    variationDialog.variation,
    productId,
    toast,
    handleCloseVariationDialog,
    fetchVariations,
    currentPage,
  ]);

  // Handle input change
  const handleVariationInputChange = useCallback(
    (
      field: keyof VariationFormData,
      value: string | number | boolean | null,
    ) => {
      setVariationForm((prev) => ({ ...prev, [field]: value }));
      if (variationErrors[field]) {
        setVariationErrors((prev) => ({ ...prev, [field]: undefined }));
      }
    },
    [variationErrors],
  );

  // Open delete dialog
  const handleOpenDeleteDialog = useCallback((variation: ProductVariation) => {
    setDeleteDialog({ open: true, variation });
  }, []);

  // Close delete dialog
  const handleCloseDeleteDialog = useCallback(() => {
    setDeleteDialog({ open: false, variation: null });
  }, []);

  // Confirm delete
  const handleConfirmDelete = useCallback(async () => {
    if (!deleteDialog.variation) return;

    setIsSubmitting(true);

    try {
      await productService.deleteVariation(
        productId,
        deleteDialog.variation.id,
      );
      toast({
        title: "نجح",
        description: "تم حذف التنويع بنجاح",
      });

      handleCloseDeleteDialog();
      const newTotal = totalItems - 1;
      const newLastPage = Math.ceil(newTotal / perPage);
      const targetPage =
        currentPage > newLastPage
          ? Math.max(1, newLastPage)
          : currentPage;
      await fetchVariations(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف التنويع";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  }, [
    deleteDialog.variation,
    productId,
    toast,
    handleCloseDeleteDialog,
    fetchVariations,
    currentPage,
    totalItems,
    perPage,
  ]);

  return {
    variations,
    setVariations,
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
  };
}
