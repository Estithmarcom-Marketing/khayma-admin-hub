import { useState, useEffect } from 'react';
import { Color, CreateColorRequest } from '@/types/api';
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

interface ColorFormDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateColorRequest) => Promise<void>;
  color?: Color | null;
  isLoading?: boolean;
}

export function ColorFormDialog({
  open,
  onOpenChange,
  onSubmit,
  color,
  isLoading = false,
}: ColorFormDialogProps) {
  const [formData, setFormData] = useState<CreateColorRequest>({
    name_ar: '',
    name_en: '',
    code: '#000000',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof CreateColorRequest, string>>>({});

  useEffect(() => {
    if (color) {
      setFormData({
        name_ar: color.name_ar,
        name_en: color.name_en,
        code: color.code,
      });
    } else {
      setFormData({
        name_ar: '',
        name_en: '',
        code: '#000000',
      });
    }
    setErrors({});
  }, [color, open]);

  const validateForm = (): boolean => {
    const newErrors: Partial<Record<keyof CreateColorRequest, string>> = {};

    if (!formData.name_ar.trim()) {
      newErrors.name_ar = 'الاسم بالعربية مطلوب';
    }

    if (!formData.name_en.trim()) {
      newErrors.name_en = 'الاسم بالإنجليزية مطلوب';
    }

    if (!formData.code.trim()) {
      newErrors.code = 'كود اللون مطلوب';
    } else if (!/^#[0-9A-Fa-f]{6}$/i.test(formData.code)) {
      newErrors.code = 'كود اللون يجب أن يكون بصيغة hex صحيحة (مثال: #FF5733)';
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

  const handleInputChange = (field: keyof CreateColorRequest, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{color ? 'تعديل اللون' : 'إضافة لون جديد'}</DialogTitle>
          <DialogDescription>
            {color
              ? 'قم بتعديل بيانات اللون أدناه'
              : 'أدخل بيانات اللون الجديد'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name_ar">الاسم بالعربية</Label>
            <Input
              id="name_ar"
              value={formData.name_ar}
              onChange={(e) => handleInputChange('name_ar', e.target.value)}
              placeholder="مثال: أحمر"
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
              placeholder="Example: Red"
              disabled={isLoading}
              className={errors.name_en ? 'border-destructive' : ''}
            />
            {errors.name_en && (
              <p className="text-sm text-destructive">{errors.name_en}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="code">كود اللون (Hex)</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id="code"
                  value={formData.code}
                  onChange={(e) => handleInputChange('code', e.target.value.toUpperCase())}
                  placeholder="#FF5733"
                  disabled={isLoading}
                  className={errors.code ? 'border-destructive' : ''}
                />
                {errors.code && (
                  <p className="text-sm text-destructive mt-1">{errors.code}</p>
                )}
              </div>
              <div
                className="h-10 w-16 rounded-md border-2 border-border shadow-sm"
                style={{ backgroundColor: formData.code }}
              />
            </div>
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
              {color ? 'حفظ التعديلات' : 'إضافة اللون'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
