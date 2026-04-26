import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { CustomTent, CustomTentFilters, CustomTentStatus } from '@/types/customTent';
import { customTentService } from '@/services/customTentService';
import { PaginationMeta } from '@/types/pagination';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { EmptyState } from '@/components/ui/empty-state';
import { CustomTentsTable } from '@/components/admin/custom-tents/CustomTentsTable';
import { Pagination } from '@/components/admin/Pagination';
import { useToast } from '@/hooks/use-toast';
import { Tent } from 'lucide-react';

const statusFilterOptions: { value: string; label: string }[] = [
  { value: 'all', label: 'جميع الحالات' },
  { value: 'pending', label: 'قيد الانتظار' },
  { value: 'inprogress', label: 'جاري التنفيذ' },
  { value: 'completed', label: 'مكتمل' },
];

export default function CustomTents() {
  const [tents, setTents] = useState<CustomTent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const navigate = useNavigate();
  const { toast } = useToast();

  const fetchTents = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const filters: CustomTentFilters = { page };

        if (selectedStatus !== 'all') {
          filters.status = selectedStatus as CustomTentStatus;
        }

        const response = await customTentService.getAll(filters);
        setTents(response.custom_tents);
        setPaginationMeta(response.meta);
      } catch (err: any) {
        const errorMessage = err?.response?.data?.message || 'فشل في تحميل الخيام المخصصة';
        setError(errorMessage);
        setTents([]);
        toast({
          title: 'خطأ',
          description: errorMessage,
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast, selectedStatus],
  );

  useEffect(() => {
    fetchTents(1);
  }, [fetchTents]);

  const handlePageChange = (page: number) => {
    fetchTents(page);
  };

  return (
    <AdminLayout title="الخيام المخصصة">
      <div className="animate-fade-in space-y-6">
        {/* Filter */}
        <div className="flex flex-wrap gap-3">
          <Select value={selectedStatus} onValueChange={setSelectedStatus}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="جميع الحالات" />
            </SelectTrigger>
            <SelectContent>
              {statusFilterOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchTents(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {tents.length === 0 ? (
              <EmptyState
                icon={Tent}
                title="لا توجد خيام مخصصة"
                description={
                  selectedStatus !== 'all'
                    ? 'لم يتم العثور على نتائج مطابقة للفلتر المحدد'
                    : 'لا توجد طلبات خيام مخصصة حالياً'
                }
              />
            ) : (
              <>
                <CustomTentsTable
                  tents={tents}
                  onView={(tent) => navigate(`/custom-tents/${tent.id}`)}
                />
                <Pagination
                  currentPage={paginationMeta.current_page}
                  totalPages={paginationMeta.last_page}
                  onPageChange={handlePageChange}
                  totalItems={paginationMeta.total}
                  itemsPerPage={paginationMeta.per_page}
                />
              </>
            )}
          </div>
        )}
      </div>
    </AdminLayout>
  );
}
