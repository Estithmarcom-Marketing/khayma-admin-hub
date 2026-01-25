import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, LoginRequest, LoginResponse } from '@/types/api';

export const authService = {
  login: async (data: LoginRequest): Promise<ApiResponse<LoginResponse>> => {
    const response = await api.post(`${ADMIN_V1}/auth/login`, data);
    return response.data;
  },

  logout: async (): Promise<ApiResponse<null>> => {
    const response = await api.post(`${ADMIN_V1}/auth/logout`);
    return response.data;
  },

  // Helper to store token
  setToken: (token: string) => {
    localStorage.setItem('auth_token', token);
  },

  // Helper to get token
  getToken: () => {
    return localStorage.getItem('auth_token');
  },

  // Helper to remove token
  removeToken: () => {
    localStorage.removeItem('auth_token');
  },

  // Check if user is authenticated
  isAuthenticated: () => {
    return !!localStorage.getItem('auth_token');
  },
};
