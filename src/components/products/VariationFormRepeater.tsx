import { useState, useCallback, useEffect } from "react";
import { Color, CreateProductVariationPayload } from "@/types/api";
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
import { Edit, Trash2, Plus, Layers, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { colorService } from "@/services/colorService";
import { sizeService } from "@/services/sizeService";
import { useVariationManagement } from "@/hooks/products/useVariationManagement";
import { usePagination } from "@/hooks/usePagination";
import { Pagination } from "@/components/admin/Pagination";

// ─── shared types ─────────────────────────────────────────────────────────────

interface VariationRow {
  id?: number;
  color_id: number | null;
  size_id: number | null;
  sku: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  tax?: number | null;
  offer?: number | null;
  offer_started_date?: string | null;
  offer_expired_date?: string | null;
}

export interface VariationFormRepeaterProps {
  /** Local variations array — used in add mode only */
  variations: CreateProductVariationPayload[];
  /** Called only in add mode to keep parent state in sync */
  onVariationChange: (v: CreateProductVariationPayload[]) => void;
  /** When true the repeater delegates all mutations to the API */
  isEdit?: boolean;
  /** Required when isEdit is true — must be the real numeric product id */
  productId?: number;
}

// ─── constants ────────────────────────────────────────────────────────────────

const INITIAL_FORM_STATE: VariationFormData = {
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

// ─── helpers ──────────────────────────────────────────────────────────────────

function rowToFormData(row: VariationRow): VariationFormData {
  return {
    color_id: row.color_id,
    size_id: row.size_id,
    sku: row.sku,
    price: row.price.toString(),
    stock_quantity: row.stock_quantity.toString(),
    is_active: row.is_active,
    tax: row.tax ? row.tax.toString() : "",
    offer: row.offer ? parseFloat((row.price - row.offer).toFixed(2)) + "" : "",
    offer_started_date: row.offer_started_date
      ? row.offer_started_date.split("T")[0]
      : "",
    offer_expired_date: row.offer_expired_date
      ? row.offer_expired_date.split("T")[0]
      : "",
  };
}

// ─── colors + sizes (fetched once, passed down) ───────────────────────────────

function useColorsAndSizes() {
  const [colors, setColors] = useState<Color[]>([]);
  const [sizes, setSizes] = useState<Size[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      setIsLoadingData(true);
      try {
        const [colorsData, sizesData] = await Promise.all([
          colorService.getColorsUnpaginated(),
          sizeService.getAll(1),
        ]);
        setColors(Array.isArray(colorsData) ? colorsData : []);
        setSizes(Array.isArray(sizesData?.sizes) ? sizesData.sizes : []);
      } catch (err) {
        console.error("Failed to fetch colors/sizes:", err);
      } finally {
        setIsLoadingData(false);
      }
    };
    fetchData();
  }, []);

  const getColorName = (id: number | null) =>
    colors.find((c) => c.id === id)?.name_ar || "بلا لون";
  const getColorCode = (id: number | null) =>
    colors.find((c) => c.id === id)?.code || null;
  const getSizeName = (id: number | null) =>
    sizes.find((s) => s.id === id)?.name_ar || "بلا حجم";

  return {
    colors,
    sizes,
    isLoadingData,
    getColorName,
    getColorCode,
    getSizeName,
  };
}

// ─── shared table + dialog presentational component ───────────────────────────

interface VariationTableProps {
  isEdit: boolean;
  rows: VariationRow[];
  colors: Color[];
  sizes: Size[];
  getColorName: (id: number | null) => string;
  getColorCode: (id: number | null) => string;
  getSizeName: (id: number | null) => string;
  onEdit: (index: number) => void;
  onDelete: (index: number) => void;
  onAdd: () => void;
  disableDeleteWhenSingle?: boolean;
  // dialog
  dialogOpen: boolean;
  dialogVariation: any;
  dialogFormData: VariationFormData;
  dialogErrors: Partial<Record<keyof VariationFormData, string>>;
  dialogIsSubmitting: boolean;
  onDialogClose: () => void;
  onDialogSubmit: () => void;
  onDialogChange: (
    field: keyof VariationFormData,
    value: string | number | boolean | null,
  ) => void;
  // optional delete-confirm overlay (edit mode only)
  deleteConfirmNode?: React.ReactNode;
}

function VariationTable({
  isEdit,
  rows,
  colors,
  sizes,
  getColorName,
  getColorCode,
  getSizeName,
  onEdit,
  onDelete,
  onAdd,
  disableDeleteWhenSingle = false,
  dialogOpen,
  dialogVariation,
  dialogFormData,
  dialogErrors,
  dialogIsSubmitting,
  onDialogClose,
  onDialogSubmit,
  onDialogChange,
  deleteConfirmNode,
}: VariationTableProps) {
  const {
    currentPage,
    totalPages,
    paginatedItems,
    setCurrentPage,
    totalItems,
    itemsPerPage,
  } = usePagination(rows, { itemsPerPage: 10 });

  return (
    <div className="space-y-4">
      {/* header */}
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide">
          التنويعات (الألوان والمقاسات){" "}
          {!isEdit && <span className="text-destructive">*</span>}
        </h3>
        <span className="text-xs text-muted-foreground">
          {rows.length} / غير محدود
        </span>
      </div>

      {/* empty state */}
      {rows.length === 0 ? (
        <EmptyState
          icon={Layers}
          title="لا توجد تنويعات"
          description="ابدأ بإضافة تنويع جديد للمنتج"
          action={{ label: "إضافة تنويع", onClick: onAdd, icon: Plus }}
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
              {paginatedItems.map((variation, i) => {
                const index = (currentPage - 1) * itemsPerPage + i;
                return (
                <TableRow
                  key={variation.id ?? index}
                  className="transition-colors hover:bg-muted/50"
                >
                  <TableCell className="font-mono text-sm">
                    {variation.sku}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getColorCode(variation.color_id) && (
                        <div
                          className="h-5 w-5 rounded-full border border-border"
                          style={{
                            backgroundColor: getColorCode(variation.color_id)!,
                          }}
                        />
                      )}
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
                        {Number(variation.offer).toLocaleString("ar-SA", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} ر.س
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
                        className="h-8 gap-1 bg-primary hover:bg-primary/95 text-white"
                        onClick={() => onEdit(index)}
                        title="تعديل"
                      >
                        <Edit className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">تعديل</span>
                      </Button>
                      <Button
                        size="sm"
                        type="button"
                        className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                        onClick={() => onDelete(index)}
                        title="حذف"
                        disabled={disableDeleteWhenSingle && rows.length === 1}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        <span className="hidden sm:inline">حذف</span>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                );
              })}
            </TableBody>
          </Table>
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
          />
        </div>
      )}

      <Button
        type="button"
        variant="outline"
        onClick={onAdd}
        className="w-full sm:w-auto gap-2"
      >
        <Plus className="h-4 w-4" />
        إضافة تنويع جديد
      </Button>

      <VariationFormDialog
        open={dialogOpen}
        variation={dialogVariation}
        formData={dialogFormData}
        colors={colors}
        sizes={sizes}
        errors={dialogErrors}
        isSubmitting={dialogIsSubmitting}
        onClose={onDialogClose}
        onSubmit={onDialogSubmit}
        onChange={onDialogChange}
      />

      {deleteConfirmNode}
    </div>
  );
}

// ─── ADD MODE ─────────────────────────────────────────────────────────────────

interface AddModeRepeaterProps {
  variations: CreateProductVariationPayload[];
  onVariationChange: (v: CreateProductVariationPayload[]) => void;
  colors: Color[];
  sizes: Size[];
  getColorName: (id: number | null) => string;
  getColorCode: (id: number | null) => string;
  getSizeName: (id: number | null) => string;
}

function AddModeRepeater({
  variations,
  onVariationChange,
  colors,
  sizes,
  getColorName,
  getColorCode,
  getSizeName,
}: AddModeRepeaterProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);
  const [formData, setFormData] =
    useState<VariationFormData>(INITIAL_FORM_STATE);
  const [errors, setErrors] = useState<
    Partial<Record<keyof VariationFormData, string>>
  >({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = (): boolean => {
    const e: Partial<Record<keyof VariationFormData, string>> = {};
    if (!formData.sku.trim()) e.sku = "رمز المنتج مطلوب";
    if (!formData.price || Number(formData.price) < 0)
      e.price = "السعر مطلوب وأكبر من أو يساوي 0";
    if (!formData.stock_quantity || Number(formData.stock_quantity) < 0)
      e.stock_quantity = "الكمية مطلوبة وأكبر من أو تساوي 0";
    if (formData.offer && formData.price && Number(formData.offer) > Number(formData.price))
      e.offer = "السعر بعد الخصم يجب أن يكون أقل من أو يساوي السعر الأصلي";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const openDialog = useCallback(
    (index?: number) => {
      if (index !== undefined) {
        setFormData(rowToFormData(variations[index]));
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

  const closeDialog = useCallback(() => {
    setDialogOpen(false);
    setEditingIndex(null);
    setFormData(INITIAL_FORM_STATE);
    setErrors({});
  }, []);

  const handleSubmit = async () => {
    if (!validate()) return;
    setIsSubmitting(true);
    try {
      const computedOffer = formData.offer
        ? parseFloat((Number(formData.price) - Number(formData.offer)).toFixed(2))
        : null;

      const v: CreateProductVariationPayload = {
        color_id: formData.color_id,
        size_id: formData.size_id,
        sku: formData.sku,
        price: Number(formData.price),
        stock_quantity: Number(formData.stock_quantity),
        is_active: formData.is_active,
        tax: formData.tax ? Number(formData.tax) : 0,
        offer: computedOffer,
        offer_started_date: formData.offer_started_date || null,
        offer_expired_date: formData.offer_expired_date || null,
      };
      if (editingIndex !== null) {
        const updated = [...variations];
        updated[editingIndex] = v;
        onVariationChange(updated);
      } else {
        onVariationChange([...variations, v]);
      }
      closeDialog();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = useCallback(
    (index: number) =>
      onVariationChange(variations.filter((_, i) => i !== index)),
    [variations, onVariationChange],
  );

  const handleChange = useCallback(
    (
      field: keyof VariationFormData,
      value: string | number | boolean | null,
    ) => {
      setFormData((prev) => ({ ...prev, [field]: value }));
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    },
    [],
  );

  const pagination = usePagination(variations, { itemsPerPage: 10 });
  const { paginatedItems, currentPage, totalPages, setCurrentPage, totalItems, itemsPerPage } = pagination;

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [variations.length, currentPage, totalPages, setCurrentPage]);

  const handlePaginatedEdit = useCallback(
    (pageIndex: number) => {
      const originalIndex = (currentPage - 1) * itemsPerPage + pageIndex;
      openDialog(originalIndex);
    },
    [currentPage, itemsPerPage, openDialog],
  );

  const handlePaginatedDelete = useCallback(
    (pageIndex: number) => {
      const originalIndex = (currentPage - 1) * itemsPerPage + pageIndex;
      handleDelete(originalIndex);
    },
    [currentPage, itemsPerPage, handleDelete],
  );

  return (
    <>
      <VariationTable
        isEdit={false}
        rows={paginatedItems}
        colors={colors}
        sizes={sizes}
        getColorName={getColorName}
        getColorCode={getColorCode}
        getSizeName={getSizeName}
        onEdit={handlePaginatedEdit}
        onDelete={handlePaginatedDelete}
        onAdd={() => openDialog()}
        disableDeleteWhenSingle
        dialogOpen={dialogOpen}
        dialogVariation={null}
        dialogFormData={formData}
        dialogErrors={errors}
        dialogIsSubmitting={isSubmitting}
        onDialogClose={closeDialog}
        onDialogSubmit={handleSubmit}
        onDialogChange={handleChange}
      />
      {totalPages > 1 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
        />
      )}
    </>
  );
}

// ─── EDIT MODE ────────────────────────────────────────────────────────────────
// This component is only ever rendered when productId is a real number,
// so useVariationManagement always receives the correct id — never 0.

interface EditModeRepeaterProps {
  productId: number;
  colors: Color[];
  sizes: Size[];
  getColorName: (id: number | null) => string;
  getColorCode: (id: number | null) => string;
  getSizeName: (id: number | null) => string;
}

function EditModeRepeater({
  productId,
  colors,
  sizes,
  getColorName,
  getColorCode,
  getSizeName,
}: EditModeRepeaterProps) {
  // Hook always receives the real productId here — never 0
  const mgmt = useVariationManagement(productId);

  // Load existing variations from products/{productId}/variations on mount
  useEffect(() => {
    mgmt.fetchVariations();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const rows: VariationRow[] = mgmt.variations.map((v) => ({
    id: v.id,
    color_id: v.color_id ?? v.color?.id ?? null,
    size_id: v.size_id ?? v.size?.id ?? null,
    sku: v.sku,
    price: v.price,
    stock_quantity: v.stock_quantity,
    is_active: v.is_active,
    offer: v.offer,
    offer_started_date: v.offer_started_date,
    offer_expired_date: v.offer_expired_date,
  }));

  // When editing, pass the full ProductVariation object so the hook has the id
  const handleEdit = useCallback(
    (index: number) => mgmt.handleOpenVariationDialog(mgmt.variations[index]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mgmt.variations],
  );

  const handleDelete = useCallback(
    (index: number) => mgmt.handleOpenDeleteDialog(mgmt.variations[index]),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [mgmt.variations],
  );

  const deleteConfirm = mgmt.deleteDialog.open ? (
    <div className="fixed inset-0 z-50 flex items-center !mt-0 justify-center bg-black/50">
      <div className="bg-background rounded-lg border border-border p-6 shadow-lg max-w-sm w-full mx-4 space-y-4">
        <h3 className="text-base font-semibold">تأكيد الحذف</h3>
        <p className="text-sm text-muted-foreground">
          هل أنت متأكد من حذف هذا التنويع؟ لا يمكن التراجع عن هذا الإجراء.
        </p>
        <div className="flex justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={mgmt.handleCloseDeleteDialog}
            disabled={mgmt.isSubmitting}
          >
            إلغاء
          </Button>
          <Button
            type="button"
            className="bg-red-600 hover:bg-red-700 text-white"
            onClick={mgmt.handleConfirmDelete}
            disabled={mgmt.isSubmitting}
          >
            {mgmt.isSubmitting && (
              <Loader2 className="ml-2 h-4 w-4 animate-spin" />
            )}
            حذف
          </Button>
        </div>
      </div>
    </div>
  ) : null;

  const handlePageChange = useCallback(
    (page: number) => mgmt.fetchVariations(page),
    [mgmt.fetchVariations],
  );

  return (
    <>
      <VariationTable
        isEdit
        rows={rows}
        colors={colors}
        sizes={sizes}
        getColorName={getColorName}
        getColorCode={getColorCode}
        getSizeName={getSizeName}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onAdd={() => mgmt.handleOpenVariationDialog()}
        dialogOpen={mgmt.variationDialog.open}
        dialogVariation={mgmt.variationDialog.variation}
        dialogFormData={mgmt.variationForm}
        dialogErrors={mgmt.variationErrors}
        dialogIsSubmitting={mgmt.isSubmitting}
        onDialogClose={mgmt.handleCloseVariationDialog}
        onDialogSubmit={mgmt.handleSubmitVariation}
        onDialogChange={mgmt.handleVariationInputChange}
        deleteConfirmNode={deleteConfirm}
      />
      {mgmt.lastPage > 1 && (
        <Pagination
          currentPage={mgmt.currentPage}
          totalPages={mgmt.lastPage}
          onPageChange={handlePageChange}
          totalItems={mgmt.totalItems}
          itemsPerPage={mgmt.perPage}
        />
      )}
    </>
  );
}

// ─── PUBLIC EXPORT ────────────────────────────────────────────────────────────
// Fetches colors/sizes once, then renders either AddModeRepeater or
// EditModeRepeater. Because useVariationManagement is called inside
// EditModeRepeater (not here), it never receives a 0 productId.

export function VariationFormRepeater({
  variations,
  onVariationChange,
  isEdit = false,
  productId,
}: VariationFormRepeaterProps) {
  const colorsAndSizes = useColorsAndSizes();

  if (colorsAndSizes.isLoadingData) {
    return (
      <div className="flex items-center justify-center py-8 text-muted-foreground gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span>جاري التحميل...</span>
      </div>
    );
  }

  if (isEdit && productId) {
    return (
      <EditModeRepeater
        productId={productId}
        colors={colorsAndSizes.colors}
        sizes={colorsAndSizes.sizes}
        getColorName={colorsAndSizes.getColorName}
        getColorCode={colorsAndSizes.getColorCode}
        getSizeName={colorsAndSizes.getSizeName}
      />
    );
  }

  return (
    <AddModeRepeater
      variations={variations}
      onVariationChange={onVariationChange}
      colors={colorsAndSizes.colors}
      sizes={colorsAndSizes.sizes}
      getColorName={colorsAndSizes.getColorName}
      getColorCode={colorsAndSizes.getColorCode}
      getSizeName={colorsAndSizes.getSizeName}
    />
  );
}
