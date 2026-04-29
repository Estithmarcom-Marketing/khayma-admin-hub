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
import { Loader2, Truck } from "lucide-react";
import { ImageUploader } from "@/components/image-uploader";
import { DeliveryMethod, CreateDeliveryMethodRequest } from "@/types/api";

interface DeliveryMethodFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateDeliveryMethodRequest) => Promise<void>;
  deliveryMethod?: DeliveryMethod | null;
  isLoading?: boolean;
}

export function DeliveryMethodFormDialog({
  open,
  onOpenChange,
  onSubmit,
  deliveryMethod,
  isLoading = false,
}: DeliveryMethodFormDialogProps) {
  const [image, setImage] = useState<File | string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateDeliveryMethodRequest>({
    defaultValues: {
      name_ar: "",
      name_en: "",
      is_active: 1,
      has_shipping_cost: 0,
      image: null,
    },
  });

  const isActive = watch("is_active");
  const hasShippingCost = watch("has_shipping_cost");

  useEffect(() => {
    if (deliveryMethod) {
      setImage(deliveryMethod.image || null);
      reset({
        name_ar: deliveryMethod.name_ar,
        name_en: deliveryMethod.name_en,
        is_active: deliveryMethod.is_active ? 1 : 0,
        has_shipping_cost: deliveryMethod.has_shipping_cost ? 1 : 0,
        image: deliveryMethod.image || null,
      });
    } else {
      setImage(null);
      reset({
        name_ar: "",
        name_en: "",
        is_active: 1,
        has_shipping_cost: 0,
        image: null,
      });
    }
  }, [deliveryMethod, reset]);

  const handleFormSubmit = async (data: CreateDeliveryMethodRequest) => {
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
              <Truck className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>
                {deliveryMethod
                  ? "تعديل طريقة التوصيل"
                  : "إضافة طريقة توصيل جديدة"}
              </DialogTitle>
              <DialogDescription>
                {deliveryMethod
                  ? "تعديل بيانات طريقة التوصيل"
                  : "أضف طريقة توصيل جديدة"}
              </DialogDescription>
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
              placeholder="مثال: توصيل سريع"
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
              placeholder="e.g., Express Delivery"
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
                السماح للعملاء باستخدام هذه الطريقة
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

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="has_shipping_cost" className="cursor-pointer">
                له تكلفة شحن
              </Label>
              <p className="text-sm text-muted-foreground">
                تحديد ما إذا كانت هذه الطريقة تتضمن تكلفة شحن
              </p>
            </div>
            <Switch
              id="has_shipping_cost"
              checked={Boolean(hasShippingCost)}
              onCheckedChange={(checked) =>
                setValue("has_shipping_cost", checked ? 1 : 0)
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
              {deliveryMethod ? "حفظ التعديلات" : "إضافة طريقة التوصيل"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
