import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Order, UpdateOrderStatusRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/orders`;

export const orderService = {
  getAll: async (): Promise<ApiResponse<Order[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: string): Promise<ApiResponse<Order>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  updateStatus: async (id: string, data: UpdateOrderStatusRequest): Promise<ApiResponse<Order>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: string): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
