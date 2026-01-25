import { useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Category } from '@/types/category';
import { categoryService } from '@/services/categoryService';
import { PaginationMeta } from '@/types/pagination';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Pagination } from '@/components/admin/Pagination';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { useToast } from '@/hooks/use-toast';
import { Plus, Search, Edit, Trash2, FolderTree, Download, Upload, Eye, FolderPlus, MoreVertical } from 'lucide-react';

export default function Categories() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    category: Category | null;
  }>({
    open: false,
    category: null,
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const fetchCategories = useCallback(async (page: number = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await categoryService.getAll(page);
      console.log('Categories API Response:', response);

      if (response?.categories && Array.isArray(response.categories)) {
        setCategories(response.categories);
        setPaginationMeta(response.meta);
      } else {
        console.error('Invalid response structure:', response);
        setCategories([]);
      }
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في تحميل التصنيفات';
      setError(errorMessage);
      setCategories([]);
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const filteredCategories = (categories ?? []).filter((category) =>
    category.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
    category.name_en.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handlePageChange = (page: number) => {
    fetchCategories(page);
  };

  const handleOpenDeleteDialog = (category: Category) => {
    setDeleteDialog({ open: true, category });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, category: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.category) return;

    setIsSubmitting(true);

    try {
      await categoryService.delete(deleteDialog.category.id);
      toast({
        title: 'نجح',
        description: 'تم حذف التصنيف بنجاح',
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage = paginationMeta.current_page > newLastPage
        ? Math.max(1, newLastPage)
        : paginationMeta.current_page;

      await fetchCategories(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || 'فشل في حذف التصنيف';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const blob = await categoryService.exportCsv();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `categories_${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: 'نجح',
        description: 'تم تصدير التصنيفات بنجاح',
      });
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في تصدير التصنيفات',
        variant: 'destructive',
      });
    }
  };

  const handleExportExcel = async () => {
    try {
      const blob = await categoryService.exportExcel();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `categories_${new Date().toISOString().split('T')[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: 'نجح',
        description: 'تم تصدير التصنيفات بنجاح',
      });
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في تصدير التصنيفات',
        variant: 'destructive',
      });
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsSubmitting(true);
    try {
      await categoryService.import(file);
      toast({
        title: 'نجح',
        description: 'تم استيراد التصنيفات بنجاح',
      });
      await fetchCategories(1);
    } catch (err: any) {
      toast({
        title: 'خطأ',
        description: err?.response?.data?.message || 'فشل في استيراد التصنيفات',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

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
              disabled={isLoading}
            />
          </div>
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="gap-2 border-green-600 text-green-600 hover:bg-green-50 hover:text-green-700 dark:border-green-500 dark:text-green-500 dark:hover:bg-green-950"
                >
                  <Download className="h-4 w-4" />
                  تصدير
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportCsv}>
                  <Download className="ml-2 h-4 w-4" />
                  تصدير CSV
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel}>
                  <Download className="ml-2 h-4 w-4" />
                  تصدير Excel
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              className="gap-2 border-blue-600 text-blue-600 hover:bg-blue-50 hover:text-blue-700 dark:border-blue-500 dark:text-blue-500 dark:hover:bg-blue-950"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              استيراد
            </Button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv,.xlsx,.xls"
              onChange={handleImport}
              className="hidden"
            />

            <Button className="gap-2" onClick={() => navigate('/categories/new')}>
              <Plus className="h-4 w-4" />
              إضافة تصنيف
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchCategories(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Categories Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredCategories.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد تصنيفات"
                description={
                  searchQuery
                    ? 'لم يتم العثور على نتائج مطابقة لبحثك'
                    : 'ابدأ بإضافة تصنيف جديد'
                }
                action={
                  !searchQuery
                    ? {
                        label: 'إضافة تصنيف',
                        onClick: () => navigate('/categories/new'),
                        icon: Plus,
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">التصنيف</TableHead>
                      <TableHead className="text-right">الاسم بالإنجليزية</TableHead>
                      <TableHead className="text-right">الرابط</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCategories.map((category) => (
                      <TableRow key={category.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {category.image ? (
                              <img
                                src={category.image}
                                alt={category.name_ar}
                                className="h-10 w-10 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <FolderTree className="h-5 w-5" />
                              </div>
                            )}
                            <div>
                              <span className="font-medium">{category.name_ar}</span>
                              {category.description_ar && (
                                <p className="text-sm text-muted-foreground line-clamp-1">
                                  {category.description_ar}
                                </p>
                              )}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <div>
                            <span>{category.name_en}</span>
                            {category.description_en && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {category.description_en}
                              </p>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          <div className="flex flex-col gap-1">
                            <span className="text-xs">{category.slug_ar}</span>
                            <span className="text-xs">{category.slug_en}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => navigate(`/categories/${category.id}`)}
                              title="عرض التفاصيل والتصنيفات الفرعية"
                            >
                              <Eye className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => navigate(`/categories/${category.id}/edit`)}
                              title="تعديل"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                >
                                  <MoreVertical className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => navigate(`/categories/${category.id}/subcategories/new`)}>
                                  <FolderPlus className="ml-2 h-4 w-4" />
                                  إضافة تصنيف فرعي
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleOpenDeleteDialog(category)}
                                  className="text-destructive focus:text-destructive"
                                >
                                  <Trash2 className="ml-2 h-4 w-4" />
                                  حذف
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                {!searchQuery && (
                  <Pagination
                    currentPage={paginationMeta.current_page}
                    totalPages={paginationMeta.last_page}
                    onPageChange={handlePageChange}
                    totalItems={paginationMeta.total}
                    itemsPerPage={paginationMeta.per_page}
                  />
                )}
              </>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف التصنيف"
        description={`هل أنت متأكد من حذف التصنيف "${deleteDialog.category?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
}
