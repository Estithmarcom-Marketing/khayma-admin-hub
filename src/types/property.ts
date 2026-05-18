import { Property } from './api';
import { PaginatedResponse } from './pagination';

export interface PropertyPaginatedResponse extends Omit<PaginatedResponse<Property>, 'data'> {
  properties: Property[];
}
