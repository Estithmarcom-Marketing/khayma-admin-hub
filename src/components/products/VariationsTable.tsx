import { ProductVariation } from "@/types/api";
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
import { Edit, Trash2, Plus, Layers } from "lucide-react";
import { cn } from "@/lib/utils";
import { Pagination } from "@/components/admin/Pagination";
import { usePagination } from "@/hooks/usePagination";

interface VariationsTableProps {
  variations: ProductVariation[];
  onEdit?: (variation: ProductVariation) => void;
  onDelete?: (variation: ProductVariation) => void;
  onAdd?: () => void;
}

export function VariationsTable({
  variations,
  onEdit,
  onDelete,
  onAdd,
}: VariationsTableProps) {
  const {
    currentPage,
    totalPages,
    paginatedItems,
    setCurrentPage,
    totalItems,
    itemsPerPage,
  } = usePagination(variations, { itemsPerPage: 10 });

  if (variations.length === 0) {
    return (
      <EmptyState
        icon={Layers}
        title="لا توجد تنويعات"
        description="ابدأ بإضافة تنويع جديد للمنتج"
        action={{
          label: "إضافة تنويع",
          onClick: onAdd,
          icon: Plus,
        }}
      />
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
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
            {(onEdit || onDelete) && <TableHead className="text-right">الإجراءات</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {paginatedItems.map((variation) => (
            <TableRow
              key={variation.id}
              className="transition-colors hover:bg-muted/50"
            >
              <TableCell className="font-mono text-sm">
                {variation.sku}
              </TableCell>
              <TableCell>
                <div className="flex items-center gap-2">
                  {variation.color?.code && (
                    <div
                      className="h-5 w-5 rounded-full border border-border"
                      style={{ backgroundColor: variation.color.code }}
                    />
                  )}
                  <span>{variation.color?.name_ar || "بلا لون"}</span>
                </div>
              </TableCell>
              <TableCell>{variation.size?.name_ar || "بلا حجم"}</TableCell>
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
                  {onEdit && (
                    <Button
                      size="sm"
                      className="h-8 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                      onClick={() => onEdit(variation)}
                      title="تعديل"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">تعديل</span>
                    </Button>
                  )}
                  {onDelete && (
                    <Button
                      size="sm"
                      className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => onDelete(variation)}
                      title="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">حذف</span>
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          ))}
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
  );
}
