import { PaginationLinks, PaginationMeta } from "./pagination";

export interface LowStockItem {
  id: number;
  product_id: number;
  sku: string;
  stock_quantity: number;
  is_active: boolean;
  is_in_reminder: boolean;
  price: number;
  offer: number;
  offer_started_date: string | null;
  offer_expired_date: string | null;
  created_at: string;
  updated_at: string;
  product: { id: number; name_en: string; name_ar: string } | null;
  color: {
    id: number;
    name_en: string;
    name_ar: string;
    code: string | null;
  } | null;
  size: { id: number; name_en: string; name_ar: string } | null;
}

export interface LowStockFilters {
  page?: number;
}

export interface LowStockPaginatedResponse {
  data: LowStockItem[];
  meta: PaginationMeta;
  links: PaginationLinks;
  message?: string;
}
