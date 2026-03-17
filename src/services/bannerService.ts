import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Banner, CreateBannerRequest, UpdateBannerRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/banners`;

export const bannerService = {
  getAll: async (): Promise<Banner[]> => {
    const response = await api.get(BASE_PATH);
    const data = response.data?.data;
    // API returns data as a nested array: [[banner1, banner2, ...]]
    if (Array.isArray(data) && Array.isArray(data[0])) {
      return data[0];
    }
    return data ?? [];
  },

  getHome: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await api.get(`${BASE_PATH}/home`);
    return response.data;
  },

  createOrUpdate: async (data: CreateBannerRequest): Promise<ApiResponse<Banner>> => {
    const formData = new FormData();
    
    Object.entries(data).forEach(([key, value]) => {
      if (value !== undefined && value !== null && key !== 'banners') {
        formData.append(key, String(value));
      }
    });

    if (data.banners) {
      data.banners.forEach((banner) => {
        formData.append('banners[]', banner);
      });
    }

    const response = await api.post(BASE_PATH, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  update: async (id: number, data: UpdateBannerRequest): Promise<ApiResponse<Banner>> => {
    const formData = new FormData();
    formData.append('_method', 'PATCH');
    if (data.redirect_url !== undefined) formData.append('redirect_url', data.redirect_url ?? '');
    if (data.is_active !== undefined) formData.append('is_active', String(Number(data.is_active)));
    if (data.banners) {
      data.banners.forEach((file) => formData.append('banners[]', file));
    }
    const response = await api.post(`${BASE_PATH}/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
