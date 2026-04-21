export interface Notification {
  id: string;
  type: string;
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
