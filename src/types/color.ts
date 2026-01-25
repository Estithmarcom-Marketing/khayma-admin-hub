import { Color } from './api';
import { PaginatedResponse } from './pagination';

export interface ColorPaginatedResponse extends Omit<PaginatedResponse<Color>, 'data'> {
  colors: Color[];
}
