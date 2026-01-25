import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Brand, CreateBrandRequest, UpdateBrandRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/brands`;

export const brandService = {
  getAll: async (): Promise<ApiResponse<Brand[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Brand>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateBrandRequest): Promise<ApiResponse<Brand>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: UpdateBrandRequest): Promise<ApiResponse<Brand>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== '_method') {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
