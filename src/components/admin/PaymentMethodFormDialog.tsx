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
import { Loader2, CreditCard } from "lucide-react";
import { ImageUploader } from "@/components/image-uploader";
import { PaymentMethod, UpdatePaymentMethodRequest } from "@/types/api";

interface PaymentMethodFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: UpdatePaymentMethodRequest) => Promise<void>;
  paymentMethod?: PaymentMethod | null;
  isLoading?: boolean;
}

export function PaymentMethodFormDialog({
  open,
  onOpenChange,
  onSubmit,
  paymentMethod,
  isLoading = false,
}: PaymentMethodFormDialogProps) {
  const [image, setImage] = useState<File | string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<UpdatePaymentMethodRequest>({
    defaultValues: {
      name_ar: "",
      name_en: "",
      is_active: 1,
      image: null,
    },
  });

  const isActive = watch("is_active");

  useEffect(() => {
    if (paymentMethod) {
      setImage(paymentMethod.image || null);
      reset({
        name_ar: paymentMethod.name_ar,
        name_en: paymentMethod.name_en,
        is_active: paymentMethod.is_active ? 1 : 0,
        image: paymentMethod.image || null,
      });
    } else {
      setImage(null);
      reset({
        name_ar: "",
        name_en: "",
        is_active: 1,
        image: null,
      });
    }
  }, [paymentMethod, reset]);

  const handleFormSubmit = async (data: UpdatePaymentMethodRequest) => {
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
              <CreditCard className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>تعديل وسيلة الدفع</DialogTitle>
              <DialogDescription>تعديل بيانات وسيلة الدفع</DialogDescription>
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
              placeholder="مثال: بطاقة ائتمان"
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
              placeholder="e.g., Credit Card"
              className={errors.name_en ? "border-destructive" : ""}
              disabled={isLoading}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">
                {errors.name_en.message}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="is_active" className="cursor-pointer">
                مفعل
              </Label>
              <p className="text-sm text-muted-foreground">
                السماح للعملاء باستخدام هذه الوسيلة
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
