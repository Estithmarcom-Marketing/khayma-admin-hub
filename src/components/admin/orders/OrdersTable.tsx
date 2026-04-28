import { AdminOrder, PaymentStatus } from "@/types/order";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Eye } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrdersTableProps {
  orders: AdminOrder[];
  onViewOrder?: (order: AdminOrder) => void;
}

const paymentStatusConfig: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "دفع معلق",
    className: "bg-warning/20 text-warning border-warning/30",
  },
  completed: {
    label: "تم الدفع",
    className: "bg-success/20 text-success border-success/30",
  },
  failed: {
    label: "فشل الدفع",
    className: "bg-destructive/20 text-destructive border-destructive/30",
  },
};

export function OrdersTable({ orders, onViewOrder }: OrdersTableProps) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">العميل</TableHead>
          <TableHead className="text-right">المبلغ الفرعي</TableHead>
          <TableHead className="text-right">الشحن</TableHead>
          <TableHead className="text-right">الإجمالي</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">حالة الدفع</TableHead>
          <TableHead className="text-right">التاريخ</TableHead>
          <TableHead className="text-right">الإجراءات</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow
            key={order.id}
            className="cursor-pointer transition-colors hover:bg-muted/50"
          >
            <TableCell className="font-medium">{order.id}</TableCell>
            <TableCell>
              <div>
                <p className="font-medium">{order.customer?.name}</p>
                <p className="text-sm text-muted-foreground">
                  {order.customer?.email}
                </p>
              </div>
            </TableCell>
            <TableCell>{order.subtotal.toLocaleString("ar-SA")} ر.س</TableCell>
            <TableCell>{order.shipping.toLocaleString("ar-SA")} ر.س</TableCell>
            <TableCell className="font-semibold">
              {order.total.toLocaleString("ar-SA")} ر.س
            </TableCell>
            <TableCell>
              <OrderStatusBadge status={order.status} />
            </TableCell>
            <TableCell>
              {order.payments[0].status &&
                (() => {
                  const cfg = paymentStatusConfig[order.payments[0].status];
                  return cfg ? (
                    <span
                      className={cn(
                        "inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium",
                        cfg.className,
                      )}
                    >
                      {cfg.label}
                    </span>
                  ) : null;
                })()}
            </TableCell>
            <TableCell className="text-muted-foreground">
              {new Date(order.created_at).toLocaleDateString("ar-SA")}
            </TableCell>
            <TableCell>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => onViewOrder?.(order)}
              >
                <Eye className="h-4 w-4" />
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
