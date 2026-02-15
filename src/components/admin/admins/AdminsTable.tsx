import { Admin } from '@/types';
import { Role } from '@/types/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Pagination } from '@/components/admin/Pagination';
import { Search, Edit, Trash2, Key, Shield, UserCheck, UserX } from 'lucide-react';

const getRoleColor = (roleName: string) => {
  switch (roleName) {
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

interface AdminsTableProps {
  admins: Admin[];
  roles: Role[];
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  onPageChange: (page: number) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  roleFilter: string;
  onRoleFilterChange: (value: string) => void;
  onEdit: (admin: Admin) => void;
  onDelete: (admin: Admin) => void;
}

export function AdminsTable({
  admins,
  roles,
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  onPageChange,
  searchQuery,
  onSearchChange,
  roleFilter,
  onRoleFilterChange,
  onEdit,
  onDelete,
}: AdminsTableProps) {
  const startIndex = (currentPage - 1) * itemsPerPage;

  const filteredAdmins = admins.filter((admin) => {
    const matchesSearch =
      admin.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      admin.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole =
      roleFilter === 'all' || admin.roles.some((r) => r.name === roleFilter);
    return matchesSearch && matchesRole;
  });

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="البحث في المشرفين..."
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pr-10"
          />
        </div>
        <Select value={roleFilter} onValueChange={onRoleFilterChange}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="جميع الأدوار" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">جميع الأدوار</SelectItem>
            {roles.map((role) => (
              <SelectItem key={role.id} value={role.name}>
                {role.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="rounded-xl border border-border bg-card">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="text-right w-12">#</TableHead>
              <TableHead className="text-right">المشرف</TableHead>
              <TableHead className="text-right">الدور</TableHead>
              <TableHead className="text-right">الحالة</TableHead>
              <TableHead className="text-right">تاريخ الإنشاء</TableHead>
              <TableHead className="text-right">الإجراءات</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredAdmins.map((admin, index) => (
              <TableRow key={admin.id} className="cursor-pointer transition-colors hover:bg-muted/50">
                <TableCell className="font-medium text-right">
                  {startIndex + index + 1}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-col items-start">
                    <span className="font-medium">{admin.name}</span>
                    <span className="text-sm text-muted-foreground">{admin.email}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex flex-wrap gap-1">
                    {admin.roles.length > 0 ? (
                      admin.roles.map((role) => (
                        <Badge key={role.id} className={getRoleColor(role.name)}>
                          <Shield className="h-3 w-3 ml-1" />
                          {role.name}
                        </Badge>
                      ))
                    ) : (
                      <span className="text-sm text-muted-foreground">—</span>
                    )}
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  {admin.is_active ? (
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      <UserCheck className="h-3 w-3 ml-1" />
                      نشط
                    </Badge>
                  ) : (
                    <Badge variant="outline" className="text-red-600 border-red-600">
                      <UserX className="h-3 w-3 ml-1" />
                      غير نشط
                    </Badge>
                  )}
                </TableCell>
                <TableCell className="text-muted-foreground text-right">
                  {admin.created_at}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      className="h-8 gap-1 bg-amber-600 hover:bg-amber-700 text-white"
                      onClick={() => onEdit(admin)}
                      title="تعديل"
                    >
                      <Edit className="h-3.5 w-3.5" />
                      تعديل
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 gap-1 bg-blue-600 hover:bg-blue-700 text-white"
                      title="إعادة تعيين كلمة المرور"
                    >
                      <Key className="h-3.5 w-3.5" />
                      كلمة المرور
                    </Button>
                    <Button
                      size="sm"
                      className="h-8 gap-1 bg-red-600 hover:bg-red-700 text-white"
                      onClick={() => onDelete(admin)}
                      title="حذف"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      حذف
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
      />
    </div>
  );
}
