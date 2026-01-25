import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockColors } from '@/data/mockData';
import { Color } from '@/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Pagination } from '@/components/admin/Pagination';
import { usePagination } from '@/hooks/usePagination';
import { Plus, Search, Edit, Trash2 } from 'lucide-react';

export default function Colors() {
  const [searchQuery, setSearchQuery] = useState('');
  const [colors] = useState<Color[]>(mockColors);

  const filteredColors = colors.filter((color) =>
    color.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    color.name_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
    color.hex_code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredColors, { itemsPerPage: 8 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  return (
    <AdminLayout title="الألوان">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن لون..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <Button className="gap-2">
            <Plus className="h-4 w-4" />
            إضافة لون
          </Button>
        </div>

        {/* Colors Grid */}
        <div className="rounded-xl border border-border bg-card">
          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {paginatedItems.map((color) => (
              <Card key={color.id} className="group transition-all duration-200 hover:shadow-card-hover">
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div 
                      className="h-12 w-12 rounded-xl border-2 border-border shadow-sm"
                      style={{ backgroundColor: color.hex_code }}
                    />
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground">{color.name_ar}</h3>
                      <p className="text-sm text-muted-foreground">{color.name_en}</p>
                      <p className="text-xs font-mono text-muted-foreground">{color.hex_code}</p>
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
