import type { ReactNode } from 'react';
import { AdminOrder } from '@/types/order';
import { MapPin, Truck, CreditCard, Phone, FileText } from 'lucide-react';

interface OrderShippingCardProps {
  order: AdminOrder;
}

interface DetailRowProps {
  icon: ReactNode;
  label: string;
  value: string;
  dir?: 'ltr' | 'rtl';
}

function DetailRow({ icon, label, value, dir }: DetailRowProps) {
  return (
    <div className="flex items-start gap-3 text-sm">
      <span className="text-muted-foreground mt-0.5 shrink-0">{icon}</span>
      <div className="flex-1 min-w-0">
        <p className="text-muted-foreground mb-0.5">{label}</p>
        <p className="font-medium" dir={dir}>
          {value}
        </p>
      </div>
    </div>
  );
}

export function OrderShippingCard({ order }: OrderShippingCardProps) {
  const hasAddress = order.address || order.address_details;

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <h3 className="text-base font-semibold">معلومات الشحن والدفع</h3>

      <div className="space-y-4">
        {/* Address */}
        {hasAddress ? (
          <DetailRow
            icon={<MapPin className="h-4 w-4" />}
            label="العنوان"
            value={
              order.address
                ? `${order.address.name}: ${order.address.value}`
                : order.address_details || '—'
            }
          />
        ) : (
          <DetailRow
            icon={<MapPin className="h-4 w-4" />}
            label="العنوان"
            value="لا يوجد عنوان مسجل"
          />
        )}

        {/* Address details (additional notes) */}
        {order.address && order.address_details && (
          <DetailRow
            icon={<FileText className="h-4 w-4" />}
            label="تفاصيل إضافية"
            value={order.address_details}
          />
        )}

        {/* Phone */}
        {order.phone && (
          <DetailRow
            icon={<Phone className="h-4 w-4" />}
            label="رقم الهاتف"
            value={order.phone}
            dir="ltr"
          />
        )}

        {/* Delivery method */}
        <DetailRow
          icon={<Truck className="h-4 w-4" />}
          label="طريقة التوصيل"
          value={order.delivery_method?.name_ar || 'غير محددة'}
        />

        {/* Payment method */}
        <DetailRow
          icon={<CreditCard className="h-4 w-4" />}
          label="طريقة الدفع"
          value={order.payment_method?.name_ar || 'غير محددة'}
        />
      </div>
    </div>
  );
}
