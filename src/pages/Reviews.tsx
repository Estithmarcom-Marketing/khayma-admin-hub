import { useState, useEffect, useCallback } from "react";
import { Review } from "@/types/api";
import { reviewService } from "@/services/reviewService";
import { PaginationMeta } from "@/types/pagination";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { LoadingState } from "@/components/ui/loading-state";
import { ErrorState } from "@/components/ui/error-state";
import { EmptyState } from "@/components/ui/empty-state";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Pagination } from "@/components/admin/Pagination";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Trash2, Star } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Reviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("التقييمات");
  }, [setPageTitle]);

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
    review: Review | null;
  }>({
    open: false,
    review: null,
  });

  const { toast } = useToast();

  const fetchReviews = useCallback(
    async (page: number = 1, search?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await reviewService.getAll(page, search);
        setReviews(response.reviews);
        setPaginationMeta(response.meta);
      } catch (err) {
        const errorMessage =
          (err as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || "فشل في تحميل التقييمات";
        setError(errorMessage);
        setReviews([]);
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    },
    [toast],
  );

  useEffect(() => {
    fetchReviews(1, appliedSearch || undefined);
  }, [fetchReviews, appliedSearch]);

  const handleSearch = () => {
    setAppliedSearch(searchQuery);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handlePageChange = (page: number) => {
    fetchReviews(page, appliedSearch || undefined);
  };

  const handleOpenDeleteDialog = (review: Review) => {
    setDeleteDialog({ open: true, review });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, review: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.review) return;

    setIsSubmitting(true);

    try {
      await reviewService.delete(deleteDialog.review.id);
      toast({
        title: "نجح",
        description: "تم حذف التقييم بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchReviews(targetPage, appliedSearch || undefined);
    } catch (err) {
      const errorMessage =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message || "فشل في حذف التقييم";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-4 w-4 ${star <= rating ? "fill-warning text-warning" : "text-muted-foreground/30"}`}
          />
        ))}
      </div>
    );
  };

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 max-w-sm gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث عن تقييم..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={handleSearchKeyDown}
                className="pr-10"
                disabled={isLoading}
              />
            </div>
            <Button onClick={handleSearch} disabled={isLoading}>
              بحث
            </Button>
          </div>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() =>
              fetchReviews(
                paginationMeta.current_page,
                appliedSearch || undefined,
              )
            }
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Reviews Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {reviews.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا يوجد تقييمات"
                description={
                  appliedSearch
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "لا يوجد تقييمات مسجلة حالياً"
                }
              />
            ) : (
              <>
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
                    {reviews.map((review, index) => (
                      <TableRow
                        key={review.id ?? index}
                        className="transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <span className="font-medium">
                            {review.product_name ||
                              review.product?.name_ar ||
                              "-"}
                          </span>
                        </TableCell>
                        <TableCell>
                          <div>
                            <p className="font-medium">
                              {review.user?.name || "مستخدم"}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              {review.user?.email || review.user?.phone || "-"}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>{renderStars(review.rating)}</TableCell>
                        <TableCell>
                          <p className="max-w-xs truncate text-muted-foreground">
                            {review.comment}
                          </p>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(review.created_at).toLocaleDateString(
                            "ar-SA",
                          )}
                        </TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                            onClick={() => handleOpenDeleteDialog(review)}
                            title="حذف"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            حذف
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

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

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف التقييم"
        description={`هل أنت متأكد من حذف تقييم "${deleteDialog.review?.user?.name || deleteDialog.review?.user?.phone}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
