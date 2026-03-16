import { useParams, useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';
import { EmptyState } from '@/components/ui/empty-state';
import { ErrorState } from '@/components/ui/error-state';
import { OrderSummaryCard } from '@/components/admin/orders/OrderSummaryCard';
import { OrderCustomerCard } from '@/components/admin/orders/OrderCustomerCard';
import { OrderShippingCard } from '@/components/admin/orders/OrderShippingCard';
import { OrderItemsTable } from '@/components/admin/orders/OrderItemsTable';
import { useOrderData } from '@/hooks/orders/useOrderData';
import { useOrderActions } from '@/hooks/orders/useOrderActions';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ArrowRight, ShoppingBag, CheckCircle, Loader2 } from 'lucide-react';
import { OrderStatus } from '@/types/order';

const ORDER_STATUSES: { value: OrderStatus; label: string }[] = [
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'processing', label: 'قيد المعالجة' },
  { value: 'shipped', label: 'تم الشحن' },
  { value: 'delivered', label: 'تم التسليم' },
  { value: 'canceled', label: 'ملغي' },
];

export default function OrderView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { order, isLoading, error, refetch } = useOrderData(id);

  if (isLoading) {
    return (
      <AdminLayout title="تفاصيل الطلب">
        <LoadingState />
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="تفاصيل الطلب">
        <ErrorState message={error} onRetry={refetch} />
      </AdminLayout>
    );
  }

  if (!order) {
    return (
      <AdminLayout title="تفاصيل الطلب">
        <EmptyState
          icon={ShoppingBag}
          title="الطلب غير موجود"
          description="لم يتم العثور على الطلب المطلوب"
          action={{ label: 'العودة للطلبات', onClick: () => navigate('/orders'), icon: ArrowRight }}
        />
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title={`تفاصيل الطلب #${order.id}`}>
      <OrderViewContent order={order} refetch={refetch} onBack={() => navigate('/orders')} />
    </AdminLayout>
  );
}

function OrderViewContent({
  order,
  refetch,
  onBack,
}: {
  order: NonNullable<ReturnType<typeof useOrderData>['order']>;
  refetch: () => void;
  onBack: () => void;
}) {
  const { updateStatus, markAsPaid, isUpdatingStatus, isMarkingPaid, canMarkAsPaid } =
    useOrderActions(order, refetch);

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header row: back + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" onClick={onBack} className="gap-2">
          <ArrowRight className="h-4 w-4" />
          العودة للطلبات
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {/* Mark as Paid — cash orders with pending payment only */}
          {canMarkAsPaid && (
            <Button
              variant="outline"
              size="sm"
              onClick={markAsPaid}
              disabled={isMarkingPaid}
              className="gap-2 border-success text-success hover:bg-success/10 hover:text-success"
            >
              {isMarkingPaid ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <CheckCircle className="h-4 w-4" />
              )}
              تأكيد الدفع
            </Button>
          )}

          {/* Order status dropdown */}
          <Select
            value={order.status}
            onValueChange={(val) => updateStatus(val as OrderStatus)}
            disabled={isUpdatingStatus}
          >
            <SelectTrigger className="w-44 h-9 text-sm">
              {isUpdatingStatus ? (
                <span className="flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  جاري التحديث...
                </span>
              ) : (
                <SelectValue placeholder="تغيير الحالة" />
              )}
            </SelectTrigger>
            <SelectContent>
              {ORDER_STATUSES.map((s) => (
                <SelectItem key={s.value} value={s.value}>
                  {s.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Order Summary */}
      <OrderSummaryCard order={order} />

      {/* Customer + Shipping — two-column on large screens */}
      <div className="grid gap-6 lg:grid-cols-2">
        <OrderCustomerCard customer={order.customer} />
        <OrderShippingCard order={order} />
      </div>

      {/* Products Table */}
      {order.items && order.items.length > 0 ? (
        <OrderItemsTable items={order.items} />
      ) : (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={ShoppingBag}
            title="لا توجد منتجات"
            description="لم يتم إضافة أي منتجات لهذا الطلب"
          />
        </div>
      )}
    </div>
  );
}
