import { PaginatedResponse } from "./pagination";

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "canceled";
export type PaymentStatus = "pending" | "completed" | "failed";

export interface OrderCustomer {
  id: number;
  name: string;
  email: string;
  phone?: string;
  image?: string;
  created_at: string;
  updated_at?: string;
}

export interface OrderAddress {
  id: number;
  user_id: number;
  city_id: number;
  name: string;
  value: string;
}

export interface OrderDeliveryMethod {
  id: number;
  name_ar: string;
  name_en: string;
  is_active: boolean;
}

export interface OrderPaymentMethod {
  id: number;
  name_ar: string;
  name_en: string;
  is_active: boolean;
}

export interface Payment {
  id: number;
  order_id: string | number;
  amount: string | number;
  status: PaymentStatus;
  transaction_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: number | string;
  product_variation_id: number;
  quantity: number;
  price: number;
  product?: {
    id: number;
    name_ar: string;
    name_en: string;
    image?: string;
  };
  variation?: {
    color?: { name_ar: string; hex_code?: string };
    size?: { name_ar: string };
  };
}

export interface AdminOrder {
  id: string;
  status: OrderStatus;
  payment_status: PaymentStatus | null;
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  promo_code: string | null;
  total: number;
  items: OrderItem[];
  address: OrderAddress | null;
  address_details: string | null;
  phone: string | null;
  delivery_method: OrderDeliveryMethod | null;
  payment_method: OrderPaymentMethod | null;
  payments: Payment[];
  customer: OrderCustomer;
  created_at: string;
  delivered_at: string | null;
  dated_at: string;
  total_discount: number
}

export interface OrderInvoice {
  receipt: string;
}

export interface OrderFilters {
  search?: string;
  order_status?: OrderStatus;
  payment_status?: PaymentStatus;
  is_delivered?: boolean;
  page?: number;
  per_page?: number;
}

export interface OrderPaginatedResponse extends Omit<
  PaginatedResponse<AdminOrder>,
  "data"
> {
  orders: AdminOrder[];
}
