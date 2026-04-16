import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdminOrder, OrderStatus, PaymentStatus, OrderFilters } from '@/types/order';
import { orderService } from '@/services/orderService';
import { PaginationMeta } from '@/types/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { OrdersTable } from '@/components/admin/orders/OrdersTable';
import { Pagination } from '@/components/admin/Pagination';
import { useToast } from '@/hooks/use-toast';
import { Search } from 'lucide-react';
import { ExportExcelButton } from '@/components/admin/ExportExcelButton';

const orderStatusOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'processing', label: 'قيد المعالجة' },
  { value: 'shipped', label: 'تم الشحن' },
  { value: 'delivered', label: 'تم التسليم' },
  { value: 'canceled', label: 'ملغي' },
];

const paymentStatusOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'جميع حالات الدفع' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'completed', label: 'مكتمل' },
  { value: 'failed', label: 'فشل' },
];

const deliveredOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'الكل' },
  { value: '1', label: 'تم التوصيل' },
  { value: '0', label: 'لم يتم التوصيل' },
];

export default function Orders() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [selectedPaymentStatus, setSelectedPaymentStatus] = useState<string>('all');
  const [selectedDelivered, setSelectedDelivered] = useState<string>('all');
  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const [isExporting, setIsExporting] = useState(false);

  const navigate = useNavigate();
  const { toast } = useToast();

  const handleExportExcel = async () => {
    setIsExporting(true);
    try {
      const blob = await orderService.exportExcel();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'orders.xlsx');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      toast({ title: 'تم التصدير بنجاح', description: 'تم تحميل ملف Excel' });
    } catch {
      toast({ title: 'خطأ', description: 'فشل في تصدير الطلبات', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleSearch = () => {
    setAppliedSearch(searchQuery);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const fetchOrders = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const filters: OrderFilters = { page };

        if (appliedSearch) {
          filters.search = appliedSearch;
        }
        if (selectedStatus !== 'all') {
          filters.order_status = selectedStatus as OrderStatus;
        }
        if (selectedPaymentStatus !== 'all') {
          filters.payment_status = selectedPaymentStatus as PaymentStatus;
        }
        if (selectedDelivered !== 'all') {
          filters.is_delivered = selectedDelivered === '1';
        }

        const response = await orderService.getAll(filters);

        if (response?.orders && Array.isArray(response.orders)) {
          setOrders(response.orders);
          setPaginationMeta(response.meta);
        } else {
          setOrders([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || 'فشل في تحميل الطلبات';
        setError(errorMessage);
        setOrders([]);
        toast({
          title: 'خطأ',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast, appliedSearch, selectedStatus, selectedPaymentStatus, selectedDelivered],
  );

  useEffect(() => {
    fetchOrders(1);
  }, [fetchOrders]);

  const handlePageChange = (page: number) => {
    fetchOrders(page);
  };

  const hasActiveFilters =
    appliedSearch ||
    selectedStatus !== 'all' ||
    selectedPaymentStatus !== 'all' ||
    selectedDelivered !== 'all';

  return (
    <AdminLayout title="الطلبات">
      <div className="animate-fade-in space-y-6">
        {/* Header: Search + Filters + Export */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 max-w-sm gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث في الطلبات..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="pr-10"
                disabled={isLoading}
              />
            </div>
            <Button onClick={handleSearch} disabled={isLoading}>
              بحث
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع الحالات" />
              </SelectTrigger>
              <SelectContent>
                {orderStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedPaymentStatus}
              onValueChange={setSelectedPaymentStatus}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع حالات الدفع" />
              </SelectTrigger>
              <SelectContent>
                {paymentStatusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select
              value={selectedDelivered}
              onValueChange={setSelectedDelivered}
            >
              <SelectTrigger className="w-48">
                <SelectValue placeholder="حالة التوصيل" />
              </SelectTrigger>
              <SelectContent>
                {deliveredOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            <ExportExcelButton
              onClick={handleExportExcel}
              disabled={isLoading}
              isLoading={isExporting}
            />
          </div>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchOrders(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Orders Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {orders.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا يوجد طلبات"
                description={
                  hasActiveFilters
                    ? 'لم يتم العثور على نتائج مطابقة للبحث أو الفلتر'
                    : 'لا يوجد طلبات حالياً'
                }
              />
            ) : (
              <>
                <OrdersTable
                  orders={orders}
                  onViewOrder={(order) => navigate(`/orders/${order.id}`)}
                />
                <Pagination
                  currentPage={paginationMeta.current_page}
                  totalPages={paginationMeta.last_page}
                  onPageChange={handlePageChange}
                  totalItems={paginationMeta.total}
                  itemsPerPage={paginationMeta.per_page}
                />
              </>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
