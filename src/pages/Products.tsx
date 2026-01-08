import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockProducts, mockCategories } from '@/data/mockData';
import { Product } from '@/types';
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
import { Plus, Search, Edit, Trash2, Eye, EyeOff } from 'lucide-react';
import { cn } from '@/lib/utils';

export default function Products() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [products, setProducts] = useState<Product[]>(mockProducts);

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.name_ar.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || product.category_id.toString() === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredProducts, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery, selectedCategory]);

  const getLowestPrice = (product: Product) => {
    if (!product.variations || product.variations.length === 0) return 0;
    return Math.min(...product.variations.map(v => v.price));
  };

  const getTotalStock = (product: Product) => {
    if (!product.variations || product.variations.length === 0) return 0;
    return product.variations.reduce((sum, v) => sum + v.stock_quantity, 0);
  };

  const handleImport = (data: Record<string, unknown>[]) => {
    const newProducts: Product[] = data.map((item, index) => ({
      id: products.length + index + 1,
      name_ar: String(item['الاسم بالعربية'] || ''),
      name_en: String(item['الاسم بالإنجليزية'] || ''),
      description_ar: String(item['الوصف بالعربية'] || ''),
      description_en: String(item['الوصف بالإنجليزية'] || ''),
      slug_ar: '',
      slug_en: '',
      category_id: Number(item['رقم التصنيف'] || 0),
      brand_id: Number(item['رقم العلامة التجارية'] || 0),
      is_published: item['منشور'] === 'نعم',
      meta_title_ar: '',
      meta_title_en: '',
      meta_description_ar: '',
      meta_description_en: '',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    }));
    setProducts([...products, ...newProducts]);
  };

  const exportColumns = [
    { key: 'id' as keyof Product, header: 'الرقم' },
    { key: 'name_ar' as keyof Product, header: 'الاسم بالعربية' },
    { key: 'name_en' as keyof Product, header: 'الاسم بالإنجليزية' },
    { key: 'category_id' as keyof Product, header: 'رقم التصنيف' },
    { key: 'brand_id' as keyof Product, header: 'رقم العلامة التجارية' },
    { key: 'is_published' as keyof Product, header: 'منشور' },
  ];

  return (
    <AdminLayout title="المنتجات">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 gap-4">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث عن منتج..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
              />
            </div>
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="جميع التصنيفات" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التصنيفات</SelectItem>
                {mockCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name_ar}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-2">
            <ExcelActions
              data={products as unknown as Record<string, unknown>[]}
              columns={exportColumns}
              filename="المنتجات"
              onImport={handleImport}
            />
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة منتج
            </Button>
          </div>
        </div>

        {/* Products Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">المنتج</TableHead>
                <TableHead className="text-right">التصنيف</TableHead>
                <TableHead className="text-right">العلامة التجارية</TableHead>
                <TableHead className="text-right">السعر</TableHead>
                <TableHead className="text-right">المخزون</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((product) => (
                <TableRow key={product.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-muted">
                        <span className="text-lg">📦</span>
                      </div>
                      <div>
                        <p className="font-medium">{product.name_ar}</p>
                        <p className="text-sm text-muted-foreground">{product.name_en}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{product.category?.name_ar}</TableCell>
                  <TableCell>{product.brand?.name_ar}</TableCell>
                  <TableCell>{getLowestPrice(product).toLocaleString('ar-SA')} ر.س</TableCell>
                  <TableCell>
                    <span className={cn(
                      'font-medium',
                      getTotalStock(product) === 0 ? 'text-destructive' : getTotalStock(product) < 20 ? 'text-warning' : 'text-success'
                    )}>
                      {getTotalStock(product)}
                    </span>
                  </TableCell>
                  <TableCell>
                    {product.is_published ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                        <Eye className="h-3 w-3" />
                        منشور
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                        <EyeOff className="h-3 w-3" />
                        مخفي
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
