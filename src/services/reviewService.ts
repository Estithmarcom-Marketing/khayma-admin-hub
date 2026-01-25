import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Review } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/reviews`;

export const reviewService = {
  getAll: async (): Promise<ApiResponse<Review[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<Review>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
