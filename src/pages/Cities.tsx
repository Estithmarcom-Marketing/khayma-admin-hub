import { useState, useEffect, useCallback } from "react";
import { City, CreateCityRequest } from "@/types/api";
import { cityService } from "@/services/cityService";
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
import { CityFormDialog } from "@/components/admin/CityFormDialog";
import { useToast } from "@/hooks/use-toast";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  MapPin,
  CheckCircle,
  XCircle,
} from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Cities() {
  const [cities, setCities] = useState<City[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("المدن");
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
    city: City | null;
  }>({
    open: false,
    city: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    city: City | null;
  }>({
    open: false,
    city: null,
  });

  const { toast } = useToast();

  const fetchCities = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await cityService.getAll(page);

        if (response?.cities && Array.isArray(response.cities)) {
          setCities(response.cities);
          setPaginationMeta(response.meta);
        } else {
          setCities([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل المدن";
        setError(errorMessage);
        setCities([]);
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
    fetchCities();
  }, [fetchCities]);

  const filteredCities = (cities ?? []).filter(
    (city) =>
      city.name_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      city.name_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchCities(page);
  };

  const handleOpenFormDialog = (city?: City) => {
    setFormDialog({ open: true, city: city || null });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, city: null });
  };

  const handleFormSubmit = async (data: CreateCityRequest) => {
    setIsSubmitting(true);

    try {
      if (formDialog.city) {
        await cityService.update(formDialog.city.id, data);
        toast({
          title: "نجح",
          description: "تم تحديث المدينة بنجاح",
        });
      } else {
        await cityService.create(data);
        toast({
          title: "نجح",
          description: "تم إضافة المدينة بنجاح",
        });
      }

      handleCloseFormDialog();
      await fetchCities(paginationMeta.current_page);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حفظ المدينة";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (city: City) => {
    setDeleteDialog({ open: true, city });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, city: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.city) return;

    setIsSubmitting(true);

    try {
      await cityService.delete(deleteDialog.city.id);
      toast({
        title: "نجح",
        description: "تم حذف المدينة بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchCities(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف المدينة";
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
              placeholder="بحث عن مدينة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={() => handleOpenFormDialog()}>
            <Plus className="h-4 w-4" />
            إضافة مدينة
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchCities(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Cities Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredCities.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد مدن"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة مدينة جديدة"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة مدينة",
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
                      <TableHead className="text-right">المدينة</TableHead>
                      <TableHead className="text-right">
                        الاسم بالإنجليزية
                      </TableHead>
                      <TableHead className="text-right">تكلفة الشحن</TableHead>
                      <TableHead className="text-right">أيام التوصيل</TableHead>
                      <TableHead className="text-right">الحالة</TableHead>
                      <TableHead className="text-right">يمكن الشحن</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCities.map((city) => (
                      <TableRow
                        key={city.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                              <MapPin className="h-5 w-5" />
                            </div>
                            <span className="font-medium">{city.name_ar}</span>
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {city.name_en}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {city.shipments?.[0]?.cost != null
                            ? `${city.shipments[0].cost} ر.س`
                            : "—"}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {city.shipments?.[0]?.estimated_delivery_days != null
                            ? `${city.shipments[0].estimated_delivery_days} يوم`
                            : "—"}
                        </TableCell>
                        <TableCell>
                          {city.is_active ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                              <CheckCircle className="h-3 w-3" />
                              مفعل
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-destructive/20 px-3 py-1 text-xs font-medium text-destructive">
                              <XCircle className="h-3 w-3" />
                              معطل
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          {city.can_ship ? (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-success/20 px-3 py-1 text-xs font-medium text-success">
                              <CheckCircle className="h-3 w-3" />
                              نعم
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-muted px-3 py-1 text-xs font-medium text-muted-foreground">
                              <XCircle className="h-3 w-3" />
                              لا
                            </span>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenFormDialog(city)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(city)}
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
      <CityFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        city={formDialog.city}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف المدينة"
        description={`هل أنت متأكد من حذف المدينة "${deleteDialog.city?.name_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
