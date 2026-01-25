import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Size, CreateSizeRequest, UpdateSizeRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/sizes`;

export const sizeService = {
  getAll: async (): Promise<ApiResponse<Size[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Size>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateSizeRequest): Promise<ApiResponse<Size>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateSizeRequest): Promise<ApiResponse<Size>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
