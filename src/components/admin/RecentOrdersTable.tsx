import { AdminOrder } from '@/types/order';
import { OrderStatusBadge } from './OrderStatusBadge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';

interface RecentOrdersTableProps {
  orders: AdminOrder[];
  isLoading?: boolean;
  onViewOrder?: (order: AdminOrder) => void;
}

export function RecentOrdersTable({ orders, isLoading = false, onViewOrder }: RecentOrdersTableProps) {
  return (
    <div className="rounded-xl border border-border bg-card overflow-hidden">
      <div className="border-b border-border p-4">
        <h3 className="text-lg font-semibold text-foreground">آخر الطلبات</h3>
      </div>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="text-right">رقم الطلب</TableHead>
            <TableHead className="text-right">العميل</TableHead>
            <TableHead className="text-right">المبلغ</TableHead>
            <TableHead className="text-right">الحالة</TableHead>
            <TableHead className="text-right">التاريخ</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <TableRow key={i}>
                <TableCell><Skeleton className="h-4 w-12" /></TableCell>
                <TableCell><Skeleton className="h-4 w-28" /></TableCell>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
                <TableCell><Skeleton className="h-5 w-20 rounded-full" /></TableCell>
                <TableCell><Skeleton className="h-4 w-20" /></TableCell>
              </TableRow>
            ))
          ) : (
            orders.map((order) => (
              <TableRow key={order.id} className="cursor-pointer transition-colors hover:bg-muted/50" onClick={() => onViewOrder?.(order)}>
                <TableCell className="font-medium">{order.id}</TableCell>
                <TableCell>{order.customer?.name || 'غير معروف'}</TableCell>
                <TableCell>{order.total.toLocaleString('ar-SA')} ر.س</TableCell>
                <TableCell>
                  <OrderStatusBadge status={order.status} />
                </TableCell>
                <TableCell className="text-muted-foreground">
                  {new Date(order.created_at).toLocaleDateString('ar-SA')}
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}
