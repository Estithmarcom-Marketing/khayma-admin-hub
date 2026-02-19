import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, City, CreateCityRequest, UpdateCityRequest } from '@/types/api';
import { PaginationMeta } from '@/types/pagination';

const BASE_PATH = `${ADMIN_V1}/cities`;

export interface CityPaginatedResponse {
  cities: City[];
  meta: PaginationMeta;
  links?: {
    first: string | null;
    last: string | null;
    prev: string | null;
    next: string | null;
  };
  message?: string;
}

export const cityService = {
  getAll: async (page: number = 1): Promise<CityPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    const data = response.data?.data || response.data;

    return {
      cities: data.cities || data.data || [],
      meta: data.meta || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: 10,
        to: 0,
        total: 0,
      },
      links: data.links || { first: null, last: null, prev: null, next: null },
      message: data.message,
    };
  },

  getById: async (id: number): Promise<ApiResponse<City>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getActive: async (): Promise<ApiResponse<City[]>> => {
    const response = await api.get(`${BASE_PATH}/active`);
    return response.data;
  },

  getWithShipment: async (): Promise<ApiResponse<City[]>> => {
    const response = await api.get(`${BASE_PATH}/shipments`);
    return response.data;
  },

  create: async (data: CreateCityRequest): Promise<ApiResponse<City>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateCityRequest): Promise<ApiResponse<City>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
