import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ContactMessage } from "@/types/api";
import { contactUsService } from "@/services/contactUsService";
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
import { MarkContactedDialog } from "@/components/contactUs/MarkContactedDialog";
import { useToast } from "@/hooks/use-toast";
import { Search, Trash2, CheckCircle, XCircle } from "lucide-react";
import { useLayout } from "@/contexts/LayoutContext";

export default function ContactUs() {
  const navigate = useNavigate();
  const { toast } = useToast();

  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { setPageTitle } = useLayout();

  useEffect(() => {
    setPageTitle("رسائل التواصل");
  }, [setPageTitle]);

  // searchQuery drives the input value immediately (responsive UI)
  const [searchQuery, setSearchQuery] = useState("");
  // debouncedSearch is what actually triggers the API call
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [filterContacted, setFilterContacted] = useState<"all" | "0" | "1">(
    "all",
  );

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    message: ContactMessage | null;
  }>({
    open: false,
    message: null,
  });

  const [markContactedDialog, setMarkContactedDialog] = useState<{
    open: boolean;
    message: ContactMessage | null;
    action: "mark" | "cancel";
  }>({
    open: false,
    message: null,
    action: "mark",
  });

  // Debounce: update debouncedSearch 500ms after the user stops typing
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const fetchMessages = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const contacted =
        filterContacted === "all" ? undefined : filterContacted === "1";
      const response = await contactUsService.getAll(
        contacted,
        debouncedSearch || undefined,
      );

      if (response?.contact_us && Array.isArray(response.contact_us)) {
        setMessages(response.contact_us);
      } else {
        setMessages([]);
      }
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحميل الرسائل";
      setError(errorMessage);
      setMessages([]);
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [filterContacted, debouncedSearch, toast]);

  useEffect(() => {
    fetchMessages();
  }, [fetchMessages]);

  const handleMarkContacted = async (
    messageId: string,
    action: "mark" | "cancel" = "mark",
  ) => {
    setIsSubmitting(true);
    try {
      if (action === "cancel") {
        await contactUsService.cancelContacted(messageId);
      } else {
        await contactUsService.markAsContacted(messageId);
      }

      setMessages((prev) =>
        prev.map((msg) =>
          msg.id === messageId ? { ...msg, contacted: action === "mark" } : msg,
        ),
      );
      toast({
        title: "نجح",
        description:
          action === "mark" ? "تم تحديد كمتواصل" : "تم إلغاء حالة المتواصل",
      });
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في تحديث الرسالة";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setMarkContactedDialog({ open: false, message: null, action: "mark" });
    }
  };

  const handleDeleteMessage = (message: ContactMessage) => {
    setDeleteDialog({ open: true, message });
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.message) return;

    setIsSubmitting(true);
    try {
      await contactUsService.delete(deleteDialog.message.id);
      setMessages((prev) =>
        prev.filter((msg) => msg.id !== deleteDialog.message!.id),
      );
      toast({
        title: "نجح",
        description: "تم حذف الرسالة بنجاح",
      });
    } catch (err: any) {
      const errorMessage = err?.response?.data?.message || "فشل في حذف الرسالة";
      toast({
        title: "خطأ",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
      setDeleteDialog({ open: false, message: null });
    }
  };

  return (
    <>
      <div className="animate-fade-in space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold">رسائل التواصل</h1>
            <p className="text-sm text-muted-foreground">
              إدارة رسائل العملاء والرد على استفساراتهم
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="بحث عن الاسم أو الهاتف أو الرسالة..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select
            value={filterContacted}
            onValueChange={(value: any) => setFilterContacted(value)}
          >
            <SelectTrigger className="w-full sm:w-48">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">الكل</SelectItem>
              <SelectItem value="0">لم يتم التواصل</SelectItem>
              <SelectItem value="1">تم التواصل</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Content */}
        {isLoading ? (
          <LoadingState />
        ) : error ? (
          <ErrorState message={error} onRetry={fetchMessages} />
        ) : messages.length === 0 ? (
          <EmptyState
            title={searchQuery ? "لا توجد نتائج" : "لا توجد رسائل"}
            description={
              searchQuery
                ? "حاول البحث عن شيء آخر"
                : "لا توجد رسائل تواصل حالياً"
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-lg border border-border">
            <Table>
              <TableHeader>
                <TableRow className="bg-muted">
                  <TableHead className="text-right">الاسم</TableHead>
                  <TableHead className="text-right">الهاتف</TableHead>
                  <TableHead className="text-right">الرسالة</TableHead>
                  <TableHead className="text-right">الحالة</TableHead>
                  <TableHead className="text-right">الإجراءات</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {messages.map((message) => (
                  <TableRow key={message.id} className="hover:bg-muted/50">
                    <TableCell className="font-medium">
                      {message.name}
                    </TableCell>
                    <TableCell className="font-mono text-sm">
                      {message.phone}
                    </TableCell>
                    <TableCell className="max-w-xs text-sm text-muted-foreground">
                      <div className="line-clamp-2">{message.message}</div>
                    </TableCell>
                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium ${
                          message.contacted
                            ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                            : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        }`}
                      >
                        {message.contacted ? "تم التواصل" : "في الانتظار"}
                      </span>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {message.contacted ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setMarkContactedDialog({
                                open: true,
                                message,
                                action: "cancel",
                              })
                            }
                            title="إلغاء حالة المتواصل"
                            className="text-yellow-600 hover:text-yellow-700"
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              setMarkContactedDialog({
                                open: true,
                                message,
                                action: "mark",
                              })
                            }
                            title="تحديد كمتواصل"
                            className="text-green-600 hover:text-green-700"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </Button>
                        )}
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteMessage(message)}
                          title="حذف"
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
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

      {/* Mark Contacted Dialog */}
      <MarkContactedDialog
        open={markContactedDialog.open}
        message={markContactedDialog.message}
        action={markContactedDialog.action}
        isLoading={isSubmitting}
        onConfirm={() => {
          if (markContactedDialog.message) {
            handleMarkContacted(
              markContactedDialog.message.id,
              markContactedDialog.action,
            );
          }
        }}
        onOpenChange={(open) =>
          setMarkContactedDialog({
            open,
            message: markContactedDialog.message,
            action: markContactedDialog.action,
          })
        }
      />

      {/* Delete Confirm Dialog */}
      <DeleteConfirmDialog
        open={deleteDialog.open}
        title="حذف الرسالة"
        description={`هل أنت متأكد من رغبتك في حذف رسالة من "${deleteDialog.message?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
        isLoading={isSubmitting}
        onConfirm={handleConfirmDelete}
        onOpenChange={(open) =>
          setDeleteDialog({ open, message: deleteDialog.message })
        }
      />
    </>
  );
}
