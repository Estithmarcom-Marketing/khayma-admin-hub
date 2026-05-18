import { useState, useEffect, useCallback } from "react";
import { Property, CreatePropertyRequest } from "@/types/api";
import { propertyService } from "@/services/propertyService";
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
import { PropertyFormDialog } from "@/components/admin/PropertyFormDialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Sliders,
} from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Properties() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("الخصائص");
  }, [setPageTitle]);

  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    property: Property | null;
  }>({
    open: false,
    property: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    property: Property | null;
  }>({
    open: false,
    property: null,
  });

  const { toast } = useToast();

  const fetchProperties = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await propertyService.getAll(page);

        if (response?.properties && Array.isArray(response.properties)) {
          setProperties(response.properties);
          setPaginationMeta(response.meta);
        } else {
          setProperties([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل الخصائص";
        setError(errorMessage);
        setProperties([]);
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
    fetchProperties();
  }, [fetchProperties]);

  const filteredProperties = (properties ?? []).filter(
    (property) =>
      property.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      property.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchProperties(page);
  };

  const handleOpenFormDialog = (property?: Property) => {
    setFormDialog({ open: true, property: property || null });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, property: null });
  };

  const handleFormSubmit = async (data: CreatePropertyRequest) => {
    setIsSubmitting(true);

    try {
      if (formDialog.property) {
        await propertyService.update(formDialog.property.id, data);
        toast({
          title: "نجح",
          description: "تم تحديث الخاصية بنجاح",
        });
      } else {
        await propertyService.create(data);
        toast({
          title: "نجح",
          description: "تم إضافة الخاصية بنجاح",
        });
      }

      handleCloseFormDialog();
      await fetchProperties(paginationMeta.current_page);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حفظ الخاصية";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (property: Property) => {
    setDeleteDialog({ open: true, property });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, property: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.property) return;

    setIsSubmitting(true);

    try {
      await propertyService.delete(deleteDialog.property.id);
      toast({
        title: "نجح",
        description: "تم حذف الخاصية بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchProperties(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف الخاصية";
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
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="بحث عن خاصية..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={() => handleOpenFormDialog()}>
            <Plus className="h-4 w-4" />
            إضافة خاصية
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchProperties(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Properties Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredProperties.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد خصائص"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة خاصية جديدة"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة خاصية",
                        onClick: () => handleOpenFormDialog(),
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
                      <TableHead className="text-right">الخاصية (بالعربية)</TableHead>
                      <TableHead className="text-right">الخاصية (بالإنجليزية)</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredProperties.map((property) => (
                      <TableRow
                        key={property.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <Sliders className="h-5 w-5" />
                            </div>
                            <span className="font-medium">{property.name_ar}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {property.name_en}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenFormDialog(property)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(property)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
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

      {/* Form Dialog */}
      <PropertyFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        property={formDialog.property}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف الخاصية"
        description={`هل أنت متأكد من حذف الخاصية "${deleteDialog.property?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
