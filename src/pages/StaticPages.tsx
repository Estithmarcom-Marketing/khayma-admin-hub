import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { StaticPage } from "@/types/api";
import { staticPageService } from "@/services/staticPageService";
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
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, Trash2, Eye } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function StaticPages() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [pages, setPages] = useState<StaticPage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("الصفحات الثابتة");
  }, [setPageTitle]);

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    page: StaticPage | null;
  }>({
    open: false,
    page: null,
  });

  const fetchPages = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await staticPageService.getAll();

      if (response?.pages && Array.isArray(response.pages)) {
        setPages(response.pages);
      } else {
        setPages([]);
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل الصفحات";
      setError(errorMessage);
      setPages([]);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    fetchPages();
  }, [fetchPages]);

  const filteredPages = pages.filter(
    (page) =>
      page.title_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      page.title_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handleDeletePage = async (page: StaticPage) => {
    setDeleteDialog({ open: true, page });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.page) return;

    setIsSubmitting(true);
    try {
      await staticPageService.delete(deleteDialog.page.id);
      setPages((prev) => prev.filter((p) => p.id !== deleteDialog.page!.id));
      toast({
        title: "نجح",
        description: "تم حذف الصفحة بنجاح",
      });
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف الصفحة";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setDeleteDialog({ open: false, page: null });
    }
  };

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header with Title and Add Button */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">الصفحات الثابتة</h1>
            <p className="text-sm text-muted-foreground">
              إدارة الصفحات الثابتة مثل سياسة الإرجاع والشروط والأحكام وما إلى
              ذلك
            </p>
          </div>
          <Button
            onClick={() => navigate("/static-pages/new")}
            className="gap-2"
          >
            <Plus className="h-4 w-4" />
            إضافة صفحة جديدة
          </Button>
        </div>

        {/* Search Bar */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="بحث عن الصفحات..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>

        {/* Content */}
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchPages} />
        ) : filteredPages.length === 0 ? (
          <EmptyState
            title={searchQuery ? "لا توجد نتائج" : "لا توجد صفحات"}
            description={
              searchQuery
                ? "حاول البحث عن شيء آخر"
                : "ابدأ بإضافة أول صفحة ثابتة"
            }
            action={
              !searchQuery && (
                <Button
                  onClick={() => navigate("/static-pages/new")}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" />
                  إضافة صفحة جديدة
                </Button>
              )
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead className="text-right">العنوان بالعربية</TableHead>
                  <TableHead className="text-right">
                    العنوان بالإنجليزية
                  </TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPages.map((page) => (
                  <TableRow key={page.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {page.title_ar}
                    </TableCell>
                    <TableCell>{page.title_en}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          className="bg-blue-600 hover:bg-blue-700"
                          size="sm"
                          onClick={() => navigate(`/static-pages/${page.id}`)}
                          title="عرض"
                        >
                          <Eye className="h-4 w-4" />
                          عرض
                        </Button>
                        <Button
                          size="sm"
                          onClick={() =>
                            navigate(`/static-pages/${page.id}/edit`)
                          }
                          title="تعديل"
                        >
                          <Edit className="h-4 w-4" />
                          تعديل
                        </Button>
                        <Button
                          className="bg-red-600 hover:bg-red-700"
                          size="sm"
                          onClick={() => handleDeletePage(page)}
                          title="حذف"
                        >
                          <Trash2 className="h-4 w-4" />
                          حذف
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>

      {/* Delete Confirm Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        title="حذف الصفحة"
        description={`هل أنت متأكد من رغبتك في حذف الصفحة "${deleteDialog.page?.title_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
        onConfirm={handleConfirmDelete}
        onOpenChange={(open) =>
          setDeleteDialog({ open, page: deleteDialog.page })
        }
      />
    </>
  );
}
