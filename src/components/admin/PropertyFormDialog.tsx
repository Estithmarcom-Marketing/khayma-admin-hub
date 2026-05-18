import { useState, useEffect } from 'react';
import { Property, CreatePropertyRequest } from '@/types/api';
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

interface PropertyFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreatePropertyRequest) => Promise<void>;
  property?: Property | null;
  isLoading?: boolean;
}

export function PropertyFormDialog({
  open,
  onOpenChange,
  onSubmit,
  property,
  isLoading = false,
}: PropertyFormDialogProps) {
  const [formData, setFormData] = useState<CreatePropertyRequest>({
    name_ar: '',
    name_en: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreatePropertyRequest, string>>>({});

  useEffect(() => {
    if (property) {
      setFormData({
        name_ar: property.name_ar,
        name_en: property.name_en,
      });
    } else {
      setFormData({
        name_ar: '',
        name_en: '',
      });
    }
    setErrors({});
  }, [property, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreatePropertyRequest, string>> = {};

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

  const handleInputChange = (field: keyof CreatePropertyRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{property ? 'تعديل الخاصية' : 'إضافة خاصية جديدة'}</DialogTitle>
          <DialogDescription>
            {property
              ? 'قم بتعديل بيانات الخاصية أدناه'
              : 'أدخل بيانات الخاصية الجديدة'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name Arabic */}
          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية *</Label>
            <Input
              id="name_ar"
              value={formData.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="مثال: الخامة"
              disabled={isLoading}
              className={errors.name_ar ? 'border-destructive' : ''}
            />
            {errors.name_ar && (
              <p className="text-sm text-destructive">{errors.name_ar}</p>
            )}
          </div>

          {/* Name English */}
          <div className="space-y-2">
            <Label htmlFor="name_en">الاسم بالإنجليزية *</Label>
            <Input
              id="name_en"
              value={formData.name_en}
              onChange={(e) => handleInputChange('name_en', e.target.value)}
              placeholder="Example: Material"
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
              {property ? 'حفظ التعديلات' : 'إضافة الخاصية'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
