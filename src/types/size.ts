import { Size } from './api';
import { PaginatedResponse } from './pagination';

export interface SizePaginatedResponse extends Omit<PaginatedResponse<Size>, 'data'> {
  sizes: Size[];
}
