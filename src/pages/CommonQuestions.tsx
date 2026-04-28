import { useState, useEffect, useCallback } from "react";
import { CommonQuestion, CreateCommonQuestionRequest } from "@/types/api";
import { commonQuestionService } from "@/services/commonQuestionService";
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
import { CommonQuestionFormDialog } from "@/components/admin/CommonQuestionFormDialog";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Edit, Trash2, HelpCircle } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function CommonQuestions() {
  const [commonQuestions, setCommonQuestions] = useState<CommonQuestion[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("الأسئلة الشائعة");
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
    commonQuestion: CommonQuestion | null;
  }>({
    open: false,
    commonQuestion: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    commonQuestion: CommonQuestion | null;
  }>({
    open: false,
    commonQuestion: null,
  });

  const { toast } = useToast();

  const fetchCommonQuestions = useCallback(
    async (page: number = 1) => {
      setIsLoading(true);
      setError(null);

      try {
        const response = await commonQuestionService.getAll(page);

        if (
          response?.commonQuestions &&
          Array.isArray(response.commonQuestions)
        ) {
          setCommonQuestions(response.commonQuestions);
          setPaginationMeta(response.meta);
        } else {
          setCommonQuestions([]);
        }
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل الأسئلة الشائعة";
        setError(errorMessage);
        setCommonQuestions([]);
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
    fetchCommonQuestions();
  }, [fetchCommonQuestions]);

  const filteredCommonQuestions = (commonQuestions ?? []).filter(
    (question) =>
      question.question_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.question_en.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.answer_ar.toLowerCase().includes(searchQuery.toLowerCase()) ||
      question.answer_en.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  const handlePageChange = (page: number) => {
    fetchCommonQuestions(page);
  };

  const handleOpenFormDialog = (commonQuestion?: CommonQuestion) => {
    setFormDialog({ open: true, commonQuestion: commonQuestion || null });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, commonQuestion: null });
  };

  const handleFormSubmit = async (data: CreateCommonQuestionRequest) => {
    setIsSubmitting(true);

    try {
      if (formDialog.commonQuestion) {
        await commonQuestionService.update(formDialog.commonQuestion.id, data);
        toast({
          title: "نجح",
          description: "تم تحديث السؤال الشائع بنجاح",
        });
      } else {
        await commonQuestionService.create(data);
        toast({
          title: "نجح",
          description: "تم إضافة السؤال الشائع بنجاح",
        });
      }

      handleCloseFormDialog();
      await fetchCommonQuestions(paginationMeta.current_page);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حفظ السؤال الشائع";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenDeleteDialog = (commonQuestion: CommonQuestion) => {
    setDeleteDialog({ open: true, commonQuestion });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, commonQuestion: null });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.commonQuestion) return;

    setIsSubmitting(true);

    try {
      await commonQuestionService.delete(deleteDialog.commonQuestion.id);
      toast({
        title: "نجح",
        description: "تم حذف السؤال الشائع بنجاح",
      });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage =
        paginationMeta.current_page > newLastPage
          ? Math.max(1, newLastPage)
          : paginationMeta.current_page;

      await fetchCommonQuestions(targetPage);
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في حذف السؤال الشائع";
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
              placeholder="بحث في الأسئلة والأجوبة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pr-10"
              disabled={isLoading}
            />
          </div>
          <Button className="gap-2" onClick={() => handleOpenFormDialog()}>
            <Plus className="h-4 w-4" />
            إضافة سؤال شائع
          </Button>
        </div>

        {/* Error State */}
        {error && !isLoading && (
          <ErrorState
            message={error}
            onRetry={() => fetchCommonQuestions(paginationMeta.current_page)}
          />
        )}

        {/* Loading State */}
        {isLoading && <LoadingState />}

        {/* Common Questions Table */}
        {!isLoading && !error && (
          <div className="rounded-xl border border-border bg-card">
            {filteredCommonQuestions.length === 0 ? (
              <EmptyState
                icon={Search}
                title="لا توجد أسئلة شائعة"
                description={
                  searchQuery
                    ? "لم يتم العثور على نتائج مطابقة لبحثك"
                    : "ابدأ بإضافة سؤال شائع جديد"
                }
                action={
                  !searchQuery
                    ? {
                        label: "إضافة سؤال شائع",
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
                      <TableHead className="text-right">السؤال</TableHead>
                      <TableHead className="text-right">الإجابة</TableHead>
                      <TableHead className="text-right">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCommonQuestions.map((question) => (
                      <TableRow
                        key={question.id}
                        className="cursor-pointer transition-colors hover:bg-muted/50"
                      >
                        <TableCell>
                          <div className="flex items-start gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                              <HelpCircle className="h-5 w-5" />
                            </div>
                            <div className="space-y-1">
                              <p className="font-medium">
                                {question.question_ar}
                              </p>
                              <p className="text-sm text-muted-foreground">
                                {question.question_en}
                              </p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="space-y-1 max-w-md">
                            <p className="text-sm line-clamp-2">
                              {question.answer_ar}
                            </p>
                            <p className="text-xs text-muted-foreground line-clamp-2">
                              {question.answer_en}
                            </p>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8"
                              onClick={() => handleOpenFormDialog(question)}
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-8 w-8 text-destructive hover:text-destructive"
                              onClick={() => handleOpenDeleteDialog(question)}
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
      <CommonQuestionFormDialog
        open={formDialog.open}
        onOpenChange={handleCloseFormDialog}
        onSubmit={handleFormSubmit}
        commonQuestion={formDialog.commonQuestion}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        onOpenChange={handleCloseDeleteDialog}
        onConfirm={handleConfirmDelete}
        title="تأكيد حذف السؤال الشائع"
        description={`هل أنت متأكد من حذف السؤال "${deleteDialog.commonQuestion?.question_ar}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
      />
    </>
  );
}
