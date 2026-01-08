import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockPromoCodes } from '@/data/mockData';
import { PromoCode } from '@/types';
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
import { Pagination } from '@/components/admin/Pagination';
import { ExcelActions } from '@/components/admin/ExcelActions';
import { usePagination } from '@/hooks/usePagination';
import { Plus, Search, Edit, Trash2, Ticket, CheckCircle, XCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function PromoCodes() {
  const [searchQuery, setSearchQuery] = useState('');
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>(mockPromoCodes);

  const filteredCodes = promoCodes.filter((code) =>
    code.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredCodes, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  const handleImport = (data: Record<string, unknown>[]) => {
    const newCodes: PromoCode[] = data.map((item, index) => ({
      id: promoCodes.length + index + 1,
      code: String(item['الكود'] || ''),
      value: Number(item['القيمة'] || 0),
      is_percentage: item['نسبة مئوية'] === 'نعم',
      expires_at: String(item['تاريخ الانتهاء'] || ''),
      is_active: item['مفعل'] === 'نعم',
      usage_limit: Number(item['حد الاستخدام'] || 0),
      times_used: Number(item['مرات الاستخدام'] || 0),
    }));
    setPromoCodes([...promoCodes, ...newCodes]);
  };

  const exportColumns = [
    { key: 'id' as keyof PromoCode, header: 'الرقم' },
    { key: 'code' as keyof PromoCode, header: 'الكود' },
    { key: 'value' as keyof PromoCode, header: 'القيمة' },
    { key: 'is_percentage' as keyof PromoCode, header: 'نسبة مئوية' },
    { key: 'expires_at' as keyof PromoCode, header: 'تاريخ الانتهاء' },
    { key: 'is_active' as keyof PromoCode, header: 'مفعل' },
    { key: 'usage_limit' as keyof PromoCode, header: 'حد الاستخدام' },
    { key: 'times_used' as keyof PromoCode, header: 'مرات الاستخدام' },
  ];

  const isExpired = (date: string) => new Date(date) < new Date();

  return (
    <AdminLayout title="أكواد الخصم">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن كود خصم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2">
            <ExcelActions
              data={promoCodes as unknown as Record<string, unknown>[]}
              columns={exportColumns}
              filename="أكواد_الخصم"
              onImport={handleImport}
            />
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة كود خصم
            </Button>
          </div>
        </div>

        {/* Promo Codes Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">الكود</TableHead>
                <TableHead className="text-right">القيمة</TableHead>
                <TableHead className="text-right">تاريخ الانتهاء</TableHead>
                <TableHead className="text-right">الاستخدام</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((code) => (
                <TableRow key={code.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Ticket className="h-5 w-5" />
                      </div>
                      <span className="font-mono font-semibold">{code.code}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span className="font-medium text-primary">
                      {code.is_percentage ? `${code.value}%` : `${code.value} ر.س`}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className={cn(
                      isExpired(code.expires_at) ? 'text-destructive' : 'text-muted-foreground'
                    )}>
                      {new Date(code.expires_at).toLocaleDateString('ar-SA')}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="text-muted-foreground">
                      {code.times_used} / {code.usage_limit}
                    </span>
                  </TableCell>
                  <TableCell>
                    {code.is_active && !isExpired(code.expires_at) ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                        <CheckCircle className="h-3 w-3" />
                        مفعل
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive">
                        <XCircle className="h-3 w-3" />
                        {isExpired(code.expires_at) ? 'منتهي' : 'معطل'}
                      </span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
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
