import { Role } from '@/types/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Edit2, Plus, Shield, Trash2 } from 'lucide-react';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';

const ROLE_COLORS = [
  'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  'bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-400',
];

const getRoleColor = (index: number) => {
  return ROLE_COLORS[index % ROLE_COLORS.length];
};

interface RolesGridProps {
  roles: Role[];
  isLoading: boolean;
  error: string | null;
  onRetry: () => void;
  onEditRole: (role: Role) => void;
  onDeleteRole: (role: Role) => void;
  onAddRole: () => void;
}

export function RolesGrid({
  roles,
  isLoading,
  error,
  onRetry,
  onEditRole,
  onDeleteRole,
  onAddRole,
}: RolesGridProps) {
  if (isLoading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button className="gap-2" onClick={onAddRole}>
          <Plus className="h-4 w-4" />
          إضافة دور
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {roles.map((role, index) => {
          const permissions = role.permissions ?? [];

          return (
            <Card key={role.id} className="overflow-hidden">
              <CardHeader className="pb-2">
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    <Badge className={getRoleColor(index)}>
                      <Shield className="h-3 w-3 ml-1" />
                      {role.name}
                    </Badge>
                  </CardTitle>
                  <span className="text-sm text-muted-foreground">
                    {role.permissions_count ?? permissions.length} صلاحية
                  </span>
                </div>
              </CardHeader>
              <CardContent>
                {permissions.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {permissions.slice(0, 4).map((perm) => (
                      <Badge key={perm} variant="outline" className="text-xs">
                        {perm}
                      </Badge>
                    ))}
                    {permissions.length > 4 && (
                      <Badge variant="outline" className="text-xs">
                        +{permissions.length - 4}
                      </Badge>
                    )}
                  </div>
                )}
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    عدد المشرفين: {role.users_count ?? 0}
                  </span>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => onEditRole(role)}>
                      <Edit2 className="h-4 w-4 ml-2" />
                      تعديل
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                      onClick={() => onDeleteRole(role)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {roles.length === 0 && (
        <Card className="border-dashed border-2">
          <CardContent className="py-8 text-center">
            <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">لا توجد أدوار</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              قم بإضافة أدوار جديدة لتنظيم صلاحيات المشرفين في النظام.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
