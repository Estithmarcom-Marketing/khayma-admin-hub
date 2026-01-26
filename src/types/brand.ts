import { Brand } from './api';
import { PaginatedResponse } from './pagination';

export interface BrandPaginatedResponse extends Omit<PaginatedResponse<Brand>, 'data'> {
  brands: Brand[];
}
