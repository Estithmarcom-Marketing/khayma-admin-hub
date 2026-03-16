import { useNavigate } from 'react-router-dom';
import { OrderCustomer } from '@/types/order';
import { Button } from '@/components/ui/button';
import { User, Mail, Phone, ExternalLink } from 'lucide-react';

interface OrderCustomerCardProps {
  customer: OrderCustomer;
}

export function OrderCustomerCard({ customer }: OrderCustomerCardProps) {
  const navigate = useNavigate();

  const initials = customer.name
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-4">
      <h3 className="text-base font-semibold">معلومات العميل</h3>

      {/* Avatar + Name */}
      <div className="flex items-center gap-4">
        {customer.image ? (
          <img
            src={customer.image}
            alt={customer.name}
            className="h-14 w-14 rounded-full object-cover border border-border"
          />
        ) : (
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-primary-foreground font-semibold text-lg select-none">
            {initials}
          </div>
        )}
        <div>
          <p className="font-semibold text-lg">{customer.name}</p>
          <p className="text-sm text-muted-foreground">#{customer.id}</p>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-3">
        <div className="flex items-center gap-3 text-sm">
          <Mail className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-muted-foreground">البريد الإلكتروني:</span>
          <span className="font-medium truncate">{customer.email}</span>
        </div>
        {customer.phone && (
          <div className="flex items-center gap-3 text-sm">
            <Phone className="h-4 w-4 text-muted-foreground shrink-0" />
            <span className="text-muted-foreground">الهاتف:</span>
            <span className="font-medium" dir="ltr">{customer.phone}</span>
          </div>
        )}
        <div className="flex items-center gap-3 text-sm">
          <User className="h-4 w-4 text-muted-foreground shrink-0" />
          <span className="text-muted-foreground">تاريخ التسجيل:</span>
          <span className="font-medium">
            {new Date(customer.created_at).toLocaleDateString('ar-SA')}
          </span>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="w-full gap-2"
        onClick={() => navigate(`/customers/${customer.id}`)}
      >
        <ExternalLink className="h-3.5 w-3.5" />
        عرض الملف الشخصي
      </Button>
    </div>
  );
}
