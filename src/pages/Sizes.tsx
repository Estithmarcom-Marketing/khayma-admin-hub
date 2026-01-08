import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockSizes } from '@/data/mockData';
import { Size } from '@/types';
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
import { Plus, Search, Edit, Trash2, Ruler } from 'lucide-react';

export default function Sizes() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sizes, setSizes] = useState<Size[]>(mockSizes);

  const filteredSizes = sizes.filter((size) =>
    size.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    size.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredSizes, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  const handleImport = (data: Record<string, unknown>[]) => {
    const newSizes: Size[] = data.map((item, index) => ({
      id: sizes.length + index + 1,
      name_ar: String(item['الاسم بالعربية'] || ''),
      name_en: String(item['الاسم بالإنجليزية'] || ''),
    }));
    setSizes([...sizes, ...newSizes]);
  };

  const exportColumns = [
    { key: 'id' as keyof Size, header: 'الرقم' },
    { key: 'name_ar' as keyof Size, header: 'الاسم بالعربية' },
    { key: 'name_en' as keyof Size, header: 'الاسم بالإنجليزية' },
  ];

  return (
    <AdminLayout title="المقاسات">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن مقاس..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2">
            <ExcelActions
              data={sizes as unknown as Record<string, unknown>[]}
              columns={exportColumns}
              filename="المقاسات"
              onImport={handleImport}
            />
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة مقاس
            </Button>
          </div>
        </div>

        {/* Sizes Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">المقاس</TableHead>
                <TableHead className="text-right">الاسم بالإنجليزية</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((size) => (
                <TableRow key={size.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <Ruler className="h-5 w-5" />
                      </div>
                      <span className="font-medium">{size.name_ar}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{size.name_en}</TableCell>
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
