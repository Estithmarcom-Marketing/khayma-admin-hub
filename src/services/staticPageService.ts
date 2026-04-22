import api, { ADMIN_V1 } from "@/lib/axios";
import {
  ApiResponse,
  StaticPage,
  CreateStaticPageRequest,
  UpdateStaticPageRequest,
} from "@/types/api";

const BASE_PATH = `${ADMIN_V1}/static-pages`;

export interface StaticPageListResponse {
  pages: StaticPage[];
  message?: string;
}

export const staticPageService = {
  // Static Page CRUD
  getAll: async (): Promise<StaticPageListResponse> => {
    const response = await api.get(BASE_PATH);
    const data = response.data?.data || response.data;

    return {
      pages: data.pages || data.data || [],
      message: data.message,
    };
  },

  getById: async (id: number): Promise<StaticPage> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    const data = response.data?.data || response.data;
    return data.page || data.data || data;
  },

  create: async (
    data: CreateStaticPageRequest,
  ): Promise<ApiResponse<StaticPage>> => {
    const payload = {
      ...data,
    };

    const response = await api.post(BASE_PATH, payload);
    return response.data?.data || response.data;
  },

  update: async (
    id: number,
    data: UpdateStaticPageRequest,
  ): Promise<ApiResponse<StaticPage>> => {
    const payload = {
      ...data,
      _method: "patch",
    };

    const response = await api.post(`${BASE_PATH}/${id}`, payload);
    return response.data?.data || response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data?.data || response.data;
  },
};
