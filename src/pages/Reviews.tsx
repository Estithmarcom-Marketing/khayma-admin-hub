import { useState, useEffect } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { mockReviews } from '@/data/mockData';
import { Review } from '@/types';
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
import { Search, Trash2, Star, Eye } from 'lucide-react';

export default function Reviews() {
  const [searchQuery, setSearchQuery] = useState('');
  const [reviews, setReviews] = useState<Review[]>(mockReviews);

  const filteredReviews = reviews.filter((review) =>
    review.comment.toLowerCase().includes(searchQuery.toLowerCase()) ||
    review.product?.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    review.user?.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const { 
    currentPage, 
    totalPages, 
    paginatedItems, 
    setCurrentPage, 
    totalItems, 
    itemsPerPage,
    resetToFirstPage 
  } = usePagination(filteredReviews, { itemsPerPage: 10 });

  useEffect(() => {
    resetToFirstPage();
  }, [searchQuery]);

  const handleImport = (data: Record<string, unknown>[]) => {
    const newReviews: Review[] = data.map((item, index) => ({
      id: reviews.length + index + 1,
      product_id: Number(item['رقم المنتج'] || 0),
      user_id: Number(item['رقم العميل'] || 0),
      rating: Number(item['التقييم'] || 0),
      comment: String(item['التعليق'] || ''),
      created_at: String(item['التاريخ'] || new Date().toISOString()),
    }));
    setReviews([...reviews, ...newReviews]);
  };

  const exportColumns = [
    { key: 'id' as keyof Review, header: 'الرقم' },
    { key: 'product_id' as keyof Review, header: 'رقم المنتج' },
    { key: 'user_id' as keyof Review, header: 'رقم العميل' },
    { key: 'rating' as keyof Review, header: 'التقييم' },
    { key: 'comment' as keyof Review, header: 'التعليق' },
    { key: 'created_at' as keyof Review, header: 'التاريخ' },
  ];

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= rating ? 'fill-warning text-warning' : 'text-muted-foreground/30'}`}
          />
        ))}
      </div>
    );
  };

  return (
    <AdminLayout title="التقييمات">
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن تقييم..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
            />
          </div>
          <ExcelActions
            data={reviews as unknown as Record<string, unknown>[]}
            columns={exportColumns}
            filename="التقييمات"
            onImport={handleImport}
          />
        </div>

        {/* Reviews Table */}
        <div className="rounded-xl border border-border bg-card">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="text-right">المنتج</TableHead>
                <TableHead className="text-right">العميل</TableHead>
                <TableHead className="text-right">التقييم</TableHead>
                <TableHead className="text-right">التعليق</TableHead>
                <TableHead className="text-right">التاريخ</TableHead>
                <TableHead className="text-right">الإجراءات</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {paginatedItems.map((review) => (
                <TableRow key={review.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                  <TableCell>
                    <span className="font-medium">{review.product?.name_ar || `منتج #${review.product_id}`}</span>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium">{review.user?.name || `عميل #${review.user_id}`}</p>
                      <p className="text-sm text-muted-foreground">{review.user?.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>{renderStars(review.rating)}</TableCell>
                  <TableCell>
                    <p className="max-w-xs truncate text-muted-foreground">{review.comment}</p>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString('ar-SA')}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Eye className="h-4 w-4" />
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
