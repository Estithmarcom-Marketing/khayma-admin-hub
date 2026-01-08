import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockCategories } from '@/data/mockData';
import { Category } from '@/types';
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
import { Plus, Search, Edit, Trash2, FolderTree } from 'lucide-react';

export default function Categories() {
  const [searchQuery, setSearchQuery] = useState('');
  const [categories, setCategories] = useState<Category[]>(mockCategories);

  const filteredCategories = categories.filter((category) =>
    category.name_ar.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredCategories, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  const getParentName = (parentId: number | null) => {
    if (!parentId) return 'رئيسي';
    const parent = categories.find((c) => c.id === parentId);
    return parent?.name_ar || '-';
  };

  const handleImport = (data: Record<string, unknown>[]) => {
    const newCategories: Category[] = data.map((item, index) => ({
      id: categories.length + index + 1,
      name_ar: String(item['الاسم بالعربية'] || ''),
      name_en: String(item['الاسم بالإنجليزية'] || ''),
      slug_ar: '',
      slug_en: '',
      parent_id: item['رقم التصنيف الأب'] ? Number(item['رقم التصنيف الأب']) : null,
      products_count: 0,
    }));
    setCategories([...categories, ...newCategories]);
  };

  const exportColumns = [
    { key: 'id' as keyof Category, header: 'الرقم' },
    { key: 'name_ar' as keyof Category, header: 'الاسم بالعربية' },
    { key: 'name_en' as keyof Category, header: 'الاسم بالإنجليزية' },
    { key: 'parent_id' as keyof Category, header: 'رقم التصنيف الأب' },
    { key: 'products_count' as keyof Category, header: 'عدد المنتجات' },
  ];

  return (
    <AdminLayout title="التصنيفات">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن تصنيف..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2">
            <ExcelActions
              data={categories as unknown as Record<string, unknown>[]}
              columns={exportColumns}
              filename="التصنيفات"
              onImport={handleImport}
            />
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة تصنيف
            </Button>
          </div>
        </div>

        {/* Categories Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">التصنيف</TableHead>
                <TableHead className="text-right">الاسم بالإنجليزية</TableHead>
                <TableHead className="text-right">التصنيف الأب</TableHead>
                <TableHead className="text-right">عدد المنتجات</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((category) => (
                <TableRow key={category.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                        <FolderTree className="h-5 w-5" />
                      </div>
                      <span className="font-medium">{category.name_ar}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{category.name_en}</TableCell>
                  <TableCell>
                    <span className={category.parent_id ? 'text-muted-foreground' : 'font-medium text-primary'}>
                      {getParentName(category.parent_id)}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span className="inline-flex items-center rounded-full bg-muted px-3 py-1 text-sm font-medium">
                      {category.products_count || 0}
                    </span>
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
