import { AdminOrder } from "@/types/order";
import { OrderStatusBadge } from "@/components/admin/OrderStatusBadge";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { ShoppingCart } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

interface CustomerOrdersTableProps {
  orders: AdminOrder[];
}

export function CustomerOrdersTable({ orders }: CustomerOrdersTableProps) {
  const navigate = useNavigate();
  if (orders.length === 0) {
    return (
      <EmptyState
        icon={ShoppingCart}
        title="لا يوجد طلبات"
        description="لم يقم هذا العميل بأي طلبات حتى الآن"
      />
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="text-right">#</TableHead>
          <TableHead className="text-right">المبلغ الفرعي</TableHead>
          <TableHead className="text-right">الشحن</TableHead>
          <TableHead className="text-right">الإجمالي</TableHead>
          <TableHead className="text-right">الحالة</TableHead>
          <TableHead className="text-right">التاريخ</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {orders.map((order) => (
          <TableRow
            key={order.id}
            className="cursor-pointer transition-colors hover:bg-muted/50"
            onClick={() => navigate(`/orders/${order.id}`)}
          >
              <TableCell className="font-medium">{order.id}</TableCell>
              <TableCell>
                {order.subtotal.toLocaleString("ar-SA")} ر.س
              </TableCell>
              <TableCell>
                {order.shipping.toLocaleString("ar-SA")} ر.س
              </TableCell>
              <TableCell className="font-semibold">
                {order.total.toLocaleString("ar-SA")} ر.س
              </TableCell>
              <TableCell>
                <OrderStatusBadge status={order.status} />
              </TableCell>
              <TableCell className="text-muted-foreground">
                {new Date(order.created_at).toLocaleDateString("ar-SA")}
              </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
