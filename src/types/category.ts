import { PaginatedResponse } from './pagination';

export interface Category {
  id: number;
  name_ar: string;
  name_en: string;
  slug_ar: string;
  slug_en: string;
  description_ar?: string;
  description_en?: string;
  image?: string;
  parent_id?: number | null;
  parent?: {
    id: number;
    name_ar: string;
    name_en: string;
  };
  children?: Array<{
    id: number;
    name_ar: string;
    name_en: string;
    image?: string;
  }>;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCategoryRequest {
  name_ar: string;
  name_en: string;
  slug_ar: string;
  slug_en: string;
  description_ar?: string;
  description_en?: string;
  image?: File | null;
}

export interface UpdateCategoryRequest extends Partial<CreateCategoryRequest> {
  _method?: 'patch';
}

export interface CategoryPaginatedResponse extends Omit<PaginatedResponse<Category>, 'data'> {
  categories: Category[];
}
