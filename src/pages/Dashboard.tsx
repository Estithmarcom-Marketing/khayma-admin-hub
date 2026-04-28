import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useLayout } from "@/contexts/LayoutContext";
import { StatsCard } from "@/components/admin/StatsCard";
import { RecentOrdersTable } from "@/components/admin/RecentOrdersTable";
import { SalesChart } from "@/components/admin/SalesChart";
import { TrendStats, SimpleStats } from "@/types/stats";
import { AdminOrder } from "@/types/order";
import { statsService } from "@/services/statsService";
import { orderService } from "@/services/orderService";
import { useToast } from "@/hooks/use-toast";
import { ShoppingCart, DollarSign, Package, Users, Clock } from "lucide-react";

interface DashboardStats {
  orders: TrendStats | null;
  revenue: TrendStats | null;
  products: SimpleStats | null;
  customers: TrendStats | null;
  pendingOrders: SimpleStats | null;
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    orders: null,
    revenue: null,
    products: null,
    customers: null,
    pendingOrders: null,
  });
  const [isStatsLoading, setIsStatsLoading] = useState(true);
  const [salesChartData, setSalesChartData] = useState<
    { month: string; sales: number }[]
  >([]);
  const [isChartLoading, setIsChartLoading] = useState(true);
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [isOrdersLoading, setIsOrdersLoading] = useState(true);
  const navigate = useNavigate();
  const { toast } = useToast();
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("لوحة التحكم");
  }, [setPageTitle]);

  const fetchStats = useCallback(async () => {
    setIsStatsLoading(true);
    try {
      const [orders, revenue, products, customers, pendingOrders, salesChart] =
        await Promise.all([
          statsService.getOrdersStats(),
          statsService.getRevenueStats(),
          statsService.getProductsStats(),
          statsService.getCustomersStats(),
          statsService.getPendingOrdersStats(),
          statsService.getSalesChartData(),
        ]);
      setStats({ orders, revenue, products, customers, pendingOrders });
      setSalesChartData(salesChart);
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل في تحميل الإحصائيات";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsStatsLoading(false);
      setIsChartLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  useEffect(() => {
    const fetchRecentOrders = async () => {
      setIsOrdersLoading(true);
      try {
        const response = await orderService.getAll({ per_page: 5 });
        setRecentOrders(response.orders || []);
      } catch (err) {
        const errorMessage =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "فشل في تحميل الطلبات";
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsOrdersLoading(false);
      }
    };

    fetchRecentOrders();
  }, [toast]);

  return (
    <div className="animate-fade-in space-y-6">
      {/* Stats Grid */}
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5">
        <StatsCard
          title="إجمالي الطلبات"
          value={isStatsLoading ? "—" : (stats.orders?.total ?? "—")}
          icon={ShoppingCart}
          variant="primary"
          trend={
            stats.orders
              ? {
                  value: stats.orders.percentage_change,
                  isPositive: stats.orders.trend === "up",
                }
              : undefined
          }
        />
        <StatsCard
          title="إجمالي الإيرادات"
          value={
            isStatsLoading
              ? "—"
              : `${(stats.revenue?.total ?? 0).toLocaleString("ar-SA")} ر.س`
          }
          icon={DollarSign}
          variant="success"
          trend={
            stats.revenue
              ? {
                  value: stats.revenue.percentage_change,
                  isPositive: stats.revenue.trend === "up",
                }
              : undefined
          }
        />
        <StatsCard
          title="المنتجات"
          value={isStatsLoading ? "—" : (stats.products?.total ?? "—")}
          icon={Package}
          variant="default"
        />
        <StatsCard
          title="العملاء"
          value={isStatsLoading ? "—" : (stats.customers?.total ?? "—")}
          icon={Users}
          variant="default"
          trend={
            stats.customers
              ? {
                  value: stats.customers.percentage_change,
                  isPositive: stats.customers.trend === "up",
                }
              : undefined
          }
        />
        <StatsCard
          title="طلبات معلقة"
          value={isStatsLoading ? "—" : (stats.pendingOrders?.total ?? "—")}
          icon={Clock}
          variant="warning"
        />
      </div>

      {/* Charts and Tables */}
      <div className="grid gap-6 lg:grid-cols-2">
        <SalesChart data={salesChartData} isLoading={isChartLoading} />
        <RecentOrdersTable
          orders={recentOrders}
          isLoading={isOrdersLoading}
          onViewOrder={(order) => navigate(`/orders/${order.id}`)}
        />
      </div>
    </div>
  );
}
