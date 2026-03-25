import { PaginationLinks, PaginationMeta } from './pagination';

export interface ProductReminder {
  id: number;
  sku: string;
  stock_quantity: number;
  reminders_count: number;
  product: { id: number; name_ar: string } | null;
  color: { id: number; name_ar: string } | null;
  size: { id: number; name_ar: string } | null;
}

export interface ProductReminderFilters {
  page?: number;
}

export interface ProductReminderPaginatedResponse {
  data: ProductReminder[];
  meta: PaginationMeta;
  links: PaginationLinks;
  message?: string;
}
