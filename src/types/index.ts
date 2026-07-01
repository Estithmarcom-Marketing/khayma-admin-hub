import type { Size } from "./size";
import type { Color } from "./api";

export type {
  Notification,
  NotificationMeta,
  NotificationLinks,
  NotificationPaginatedResponse,
  UnreadNotificationsResponse,
} from "./notification";

export type { Size, Color };

export interface Product {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  slug_ar: string;
  slug_en: string;
  category_id: number;
  brand_id: number;
  is_published: boolean;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
  created_at: string;
  updated_at: string;
  category?: Category;
  brand?: Brand;
  variations?: ProductVariation[];
}

export interface ProductVariation {
  id: number;
  product_id: number;
  color_id: number | null;
  size_id: number | null;
  stock_quantity: number;
  price: number;
  sku: string;
  is_active: boolean;
  tax?: number | null;
  color?: Color;
  size?: Size;
}

export interface Category {
  id: number;
  name_ar: string;
  name_en: string;
  slug_ar: string;
  slug_en: string;
  parent_id: number | null;
  image?: string;
  products_count?: number;
}

export interface Brand {
  id: number;
  name_ar: string;
  name_en: string;
  logo?: string;
}

export interface PromoCode {
  id: number;
  code: string;
  value: number;
  is_percentage: boolean;
  expires_at: string;
  is_active: boolean;
  usage_limit: number;
  times_used: number;
}

export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  rating: number;
  comment: string;
  created_at: string;
  product?: Product;
  user?: User;
}

export interface Order {
  id: string;
  user_id: number;
  address_id: number;
  payment_gateway_id: number;
  delivery_method_id: number;
  total_price: number;
  subtotal_price: number;
  shipping_cost: number;
  tax_amount: number;
  discount_amount: number;
  promo_code: string | null;
  status: OrderStatus;
  created_at: string;
  updated_at: string;
  user?: User;
  items?: OrderProduct[];
}

export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "canceled";

export interface OrderProduct {
  id: number;
  order_id: string;
  product_variation_id: number;
  quantity: number;
  price: number;
  product_variation?: ProductVariation & { product?: Product };
}

export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  created_at: string;
}

export type AppRole = "admin" | "moderator" | "editor" | "viewer";

export interface AdminRole {
  id: number;
  name: string;
}

export interface Admin {
  id: number;
  name: string;
  email: string;
  phone?: string;
  roles: AdminRole[];
  is_active: boolean;
  created_at: string;
  updated_at?: string;
  last_login?: string;
}

export interface Role {
  id: AppRole;
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
}

export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  recentOrders: Order[];
  monthlySales: { month: string; sales: number }[];
}
