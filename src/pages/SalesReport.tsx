import { useState, useEffect, useMemo } from 'react';
import { StatsCard } from '@/components/admin/StatsCard';
import { Pagination } from '@/components/admin/Pagination';
import { SalesReportItem, ReportPeriod } from '@/types/report';
import { reportService } from '@/services/reportService';
import { usePagination } from '@/hooks/usePagination';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { DollarSign, ShoppingCart, Package } from 'lucide-react';
import { useLayout } from '@/contexts/LayoutContext';

const periodOptions: { value: ReportPeriod; label: string }[] = [
  { value: 'day', label: 'يومي' },
  { value: 'month', label: 'شهري' },
  { value: 'year', label: 'سنوي' },
];

export default function SalesReport() {
  const [period, setPeriod] = useState<ReportPeriod>('month');
  const [data, setData] = useState<SalesReportItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();
  const { setPageTitle } = useLayout();
  
    useEffect(() => {
      setPageTitle("تقرير المبيعات");
    }, [setPageTitle]);

  const { currentPage, totalPages, paginatedItems, setCurrentPage, totalItems, itemsPerPage } =
    usePagination(data, { itemsPerPage: 10 });

  const totals = useMemo(
    () => ({
      revenue: data.reduce((sum, item) => sum + item.total_revenue, 0),
      orders: data.reduce((sum, item) => sum + item.orders_count, 0),
      products: data.reduce((sum, item) => sum + item.products_count, 0),
    }),
    [data]
  );

  useEffect(() => {
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const result = await reportService.getSalesByDate(period);
        setData(result);
        setCurrentPage(1);
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'فشل في تحميل تقرير المبيعات';
        toast({ title: 'خطأ', description: msg, variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, [period, toast, setCurrentPage]);

  const handlePeriodChange = (value: string) => {
    setPeriod(value as ReportPeriod);
  };

  return (
      <div className="animate-fade-in space-y-6">
        {/* Period Selector */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-foreground">تجميع حسب:</span>
          <Select value={period} onValueChange={handlePeriodChange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {periodOptions.map((opt) => (
                <SelectItem key={opt.value} value={opt.value}>
                  {opt.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 sm:grid-cols-3">
          <StatsCard
            title="إجمالي الإيرادات"
            value={isLoading ? '—' : `${totals.revenue.toLocaleString('ar-SA')} ر.س`}
            icon={DollarSign}
            variant="success"
          />
          <StatsCard
            title="إجمالي الطلبات"
            value={isLoading ? '—' : totals.orders}
            icon={ShoppingCart}
            variant="primary"
          />
          <StatsCard
            title="إجمالي المنتجات"
            value={isLoading ? '—' : totals.products}
            icon={Package}
            variant="default"
          />
        </div>

        {/* Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">الفترة</TableHead>
                <TableHead className="text-right">الإيرادات</TableHead>
                <TableHead className="text-right">عدد الطلبات</TableHead>
                <TableHead className="text-right">عدد المنتجات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 4 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : paginatedItems.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="py-12 text-center text-muted-foreground">
                    لا توجد بيانات للفترة المحددة
                  </TableCell>
                </TableRow>
              ) : (
                paginatedItems.map((item) => (
                  <TableRow key={item.period}>
                    <TableCell className="font-medium">{item.period}</TableCell>
                    <TableCell>{item.total_revenue.toLocaleString('ar-SA')} ر.س</TableCell>
                    <TableCell>{item.orders_count.toLocaleString('ar-SA')}</TableCell>
                    <TableCell>{item.products_count.toLocaleString('ar-SA')}</TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {!isLoading && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
            />
          )}
        </div>
      </div>
  );
}
