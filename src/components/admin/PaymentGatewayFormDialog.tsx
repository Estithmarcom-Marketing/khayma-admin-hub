import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, ShieldCheck } from "lucide-react";
import { ImageUploader } from "@/components/image-uploader";
import { PaymentGateway, UpdatePaymentGatewayRequest } from "@/types/api";

const GATEWAY_PROVIDERS = [
  { value: "tabby", label: "Tabby" },
  { value: "tamara", label: "Tamara" },
  { value: "apple_pay", label: "Apple Pay" },
  { value: "mada", label: "Mada" },
  { value: "visa_mastercard", label: "Visa/Mastercard" },
];

interface PaymentGatewayFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UpdatePaymentGatewayRequest) => Promise<void>;
  paymentGateway?: PaymentGateway | null;
  isLoading?: boolean;
}

export function PaymentGatewayFormDialog({
  open,
  onOpenChange,
  onSubmit,
  paymentGateway,
  isLoading = false,
}: PaymentGatewayFormDialogProps) {
  const [image, setImage] = useState<File | string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UpdatePaymentGatewayRequest>({
    defaultValues: {
      name_ar: "",
      name_en: "",
      gateway: "",
      is_active: 1,
      image: null,
    },
  });

  const isActive = watch("is_active");
  const gatewayValue = watch("gateway");

  useEffect(() => {
    if (paymentGateway) {
      setImage(paymentGateway.image || null);
      reset({
        name_ar: paymentGateway.name_ar,
        name_en: paymentGateway.name_en,
        gateway: paymentGateway.gateway,
        is_active: paymentGateway.is_active ? 1 : 0,
        image: paymentGateway.image || null,
      });
    } else {
      setImage(null);
      reset({
        name_ar: "",
        name_en: "",
        gateway: "",
        is_active: 1,
        image: null,
      });
    }
  }, [paymentGateway, reset]);

  const handleFormSubmit = async (data: UpdatePaymentGatewayRequest) => {
    await onSubmit({
      ...data,
      image: image instanceof File ? image : undefined,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <ShieldCheck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>تعديل بوابة الدفع</DialogTitle>
              <DialogDescription>تعديل بيانات بوابة الدفع</DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div dir="rtl" className="space-y-2">
            <Label>الصورة</Label>
            <ImageUploader value={image} onChange={(file) => setImage(file)} />
          </div>

          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية *</Label>
            <Input
              id="name_ar"
              {...register("name_ar", {
                required: "الاسم بالعربية مطلوب",
                maxLength: {
                  value: 255,
                  message: "الاسم يجب ألا يتجاوز 255 حرف",
                },
              })}
              placeholder="مثال: تابي"
              className={errors.name_ar ? "border-destructive" : ""}
              disabled={isLoading}
            />
            {errors.name_ar && (
              <p className="text-sm text-destructive">
                {errors.name_ar.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="name_en">الاسم بالإنجليزية *</Label>
            <Input
              id="name_en"
              {...register("name_en", {
                required: "الاسم بالإنجليزية مطلوب",
                maxLength: {
                  value: 255,
                  message: "الاسم يجب ألا يتجاوز 255 حرف",
                },
              })}
              placeholder="e.g., Tabby"
              className={errors.name_en ? "border-destructive" : ""}
              disabled={isLoading}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">
                {errors.name_en.message}
              </p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="gateway">الموفر *</Label>
            <Select
              value={gatewayValue}
              onValueChange={(value) => setValue("gateway", value)}
              disabled={isLoading}
            >
              <SelectTrigger
                id="gateway"
                className={errors.gateway ? "border-destructive" : ""}
              >
                <SelectValue placeholder="اختر الموفّر" />
              </SelectTrigger>
              <SelectContent>
                {GATEWAY_PROVIDERS.map((provider) => (
                  <SelectItem key={provider.value} value={provider.value}>
                    {provider.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <input
              type="hidden"
              {...register("gateway", { required: "الموفر مطلوب" })}
            />
            {errors.gateway && (
              <p className="text-sm text-destructive">
                {errors.gateway.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="is_active" className="cursor-pointer">
                مفعل
              </Label>
              <p className="text-sm text-muted-foreground">
                السماح للعملاء باستخدام هذه البوابة
              </p>
            </div>
            <Switch
              id="is_active"
              checked={Boolean(isActive)}
              onCheckedChange={(checked) =>
                setValue("is_active", checked ? 1 : 0)
              }
              disabled={isLoading}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoading}
            >
              إلغاء
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="ml-2 h-4 w-4 animate-spin" />}
              حفظ التعديلات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
