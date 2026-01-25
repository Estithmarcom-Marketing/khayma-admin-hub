import { useState, useEffect } from 'react';
import { Size, CreateSizeRequest } from '@/types/size';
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
import { Loader2 } from 'lucide-react';

interface SizeFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateSizeRequest) => Promise<void>;
  size?: Size | null;
  isLoading?: boolean;
}

export function SizeFormDialog({
  open,
  onOpenChange,
  onSubmit,
  size,
  isLoading = false,
}: SizeFormDialogProps) {
  const [formData, setFormData] = useState<CreateSizeRequest>({
    name_ar: '',
    name_en: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreateSizeRequest, string>>>({});

  useEffect(() => {
    if (size) {
      setFormData({
        name_ar: size.name_ar,
        name_en: size.name_en,
      });
    } else {
      setFormData({
        name_ar: '',
        name_en: '',
      });
    }
    setErrors({});
  }, [size, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreateSizeRequest, string>> = {};

    if (!formData.name_ar.trim()) {
      newErrors.name_ar = 'الاسم بالعربية مطلوب';
    }

    if (!formData.name_en.trim()) {
      newErrors.name_en = 'الاسم بالإنجليزية مطلوب';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    await onSubmit(formData);
  };

  const handleInputChange = (field: keyof CreateSizeRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{size ? 'تعديل المقاس' : 'إضافة مقاس جديد'}</DialogTitle>
          <DialogDescription>
            {size
              ? 'قم بتعديل بيانات المقاس أدناه'
              : 'أدخل بيانات المقاس الجديد'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية</Label>
            <Input
              id="name_ar"
              value={formData.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="مثال: كبير"
              disabled={isLoading}
              className={errors.name_ar ? 'border-destructive' : ''}
            />
            {errors.name_ar && (
              <p className="text-sm text-destructive">{errors.name_ar}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="name_en">الاسم بالإنجليزية</Label>
            <Input
              id="name_en"
              value={formData.name_en}
              onChange={(e) => handleInputChange('name_en', e.target.value)}
              placeholder="Example: Large"
              disabled={isLoading}
              className={errors.name_en ? 'border-destructive' : ''}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">{errors.name_en}</p>
            )}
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
              {size ? 'حفظ التعديلات' : 'إضافة المقاس'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
