import { Admin, Role } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit2, Plus, Shield } from 'lucide-react';

const getRoleColor = (role: string) => {
  switch (role) {
    case 'admin':
      return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
    case 'moderator':
      return 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400';
    case 'editor':
      return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
    case 'viewer':
      return 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

interface RolesGridProps {
  roles: Role[];
  admins: Admin[];
  onEditRole: (role: Role) => void;
  onAddRole: () => void;
}

export function RolesGrid({ roles, admins, onEditRole, onAddRole }: RolesGridProps) {
  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="gap-2" onClick={onAddRole}>
          <Plus className="h-4 w-4" />
          إضافة دور
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {roles.map((role) => (
          <Card key={role.id} className="overflow-hidden">
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Badge className={getRoleColor(role.id)}>
                    <Shield className="h-3 w-3 ml-1" />
                    {role.name_ar}
                  </Badge>
                </CardTitle>
                <span className="text-sm text-muted-foreground">{role.name_en}</span>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">{role.description_ar}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm">
                  عدد المشرفين: {admins.filter((a) => a.roles.some((r) => r.name === role.id)).length}
                </span>
                <Button variant="outline" size="sm" onClick={() => onEditRole(role)}>
                  <Edit2 className="h-4 w-4 ml-2" />
                  تعديل
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-dashed border-2">
        <CardContent className="py-8 text-center">
          <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">إدارة الصلاحيات</h3>
          <p className="text-muted-foreground max-w-md mx-auto">
            سيتم إضافة نظام الصلاحيات التفصيلي في التحديث القادم. حالياً يتم التحكم بالصلاحيات
            عبر الأدوار فقط.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
