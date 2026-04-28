import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse } from '@/types/api';
import { AdminOrder, OrderFilters, OrderInvoice, OrderPaginatedResponse } from '@/types/order';

const BASE_PATH = `${ADMIN_V1}/orders`;

export const orderService = {
  getAll: async (filters: OrderFilters = {}): Promise<OrderPaginatedResponse> => {
    const params = new URLSearchParams();
    params.append('page', String(filters.page || 1));

    if (filters.per_page) {
      params.append('per_page', String(filters.per_page));
    }
    if (filters.search) {
      params.append('search', filters.search);
    }
    if (filters.order_status) {
      params.append('order_status', filters.order_status);
    }
    if (filters.payment_status) {
      params.append('payment_status', filters.payment_status);
    }
    if (filters.is_delivered !== undefined && filters.is_delivered !== null) {
      params.append('is_delivered', filters.is_delivered ? '1' : '0');
    }

    const response = await api.get(`${BASE_PATH}?${params.toString()}`);
    const data = response.data?.data || response.data;

    return {
      orders: data.orders || data.data || [],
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

  getById: async (id: number | string): Promise<ApiResponse<AdminOrder>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  update: async (
    id: number | string,
    data: { order_status?: string; payment_status?: string; is_delivered?: boolean },
  ): Promise<ApiResponse<AdminOrder>> => {
    const response = await api.patch(`${BASE_PATH}/${id}`, data);
    return response.data?.data || response.data;
  },

  invoice: async (
    id: string,
  ): Promise<OrderInvoice> => {
    const response = await api.get(`${BASE_PATH}/${id}/receipt`);
    return response.data?.data || response.data;
  },

  delete: async (id: number | string): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  exportExcel: async (): Promise<Blob> => {
    const response = await api.get(`${BASE_PATH}/export/excel`, {
      responseType: 'blob',
    });
    return response.data;
  },
};
