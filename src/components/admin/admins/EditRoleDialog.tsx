import { useState, useEffect } from 'react';
import { Role } from '@/types';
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

export interface RoleFormData {
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
}

type FormErrors = Partial<Record<keyof RoleFormData, string>>;

const EMPTY_FORM: RoleFormData = {
  name_ar: '',
  name_en: '',
  description_ar: '',
  description_en: '',
};

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RoleFormData) => void;
  role: Role | null;
  isLoading?: boolean;
}

export function EditRoleDialog({
  open,
  onOpenChange,
  onSubmit,
  role,
  isLoading = false,
}: EditRoleDialogProps) {
  const [formData, setFormData] = useState<RoleFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (role) {
      setFormData({
        name_ar: role.name_ar,
        name_en: role.name_en,
        description_ar: role.description_ar,
        description_en: role.description_en,
      });
    } else {
      setFormData(EMPTY_FORM);
    }
    setErrors({});
  }, [role, open]);

  const handleInputChange = (field: keyof RoleFormData, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name_ar.trim()) newErrors.name_ar = 'الاسم بالعربية مطلوب';
    if (!formData.name_en.trim()) newErrors.name_en = 'الاسم بالإنجليزية مطلوب';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    onSubmit(formData);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>تعديل الدور</DialogTitle>
          <DialogDescription>قم بتعديل بيانات الدور أدناه</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="role-name-ar">الاسم بالعربية</Label>
              <Input
                id="role-name-ar"
                value={formData.name_ar}
                onChange={(e) => handleInputChange('name_ar', e.target.value)}
                placeholder="مدير"
                disabled={isLoading}
                className={errors.name_ar ? 'border-destructive' : ''}
              />
              {errors.name_ar && <p className="text-sm text-destructive">{errors.name_ar}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="role-name-en">الاسم بالإنجليزية</Label>
              <Input
                id="role-name-en"
                value={formData.name_en}
                onChange={(e) => handleInputChange('name_en', e.target.value)}
                placeholder="Admin"
                disabled={isLoading}
                dir="ltr"
                className={errors.name_en ? 'border-destructive' : ''}
              />
              {errors.name_en && <p className="text-sm text-destructive">{errors.name_en}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="role-desc-ar">الوصف بالعربية</Label>
            <Input
              id="role-desc-ar"
              value={formData.description_ar}
              onChange={(e) => handleInputChange('description_ar', e.target.value)}
              placeholder="صلاحيات كاملة للنظام"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="role-desc-en">الوصف بالإنجليزية</Label>
            <Input
              id="role-desc-en"
              value={formData.description_en}
              onChange={(e) => handleInputChange('description_en', e.target.value)}
              placeholder="Full system access"
              disabled={isLoading}
              dir="ltr"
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
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
