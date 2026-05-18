import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Property, CreatePropertyRequest, UpdatePropertyRequest } from '@/types/api';
import { PropertyPaginatedResponse } from '@/types/property';

const BASE_PATH = `${ADMIN_V1}/properties`;

export const propertyService = {
  getAll: async (page: number = 1): Promise<PropertyPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    
    // Handle if response is wrapped in a data property
    const data = response.data?.data || response.data;

    return {
      properties: data.data || data.properties || [],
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

  getById: async (id: number): Promise<ApiResponse<Property>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreatePropertyRequest): Promise<ApiResponse<Property>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdatePropertyRequest): Promise<ApiResponse<Property>> => {
    const response = await api.patch(`${BASE_PATH}/${id}`, data);
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getPropertiesNoPagination: async (): Promise<Property[]> => {
    const response = await api.get(`${BASE_PATH}/no-pagination`);
    const data = response.data?.data || response.data;
    return data.properties || data || [];
  },
};
