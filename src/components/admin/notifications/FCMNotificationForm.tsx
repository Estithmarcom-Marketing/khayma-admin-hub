import { useEffect, useState, useCallback } from "react";
import { useForm, Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { ScrollArea } from "@/components/ui/scroll-area";
import { LoadingState } from "@/components/ui/loading-state";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Loader2,
  Send,
  Bell,
  Users,
  Radio,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Customer } from "@/types/customer";
import { customerService } from "@/services/customerService";
import { fcmNotificationService } from "@/services/fcmNotificationService";
import { useToast } from "@/hooks/use-toast";

interface FCMFormData {
  title: string;
  body: string;
  notificationType: "all" | "users";
  topic?: string;
  selectedUserIds?: number[];
}

export function FCMNotificationForm() {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchCustomers, setSearchCustomers] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalCustomers, setTotalCustomers] = useState(0);
  const [perPage, setPerPage] = useState(10);

  const { toast } = useToast();

  const {
    register,
    handleSubmit,
    control,
    watch,
    reset,
    formState: { errors },
  } = useForm<FCMFormData>({
    defaultValues: {
      title: "",
      body: "",
      notificationType: "all",
      topic: "offers",
      selectedUserIds: [],
    },
  });

  const notificationType = watch("notificationType");
  const selectedUserIds = watch("selectedUserIds");

  // Fetch customers with pagination and search
  const fetchCustomers = useCallback(
    async (page: number = 1, search: string = "") => {
      setIsLoadingCustomers(true);
      try {
        const response = await customerService.getAll(
          page,
          search || undefined,
        );
        setCustomers(response.customers || []);
        setCurrentPage(response.meta?.current_page || 1);
        setLastPage(response.meta?.last_page || 1);
        setTotalCustomers(response.meta?.total || 0);
        setPerPage(response.meta?.per_page || 10);
      } catch (err: any) {
        const errorMessage =
          err?.response?.data?.message || "فشل في تحميل العملاء";
        toast({
          title: "خطأ",
          description: errorMessage,
          variant: "destructive",
        });
      } finally {
        setIsLoadingCustomers(false);
      }
    },
    [toast],
  );

  // Fetch on mount
  useEffect(() => {
    fetchCustomers(1, "");
  }, [fetchCustomers]);

  const handleSearch = async () => {
    await fetchCustomers(1, searchCustomers);
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  const handleNextPage = async () => {
    if (currentPage < lastPage) {
      await fetchCustomers(currentPage + 1, searchCustomers);
    }
  };

  const handlePrevPage = async () => {
    if (currentPage > 1) {
      await fetchCustomers(currentPage - 1, searchCustomers);
    }
  };

  const handleFormSubmit = async (data: FCMFormData) => {
    // Validation
    if (!data.title.trim()) {
      toast({
        title: "خطأ",
        description: "العنوان مطلوب",
        variant: "destructive",
      });
      return;
    }

    if (!data.body.trim()) {
      toast({
        title: "خطأ",
        description: "المحتوى مطلوب",
        variant: "destructive",
      });
      return;
    }

    if (data.notificationType === "all") {
      if (!data.topic?.trim()) {
        toast({
          title: "خطأ",
          description: "الموضوع مطلوب عند الإرسال للكل",
          variant: "destructive",
        });
        return;
      }
    } else if (data.notificationType === "users") {
      if (!data.selectedUserIds || data.selectedUserIds.length === 0) {
        toast({
          title: "خطأ",
          description: "يجب اختيار عميل واحد على الأقل",
          variant: "destructive",
        });
        return;
      }
    }

    setIsSubmitting(true);

    try {
      if (data.notificationType === "all") {
        await fcmNotificationService.sendToTopic({
          title: data.title,
          body: data.body,
          topic: data.topic || "offers",
        });
      } else {
        await fcmNotificationService.sendToUsers({
          title: data.title,
          body: data.body,
          users: data.selectedUserIds || [],
        });
      }

      toast({
        title: "نجح",
        description: "تم إرسال الإشعار بنجاح",
      });

      reset();
    } catch (err: any) {
      const errorMessage =
        err?.response?.data?.message || "فشل في إرسال الإشعار";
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
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <div className="grid lg:grid-cols-2 gap-5">
        {/* Notification Type Selection */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Radio className="h-5 w-5" />
              نوع الإرسال
            </CardTitle>
            <CardDescription>اختر كيفية إرسال الإشعار</CardDescription>
          </CardHeader>
          <CardContent>
            <Controller
              name="notificationType"
              control={control}
              render={({ field }) => (
                <RadioGroup
                  dir="rtl"
                  value={field.value}
                  onValueChange={field.onChange}
                >
                  <div className="flex items-center space-x-2 mb-4 gap-2">
                    <RadioGroupItem value="all" id="all-users" />
                    <Label
                      htmlFor="all-users"
                      className="cursor-pointer font-normal flex items-center gap-2"
                    >
                      <Bell className="h-4 w-4" />
                      إرسال للكل
                    </Label>
                  </div>
                  <div className="flex items-center space-x-2 gap-2">
                    <RadioGroupItem value="users" id="specific-users" />
                    <Label
                      htmlFor="specific-users"
                      className="cursor-pointer font-normal flex items-center gap-2"
                    >
                      <Users className="h-4 w-4" />
                      إرسال لعملاء محددين
                    </Label>
                  </div>
                </RadioGroup>
              )}
            />
          </CardContent>
        </Card>

        {/* Message Content */}
        <Card>
          <CardHeader>
            <CardTitle>محتوى الإشعار</CardTitle>
            <CardDescription>أدخل عنوان ومحتوى الإشعار</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="title">العنوان *</Label>
              <Input
                id="title"
                {...register("title", {
                  required: "العنوان مطلوب",
                  maxLength: {
                    value: 255,
                    message: "العنوان يجب ألا يتجاوز 255 حرف",
                  },
                })}
                placeholder="مثال: عرض خاص"
                disabled={isSubmitting}
                className={errors.title ? "border-destructive" : ""}
              />
              {errors.title && (
                <p className="text-sm text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="body">المحتوى *</Label>
              <Textarea
                id="body"
                {...register("body", {
                  required: "المحتوى مطلوب",
                  maxLength: {
                    value: 1000,
                    message: "المحتوى يجب ألا يتجاوز 1000 حرف",
                  },
                })}
                placeholder="أدخل محتوى الإشعار..."
                disabled={isSubmitting}
                rows={4}
                className={errors.body ? "border-destructive" : ""}
              />
              {errors.body && (
                <p className="text-sm text-destructive">
                  {errors.body.message}
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Topic Selection - Only for "All" */}
        {notificationType === "all" && (
          <Card>
            <CardHeader>
              <CardTitle>الموضوع</CardTitle>
              <CardDescription>اختر موضوع الإشعار</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <Label htmlFor="topic">الموضوع *</Label>
                <Controller
                  name="topic"
                  control={control}
                  rules={{ required: "الموضوع مطلوب" }}
                  render={({ field }) => (
                    <Select
                      value={field.value || "offers"}
                      onValueChange={field.onChange}
                      disabled={isSubmitting}
                    >
                      <SelectTrigger
                        id="topic"
                        className={errors.topic ? "border-destructive" : ""}
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="offers">عروض (Offers)</SelectItem>
                        <SelectItem value="general">عام (General)</SelectItem>
                      </SelectContent>
                    </Select>
                  )}
                />
                {errors.topic && (
                  <p className="text-sm text-destructive">
                    {errors.topic.message}
                  </p>
                )}
                <p className="text-xs text-muted-foreground">
                  سيتم إرسال الإشعار لجميع المستخدمين المشتركين في هذا الموضوع
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Customers Selection - Only for "Users" */}
        {notificationType === "users" && (
          <Card>
            <CardHeader>
              <CardTitle>اختيار العملاء</CardTitle>
              <CardDescription>
                اختر العملاء الذين تريد إرسال الإشعار لهم
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="customer-search">البحث عن عميل</Label>
                <div className="flex gap-2">
                  <Input
                    id="customer-search"
                    type="search"
                    placeholder="ابحث بالاسم أو البريد الإلكتروني..."
                    value={searchCustomers}
                    onChange={(e) => setSearchCustomers(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    disabled={isLoadingCustomers || isSubmitting}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSearch}
                    disabled={isLoadingCustomers || isSubmitting}
                  >
                    بحث
                  </Button>
                </div>
              </div>

              {isLoadingCustomers ? (
                <LoadingState message="جاري تحميل العملاء..." />
              ) : customers.length === 0 ? (
                <div className="py-8 text-center text-muted-foreground">
                  {searchCustomers ? "لا توجد نتائج بحث" : "لا توجد عملاء"}
                </div>
              ) : (
                <>
                  <ScrollArea className="h-[400px] border rounded-md p-4">
                    <div className="space-y-3">
                      {customers.map((customer) => (
                        <div
                          key={customer.id}
                          className="flex items-start space-x-3"
                        >
                          <Controller
                            name="selectedUserIds"
                            control={control}
                            render={({ field }) => (
                              <Checkbox
                                id={`customer-${customer.id}`}
                                checked={
                                  field.value?.includes(customer.id) || false
                                }
                                onCheckedChange={(checked) => {
                                  const currentValue = field.value || [];
                                  if (checked) {
                                    field.onChange([
                                      ...currentValue,
                                      customer.id,
                                    ]);
                                  } else {
                                    field.onChange(
                                      currentValue.filter(
                                        (id) => id !== customer.id,
                                      ),
                                    );
                                  }
                                }}
                                disabled={isSubmitting}
                              />
                            )}
                          />
                          <Label
                            htmlFor={`customer-${customer.id}`}
                            className="flex-1 cursor-pointer font-normal pt-1"
                          >
                            <div className="font-medium">{customer.name}</div>
                            <div className="text-sm text-muted-foreground">
                              {customer.email}
                            </div>
                          </Label>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Pagination Info */}
                  <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                    الصفحة {currentPage} من {lastPage} (إجمالي {totalCustomers}{" "}
                    عميل)
                  </div>

                  {/* Pagination Buttons */}
                  <div className="flex gap-2 justify-between">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handlePrevPage}
                      disabled={
                        currentPage === 1 || isLoadingCustomers || isSubmitting
                      }
                      className="gap-2"
                    >
                      <ChevronRight className="h-4 w-4" />
                      السابق
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleNextPage}
                      disabled={
                        currentPage === lastPage ||
                        isLoadingCustomers ||
                        isSubmitting
                      }
                      className="gap-2"
                    >
                      التالي
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                  </div>
                </>
              )}

              {selectedUserIds && selectedUserIds.length > 0 && (
                <div className="text-sm text-muted-foreground bg-muted p-2 rounded">
                  تم اختيار {selectedUserIds.length} عميل
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
      {/* Submit Button */}
      <div className="flex gap-4">
        <Button
          type="submit"
          disabled={isSubmitting || isLoadingCustomers}
          className="gap-2"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              جاري الإرسال...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              إرسال الإشعار
            </>
          )}
        </Button>
        <Button
          type="reset"
          variant="outline"
          onClick={() => reset()}
          disabled={isSubmitting}
        >
          إعادة تعيين
        </Button>
      </div>
    </form>
  );
}
