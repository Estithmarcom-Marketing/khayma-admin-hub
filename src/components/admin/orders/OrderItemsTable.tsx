import { OrderItem } from '@/types/order';
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Package } from 'lucide-react';

interface OrderItemsTableProps {
  items: OrderItem[];
}

export function OrderItemsTable({ items }: OrderItemsTableProps) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const formatCurrency = (amount: number) =>
    `${amount.toLocaleString('ar-SA')} ر.س`;

  const getProductName = (item: OrderItem): string => {
    if (item.product?.name_ar) return item.product.name_ar;
    return `منتج #${item.product_variation_id}`;
  };

  const getVariantLabel = (item: OrderItem): string | null => {
    if (!item.variation) return null;
    const parts: string[] = [];
    if (item.variation.color?.name_ar) parts.push(item.variation.color.name_ar);
    if (item.variation.size?.name_ar) parts.push(item.variation.size.name_ar);
    return parts.length > 0 ? parts.join(' / ') : null;
  };

  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="px-6 py-4 border-b border-border">
        <h3 className="text-base font-semibold">
          المنتجات ({items.length})
        </h3>
      </div>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right w-10">#</TableHead>
            <TableHead className="text-right">المنتج</TableHead>
            <TableHead className="text-right">السعر</TableHead>
            <TableHead className="text-right">الكمية</TableHead>
            <TableHead className="text-left">الإجمالي</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {items.map((item, index) => {
            const variantLabel = getVariantLabel(item);

            return (
              <TableRow
                key={item.id}
                className="transition-colors hover:bg-muted/50"
              >
                {/* Row number */}
                <TableCell className="text-muted-foreground text-center">
                  {index + 1}
                </TableCell>

                {/* Product */}
                <TableCell>
                  <div className="flex items-center gap-3">
                    {item.product?.image ? (
                      <img
                        src={item.product.image}
                        alt={item.product.name_ar}
                        className="h-10 w-10 rounded-lg object-cover border border-border"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <Package className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <p className="font-medium">{getProductName(item)}</p>
                      {variantLabel && (
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {variantLabel}
                        </p>
                      )}
                    </div>
                  </div>
                </TableCell>

                {/* Unit price */}
                <TableCell className="text-muted-foreground">
                  {formatCurrency(item.price)}
                </TableCell>

                {/* Quantity */}
                <TableCell>
                  <span className="inline-flex items-center justify-center h-7 min-w-7 px-2 rounded-full bg-muted text-sm font-medium">
                    {item.quantity}
                  </span>
                </TableCell>

                {/* Line total */}
                <TableCell className="text-left font-semibold">
                  {formatCurrency(item.price * item.quantity)}
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell colSpan={4} className="text-right font-semibold">
              المجموع الفرعي للمنتجات
            </TableCell>
            <TableCell className="text-left font-bold text-primary">
              {formatCurrency(subtotal)}
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
