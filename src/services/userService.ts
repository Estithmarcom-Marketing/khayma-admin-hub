import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, User } from '@/types/api';

const BASE_PATH = `${ADMIN_V1}/users`;

export const userService = {
  getAll: async (): Promise<ApiResponse<User[]>> => {
    const response = await api.get(BASE_PATH);
    return response.data;
  },

  getById: async (id: number): Promise<ApiResponse<User>> => {
    const response = await api.get(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
