import api, { ADMIN_V1 } from '@/lib/axios';
import { ProductReminderFilters, ProductReminderPaginatedResponse } from '@/types/productReminder';

const BASE_PATH = `${ADMIN_V1}/product-reminders`;

export const productReminderService = {
  getAll: async (filters: ProductReminderFilters = {}): Promise<ProductReminderPaginatedResponse> => {
    const params = new URLSearchParams();
    params.append('page', String(filters.page || 1));

    const response = await api.get(`${BASE_PATH}?${params.toString()}`);
    const raw = response.data?.data ?? response.data;
    const items = Array.isArray(raw) ? raw : (raw.data || []);

    return {
      data: items,
      meta: (!Array.isArray(raw) && raw.meta) || {
        current_page: 1,
        from: 0,
        last_page: 1,
        per_page: items.length,
        to: items.length,
        total: items.length,
      },
      links: (!Array.isArray(raw) && raw.links) || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
      message: response.data?.message,
    };
  },
};
