import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { StatsCard } from '@/components/admin/StatsCard';
import { RecentOrdersTable } from '@/components/admin/RecentOrdersTable';
import { SalesChart } from '@/components/admin/SalesChart';
import { mockDashboardStats } from '@/data/mockData';
import { AdminOrder } from '@/types/order';
import { orderService } from '@/services/orderService';
import { useToast } from '@/hooks/use-toast';
import { ShoppingCart, DollarSign, Package, Users, Clock } from 'lucide-react';

export default function Dashboard() {
  const stats = mockDashboardStats;
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    const fetchRecentOrders = async () => {
      setIsOrdersLoading(true);
      try {
        const response = await orderService.getAll({ per_page: 5 });
        setRecentOrders(response.orders || []);
      } catch (err) {
        const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'فشل في تحميل الطلبات';
        toast({ title: 'خطأ', description: errorMessage, variant: 'destructive' });
      } finally {
        setIsOrdersLoading(false);
      }
    };

    fetchRecentOrders();
  }, [toast]);

  return (
    <AdminLayout title="لوحة التحكم">
      <div className="animate-fade-in space-y-6">
        {/* Stats Grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
          <StatsCard
            title="إجمالي الطلبات"
            value={stats.totalOrders}
            icon={ShoppingCart}
            variant="primary"
            trend={{ value: 12, isPositive: true }}
          />
          <StatsCard
            title="إجمالي الإيرادات"
            value={`${stats.totalRevenue.toLocaleString('ar-SA')} ر.س`}
            icon={DollarSign}
            variant="success"
            trend={{ value: 8, isPositive: true }}
          />
          <StatsCard
            title="المنتجات"
            value={stats.totalProducts}
            icon={Package}
            variant="default"
          />
          <StatsCard
            title="العملاء"
            value={stats.totalCustomers}
            icon={Users}
            variant="default"
            trend={{ value: 5, isPositive: true }}
          />
          <StatsCard
            title="طلبات معلقة"
            value={stats.pendingOrders}
            icon={Clock}
            variant="warning"
          />
        </div>

        {/* Charts and Tables */}
        <div className="grid gap-6 lg:grid-cols-2">
          <SalesChart data={stats.monthlySales} />
          <RecentOrdersTable orders={recentOrders} isLoading={isOrdersLoading} onViewOrder={(order) => navigate(`/orders/${order.id}`)} />
        </div>
      </div>
    </AdminLayout>
  );
}
