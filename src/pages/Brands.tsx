import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockBrands } from '@/data/mockData';
import { Brand } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Pagination } from '@/components/admin/Pagination';
import { ExcelActions } from '@/components/admin/ExcelActions';
import { usePagination } from '@/hooks/usePagination';
import { Plus, Search, Edit, Trash2, Tag } from 'lucide-react';

export default function Brands() {
  const [searchQuery, setSearchQuery] = useState('');
  const [brands, setBrands] = useState<Brand[]>(mockBrands);

  const filteredBrands = brands.filter((brand) =>
    brand.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    brand.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredBrands, { itemsPerPage: 8 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  const handleImport = (data: Record<string, unknown>[]) => {
    const newBrands: Brand[] = data.map((item, index) => ({
      id: brands.length + index + 1,
      name_ar: String(item['الاسم بالعربية'] || ''),
      name_en: String(item['الاسم بالإنجليزية'] || ''),
    }));
    setBrands([...brands, ...newBrands]);
  };

  const exportColumns = [
    { key: 'id' as keyof Brand, header: 'الرقم' },
    { key: 'name_ar' as keyof Brand, header: 'الاسم بالعربية' },
    { key: 'name_en' as keyof Brand, header: 'الاسم بالإنجليزية' },
  ];

  return (
    <AdminLayout title="العلامات التجارية">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن علامة تجارية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <div className="flex gap-2">
            <ExcelActions
              data={brands as unknown as Record<string, unknown>[]}
              columns={exportColumns}
              filename="العلامات_التجارية"
              onImport={handleImport}
            />
            <Button className="gap-2">
              <Plus className="h-4 w-4" />
              إضافة علامة تجارية
            </Button>
          </div>
        </div>

        {/* Brands Grid */}
        <div className="rounded-xl border border-border bg-card">
          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedItems.map((brand) => (
              <Card key={brand.id} className="group transition-all duration-200 hover:shadow-card-hover">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                        <Tag className="h-7 w-7" />
                      </div>
                      <div>
                        <h3 className="font-semibold text-foreground">{brand.name_ar}</h3>
                        <p className="text-sm text-muted-foreground">{brand.name_en}</p>
                      </div>
                    </div>
                    <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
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
