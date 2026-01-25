import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, DeliveryMethod, CreateDeliveryMethodRequest, UpdateDeliveryMethodRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/delivery-methods`;

export const deliveryMethodService = {
  getAll: async (): Promise<ApiResponse<DeliveryMethod[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<DeliveryMethod>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<DeliveryMethod[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  create: async (data: CreateDeliveryMethodRequest): Promise<ApiResponse<DeliveryMethod>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateDeliveryMethodRequest): Promise<ApiResponse<DeliveryMethod>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
