import { PaginatedResponse } from './pagination';
import { AdminOrder } from './order';

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  orders_count?: number;
  created_at: string;
  updated_at?: string;
}

export interface CustomerWithOrders extends Customer {
  orders: AdminOrder[];
}

export interface CustomerPaginatedResponse extends Omit<PaginatedResponse<Customer>, 'data'> {
  customers: Customer[];
}
