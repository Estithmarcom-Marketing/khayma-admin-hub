import { CustomerWithOrders } from '@/types/customer';
import { User, Mail, Phone, ShoppingCart, Calendar } from 'lucide-react';

interface CustomerDetailsCardProps {
  customer: CustomerWithOrders;
}

export function CustomerDetailsCard({ customer }: CustomerDetailsCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-6">
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Avatar Section */}
        <div className="lg:col-span-1 flex flex-col items-center gap-4">
          {customer.image ? (
            <img
              src={customer.image}
              alt={customer.name}
              className="h-32 w-32 rounded-full object-cover border border-border"
            />
          ) : (
            <div className="flex h-32 w-32 items-center justify-center rounded-full bg-primary text-primary-foreground">
              <User className="h-16 w-16" />
            </div>
          )}
          <h2 className="text-xl font-semibold">{customer.name}</h2>
        </div>

        {/* Details Section */}
        <div className="lg:col-span-2 grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">البريد الإلكتروني</h3>
            <p className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-muted-foreground" />
              {customer.email}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">رقم الهاتف</h3>
            <p className="flex items-center gap-2" dir="ltr">
              <Phone className="h-4 w-4 text-muted-foreground" />
              {customer.phone || '-'}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">عدد الطلبات</h3>
            <p className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-muted-foreground" />
              {customer.orders_count ?? customer.orders?.length ?? 0}
            </p>
          </div>
          <div>
            <h3 className="text-sm font-medium text-muted-foreground mb-1">تاريخ التسجيل</h3>
            <p className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              {new Date(customer.created_at).toLocaleDateString('ar-SA')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
