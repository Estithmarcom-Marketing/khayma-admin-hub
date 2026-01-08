import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockOrders } from '@/data/mockData';
import { Order } from '@/types';
import { OrderStatusBadge } from '@/components/admin/OrderStatusBadge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pagination } from '@/components/admin/Pagination';
import { ExcelActions } from '@/components/admin/ExcelActions';
import { usePagination } from '@/hooks/usePagination';
import { Search, Eye } from 'lucide-react';

const statusOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'processing', label: 'قيد المعالجة' },
  { value: 'shipped', label: 'تم الشحن' },
  { value: 'delivered', label: 'تم التسليم' },
  { value: 'cancelled', label: 'ملغي' },
];

export default function Orders() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [orders, setOrders] = useState<Order[]>(mockOrders);

  const filteredOrders = orders.filter((order) => {
    const matchesSearch = 
      order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.user?.name.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = selectedStatus === 'all' || order.status === selectedStatus;
    return matchesSearch && matchesStatus;
  });

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredOrders, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery, selectedStatus]);

  const handleImport = (data: Record<string, unknown>[]) => {
    const newOrders: Order[] = data.map((item) => ({
      id: String(item['رقم الطلب'] || ''),
      user_id: Number(item['رقم العميل'] || 0),
      address_id: 1,
      payment_gateway_id: 1,
      delivery_method_id: 1,
      total_price: Number(item['الإجمالي'] || 0),
      subtotal_price: Number(item['المبلغ الفرعي'] || 0),
      shipping_cost: Number(item['الشحن'] || 0),
      tax_amount: Number(item['الضريبة'] || 0),
      discount_amount: 0,
      promo_code: null,
      status: (item['الحالة'] as Order['status']) || 'pending',
      created_at: String(item['التاريخ'] || new Date().toISOString()),
      updated_at: new Date().toISOString(),
    }));
    setOrders([...orders, ...newOrders]);
  };

  const exportColumns = [
    { key: 'id' as keyof Order, header: 'رقم الطلب' },
    { key: 'user_id' as keyof Order, header: 'رقم العميل' },
    { key: 'subtotal_price' as keyof Order, header: 'المبلغ الفرعي' },
    { key: 'shipping_cost' as keyof Order, header: 'الشحن' },
    { key: 'tax_amount' as keyof Order, header: 'الضريبة' },
    { key: 'total_price' as keyof Order, header: 'الإجمالي' },
    { key: 'status' as keyof Order, header: 'الحالة' },
    { key: 'created_at' as keyof Order, header: 'التاريخ' },
  ];

  return (
    <AdminLayout title="الطلبات">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث برقم الطلب أو اسم العميل..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={selectedStatus} onValueChange={setSelectedStatus}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع الحالات" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <ExcelActions
            data={orders as unknown as Record<string, unknown>[]}
            columns={exportColumns}
            filename="الطلبات"
            onImport={handleImport}
          />
        </div>

        {/* Orders Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">رقم الطلب</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">المبلغ الفرعي</TableHead>
                <TableHead className="text-right">الشحن</TableHead>
                <TableHead className="text-right">الإجمالي</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((order) => (
                <TableRow key={order.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell className="font-medium">{order.id}</TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{order.user?.name}</p>
                      <p className="text-sm text-muted-foreground">{order.user?.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>{order.subtotal_price.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell>{order.shipping_cost.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell className="font-semibold">{order.total_price.toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(order.created_at).toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    <Button variant="ghost" size="icon" className="h-8 w-8">
                      <Eye className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={setCurrentPage}
            totalItems={totalItems}
            itemsPerPage={itemsPerPage}
          />
        </div>
      </div>
    </AdminLayout>
  );
}
