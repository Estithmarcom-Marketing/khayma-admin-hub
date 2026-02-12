import { useState, useEffect } from 'react';
import { Admin } from '@/types';
import { Role } from '@/types/api';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Loader2, Shield } from 'lucide-react';

export interface AddAdminFormData {
  name: string;
  email: string;
  role_id: string;
  password: string;
  is_active: boolean;
}

type FormErrors = Partial<Record<keyof AddAdminFormData, string>>;

const EMPTY_FORM: AddAdminFormData = {
  name: '',
  email: '',
  role_id: '',
  password: '',
  is_active: true,
};

interface AddAdminDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: AddAdminFormData) => void;
  admin?: Admin | null;
  roles: Role[];
  isLoading?: boolean;
}

export function AddAdminDialog({
  open,
  onOpenChange,
  onSubmit,
  admin = null,
  roles,
  isLoading = false,
}: AddAdminDialogProps) {
  const [formData, setFormData] = useState<AddAdminFormData>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});

  const isEditing = !!admin;

  useEffect(() => {
    if (open) {
      if (admin) {
        setFormData({
          name: admin.name,
          email: admin.email,
          role_id: admin.roles?.[0]?.id ? String(admin.roles[0].id) : '',
          password: '',
          is_active: admin.is_active,
        });
      } else {
        setFormData(EMPTY_FORM);
      }
      setErrors({});
    }
  }, [open, admin]);

  const handleInputChange = (field: keyof AddAdminFormData, value: string | boolean) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) newErrors.name = 'الاسم مطلوب';
    if (!formData.email.trim()) newErrors.email = 'البريد الإلكتروني مطلوب';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email))
      newErrors.email = 'البريد الإلكتروني غير صحيح';
    if (!formData.role_id) newErrors.role_id = 'الدور مطلوب';

    if (isEditing) {
      if (formData.password && formData.password.length < 8)
        newErrors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    } else {
      if (!formData.password.trim()) newErrors.password = 'كلمة المرور مطلوبة';
      else if (formData.password.length < 8)
        newErrors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل';
    }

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
          <DialogTitle>{isEditing ? 'تعديل المشرف' : 'إضافة مشرف جديد'}</DialogTitle>
          <DialogDescription>
            {isEditing ? 'تعديل بيانات المشرف' : 'أدخل بيانات المشرف الجديد'}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="admin-name">الاسم</Label>
            <Input
              id="admin-name"
              value={formData.name}
              onChange={(e) => handleInputChange('name', e.target.value)}
              placeholder="أدخل اسم المشرف"
              disabled={isLoading}
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-email">البريد الإلكتروني</Label>
            <Input
              id="admin-email"
              type="email"
              value={formData.email}
              onChange={(e) => handleInputChange('email', e.target.value)}
              placeholder="admin@example.com"
              disabled={isLoading}
              dir="ltr"
              className={errors.email ? 'border-destructive' : ''}
            />
            {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-role">الدور</Label>
            <Select
              value={formData.role_id}
              onValueChange={(value) => handleInputChange('role_id', value)}
              disabled={isLoading}
            >
              <SelectTrigger
                id="admin-role"
                className={errors.role_id ? 'border-destructive' : ''}
              >
                <SelectValue placeholder="اختر الدور" />
              </SelectTrigger>
              <SelectContent>
                {roles.map((role) => (
                  <SelectItem key={role.id} value={String(role.id)}>
                    <div className="flex items-center gap-2">
                      <Shield className="h-4 w-4" />
                      {role.name}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.role_id && <p className="text-sm text-destructive">{errors.role_id}</p>}
          </div>

          <div className="space-y-2">
            <Label htmlFor="admin-password">
              {isEditing ? 'كلمة المرور (اتركها فارغة للإبقاء على الحالية)' : 'كلمة المرور'}
            </Label>
            <Input
              id="admin-password"
              type="password"
              value={formData.password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              placeholder={isEditing ? 'كلمة المرور الجديدة' : '8 أحرف على الأقل'}
              disabled={isLoading}
              dir="ltr"
              className={errors.password ? 'border-destructive' : ''}
            />
            {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
          </div>

          {isEditing && (
            <div className="flex items-center justify-between">
              <Label htmlFor="admin-active">الحالة</Label>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {formData.is_active ? 'نشط' : 'غير نشط'}
                </span>
                <Switch
                  id="admin-active"
                  checked={formData.is_active}
                  onCheckedChange={(checked) => handleInputChange('is_active', checked)}
                  disabled={isLoading}
                />
              </div>
            </div>
          )}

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
              {isEditing ? 'حفظ التعديلات' : 'إضافة المشرف'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
