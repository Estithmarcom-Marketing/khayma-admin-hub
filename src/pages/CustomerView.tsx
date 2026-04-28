import { useParams, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { LoadingState } from '@/components/ui/loading-state';
import { CustomerDetailsCard } from '@/components/admin/customers/CustomerDetailsCard';
import { CustomerOrdersTable } from '@/components/admin/customers/CustomerOrdersTable';
import { useCustomerData } from '@/hooks/customers/useCustomerData';
import { ArrowRight } from 'lucide-react';
import { useLayout } from '@/contexts/LayoutContext';
import { useEffect } from 'react';

export default function CustomerView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const customerId = id ? Number(id) : undefined;

  const { customer, isLoading } = useCustomerData(customerId);
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("تفاصيل العميل");
  }, [setPageTitle]);

  if (isLoading) {
    return (
        <LoadingState />
    );
  }

  if (!customer) {
    return null;
  }

  return (
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate('/customers')}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للعملاء
          </Button>
        </div>

        {/* Customer Details */}
        <CustomerDetailsCard customer={customer} />

        {/* Orders Section */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">
            الطلبات ({customer.orders?.length ?? 0})
          </h2>
          <div className="rounded-xl border border-border bg-card">
            <CustomerOrdersTable orders={customer.orders || []} />
          </div>
        </div>
      </div>
  );
}
