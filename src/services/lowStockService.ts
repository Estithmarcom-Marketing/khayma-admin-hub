import api, { ADMIN_V1 } from "@/lib/axios";
import { LowStockFilters, LowStockPaginatedResponse } from "@/types/LowStock";

const BASE_PATH = `${ADMIN_V1}/products/low-stock`;

export const lowStockService = {
  getAll: async (
    filters: LowStockFilters = {},
  ): Promise<LowStockPaginatedResponse> => {
    const params = new URLSearchParams();
    params.append("page", String(filters.page || 1));

    const response = await api.get(`${BASE_PATH}?${params.toString()}`);
    const payload = response.data?.data ?? {};
    const items = payload.variations ?? [];

    return {
      data: items,
      meta: payload.meta || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: items.length,
        to: items.length,
        total: items.length,
      },
      links: payload.links || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
      message: response.data?.message,
    };
  },
};
