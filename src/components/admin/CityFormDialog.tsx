import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Loader2, MapPin } from 'lucide-react';
import { City, CreateCityRequest } from '@/types/api';

interface CityFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateCityRequest) => Promise<void>;
  city?: City | null;
  isLoading?: boolean;
}

export function CityFormDialog({
  open,
  onOpenChange,
  onSubmit,
  city,
  isLoading = false,
}: CityFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreateCityRequest>({
    defaultValues: {
      name_ar: '',
      name_en: '',
      cost: '',
      estimated_delivery_days: '',
      is_active: 1,
      can_ship: 0,
    },
  });

  const isActive = watch('is_active');
  const canShip = watch('can_ship');

  useEffect(() => {
    if (city) {
      const shipment = city.shipments?.[0];
      reset({
        name_ar: city.name_ar,
        name_en: city.name_en,
        cost: shipment?.cost ?? '',
        estimated_delivery_days: shipment?.estimated_delivery_days ?? '',
        is_active: city.is_active ? 1 : 0,
        can_ship: city.can_ship ? 1 : 0,
      });
    } else {
      reset({
        name_ar: '',
        name_en: '',
        cost: '',
        estimated_delivery_days: '',
        is_active: 1,
        can_ship: 0,
      });
    }
  }, [city, reset]);

  const handleFormSubmit = async (data: CreateCityRequest) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <MapPin className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>
                {city ? 'تعديل المدينة' : 'إضافة مدينة جديدة'}
              </DialogTitle>
              <DialogDescription>
                {city ? 'تعديل بيانات المدينة' : 'أضف مدينة جديدة للنظام'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية *</Label>
            <Input
              id="name_ar"
              {...register('name_ar', {
                required: 'الاسم بالعربية مطلوب',
                maxLength: { value: 255, message: 'الاسم يجب ألا يتجاوز 255 حرف' },
              })}
              placeholder="مثال: الرياض"
              className={errors.name_ar ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.name_ar && (
              <p className="text-sm text-destructive">{errors.name_ar.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="name_en">الاسم بالإنجليزية *</Label>
            <Input
              id="name_en"
              {...register('name_en', {
                required: 'الاسم بالإنجليزية مطلوب',
                maxLength: { value: 255, message: 'الاسم يجب ألا يتجاوز 255 حرف' },
              })}
              placeholder="e.g., Riyadh"
              className={errors.name_en ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">{errors.name_en.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="cost">تكلفة الشحن *</Label>
            <Input
              id="cost"
              type="number"
              step="0.01"
              min="0"
              {...register('cost', {
                required: 'تكلفة الشحن مطلوبة',
                min: { value: 0, message: 'التكلفة يجب أن تكون 0 أو أكثر' },
              })}
              placeholder="0.00"
              className={errors.cost ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.cost && (
              <p className="text-sm text-destructive">{errors.cost.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="estimated_delivery_days">أيام التوصيل المتوقعة</Label>
            <Input
              id="estimated_delivery_days"
              type="number"
              min="1"
              {...register('estimated_delivery_days', {
                min: { value: 1, message: 'يجب أن يكون يوم واحد على الأقل' },
              })}
              placeholder="مثال: 3"
              className={errors.estimated_delivery_days ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.estimated_delivery_days && (
              <p className="text-sm text-destructive">{errors.estimated_delivery_days.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="is_active" className="cursor-pointer">
                مفعل
              </Label>
              <p className="text-sm text-muted-foreground">
                السماح باستخدام هذه المدينة في النظام
              </p>
            </div>
            <Switch
              id="is_active"
              checked={Boolean(isActive)}
              onCheckedChange={(checked) => setValue('is_active', checked ? 1 : 0)}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="can_ship" className="cursor-pointer">
                يمكن الشحن إليها
              </Label>
              <p className="text-sm text-muted-foreground">
                السماح بشحن الطلبات إلى هذه المدينة
              </p>
            </div>
            <Switch
              id="can_ship"
              checked={Boolean(canShip)}
              onCheckedChange={(checked) => setValue('can_ship', checked ? 1 : 0)}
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
              {city ? 'حفظ التعديلات' : 'إضافة المدينة'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
