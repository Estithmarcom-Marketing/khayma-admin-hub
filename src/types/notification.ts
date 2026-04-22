export type NotificationType =
  | "contact_us_message_placed"
  | "product_reminder_placed"
  | "order_placed"
  | "order_paid";

export const NOTIFICATION_ROUTES: Record<
  NotificationType,
  string | ((id: string) => string)
> = {
  contact_us_message_placed: "/contact-us",
  product_reminder_placed: "/product-reminders",
  order_placed: (notifiable_id: string) => `/orders/${notifiable_id}`,
  order_paid: (notifiable_id: string) => `/orders/${notifiable_id}`,
};

export function getNotificationRoute(
  type: NotificationType,
  notifiable_id: string,
): string {
  const route = NOTIFICATION_ROUTES[type];
  return typeof route === "function" ? route(notifiable_id) : route;
}

export interface Notification {
  id: string;
  type: NotificationType;
  notifiable_id: string;
  title_ar: string;
  data: Record<string, unknown>;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
}

export interface NotificationMeta {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
  from: number;
  to: number;
}

export interface NotificationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface NotificationPaginatedResponse {
  notifications: Notification[];
  meta: NotificationMeta;
  links: NotificationLinks;
}

export interface UnreadNotificationsResponse {
  notifications: Notification[];
  unread_count: number;
}
