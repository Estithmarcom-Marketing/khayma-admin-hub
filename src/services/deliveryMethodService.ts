import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, DeliveryMethod, CreateDeliveryMethodRequest, UpdateDeliveryMethodRequest } from '@/types/api';
import { PaginationMeta } from '@/types/pagination';

const BASE_PATH = `${ADMIN_V1}/delivery-methods`;

export interface DeliveryMethodPaginatedResponse {
  deliveryMethods: DeliveryMethod[];
  meta: PaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  message?: string;
}

export const deliveryMethodService = {
  getAll: async (page: number = 1): Promise<DeliveryMethodPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    const data = response.data?.data || response.data;

    return {
      deliveryMethods: data.data || data.delivery_methods || [],
      meta: data.meta || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: 10,
        to: 0,
        total: 0,
      },
      links: data.links || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
      message: data.message,
    };
  },

  getById: async (id: number): Promise<DeliveryMethod> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.delivery_method || data.data || data;
  },

  getActive: async (): Promise<ApiResponse<DeliveryMethod[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  create: async (data: CreateDeliveryMethodRequest): Promise<ApiResponse<DeliveryMethod>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: UpdateDeliveryMethodRequest): Promise<ApiResponse<DeliveryMethod>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
