import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Brand, CreateBrandRequest, UpdateBrandRequest } from '@/types/api';
import { BrandPaginatedResponse } from '@/types/brand';

const BASE_PATH = `${ADMIN_V1}/brands`;

export const brandService = {
  getAll: async (page: number = 1): Promise<BrandPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    console.log('Raw API response for getAll:', response);

    // Handle if response is wrapped in a data property
    const data = response.data?.data || response.data;

    return {
      brands: data.data || data.brands || [],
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

  getById: async (id: number): Promise<ApiResponse<Brand>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateBrandRequest): Promise<ApiResponse<Brand>> => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: UpdateBrandRequest): Promise<ApiResponse<Brand>> => {
    const formData = new FormData();
    formData.append('_method', 'patch');
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== '_method') {
        formData.append(key, value instanceof File ? value : String(value));
      }
    });
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },

  getBrandsNoPagination: async (): Promise<Brand[]> => {
    const response = await api.get(`${BASE_PATH}/no-pagination`);
    const data = response.data?.data || response.data;
    return data.brands || data || [];
  },
};
