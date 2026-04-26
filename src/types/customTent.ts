import { PaginationLinks, PaginationMeta } from './pagination';

export type CustomTentStatus = 'pending' | 'inprogress' | 'completed';

export interface CustomTentImage {
  name: string;
  url: string;
}

export interface CustomTentUser {
  id: number;
  name: string;
  email: string;
}

export interface CustomTent {
  id: number;
  user_name: string;
  phone: string;
  description: string;
  size: string;
  status: CustomTentStatus;
  user?: CustomTentUser;
  images?: CustomTentImage[];
  created_at: string;
}

export interface CustomTentFilters {
  page?: number;
  status?: CustomTentStatus;
}

export interface CustomTentPaginatedResponse {
  custom_tents: CustomTent[];
  meta: PaginationMeta;
  links: PaginationLinks;
  message?: string;
}
