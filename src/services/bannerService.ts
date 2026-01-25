import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Banner, CreateBannerRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/banners`;

export const bannerService = {
  getAll: async (): Promise<ApiResponse<Banner[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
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

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
