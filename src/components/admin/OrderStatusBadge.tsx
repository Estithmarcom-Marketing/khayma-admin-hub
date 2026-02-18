import { cn } from '@/lib/utils';
import { OrderStatus } from '@/types';

interface OrderStatusBadgeProps {
  status: OrderStatus;
}

const statusConfig: Record<OrderStatus, { label: string; className: string }> = {
  pending: {
    label: 'قيد الانتظار',
    className: 'bg-warning/20 text-warning border-warning/30',
  },
  processing: {
    label: 'قيد المعالجة',
    className: 'bg-primary/20 text-primary border-primary/30',
  },
  shipped: {
    label: 'تم الشحن',
    className: 'bg-chart-3/20 text-chart-3 border-chart-3/30',
  },
  delivered: {
    label: 'تم التسليم',
    className: 'bg-success/20 text-success border-success/30',
  },
  canceled: {
    label: 'ملغي',
    className: 'bg-destructive/20 text-destructive border-destructive/30',
  },
};

export function OrderStatusBadge({ status }: OrderStatusBadgeProps) {
  const config = statusConfig[status];

  if (!config) {
    return (
      <span className="inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium bg-muted text-muted-foreground border-muted">
        {status}
      </span>
    );
  }

  return (
    <span className={cn('inline-flex items-center rounded-full border px-3 py-1 text-xs font-medium', config.className)}>
      {config.label}
    </span>
  );
}
