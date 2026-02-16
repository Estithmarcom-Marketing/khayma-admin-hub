import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse } from '@/types/api';
import { CustomerPaginatedResponse, CustomerWithOrders } from '@/types/customer';

const BASE_PATH = `${ADMIN_V1}/customers`;

export const customerService = {
  getAll: async (page: number = 1, search?: string): Promise<CustomerPaginatedResponse> => {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.append('search', search);
    const response = await api.get(`${BASE_PATH}?${params.toString()}`);

    const data = response.data?.data || response.data;

    return {
      customers: data.customers || data.data || [],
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

  getById: async (id: number): Promise<CustomerWithOrders> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.customer || data.data || data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
