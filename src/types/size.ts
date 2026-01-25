import { PaginatedResponse } from './pagination';

export interface Size {
  id: number;
  name_ar: string;
  name_en: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateSizeRequest {
  name_ar: string;
  name_en: string;
}

export interface UpdateSizeRequest extends Partial<CreateSizeRequest> {
  _method?: 'patch';
}

export interface SizePaginatedResponse extends Omit<PaginatedResponse<Size>, 'data'> {
  sizes: Size[];
}
