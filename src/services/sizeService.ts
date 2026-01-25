import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Size, CreateSizeRequest, UpdateSizeRequest } from '@/types/api';
import { SizePaginatedResponse } from '@/types/size';

const BASE_PATH = `${ADMIN_V1}/sizes`;

export const sizeService = {
  getAll: async (page: number = 1): Promise<SizePaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    console.log('Raw API response for getAll:', response);

    const data = response.data?.data || response.data;

    return {
      sizes: data.data || data.sizes || [],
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

  getById: async (id: number): Promise<ApiResponse<Size>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateSizeRequest): Promise<ApiResponse<Size>> => {
    const response = await api.post(BASE_PATH, data);
    console.log('Raw API response for create:', response);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: UpdateSizeRequest): Promise<ApiResponse<Size>> => {
    const response = await api.patch(`${BASE_PATH}/${id}`, data);
    console.log('Raw API response for update:', response);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
