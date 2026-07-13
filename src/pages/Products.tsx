import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { Product } from "@/types/api";
import { Category } from "@/types/category";
import { productService } from "@/services/productService";
import { categoryService } from "@/services/categoryService";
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DeleteConfirmDialog } from "@/components/admin/DeleteConfirmDialog";
import { Pagination } from "@/components/admin/Pagination";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, Trash2, Eye, EyeOff, Package } from "lucide-react";
import { ExportExcelButton } from "@/components/admin/ExportExcelButton";
import { useLayout } from "@/contexts/LayoutContext";

export default function Products() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [parentCategories, setParentCategories] = useState<Category[]>([]);
  const [subCategories, setSubCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("المنتجات");
  }, [setPageTitle]);
  const [selectedParentCategory, setSelectedParentCategory] =
    useState<string>("all");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const itemsPerPage = 10;

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    product: Product | null;
  }>({
    open: false,
    product: null,
  });

  const fetchProducts = useCallback(async (page: number = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await productService.getAll(page);

      if (response?.products && Array.isArray(response.products)) {
        setProducts(response.products);
        setTotalPages(response.meta.last_page);
        setTotalItems(response.meta.total);
      } else {
        setProducts([]);
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل المنتجات";
      setError(errorMessage);
      setProducts([]);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const fetchParentCategories = useCallback(async () => {
    try {
      const categories = await categoryService.getCategoriesNoPagination();
      setParentCategories(Array.isArray(categories) ? categories : []);
    } catch (err) {
      console.error("Failed to fetch parent categories:", err);
    }
  }, []);

  const handleExportExcel = async () => {
    try {
      const blob = await productService.exportCsv();
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `products_${new Date().toISOString().split("T")[0]}.xlsx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);

      toast({
        title: "نجح",
        description: "تم تصدير المنتجات بنجاح",
      });
    } catch (err: any) {
      toast({
        title: "خطأ",
        description: err?.response?.data?.message || "فشل في تصدير المنتجات",
        variant: "destructive",
      });
    }
  };

  const fetchSubCategories = useCallback(async (categoryId: number) => {
    try {
      const subs =
        await categoryService.getSubCategoriesNoPagination(categoryId);
      setSubCategories(Array.isArray(subs) ? subs : []);
    } catch (err) {
      console.error("Failed to fetch subcategories:", err);
      setSubCategories([]);
    }
  }, []);

  useEffect(() => {
    fetchParentCategories();
  }, [fetchParentCategories]);

  useEffect(() => {
    if (selectedParentCategory !== "all") {
      fetchSubCategories(Number(selectedParentCategory));
    } else {
      setSubCategories([]);
    }
    setSelectedSubCategory("all");
  }, [selectedParentCategory, fetchSubCategories]);

  const filteredProducts = (products ?? []).filter((product) => {
    const matchesSearch =
      product.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.name_en.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesSubCategory =
      selectedSubCategory === "all" ||
      product.category_id?.toString() === selectedSubCategory;

    const matchesParentCategory =
      selectedParentCategory === "all" ||
      selectedSubCategory !== "all" ||
      subCategories.some((sub) => sub.id === product.category_id);

    return (
      matchesSearch &&
      matchesSubCategory &&
      (selectedParentCategory === "all" || matchesParentCategory)
    );
  });

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, selectedParentCategory, selectedSubCategory]);

  useEffect(() => {
    fetchProducts(currentPage);
  }, [fetchProducts, currentPage]);

  const handleOpenDeleteDialog = (product: Product) => {
    setDeleteDialog({ open: true, product });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, product: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.product) return;

    setIsSubmitting(true);

    try {
      await productService.delete(deleteDialog.product.id);
      toast({
        title: "نجح",
        description: "تم حذف المنتج بنجاح",
      });

      handleCloseDeleteDialog();
      await fetchProducts(currentPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف المنتج";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header Actions */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-col sm:flex-row flex-1 gap-3">
            <div className="relative flex-1 max-w-sm">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث عن منتج..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pr-10"
                disabled={isLoading}
              />
            </div>
            <Select
              value={selectedParentCategory}
              onValueChange={setSelectedParentCategory}
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="التصنيف الرئيسي" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع التصنيفات</SelectItem>
                {parentCategories.map((category) => (
                  <SelectItem key={category.id} value={category.id.toString()}>
                    {category.name_ar}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={selectedSubCategory}
              onValueChange={setSelectedSubCategory}
              disabled={selectedParentCategory === "all"}
            >
              <SelectTrigger className="w-full sm:w-44">
                <SelectValue placeholder="التصنيف الفرعي" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">جميع الفرعية</SelectItem>
                {subCategories.map((subCategory) => (
                  <SelectItem
                    key={subCategory.id}
                    value={subCategory.id.toString()}
                  >
                    {subCategory.name_ar}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <Button className="gap-2" onClick={() => navigate("/products/new")}>
            <Plus className="h-4 w-4" />
            إضافة منتج
          </Button>

          <ExportExcelButton onClick={handleExportExcel} />
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState message={error} onRetry={() => fetchProducts(currentPage)} />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Products Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {products.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد منتجات"
                description={
                  searchQuery ||
                  selectedParentCategory !== "all" ||
                  selectedSubCategory !== "all"
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة منتج جديد"
                }
                action={
                  !searchQuery && selectedParentCategory === "all"
                    ? {
                        label: "إضافة منتج",
                        onClick: () => navigate("/products/new"),
                        icon: Plus,
                      }
                    : undefined
                }
              />
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">المنتج</TableHead>
                      <TableHead className="text-right hidden md:table-cell">
                        التصنيف
                      </TableHead>
                      <TableHead className="text-right hidden lg:table-cell">
                        العلامة التجارية
                      </TableHead>
                      {/* <TableHead className="text-right">السعر</TableHead> */}
                      {/* <TableHead className="text-right hidden sm:table-cell">العرض</TableHead> */}
                      <TableHead className="text-right hidden sm:table-cell">
                        الحالة
                      </TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProducts.map((product) => (
                      <TableRow
                        key={product.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {product.images && product.images.length > 0 ? (
                              <img
                                src={
                                  product.images[0].url ||
                                  product.images[0].image
                                }
                                alt={product.name_ar}
                                className="h-12 w-12 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
                                <Package className="h-6 w-6" />
                              </div>
                            )}
                            <div>
                              <p className="font-medium">{product.name_ar}</p>
                              <p className="text-sm text-muted-foreground">
                                {product.name_en}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell">
                          {product.category?.name_ar || "-"}
                        </TableCell>
                        <TableCell className="hidden lg:table-cell">
                          {product.brand?.name_ar || "-"}
                        </TableCell>
                        {/* <TableCell>
                          {product.price?.toLocaleString('ar-SA') || '0'} ر.س
                        </TableCell> */}
                        {/* <TableCell className="hidden sm:table-cell">
                          {product.offer ? (
                            <span className="text-green-600 font-medium">
                              {product.offer.toLocaleString('ar-SA')} ر.س
                            </span>
                          ) : (
                            '-'
                          )}
                        </TableCell> */}
                        <TableCell className="hidden sm:table-cell">
                          {product.is_published ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-3 py-1 text-xs font-medium text-green-700">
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
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-blue-600 hover:bg-blue-700 text-white"
                              onClick={() =>
                                navigate(`/products/${product.id}`)
                              }
                              title="عرض التفاصيل"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">عرض</span>
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                              onClick={() =>
                                navigate(`/products/${product.id}/edit`)
                              }
                              title="تعديل"
                            >
                              <Edit className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">تعديل</span>
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleOpenDeleteDialog(product)}
                              title="حذف"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">حذف</span>
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}

            {!isLoading && !error && totalItems > 0 && (
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={setCurrentPage}
                totalItems={totalItems}
                itemsPerPage={itemsPerPage}
              />
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف المنتج"
        description={`هل أنت متأكد من حذف المنتج "${deleteDialog.product?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
