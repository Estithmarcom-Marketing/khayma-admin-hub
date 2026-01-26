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
import { Loader2, Ticket } from 'lucide-react';
import { PromoCode, CreatePromoCodeRequest } from '@/types/api';

interface PromoCodeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreatePromoCodeRequest) => Promise<void>;
  promoCode?: PromoCode | null;
  isLoading?: boolean;
}

export function PromoCodeFormDialog({
  open,
  onOpenChange,
  onSubmit,
  promoCode,
  isLoading = false,
}: PromoCodeFormDialogProps) {
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<CreatePromoCodeRequest>({
    defaultValues: {
      code: '',
      value: 0,
      is_percentage: 1,
      is_active: 1,
      expires_at: '',
      usage_limit: 1,
    },
  });

  const isPercentage = watch('is_percentage');
  const isActive = watch('is_active');

  useEffect(() => {
    if (promoCode) {
      reset({
        code: promoCode.code,
        value: promoCode.value,
        is_percentage: promoCode.is_percentage ? 1 : 0,
        is_active: promoCode.is_active ? 1 : 0,
        expires_at: promoCode.expires_at ? promoCode.expires_at.split(' ')[0] : '',
        usage_limit: promoCode.usage_limit,
      });
    } else {
      reset({
        code: '',
        value: 0,
        is_percentage: 1,
        is_active: 1,
        expires_at: '',
        usage_limit: 1,
      });
    }
  }, [promoCode, reset]);

  const handleFormSubmit = async (data: CreatePromoCodeRequest) => {
    await onSubmit(data);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
              <Ticket className="h-5 w-5 text-primary" />
            </div>
            <div>
              <DialogTitle>{promoCode ? 'تعديل كود الخصم' : 'إضافة كود خصم جديد'}</DialogTitle>
              <DialogDescription>
                {promoCode ? 'تعديل بيانات كود الخصم' : 'أضف كود خصم جديد للعملاء'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="code">الكود *</Label>
            <Input
              id="code"
              {...register('code', {
                required: 'الكود مطلوب',
                maxLength: { value: 50, message: 'الكود يجب ألا يتجاوز 50 حرف' },
              })}
              placeholder="مثال: SUMMER2024"
              className={errors.code ? 'border-destructive' : ''}
              disabled={isLoading}
            />
            {errors.code && (
              <p className="text-sm text-destructive">{errors.code.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="value">القيمة *</Label>
              <Input
                id="value"
                type="number"
                step="0.01"
                {...register('value', {
                  required: 'القيمة مطلوبة',
                  min: { value: 0, message: 'القيمة يجب أن تكون أكبر من أو تساوي 0' },
                })}
                placeholder="0"
                className={errors.value ? 'border-destructive' : ''}
                disabled={isLoading}
              />
              {errors.value && (
                <p className="text-sm text-destructive">{errors.value.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="usage_limit">حد الاستخدام *</Label>
              <Input
                id="usage_limit"
                type="number"
                {...register('usage_limit', {
                  required: 'حد الاستخدام مطلوب',
                  min: { value: 1, message: 'حد الاستخدام يجب أن يكون على الأقل 1' },
                })}
                placeholder="1"
                className={errors.usage_limit ? 'border-destructive' : ''}
                disabled={isLoading}
              />
              {errors.usage_limit && (
                <p className="text-sm text-destructive">{errors.usage_limit.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="expires_at">تاريخ الانتهاء *</Label>
            <Input
              id="expires_at"
              type="date"
              {...register('expires_at', {
                required: 'تاريخ الانتهاء مطلوب',
              })}
              className={errors.expires_at ? 'border-destructive' : ''}
              disabled={isLoading}
              min={new Date().toISOString().split('T')[0]}
            />
            {errors.expires_at && (
              <p className="text-sm text-destructive">{errors.expires_at.message}</p>
            )}
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="is_percentage" className="cursor-pointer">
                نسبة مئوية
              </Label>
              <p className="text-sm text-muted-foreground">
                الخصم عبارة عن نسبة مئوية (%) وليس قيمة ثابتة
              </p>
            </div>
            <Switch
              id="is_percentage"
              checked={Boolean(isPercentage)}
              onCheckedChange={(checked) => setValue('is_percentage', checked ? 1 : 0)}
              disabled={isLoading}
            />
          </div>

          <div className="flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-0.5">
              <Label htmlFor="is_active" className="cursor-pointer">
                مفعل
              </Label>
              <p className="text-sm text-muted-foreground">
                السماح للعملاء باستخدام هذا الكود
              </p>
            </div>
            <Switch
              id="is_active"
              checked={Boolean(isActive)}
              onCheckedChange={(checked) => setValue('is_active', checked ? 1 : 0)}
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
              {promoCode ? 'حفظ التعديلات' : 'إضافة كود الخصم'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
