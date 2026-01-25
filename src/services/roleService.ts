import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Role, Permission, CreateRoleRequest, UpdateRoleRequest, User } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}`;

export const roleService = {
  // Roles CRUD
  getAllRoles: async (): Promise<ApiResponse<Role[]>> => {
    const response = await api.get(`${BASE_PATH}/roles`);
    return response.data;
  },

  getRoleById: async (id: number): Promise<ApiResponse<Role>> => {
    const response = await api.get(`${BASE_PATH}/roles/${id}`);
    return response.data;
  },

  createRole: async (data: CreateRoleRequest): Promise<ApiResponse<Role>> => {
    const response = await api.post(`${BASE_PATH}/roles`, data);
    return response.data;
  },

  updateRole: async (id: number, data: UpdateRoleRequest): Promise<ApiResponse<Role>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    
    if (data.name) formData.append('name', data.name);
    if (data.permissions) {
      data.permissions.forEach((perm, index) => {
        formData.append(`permissions[${index}][id]`, String(perm.id));
      });
    }
    
    const response = await api.post(`${BASE_PATH}/roles/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  deleteRole: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/roles/${id}`);
    return response.data;
  },

  // Create role with permissions
  createRoleWithPermissions: async (data: CreateRoleRequest): Promise<ApiResponse<Role>> => {
    const formData = new FormData();
    formData.append('name', data.name);
    
    if (data.permissions) {
      data.permissions.forEach((perm, index) => {
        formData.append(`permissions[${index}][id]`, String(perm.id));
      });
    }
    
    const response = await api.post(`${BASE_PATH}/roles-with-permissions`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Permissions CRUD
  getAllPermissions: async (): Promise<ApiResponse<Permission[]>> => {
    const response = await api.get(`${BASE_PATH}/permissions`);
    return response.data;
  },

  createPermission: async (name: string): Promise<ApiResponse<Permission>> => {
    const formData = new FormData();
    formData.append('name', name);
    const response = await api.post(`${BASE_PATH}/permissions`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  // Role-Permission assignments
  getPermissionsByRole: async (roleId: number): Promise<ApiResponse<Permission[]>> => {
    const response = await api.get(`${BASE_PATH}/roles/${roleId}/permissions`);
    return response.data;
  },

  assignPermissionToRole: async (roleId: number, permissionId: number): Promise<ApiResponse<null>> => {
    const response = await api.post(`${BASE_PATH}/roles/${roleId}/permissions/${permissionId}`);
    return response.data;
  },

  removePermissionFromRole: async (roleId: number, permissionId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/roles/${roleId}/permissions/${permissionId}`);
    return response.data;
  },

  // User-Role assignments
  getUserRoles: async (userId: number): Promise<ApiResponse<Role[]>> => {
    const response = await api.get(`${BASE_PATH}/users/${userId}/roles`);
    return response.data;
  },

  assignRoleToUser: async (userId: number, roleId: number): Promise<ApiResponse<null>> => {
    const response = await api.post(`${BASE_PATH}/users/${userId}/roles/${roleId}`);
    return response.data;
  },

  removeRoleFromUser: async (userId: number, roleId: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/users/${userId}/roles/${roleId}`);
    return response.data;
  },

  // Get users by role
  getUsersByRole: async (roleId: number): Promise<ApiResponse<User[]>> => {
    const response = await api.get(`${BASE_PATH}/roles/${roleId}/users`);
    return response.data;
  },

  // Get roles by permission
  getRolesByPermission: async (permissionId: number): Promise<ApiResponse<Role[]>> => {
    const response = await api.get(`${BASE_PATH}/permissions/${permissionId}/roles`);
    return response.data;
  },
};
