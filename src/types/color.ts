import { Color } from './api';

export interface ColorPaginationMeta {
  current_page: number;
  from: number;
  last_page: number;
  per_page: number;
  to: number;
  total: number;
}

export interface ColorPaginationLinks {
  first: string | null;
  last: string | null;
  prev: string | null;
  next: string | null;
}

export interface ColorPaginatedResponse {
  colors: Color[];
  meta: ColorPaginationMeta;
  links: ColorPaginationLinks;
  message?: string;
}
