import { useState, useMemo } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Shield, UserCheck } from 'lucide-react';
import { mockAdmins, mockRoles, mockPermissions } from '@/data/mockData';
import { usePagination } from '@/hooks/usePagination';
import { Admin, Role } from '@/types';
import { toast } from 'sonner';

import { AdminsTable } from '@/components/admin/admins/AdminsTable';
import { RolesGrid } from '@/components/admin/admins/RolesGrid';
import { AddAdminDialog, AddAdminFormData } from '@/components/admin/admins/AddAdminDialog';
import { EditRoleDialog, RoleFormData } from '@/components/admin/admins/EditRoleDialog';
import { AddRoleDialog, CreateRoleFormData } from '@/components/admin/admins/AddRoleDialog';

export default function Admins() {
  const [admins, setAdmins] = useState<Admin[]>(mockAdmins);
  const [roles, setRoles] = useState<Role[]>(mockRoles);

  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [addAdminOpen, setAddAdminOpen] = useState(false);
  const [addRoleOpen, setAddRoleOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const filteredAdmins = useMemo(
    () =>
      admins.filter((admin) => {
        const matchesSearch =
          admin.name.includes(searchQuery) || admin.email.includes(searchQuery);
        const matchesRole = roleFilter === 'all' || admin.role === roleFilter;
        return matchesSearch && matchesRole;
      }),
    [admins, searchQuery, roleFilter],
  );

  const { paginatedItems, currentPage, totalPages, setCurrentPage, totalItems, itemsPerPage } =
    usePagination(filteredAdmins, { itemsPerPage: 10 });

  const startIndex = (currentPage - 1) * itemsPerPage;

  const handleAddAdmin = (data: AddAdminFormData) => {
    const newAdmin: Admin = {
      id: admins.length + 1,
      name: data.name,
      email: data.email,
      phone: data.phone || undefined,
      role: data.role_id as Admin['role'],
      is_active: true,
      created_at: new Date().toISOString().split('T')[0],
    };
    setAdmins((prev) => [...prev, newAdmin]);
    setAddAdminOpen(false);
    toast.success('تم إضافة المشرف بنجاح');
  };

  const handleEditRole = (data: RoleFormData) => {
    if (!editingRole) return;
    setRoles((prev) =>
      prev.map((r) => (r.id === editingRole.id ? { ...r, ...data } : r)),
    );
    setEditingRole(null);
    toast.success('تم تحديث الدور بنجاح');
  };

  const handleAddRole = (data: CreateRoleFormData) => {
    const newRole: Role = {
      id: data.name_en.toLowerCase().replace(/\s+/g, '_') as Role['id'],
      name_ar: data.name_ar,
      name_en: data.name_en,
      description_ar: data.description_ar,
      description_en: data.description_en,
    };
    setRoles((prev) => [...prev, newRole]);
    setAddRoleOpen(false);
    toast.success('تم إضافة الدور بنجاح');
  };

  return (
    <AdminLayout title="إدارة المشرفين">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">إدارة المشرفين</h1>
            <p className="text-muted-foreground">إدارة مشرفي النظام والصلاحيات</p>
          </div>
          <Button className="gap-2" onClick={() => setAddAdminOpen(true)}>
            <Plus className="h-4 w-4" />
            إضافة مشرف
          </Button>
        </div>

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

          <TabsContent value="admins" className="space-y-4">
            <AdminsTable
              admins={paginatedItems}
              roles={roles}
              startIndex={startIndex}
              currentPage={currentPage}
              totalPages={totalPages}
              totalItems={totalItems}
              itemsPerPage={itemsPerPage}
              onPageChange={setCurrentPage}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
              roleFilter={roleFilter}
              onRoleFilterChange={setRoleFilter}
              onEdit={() => {}}
              onDelete={() => {}}
            />
          </TabsContent>

          <TabsContent value="roles" className="space-y-4">
            <RolesGrid
              roles={roles}
              admins={admins}
              onEditRole={setEditingRole}
              onAddRole={() => setAddRoleOpen(true)}
            />
          </TabsContent>
        </Tabs>

        <AddAdminDialog
          open={addAdminOpen}
          onOpenChange={setAddAdminOpen}
          onSubmit={handleAddAdmin}
          roles={roles}
        />

        <EditRoleDialog
          open={!!editingRole}
          onOpenChange={(open) => !open && setEditingRole(null)}
          onSubmit={handleEditRole}
          role={editingRole}
        />

        <AddRoleDialog
          open={addRoleOpen}
          onOpenChange={setAddRoleOpen}
          onSubmit={handleAddRole}
          permissions={mockPermissions}
        />
      </div>
    </AdminLayout>
  );
}
