import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, City, CreateCityRequest, UpdateCityRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/cities`;

export const cityService = {
  getAll: async (): Promise<ApiResponse<City[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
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
