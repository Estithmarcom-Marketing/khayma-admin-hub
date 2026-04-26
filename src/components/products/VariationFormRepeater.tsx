import { useState, useCallback, useEffect } from "react";
import { Color } from "@/types/api";
import { Size } from "@/types/size";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { VariationFormDialog } from "./VariationFormDialog";
import { VariationFormData } from "./VariationFormFields";
import { Edit, Trash2, Plus, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { CreateProductVariationPayload } from "@/types/api";
import { colorService } from "@/services/colorService";
import { sizeService } from "@/services/sizeService";

interface VariationFormRepeaterProps {
  variations: CreateProductVariationPayload[];
  onVariationChange: (variations: CreateProductVariationPayload[]) => void;
}

const INITIAL_FORM_STATE: VariationFormData = {
  color_id: null,
  size_id: null,
  sku: "",
  price: "",
  stock_quantity: "",
  is_active: true,
  offer: "",
  offer_started_date: "",
  offer_expired_date: "",
};

export function VariationFormRepeater({
  variations,
  onVariationChange,
}: VariationFormRepeaterProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<VariationFormData>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<
    Partial<Record<keyof VariationFormData, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  // Fetch colors and sizes
  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingData(true);
      try {
        const [colorsData, sizesData] = await Promise.all([
          colorService.getAll(1),
          sizeService.getAll(1),
        ]);
        setColors(Array.isArray(colorsData?.colors) ? colorsData.colors : []);
        setSizes(Array.isArray(sizesData?.sizes) ? sizesData.sizes : []);
      } catch (err) {
        console.error("Failed to fetch colors/sizes:", err);
      } finally {
        setIsLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const handleOpenDialog = useCallback(
    (index?: number) => {
      if (index !== undefined) {
        const variation = variations[index];
        setFormData({
          color_id: variation.color_id,
          size_id: variation.size_id,
          sku: variation.sku,
          price: variation.price.toString(),
          stock_quantity: variation.stock_quantity.toString(),
          is_active: variation.is_active,
          offer: variation.offer ? variation.offer.toString() : "",
          offer_started_date: variation.offer_started_date || "",
          offer_expired_date: variation.offer_expired_date || "",
        });
        setEditingIndex(index);
      } else {
        setFormData(INITIAL_FORM_STATE);
        setEditingIndex(null);
      }
      setErrors({});
      setDialogOpen(true);
    },
    [variations],
  );

  const handleCloseDialog = useCallback(() => {
    setDialogOpen(false);
    setEditingIndex(null);
    setFormData(INITIAL_FORM_STATE);
    setErrors({});
  }, []);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof VariationFormData, string>> = {};

    if (!formData.color_id) newErrors.color_id = "اللون مطلوب";
    if (!formData.size_id) newErrors.size_id = "المقاس مطلوب";
    if (!formData.sku.trim()) newErrors.sku = "رمز المنتج مطلوب";
    if (!formData.price || Number(formData.price) < 0)
      newErrors.price = "السعر مطلوب وأكبر من أو يساوي 0";
    if (!formData.stock_quantity || Number(formData.stock_quantity) < 0)
      newErrors.stock_quantity = "الكمية مطلوبة وأكبر من أو تساوي 0";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateForm()) return;

    setIsSubmitting(true);
    try {
      const newVariation: CreateProductVariationPayload = {
        color_id: formData.color_id!,
        size_id: formData.size_id!,
        sku: formData.sku,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        is_active: formData.is_active,
        offer: formData.offer ? Number(formData.offer) : null,
        offer_started_date: formData.offer_started_date || null,
        offer_expired_date: formData.offer_expired_date || null,
      };

      if (editingIndex !== null) {
        const updatedVariations = [...variations];
        updatedVariations[editingIndex] = newVariation;
        onVariationChange(updatedVariations);
      } else {
        onVariationChange([...variations, newVariation]);
      }

      handleCloseDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteVariation = useCallback(
    (index: number) => {
      const updatedVariations = variations.filter((_, i) => i !== index);
      onVariationChange(updatedVariations);
    },
    [variations, onVariationChange],
  );

  const handleInputChange = useCallback(
    (
      field: keyof VariationFormData,
      value: string | number | boolean | null,
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const getColorName = (colorId: number) => {
    return colors.find((c) => c.id === colorId)?.name_ar || "-";
  };

  const getColorCode = (colorId: number) => {
    return colors.find((c) => c.id === colorId)?.code || "#000000";
  };

  const getSizeName = (sizeId: number) => {
    return sizes.find((s) => s.id === sizeId)?.name_ar || "-";
  };

  if (isLoadingData) {
    return (
      <div className="py-8 text-center text-muted-foreground">
        جاري التحميل...
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          التنويعات (الألوان والمقاسات){" "}
          <span className="text-destructive">*</span>
        </h3>
        <span className="text-xs text-muted-foreground">
          {variations.length} / غير محدود
        </span>
      </div>

      {variations.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="لا توجد تنويعات"
          description="ابدأ بإضافة تنويع جديد للمنتج"
          action={{
            label: "إضافة تنويع",
            onClick: () => handleOpenDialog(),
            icon: Plus,
          }}
        />
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50">
                <TableHead className="text-right">رمز المنتج</TableHead>
                <TableHead className="text-right">اللون</TableHead>
                <TableHead className="text-right">المقاس</TableHead>
                <TableHead className="text-right">السعر</TableHead>
                <TableHead className="text-right hidden sm:table-cell">
                  العرض
                </TableHead>
                <TableHead className="text-right">الكمية</TableHead>
                <TableHead className="text-right hidden sm:table-cell">
                  الحالة
                </TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {variations.map((variation, index) => (
                <TableRow
                  key={index}
                  className="transition-colors hover:bg-muted/50"
                >
                  <TableCell className="font-mono text-sm">
                    {variation.sku}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div
                        className="h-5 w-5 rounded-full border border-border"
                        style={{
                          backgroundColor: getColorCode(variation.color_id),
                        }}
                      />
                      <span>{getColorName(variation.color_id)}</span>
                    </div>
                  </TableCell>
                  <TableCell>{getSizeName(variation.size_id)}</TableCell>
                  <TableCell>
                    {variation.price.toLocaleString("ar-SA")} ر.س
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {variation.offer ? (
                      <span className="text-green-600 font-medium">
                        {variation.offer.toLocaleString("ar-SA")} ر.س
                      </span>
                    ) : (
                      "-"
                    )}
                  </TableCell>
                  <TableCell>
                    <span
                      className={cn(
                        "font-medium",
                        variation.stock_quantity === 0
                          ? "text-destructive"
                          : variation.stock_quantity < 10
                            ? "text-amber-500"
                            : "text-green-600",
                      )}
                    >
                      {variation.stock_quantity}
                    </span>
                  </TableCell>
                  <TableCell className="hidden sm:table-cell">
                    {variation.is_active ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-0.5 text-xs font-medium text-green-700">
                        فعال
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                        غير فعال
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        type="button"
                        className="h-8 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                        onClick={() => handleOpenDialog(index)}
                        title="تعديل"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">تعديل</span>
                      </Button>
                      <Button
                        size="sm"
                        className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => handleDeleteVariation(index)}
                        title="حذف"
                        disabled={variations.length === 1}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">حذف</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={() => handleOpenDialog()}
        className="w-full sm:w-auto gap-2"
      >
        <Plus className="h-4 w-4" />
        إضافة تنويع جديد
      </Button>

      <VariationFormDialog
        open={dialogOpen}
        variation={null}
        formData={formData}
        colors={colors}
        sizes={sizes}
        errors={errors}
        isSubmitting={isSubmitting}
        onClose={handleCloseDialog}
        onSubmit={handleSubmit}
        onChange={handleInputChange}
      />
    </div>
  );
}
