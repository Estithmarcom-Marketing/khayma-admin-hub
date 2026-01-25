import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, CommonQuestion, CreateCommonQuestionRequest, UpdateCommonQuestionRequest } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/questions`;

export const commonQuestionService = {
  getAll: async (): Promise<ApiResponse<CommonQuestion[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<CommonQuestion>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },

  create: async (data: CreateCommonQuestionRequest): Promise<ApiResponse<CommonQuestion>> => {
    const response = await api.post(BASE_PATH, data);
    return response.data;
  },

  update: async (id: number, data: UpdateCommonQuestionRequest): Promise<ApiResponse<CommonQuestion>> => {
    const response = await api.post(`${BASE_PATH}/${id}`, { ...data, _method: 'patch' });
    return response.data;
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
