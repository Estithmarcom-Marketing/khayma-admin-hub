import { useState, useEffect, useCallback } from "react";
import { Customer } from "@/types/customer";
import { customerService } from "@/services/customerService";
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
import { useNavigate } from "react-router-dom";
import {
  Search,
  Trash2,
  Mail,
  Phone,
  User,
  ShoppingCart,
  Eye,
} from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function Customers() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [appliedSearch, setAppliedSearch] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("العملاء");
  }, [setPageTitle]);

  const handleSearch = () => {
    setAppliedSearch(searchQuery);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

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
    customer: Customer | null;
  }>({
    open: false,
    customer: null,
  });

  const { toast } = useToast();

  const fetchCustomers = useCallback(
    async (page: number = 1, search?: string) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await customerService.getAll(page, search);

        if (response?.customers && Array.isArray(response.customers)) {
          setCustomers(response.customers);
          setPaginationMeta(response.meta);
        } else {
          setCustomers([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل العملاء";
        setError(errorMessage);
        setCustomers([]);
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
    fetchCustomers(1, appliedSearch || undefined);
  }, [fetchCustomers, appliedSearch]);

  const handlePageChange = (page: number) => {
    fetchCustomers(page, appliedSearch || undefined);
  };

  const handleOpenDeleteDialog = (customer: Customer) => {
    setDeleteDialog({ open: true, customer });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, customer: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.customer) return;

    setIsSubmitting(true);

    try {
      await customerService.delete(deleteDialog.customer.id);
      toast({
        title: "نجح",
        description: "تم حذف العميل بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchCustomers(targetPage);
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف العميل";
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
          <div className="flex flex-1 max-w-sm gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                type="search"
                placeholder="بحث عن عميل..."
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
            onRetry={() => fetchCustomers(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Customers Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {customers.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا يوجد عملاء"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "لا يوجد عملاء مسجلين حالياً"
                }
              />
            ) : (
              <>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="text-right">العميل</TableHead>
                      <TableHead className="text-right">
                        البريد الإلكتروني
                      </TableHead>
                      <TableHead className="text-right">رقم الهاتف</TableHead>
                      <TableHead className="text-right">الطلبات</TableHead>
                      <TableHead className="text-right">
                        تاريخ التسجيل
                      </TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {customers.map((customer) => (
                      <TableRow
                        key={customer.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            {customer.image ? (
                              <img
                                src={customer.image}
                                alt={customer.name}
                                className="h-10 w-10 rounded-full object-cover"
                              />
                            ) : (
                              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground">
                                <User className="h-5 w-5" />
                              </div>
                            )}
                            <span className="font-medium">{customer.name}</span>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Mail className="h-4 w-4" />
                            {customer.email}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div
                            className="flex items-center gap-2 text-muted-foreground"
                            dir="ltr"
                          >
                            <Phone className="h-4 w-4" />
                            {customer.phone || "-"}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <ShoppingCart className="h-4 w-4" />
                            {customer.orders_count ?? 0}
                          </div>
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {new Date(customer.created_at).toLocaleDateString(
                            "ar-SA",
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-8 gap-1"
                              onClick={() =>
                                navigate(`/customers/${customer.id}`)
                              }
                              title="عرض"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              عرض
                            </Button>
                            <Button
                              size="sm"
                              className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                              onClick={() => handleOpenDeleteDialog(customer)}
                              title="حذف"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              حذف
                            </Button>
                          </div>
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
        title="تأكيد حذف العميل"
        description={`هل أنت متأكد من حذف العميل "${deleteDialog.customer?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
