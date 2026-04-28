import { useState, useEffect, useCallback } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Category, CreateCategoryRequest } from "@/types/category";
import { categoryService } from "@/services/categoryService";
import { Button } from "@/components/ui/button";
import { LoadingState } from "@/components/ui/loading-state";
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
import {
  ArrowRight,
  Edit,
  Trash2,
  FolderTree,
  Plus,
  FolderPlus,
} from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function CategoryView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [category, setCategory] = useState<Category | null>(null);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("تفاصيل التصنيف");
  }, [setPageTitle]);

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    subCategory: Category | null;
  }>({
    open: false,
    subCategory: null,
  });

  const fetchCategoryAndSubs = useCallback(async () => {
    if (!id) return;

    setIsLoading(true);
    try {
      const [categoryData, subCategoriesData] = await Promise.all([
        categoryService.getById(Number(id)),
        categoryService.getSubCategories(Number(id)),
      ]);

      console.log("Category:", categoryData);
      console.log("SubCategories:", subCategoriesData);

      setCategory(categoryData);
      // Ensure subCategories is always an array
      setSubCategories(
        Array.isArray(subCategoriesData) ? subCategoriesData : [],
      );
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل بيانات التصنيف";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
      navigate("/categories");
    } finally {
      setIsLoading(false);
    }
  }, [id, toast, navigate]);

  useEffect(() => {
    fetchCategoryAndSubs();
  }, [fetchCategoryAndSubs]);

  const handleOpenDeleteDialog = (subCategory: Category) => {
    setDeleteDialog({ open: true, subCategory });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, subCategory: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.subCategory || !id) return;

    setIsSubmitting(true);

    try {
      await categoryService.deleteSubCategory(
        Number(id),
        deleteDialog.subCategory.id,
      );
      toast({
        title: "نجح",
        description: "تم حذف التصنيف الفرعي بنجاح",
      });

      handleCloseDeleteDialog();
      await fetchCategoryAndSubs();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حذف التصنيف الفرعي";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return <LoadingState />;
  }

  if (!category) {
    return null;
  }

  return (
    <>
      <div className="animate-fade-in space-y-6">
        <div className="flex items-center justify-between">
          <Button
            variant="ghost"
            onClick={() => navigate("/categories")}
            className="gap-2"
          >
            <ArrowRight className="h-4 w-4" />
            العودة للتصنيفات
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate(`/categories/${id}/edit`)}
            className="gap-2"
          >
            <Edit className="h-4 w-4" />
            تعديل التصنيف
          </Button>
        </div>

        {/* Category Details Card */}
        <div className="rounded-xl border border-border bg-card p-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">
                  الاسم بالعربية
                </h3>
                <p className="text-lg font-semibold">{category.name_ar}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">
                  الاسم بالإنجليزية
                </h3>
                <p className="text-lg">{category.name_en}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">
                  الرابط بالعربية
                </h3>
                <p className="text-sm font-mono text-muted-foreground">
                  {category.slug_ar}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-1">
                  الرابط بالإنجليزية
                </h3>
                <p className="text-sm font-mono text-muted-foreground">
                  {category.slug_en}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {category.image && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-2">
                    الصورة
                  </h3>
                  <img
                    src={category.image}
                    alt={category.name_ar}
                    className="h-48 w-auto rounded-lg object-cover border border-border"
                  />
                </div>
              )}
              {category.description_ar && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    الوصف بالعربية
                  </h3>
                  <p className="text-sm">{category.description_ar}</p>
                </div>
              )}
              {category.description_en && (
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground mb-1">
                    الوصف بالإنجليزية
                  </h3>
                  <p className="text-sm">{category.description_en}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Subcategories Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold">
              التصنيفات الفرعية ({subCategories?.length || 0})
            </h2>
            <Button
              onClick={() => navigate(`/categories/${id}/subcategories/new`)}
              className="gap-2"
            >
              <Plus className="h-4 w-4" />
              إضافة تصنيف فرعي
            </Button>
          </div>

          <div className="rounded-xl border border-border bg-card">
            {!subCategories || subCategories.length === 0 ? (
              <EmptyState
                icon={FolderTree}
                title="لا توجد تصنيفات فرعية"
                description="ابدأ بإضافة تصنيف فرعي جديد"
                action={{
                  label: "إضافة تصنيف فرعي",
                  onClick: () =>
                    navigate(`/categories/${id}/subcategories/new`),
                  icon: FolderPlus,
                }}
              />
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className="text-right">التصنيف الفرعي</TableHead>
                    <TableHead className="text-right">
                      الاسم بالإنجليزية
                    </TableHead>
                    <TableHead className="text-right">الرابط</TableHead>
                    <TableHead className="text-right">الإجراءات</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(subCategories || []).map((subCategory) => (
                    <TableRow
                      key={subCategory.id}
                      className="cursor-pointer transition-colors hover:bg-muted/50"
                    >
                      <TableCell>
                        <div className="flex items-center gap-3">
                          {subCategory.image ? (
                            <img
                              src={subCategory.image}
                              alt={subCategory.name_ar}
                              className="h-10 w-10 rounded-lg object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <FolderTree className="h-5 w-5" />
                            </div>
                          )}
                          <div>
                            <span className="font-medium">
                              {subCategory.name_ar}
                            </span>
                            {subCategory.description_ar && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {subCategory.description_ar}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div>
                          <span>{subCategory.name_en}</span>
                          {subCategory.description_en && (
                            <p className="text-sm text-muted-foreground line-clamp-1">
                              {subCategory.description_en}
                            </p>
                          )}
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        <div className="flex flex-col gap-1">
                          <span className="text-xs">{subCategory.slug_ar}</span>
                          <span className="text-xs">{subCategory.slug_en}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8"
                            onClick={() =>
                              navigate(
                                `/categories/${id}/subcategories/${subCategory.id}/edit`,
                              )
                            }
                            title="تعديل"
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:text-destructive"
                            onClick={() => handleOpenDeleteDialog(subCategory)}
                            title="حذف"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف التصنيف الفرعي"
        description={`هل أنت متأكد من حذف التصنيف الفرعي "${deleteDialog.subCategory?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
