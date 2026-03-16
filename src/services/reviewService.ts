import api, { ADMIN_V1 } from '@/lib/axios';
import { ApiResponse, Review } from '@/types/api';
import { PaginationMeta } from '@/types/pagination';

const BASE_PATH = `${ADMIN_V1}/reviews`;

export interface ReviewPaginatedResponse {
  reviews: Review[];
  meta: PaginationMeta;
}

export const reviewService = {
  getAll: async (page: number = 1, search?: string): Promise<ReviewPaginatedResponse> => {
    const params = new URLSearchParams({ page: String(page) });
    if (search) params.append('search', search);
    const response = await api.get(`${BASE_PATH}?${params.toString()}`);

    const data = response.data?.data || response.data;

    return {
      reviews: data.data || data.reviews || data || [],
      meta: data.meta || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: 10,
        to: 0,
        total: 0,
      },
    };
  },

  delete: async (id: number): Promise<ApiResponse<null>> => {
    const response = await api.delete(`${BASE_PATH}/${id}`);
    return response.data;
  },
};
