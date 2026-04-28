import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Pagination } from '@/components/admin/Pagination';
import { ProductReminder } from '@/types/productReminder';
import { productReminderService } from '@/services/productReminderService';
import { PaginationMeta } from '@/types/pagination';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Eye } from 'lucide-react';
import { useLayout } from '@/contexts/LayoutContext';

export default function ProductReminders() {
  const [items, setItems] = useState<ProductReminder[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("طلبات توفير المنتجات");
  }, [setPageTitle]);
  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const { toast } = useToast();
  const navigate = useNavigate();

  const fetchReminders = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await productReminderService.getAll({ page });
        setItems(response.data);
        setPaginationMeta(response.meta);
      } catch (err) {
        const msg =
          (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
          'فشل في تحميل طلبات توفير المنتجات';
        setError(msg);
        toast({ title: 'خطأ', description: msg, variant: 'destructive' });
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    fetchReminders(1);
  }, [fetchReminders]);

  return (
      <div className="animate-fade-in space-y-6">
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">المنتج</TableHead>
                <TableHead className="text-right">SKU</TableHead>
                <TableHead className="text-right">اللون</TableHead>
                <TableHead className="text-right">المقاس</TableHead>
                <TableHead className="text-right">الكمية المتوفرة</TableHead>
                <TableHead className="text-right">عدد التذكيرات</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    {Array.from({ length: 7 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-24" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : items.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="py-12 text-center text-muted-foreground">
                    لا توجد تذكيرات
                  </TableCell>
                </TableRow>
              ) : (
                items.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="font-medium">{item.product?.name_ar ?? '—'}</TableCell>
                    <TableCell className="text-muted-foreground">{item.sku}</TableCell>
                    <TableCell>{item.color?.name_ar ?? '—'}</TableCell>
                    <TableCell>{item.size?.name_ar ?? '—'}</TableCell>
                    <TableCell>{item.stock_quantity.toLocaleString('ar-SA')}</TableCell>
                    <TableCell>
                      <span className="font-semibold text-primary">
                        {item.reminders_count.toLocaleString('ar-SA')}
                      </span>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => item.product && navigate(`/products/${item.product.id}`)}
                        disabled={!item.product}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>

          {!isLoading && !error && (
            <Pagination
              currentPage={paginationMeta.current_page}
              totalPages={paginationMeta.last_page}
              onPageChange={(page) => fetchReminders(page)}
              totalItems={paginationMeta.total}
              itemsPerPage={paginationMeta.per_page}
            />
          )}
        </div>
      </div>
  );
}
