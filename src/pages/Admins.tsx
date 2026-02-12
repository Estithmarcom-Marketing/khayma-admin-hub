import { useState, useEffect, useCallback } from 'react';
import { AdminLayout } from '@/layouts/AdminLayout';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Plus, Shield, UserCheck } from 'lucide-react';
import { mockRoles, mockPermissions } from '@/data/mockData';
import { Admin, Role } from '@/types';
import { Role as ApiRole } from '@/types/api';
import { useToast } from '@/hooks/use-toast';
import { PaginationMeta } from '@/types/pagination';

import { AdminsTable } from '@/components/admin/admins/AdminsTable';
import { RolesGrid } from '@/components/admin/admins/RolesGrid';
import { AddAdminDialog, AddAdminFormData } from '@/components/admin/admins/AddAdminDialog';
import { EditRoleDialog, RoleFormData } from '@/components/admin/admins/EditRoleDialog';
import { AddRoleDialog, CreateRoleFormData } from '@/components/admin/admins/AddRoleDialog';
import { DeleteConfirmDialog } from '@/components/admin/DeleteConfirmDialog';
import { LoadingState } from '@/components/ui/loading-state';
import { ErrorState } from '@/components/ui/error-state';
import { adminService } from '@/services/adminService';
import { roleService } from '@/services/roleService';

export default function Admins() {
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [roles, setRoles] = useState<Role[]>(mockRoles);
  const [apiRoles, setApiRoles] = useState<ApiRole[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');

  const [paginationMeta, setPaginationMeta] = useState<PaginationMeta>({
    current_page: 1,
    from: 0,
    last_page: 1,
    per_page: 10,
    to: 0,
    total: 0,
  });

  const [formDialog, setFormDialog] = useState<{
    open: boolean;
    admin: Admin | null;
  }>({
    open: false,
    admin: null,
  });

  const [deleteDialog, setDeleteDialog] = useState<{
    open: boolean;
    admin: Admin | null;
  }>({
    open: false,
    admin: null,
  });

  const [addRoleOpen, setAddRoleOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const { toast } = useToast();

  const fetchAdmins = useCallback(async (page: number = 1) => {
    setIsLoading(true);
    setError(null);

    try {
      const response = await adminService.getAll(page);

      setAdmins(response.admins);
      if (response.meta) {
        setPaginationMeta(response.meta);
      }
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'فشل في تحميل المشرفين';
      setError(errorMessage);
      setAdmins([]);
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const fetchRoles = useCallback(async () => {
    try {
      const response = await roleService.getAllRoles();
      setApiRoles(response.data.roles || []);
    } catch (err: unknown) {
      toast({
        title: 'خطأ',
        description: (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'فشل في تحميل الأدوار',
        variant: 'destructive',
      });
    }
  }, [toast]);

  useEffect(() => {
    fetchAdmins();
    fetchRoles();
  }, [fetchAdmins, fetchRoles]);

  const handlePageChange = (page: number) => {
    fetchAdmins(page);
  };

  const handleOpenCreateDialog = () => {
    setFormDialog({ open: true, admin: null });
  };

  const handleOpenEditDialog = (admin: Admin) => {
    setFormDialog({ open: true, admin });
  };

  const handleCloseFormDialog = () => {
    setFormDialog({ open: false, admin: null });
  };

  const handleOpenDeleteDialog = (admin: Admin) => {
    setDeleteDialog({ open: true, admin });
  };

  const handleCloseDeleteDialog = () => {
    setDeleteDialog({ open: false, admin: null });
  };

  const handleSubmitForm = async (data: AddAdminFormData) => {
    setIsSubmitting(true);

    try {
      const isUpdate = !!formDialog.admin;

      if (isUpdate) {
        const updateData: Record<string, unknown> = {
          name: data.name,
          email: data.email,
          is_active: data.is_active,
          role_id: data.role_id ? Number(data.role_id) : undefined,
        };
        if (data.password) {
          updateData.password = data.password;
        }
        await adminService.update(formDialog.admin!.id, updateData);
        toast({ title: 'نجح', description: 'تم تحديث المشرف بنجاح' });
      } else {
        await adminService.create({
          name: data.name,
          email: data.email,
          password: data.password,
          role_id: data.role_id ? Number(data.role_id) : undefined,
        });
        toast({ title: 'نجح', description: 'تم إضافة المشرف بنجاح' });
      }

      handleCloseFormDialog();
      const targetPage = isUpdate ? paginationMeta.current_page : 1;
      await fetchAdmins(targetPage);
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        (formDialog.admin ? 'فشل في تحديث المشرف' : 'فشل في إضافة المشرف');
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteDialog.admin) return;

    setIsSubmitting(true);

    try {
      await adminService.delete(deleteDialog.admin.id);
      toast({ title: 'نجح', description: 'تم حذف المشرف بنجاح' });

      handleCloseDeleteDialog();

      const newTotal = paginationMeta.total - 1;
      const newLastPage = Math.ceil(newTotal / paginationMeta.per_page);
      const targetPage = paginationMeta.current_page > newLastPage
        ? Math.max(1, newLastPage)
        : paginationMeta.current_page;

      await fetchAdmins(targetPage);
    } catch (err: unknown) {
      const errorMessage = (err as { response?: { data?: { message?: string } } })?.response?.data?.message || 'فشل في حذف المشرف';
      toast({
        title: 'خطأ',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditRole = (data: RoleFormData) => {
    if (!editingRole) return;
    setRoles((prev) =>
      prev.map((r) => (r.id === editingRole.id ? { ...r, ...data } : r)),
    );
    setEditingRole(null);
    toast({ title: 'نجح', description: 'تم تحديث الدور بنجاح' });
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
    toast({ title: 'نجح', description: 'تم إضافة الدور بنجاح' });
  };

  return (
    <AdminLayout title="إدارة المشرفين">
      <div className="animate-fade-in space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">إدارة المشرفين</h1>
            <p className="text-muted-foreground">إدارة مشرفي النظام والصلاحيات</p>
          </div>
          <Button className="gap-2" onClick={handleOpenCreateDialog}>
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
            {error && !isLoading && (
              <ErrorState
                message={error}
                onRetry={() => fetchAdmins(paginationMeta.current_page)}
              />
            )}

            {isLoading ? (
              <LoadingState />
            ) : (
              !error && (
                <AdminsTable
                  admins={admins}
                  roles={roles}
                  currentPage={paginationMeta.current_page}
                  totalPages={paginationMeta.last_page}
                  totalItems={paginationMeta.total}
                  itemsPerPage={paginationMeta.per_page}
                  onPageChange={handlePageChange}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  roleFilter={roleFilter}
                  onRoleFilterChange={setRoleFilter}
                  onEdit={handleOpenEditDialog}
                  onDelete={handleOpenDeleteDialog}
                />
              )
            )}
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
          open={formDialog.open}
          onOpenChange={handleCloseFormDialog}
          onSubmit={handleSubmitForm}
          admin={formDialog.admin}
          roles={apiRoles}
          isLoading={isSubmitting}
        />

        <DeleteConfirmDialog
          open={deleteDialog.open}
          onOpenChange={handleCloseDeleteDialog}
          onConfirm={handleConfirmDelete}
          title="تأكيد حذف المشرف"
          description={`هل أنت متأكد من حذف المشرف "${deleteDialog.admin?.name}"؟ لا يمكن التراجع عن هذا الإجراء.`}
          isLoading={isSubmitting}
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
