import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, AdminUser, CreateAdminRequest, UpdateAdminRequest } from '@/types/api';
import { Admin } from '@/types';
import { PaginationMeta, PaginationLinks } from '@/types/pagination';

const BASE_PATH = `${ADMIN_V1}/admins`;

export interface AdminsPaginatedResponse {
  admins: Admin[];
  meta: PaginationMeta | null;
  links: PaginationLinks | null;
}

export const adminService = {
  getAll: async (page: number = 1): Promise<AdminsPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    const data = response.data?.data || response.data;
    return {
      admins: data.admins || [],
      meta: data.meta || null,
      links: data.links || null,
    };
  },

  getById: async (id: number): Promise<ApiResponse<AdminUser>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateAdminRequest): Promise<ApiResponse<AdminUser>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: UpdateAdminRequest): Promise<ApiResponse<AdminUser>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
