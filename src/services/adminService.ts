import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, AdminUser, CreateAdminRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}`;

export const adminService = {
  create: async (data: CreateAdminRequest): Promise<ApiResponse<AdminUser>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/store`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },
};
