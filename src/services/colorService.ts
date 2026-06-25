import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Color, CreateColorRequest, UpdateColorRequest } from '@/types/api';
import { ColorPaginatedResponse } from '@/types/color';

const BASE_PATH = `${ADMIN_V1}/colors`;

export const colorService = {
  getAll: async (page: number = 1): Promise<ColorPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    console.log('Raw API response for getAll:', response);

    // Handle if response is wrapped in a data property
    const data = response.data?.data || response.data;

    return {
      colors: data.data || data.colors || [],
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

  getById: async (id: number): Promise<ApiResponse<Color>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  create: async (data: CreateColorRequest): Promise<ApiResponse<Color>> => {
    const response = await api.post(BASE_PATH, data);
    console.log('Raw API response for create:', response);
    return response.data?.data || response.data;
  },

  update: async (id: number, data: UpdateColorRequest): Promise<ApiResponse<Color>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    console.log('Raw API response for update:', response);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },

  getColorsUnpaginated: async (): Promise<Color[]> => {
    const response = await api.get(`${BASE_PATH}/unpaginated`);
    const data = response.data?.data || response.data;
    return data.colors || data || [];
  },
};
