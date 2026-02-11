import { useState, useEffect } from 'react';
import { Permission } from '@/types/api';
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
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';

export interface CreateRoleFormData {
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  permission_ids: number[];
}

type FormErrors = Partial<Record<'name_ar' | 'name_en', string>>;

const EMPTY_FORM: CreateRoleFormData = {
  name_ar: '',
  name_en: '',
  description_ar: '',
  description_en: '',
  permission_ids: [],
};

interface AddRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateRoleFormData) => void;
  permissions: Permission[];
  isLoading?: boolean;
}

export function AddRoleDialog({
  open,
  onOpenChange,
  onSubmit,
  permissions,
  isLoading = false,
}: AddRoleDialogProps) {
  const [formData, setFormData] = useState<CreateRoleFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (open) {
      setFormData(EMPTY_FORM);
      setErrors({});
    }
  }, [open]);

  const handleInputChange = (field: keyof Omit<CreateRoleFormData, 'permission_ids'>, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const togglePermission = (id: number) => {
    setFormData((prev) => ({
      ...prev,
      permission_ids: prev.permission_ids.includes(id)
        ? prev.permission_ids.filter((p) => p !== id)
        : [...prev.permission_ids, id],
    }));
  };

  const selectAllPermissions = () => {
    setFormData((prev) => ({ ...prev, permission_ids: permissions.map((p) => p.id) }));
  };

  const clearAllPermissions = () => {
    setFormData((prev) => ({ ...prev, permission_ids: [] }));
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

  const allSelected = formData.permission_ids.length === permissions.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>إضافة دور جديد</DialogTitle>
          <DialogDescription>أدخل بيانات الدور وحدد الصلاحيات المناسبة</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="new-role-name-ar">الاسم بالعربية</Label>
              <Input
                id="new-role-name-ar"
                value={formData.name_ar}
                onChange={(e) => handleInputChange('name_ar', e.target.value)}
                placeholder="مشرف"
                disabled={isLoading}
                className={errors.name_ar ? 'border-destructive' : ''}
              />
              {errors.name_ar && <p className="text-sm text-destructive">{errors.name_ar}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-role-name-en">الاسم بالإنجليزية</Label>
              <Input
                id="new-role-name-en"
                value={formData.name_en}
                onChange={(e) => handleInputChange('name_en', e.target.value)}
                placeholder="Supervisor"
                disabled={isLoading}
                dir="ltr"
                className={errors.name_en ? 'border-destructive' : ''}
              />
              {errors.name_en && <p className="text-sm text-destructive">{errors.name_en}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-role-desc-ar">الوصف بالعربية</Label>
            <Input
              id="new-role-desc-ar"
              value={formData.description_ar}
              onChange={(e) => handleInputChange('description_ar', e.target.value)}
              placeholder="وصف مختصر للدور"
              disabled={isLoading}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="new-role-desc-en">الوصف بالإنجليزية</Label>
            <Input
              id="new-role-desc-en"
              value={formData.description_en}
              onChange={(e) => handleInputChange('description_en', e.target.value)}
              placeholder="Brief role description"
              disabled={isLoading}
              dir="ltr"
            />
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label>الصلاحيات</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto py-0 text-xs text-muted-foreground"
                  onClick={allSelected ? clearAllPermissions : selectAllPermissions}
                  disabled={isLoading}
                >
                  {allSelected ? 'إلغاء الكل' : 'تحديد الكل'}
                </Button>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-md border p-3 space-y-2">
              {permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`perm-${permission.id}`}
                    checked={formData.permission_ids.includes(permission.id)}
                    onCheckedChange={() => togglePermission(permission.id)}
                    disabled={isLoading}
                  />
                  <label
                    htmlFor={`perm-${permission.id}`}
                    className="text-sm cursor-pointer select-none"
                  >
                    {permission.name}
                  </label>
                </div>
              ))}
            </div>

            <p className="text-xs text-muted-foreground">
              {formData.permission_ids.length} من {permissions.length} صلاحية محددة
            </p>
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
              إضافة الدور
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
