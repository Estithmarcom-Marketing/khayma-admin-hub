import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse } from '@/types/api';
import {
  CustomTent,
  CustomTentFilters,
  CustomTentPaginatedResponse,
  CustomTentStatus,
} from '@/types/customTent';

const BASE_PATH = `${ADMIN_V1}/custom-tents`;

export const customTentService = {
  getAll: async (filters: CustomTentFilters = {}): Promise<CustomTentPaginatedResponse> => {
    const params = new URLSearchParams();
    params.append('page', String(filters.page || 1));

    if (filters.status) {
      params.append('status', filters.status);
    }

    const response = await api.get(`${BASE_PATH}?${params.toString()}`);
    const raw = response.data?.data?.custom_tents ?? response.data;
    const items = Array.isArray(raw) ? raw : raw.data || [];
    return {
      custom_tents: items,
      meta: (!Array.isArray(raw) && raw.meta) || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: items.length,
        to: items.length,
        total: items.length,
      },
      links: (!Array.isArray(raw) && raw.links) || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
      message: response.data?.message,
    };
  },

  getById: async (id: number | string): Promise<ApiResponse<CustomTent>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  changeStatus: async (
    id: number | string,
    status: CustomTentStatus,
  ): Promise<ApiResponse<CustomTent>> => {
    const response = await api.patch(`${BASE_PATH}/${id}/change-status`, { status });
    return response.data?.data || response.data;
  },

  delete: async (id: number | string): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
