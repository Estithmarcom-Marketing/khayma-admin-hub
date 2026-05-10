import { AdminOrder, PaymentStatus } from '@/types/order';
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge';
import { cn } from '@/lib/utils';
import { Receipt, Calendar, Tag, CheckCircle2 } from 'lucide-react';

const paymentStatusConfig: Record<
  PaymentStatus,
  { label: string; className: string }
> = {
  pending: {
    label: 'دفع معلق',
    className: 'bg-warning/20 text-warning border-warning/30',
  },
  completed: {
    label: 'تم الدفع',
    className: 'bg-success/20 text-success border-success/30',
  },
  failed: {
    label: 'فشل الدفع',
    className: 'bg-destructive/20 text-destructive border-destructive/30',
  },
};

interface OrderSummaryCardProps {
  order: AdminOrder;
}

interface FinancialRowProps {
  label: string;
  value: string;
  isTotal?: boolean;
}

function FinancialRow({ label, value, isTotal }: FinancialRowProps) {
  return (
    <div
      className={`flex items-center justify-between py-2 ${
        isTotal
          ? 'border-t border-border pt-3 mt-1'
          : 'border-b border-border/50'
      }`}
    >
      <span
        className={
          isTotal
            ? 'text-base font-semibold'
            : 'text-sm text-muted-foreground'
        }
      >
        {label}
      </span>
      <span className={isTotal ? 'text-xl font-bold text-primary' : 'text-sm font-medium'}>
        {value}
      </span>
    </div>
  );
}

export function OrderSummaryCard({ order }: OrderSummaryCardProps) {
  const formatCurrency = (amount: number | string) =>
    `${Number(amount).toLocaleString('ar-SA')} ر.س`;

  const paymentStatus: PaymentStatus | null =
    order.payment_status ?? order.payments?.[0]?.status ?? null;

  return (
    <div className="rounded-xl border border-border bg-card p-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-muted-foreground text-sm">
            <Receipt className="h-4 w-4" />
            <span>رقم الطلب</span>
          </div>
          <h2 className="text-2xl font-bold">#{order.id}</h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <OrderStatusBadge status={order.status} />
          {paymentStatus && (() => {
            const cfg = paymentStatusConfig[paymentStatus];
            return cfg ? (
              <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium', cfg.className)}>
                {cfg.label}
              </span>
            ) : null;
          })()}
        </div>
      </div>

      {/* Dates */}
      <div className="flex flex-wrap gap-4 mb-6">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Calendar className="h-4 w-4" />
          <span>تاريخ الطلب:</span>
          <span className="font-medium text-foreground">
            {new Date(order.created_at).toLocaleDateString('ar-SA', {
              year: 'numeric',
              month: 'long',
              day: 'numeric',
            })}
          </span>
        </div>
        {order.delivered_at && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <CheckCircle2 className="h-4 w-4 text-success" />
            <span>تاريخ التسليم:</span>
            <span className="font-medium text-foreground">
              {new Date(order.delivered_at).toLocaleDateString('ar-SA', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </span>
          </div>
        )}
      </div>

      {/* Financial Summary */}
      <div className="space-y-0.5">
        <FinancialRow label="المبلغ الفرعي" value={formatCurrency(order.subtotal)} />
        <FinancialRow label="الشحن" value={formatCurrency(order.shipping)} />
        {order.total_discount > 0 && (
          <FinancialRow label="الخصم" value={`- ${formatCurrency(order.total_discount)}`} />
        )}
        {order.tax > 0 && (
          <FinancialRow label="الضريبة" value={formatCurrency(order.tax)} />
        )}
        <FinancialRow label="الإجمالي" value={formatCurrency(order.total)} isTotal />
      </div>

      {/* Promo Code */}
      {order.promo_code && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-success/10 border border-success/20 px-3 py-2">
          <Tag className="h-4 w-4 text-success" />
          <span className="text-sm text-muted-foreground">كود الخصم:</span>
          <span className="text-sm font-semibold text-success">{order.promo_code}</span>
        </div>
      )}
    </div>
  );
}
