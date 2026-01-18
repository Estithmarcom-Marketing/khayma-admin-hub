import { useState } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Plus, Edit2, Trash2, Shield, UserCheck, UserX, Key } from 'lucide-react';
import { mockAdmins, mockRoles } from '@/data/mockData';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/admin/Pagination';
import { ExcelActions } from '@/components/admin/ExcelActions';
import { Admin, AppRole } from '@/types';

const getRoleColor = (role: AppRole) => {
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

const getRoleLabel = (role: AppRole) => {
  const roleData = mockRoles.find(r => r.id === role);
  return roleData?.name_ar || role;
};

export default function Admins() {
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>('all');
  const [admins, setAdmins] = useState<Admin[]>(mockAdmins);

  const filteredAdmins = admins.filter(admin => {
    const matchesSearch = admin.name.includes(searchQuery) || 
                          admin.email.includes(searchQuery);
    const matchesRole = roleFilter === 'all' || admin.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const { paginatedItems, currentPage, totalPages, setCurrentPage, totalItems, itemsPerPage } = usePagination(filteredAdmins, { itemsPerPage: 10 });
  const startIndex = (currentPage - 1) * itemsPerPage;

  const handleImport = (data: Record<string, unknown>[]) => {
    const newAdmins: Admin[] = data.map((row, index) => ({
      id: admins.length + index + 1,
      name: String(row['الاسم'] || row['name'] || ''),
      email: String(row['البريد الإلكتروني'] || row['email'] || ''),
      phone: String(row['الهاتف'] || row['phone'] || ''),
      role: (row['الدور'] || row['role'] || 'viewer') as AppRole,
      is_active: row['نشط'] === 'نعم' || row['is_active'] === true,
      created_at: new Date().toISOString().split('T')[0],
    }));
    setAdmins([...admins, ...newAdmins]);
  };

  const exportData = admins.map(admin => ({
    name: admin.name,
    email: admin.email,
    phone: admin.phone || '',
    role: getRoleLabel(admin.role),
    is_active: admin.is_active ? 'نعم' : 'لا',
    created_at: admin.created_at,
    last_login: admin.last_login || '',
  }));

  const columns = [
    { key: 'name' as const, header: 'الاسم' },
    { key: 'email' as const, header: 'البريد الإلكتروني' },
    { key: 'phone' as const, header: 'الهاتف' },
    { key: 'role' as const, header: 'الدور' },
    { key: 'is_active' as const, header: 'نشط' },
    { key: 'created_at' as const, header: 'تاريخ الإنشاء' },
    { key: 'last_login' as const, header: 'آخر دخول' },
  ];

  return (
    <AdminLayout title="إدارة المشرفين">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">إدارة المشرفين</h1>
            <p className="text-muted-foreground">إدارة مشرفي النظام والصلاحيات</p>
          </div>
          <Dialog>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" />
                إضافة مشرف
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>إضافة مشرف جديد</DialogTitle>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">الاسم</label>
                  <Input placeholder="أدخل اسم المشرف" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">البريد الإلكتروني</label>
                  <Input type="email" placeholder="admin@example.com" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">رقم الهاتف</label>
                  <Input placeholder="+966500000000" />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">الدور</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="اختر الدور" />
                    </SelectTrigger>
                    <SelectContent>
                      {mockRoles.map(role => (
                        <SelectItem key={role.id} value={role.id}>
                          <div className="flex items-center gap-2">
                            <Shield className="h-4 w-4" />
                            {role.name_ar}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">كلمة المرور</label>
                  <Input type="password" placeholder="أدخل كلمة المرور" />
                </div>
                <Button className="w-full">إضافة المشرف</Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="admins" className="space-y-4">
          <TabsList>
            <TabsTrigger value="admins" className="gap-2">
              <UserCheck className="h-4 w-4" />
              المشرفين
            </TabsTrigger>
            <TabsTrigger value="roles" className="gap-2">
              <Shield className="h-4 w-4" />
              الأدوار
            </TabsTrigger>
          </TabsList>

          {/* Admins Tab */}
          <TabsContent value="admins" className="space-y-4">
            {/* Filters & Actions */}
            <Card>
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                  <div className="flex flex-1 gap-4">
                    <div className="relative flex-1 max-w-sm">
                      <Search className="absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <Input
                        placeholder="البحث في المشرفين..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pr-10"
                      />
                    </div>
                    <Select value={roleFilter} onValueChange={setRoleFilter}>
                      <SelectTrigger className="w-[180px]">
                        <SelectValue placeholder="جميع الأدوار" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">جميع الأدوار</SelectItem>
                        {mockRoles.map(role => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name_ar}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <ExcelActions
                    data={exportData}
                    columns={columns}
                    filename="admins"
                    onImport={handleImport}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Admins Table */}
            <Card>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="w-12">#</TableHead>
                      <TableHead>المشرف</TableHead>
                      <TableHead>الدور</TableHead>
                      <TableHead>الحالة</TableHead>
                      <TableHead>آخر دخول</TableHead>
                      <TableHead>تاريخ الإنشاء</TableHead>
                      <TableHead className="w-24">الإجراءات</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedItems.map((admin, index) => (
                      <TableRow key={admin.id}>
                        <TableCell className="font-medium">
                          {startIndex + index + 1}
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium">{admin.name}</span>
                            <span className="text-sm text-muted-foreground">{admin.email}</span>
                            {admin.phone && (
                              <span className="text-xs text-muted-foreground">{admin.phone}</span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell>
                          <Badge className={getRoleColor(admin.role)}>
                            <Shield className="h-3 w-3 ml-1" />
                            {getRoleLabel(admin.role)}
                          </Badge>
                        </TableCell>
                        <TableCell>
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
                        <TableCell className="text-muted-foreground">
                          {admin.last_login || 'لم يسجل دخول'}
                        </TableCell>
                        <TableCell className="text-muted-foreground">
                          {admin.created_at}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Edit2 className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8">
                              <Key className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            {/* Pagination */}
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
            />
          </TabsContent>

          {/* Roles Tab */}
          <TabsContent value="roles" className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              {mockRoles.map(role => (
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
                    <p className="text-sm text-muted-foreground mb-4">
                      {role.description_ar}
                    </p>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">
                        عدد المشرفين: {admins.filter(a => a.role === role.id).length}
                      </span>
                      <Button variant="outline" size="sm" disabled>
                        <Shield className="h-4 w-4 ml-2" />
                        الصلاحيات
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Permissions Notice */}
            <Card className="border-dashed border-2">
              <CardContent className="py-8 text-center">
                <Shield className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">إدارة الصلاحيات</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  سيتم إضافة نظام الصلاحيات التفصيلي في التحديث القادم. حالياً يتم التحكم بالصلاحيات عبر الأدوار فقط.
                </p>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AdminLayout>
  );
}
