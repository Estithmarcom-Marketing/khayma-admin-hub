import { useState, useEffect } from 'react';
import { Role as ApiRole, Permission } from '@/types/api';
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

export interface RoleFormData {
  name: string;
  permission_ids: number[];
}

interface FormErrors {
  name?: string;
}

interface EditRoleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: RoleFormData) => void;
  role: ApiRole | null;
  permissions: Permission[];
  isLoading?: boolean;
}

export function EditRoleDialog({
  open,
  onOpenChange,
  onSubmit,
  role,
  permissions,
  isLoading = false,
}: EditRoleDialogProps) {
  const [formData, setFormData] = useState<RoleFormData>({ name: '', permission_ids: [] });
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (role) {
      const rolePermNames = role.permissions ?? [];
      const matchedIds = permissions
        .filter((p) => rolePermNames.includes(p.name))
        .map((p) => p.id);
      setFormData({
        name: role.name,
        permission_ids: matchedIds,
      });
    } else {
      setFormData({ name: '', permission_ids: [] });
    }
    setErrors({});
  }, [role, open, permissions]);

  const handleNameChange = (value: string) => {
    setFormData((prev) => ({ ...prev, name: value }));
    if (errors.name) setErrors({});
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
    if (!formData.name.trim()) newErrors.name = 'اسم الدور مطلوب';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateForm()) return;
    onSubmit(formData);
  };

  const allSelected = permissions.length > 0 && formData.permission_ids.length === permissions.length;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px]">
        <DialogHeader>
          <DialogTitle>تعديل الدور</DialogTitle>
          <DialogDescription>قم بتعديل بيانات الدور والصلاحيات</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="role-name">اسم الدور</Label>
            <Input
              id="role-name"
              value={formData.name}
              onChange={(e) => handleNameChange(e.target.value)}
              placeholder="مدير"
              disabled={isLoading}
              className={errors.name ? 'border-destructive' : ''}
            />
            {errors.name && <p className="text-sm text-destructive">{errors.name}</p>}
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
                  onClick={selectAllPermissions}
                  disabled={isLoading || allSelected}
                >
                  تحديد الكل
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-auto py-0 text-xs text-muted-foreground"
                  onClick={clearAllPermissions}
                  disabled={isLoading || formData.permission_ids.length === 0}
                >
                  إلغاء الكل
                </Button>
              </div>
            </div>

            <div className="max-h-48 overflow-y-auto rounded-md border p-3 space-y-2">
              {permissions.map((permission) => (
                <div key={permission.id} className="flex items-center gap-2">
                  <Checkbox
                    id={`edit-perm-${permission.id}`}
                    checked={formData.permission_ids.includes(permission.id)}
                    onCheckedChange={() => togglePermission(permission.id)}
                    disabled={isLoading}
                  />
                  <label
                    htmlFor={`edit-perm-${permission.id}`}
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
              حفظ التغييرات
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
