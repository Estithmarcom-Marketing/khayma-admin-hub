import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { AdminLayout } from "@/layouts/AdminLayout";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { StaticPage } from "@/types/api";
import { staticPageService } from "@/services/staticPageService";
import { useToast } from "@/hooks/use-toast";
import { ArrowRight, Edit, Trash2 } from "lucide-react";

export default function StaticPageView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [page, setPage] = useState<StaticPage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteDialog, setDeleteDialog] = useState({
    open: false,
  });

  const pageId = id ? Number(id) : undefined;

  // Fetch page data
  useEffect(() => {
    if (pageId) {
      fetchPageData(pageId);
    }
  }, [pageId]);

  const fetchPageData = async (id: number) => {
    setIsLoading(true);
    try {
      const data = await staticPageService.getById(id);
      setPage(data);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل البيانات";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
      navigate("/static-pages");
    } finally {
      setIsLoading(false);
    }
  };

  const cleanContentAr = page?.content_ar
    .replace(/&nbsp;/g, " ")
    .replace(/\u00A0/g, " ");
  const cleanContentEn = page?.content_en
    .replace(/&nbsp;/g, " ")
    .replace(/\u00A0/g, " ");

  const handleDelete = async () => {
    if (!pageId) return;

    setIsDeleting(true);
    try {
      await staticPageService.delete(pageId);
      toast({
        title: "نجح",
        description: "تم حذف الصفحة بنجاح",
      });
      navigate("/static-pages");
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف الصفحة";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsDeleting(false);
      setDeleteDialog({ open: false });
    }
  };

  if (isLoading) {
    return (
      <AdminLayout title="تفاصيل الصفحة">
        <LoadingState />
      </AdminLayout>
    );
  }

  if (!page) {
    return (
      <AdminLayout title="تفاصيل الصفحة">
        <div className="text-center text-muted-foreground">
          لم يتم العثور على الصفحة
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout title="تفاصيل الصفحة">
      <div className="animate-fade-in">
        <Button
          variant="ghost"
          onClick={() => navigate("/static-pages")}
          className="mb-6 gap-2"
        >
          <ArrowRight className="h-4 w-4" />
          العودة
        </Button>

        <div className="grid gap-6">
          {/* Details Card */}
          <div className="rounded-lg border border-border bg-card p-6">
            <div className="grid gap-6 md:grid-cols-2">
              {/* Arabic Title */}
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  العنوان بالعربية
                </h3>
                <p className="text-base">{page.title_ar}</p>
              </div>

              {/* English Title */}
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  العنوان بالإنجليزية
                </h3>
                <p className="text-base">{page.title_en}</p>
              </div>

              {/* Arabic Slug */}
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  الرابط بالعربية
                </h3>
                <p className="font-mono text-sm text-muted-foreground">
                  {page.slug_ar}
                </p>
              </div>

              {/* English Slug */}
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  الرابط بالإنجليزية
                </h3>
                <p className="font-mono text-sm text-muted-foreground">
                  {page.slug_en}
                </p>
              </div>
            </div>

            {/* Arabic Content */}
            <div className="mt-6 space-y-2 border-t border-border pt-6">
              <h3 className="text-xs font-medium uppercase text-muted-foreground">
                المحتوى بالعربية
              </h3>
              <div
                className="prose prose-sm dark:prose-invert max-w-none text-sm"
                dangerouslySetInnerHTML={{ __html: cleanContentAr }}
              />
            </div>

            {/* English Content */}
            <div className="mt-6 space-y-2 border-t border-border pt-6">
              <h3 className="text-xs font-medium uppercase text-muted-foreground">
                المحتوى بالإنجليزية
              </h3>
              <div
                className="prose prose-sm dark:prose-invert max-w-none text-sm"
                dangerouslySetInnerHTML={{ __html: cleanContentEn }}
              />
            </div>

            {/* Meta Tags */}
            <div className="mt-6 grid gap-6 border-t border-border pt-6 md:grid-cols-2">
              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  عنوان SEO بالعربية
                </h3>
                <p className="text-sm">{page.meta_title_ar}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  عنوان SEO بالإنجليزية
                </h3>
                <p className="text-sm">{page.meta_title_en}</p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  وصف SEO بالعربية
                </h3>
                <p className="text-sm text-muted-foreground">
                  {page.meta_description_ar}
                </p>
              </div>

              <div className="space-y-2">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  وصف SEO بالإنجليزية
                </h3>
                <p className="text-sm text-muted-foreground">
                  {page.meta_description_en}
                </p>
              </div>
            </div>

            {/* Created Date */}
            {page.created_at && (
              <div className="mt-6 border-t border-border pt-6">
                <h3 className="text-xs font-medium uppercase text-muted-foreground">
                  تاريخ الإنشاء
                </h3>
                <p className="text-sm">
                  {new Date(page.created_at).toLocaleDateString("ar-SA", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3">
            <Button
              variant="destructive"
              onClick={() => setDeleteDialog({ open: true })}
              disabled={isDeleting}
              className="gap-2"
            >
              <Trash2 className="h-4 w-4" />
              حذف
            </Button>
            <Button
              onClick={() => navigate(`/static-pages/${pageId}/edit`)}
              className="gap-2"
            >
              <Edit className="h-4 w-4" />
              تعديل
            </Button>
          </div>
        </div>

        {/* Delete Confirm Dialog */}
        <DeleteConfirmDialog
          open={deleteDialog.open}
          title="حذف الصفحة"
          description={`هل أنت متأكد من رغبتك في حذف الصفحة "${page.title_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onOpenChange={(open) => setDeleteDialog({ open })}
        />
      </div>
    </AdminLayout>
  );
}
