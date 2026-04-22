import api, { ADMIN_V1 } from "@/lib/axios";
import type {
  NotificationPaginatedResponse,
  UnreadNotificationsResponse,
} from "@/types/notification";

const BASE_PATH = `${ADMIN_V1}/notifications`;

export const notificationService = {
  getAll: async (page = 1): Promise<NotificationPaginatedResponse> => {
    const response = await api.get(`${BASE_PATH}?page=${page}`);
    const data = response.data?.data || response.data;

    return {
      notifications: data.notifications || data.data || [],
      meta: data.meta || {
        current_page: 1,
        last_page: 1,
        per_page: 15,
        total: 0,
        from: 0,
        to: 0,
      },
      links: data.links || {
        first: null,
        last: null,
        prev: null,
        next: null,
      },
    };
  },

  getUnread: async (): Promise<UnreadNotificationsResponse> => {
    const response = await api.get(`${BASE_PATH}/unread`);
    const data = response.data?.data || response.data;

    return {
      notifications: data.notifications || [],
      unread_count: data.unread_count ?? 0,
    };
  },

  markAllAsRead: async (): Promise<void> => {
    await api.post(BASE_PATH);
  },

  markAsRead: async (id: number | string): Promise<void> => {
    await api.post(`${BASE_PATH}/${id}/read`);
  },
};
