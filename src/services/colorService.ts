import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Color, CreateColorRequest, UpdateColorRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/colors`;

export const colorService = {
  getAll: async (): Promise<ApiResponse<Color[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Color>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateColorRequest): Promise<ApiResponse<Color>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateColorRequest): Promise<ApiResponse<Color>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
