import { Size } from "./size";

// ================== Base Types ==================
export interface ApiResponse<T> {
  data: T;
  message?: string;
  status?: boolean;
}

export interface PaginatedResponse<T> {
  data: T[];
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

// ================== Auth Types ==================
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  user: AdminUser;
}

export interface AdminUser {
  id: number;
  name: string;
  email: string;
  phone?: string;
  role?: Role;
  created_at: string;
  last_login?: string;
}

// ================== Color Types ==================
export interface Color {
  id: number;
  name_ar: string;
  name_en: string;
  code: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateColorRequest {
  name_ar: string;
  name_en: string;
  code: string;
}

export interface UpdateColorRequest extends Partial<CreateColorRequest> {
  _method?: "patch";
}

// ================== City Types ==================
export interface CityShipment {
  id: number;
  cost: string;
  estimated_delivery_days: number | null;
  city_id: number;
  created_at?: string;
  updated_at?: string;
}

export interface City {
  id: number;
  name_ar: string;
  name_en: string;
  is_active: boolean;
  can_ship: boolean;
  shipments?: CityShipment[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateCityRequest {
  name_ar: string;
  name_en: string;
  cost: number | string;
  estimated_delivery_days?: number | string | null;
  is_active: boolean | number;
  can_ship: boolean | number;
}

export interface UpdateCityRequest extends Partial<CreateCityRequest> {
  _method?: "patch";
}

// ================== Brand Types ==================
export interface Brand {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  slug_ar?: string;
  slug_en?: string;
  image?: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateBrandRequest {
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  slug_ar?: string;
  slug_en?: string;
  image?: File;
}

export interface UpdateBrandRequest extends Partial<CreateBrandRequest> {
  _method?: "patch";
}

// ================== Property Types ==================
export interface Property {
  id: number;
  name_ar: string;
  name_en: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePropertyRequest {
  name_ar: string;
  name_en: string;
}

export interface UpdatePropertyRequest extends Partial<CreatePropertyRequest> {
  _method?: "patch";
}

// ================== Category Types ==================
export interface Category {
  id: number;
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  slug_ar: string;
  slug_en: string;
  parent_id: number | null;
  image?: string;
  products_count?: number;
  children?: Category[];
  created_at?: string;
  updated_at?: string;
}

export interface CreateCategoryRequest {
  name_ar: string;
  name_en: string;
  description_ar?: string;
  description_en?: string;
  slug_ar: string;
  slug_en: string;
  parent_id?: number | null;
  image?: File;
}

export interface UpdateCategoryRequest extends Partial<CreateCategoryRequest> {
  _method?: "patch";
}

// ================== Promo Code Types ==================
export interface PromoCode {
  id: number;
  code: string;
  value: number;
  is_percentage: boolean;
  expires_at: string;
  is_active: boolean;
  usage_limit: number;
  times_used: number;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePromoCodeRequest {
  code: string;
  value: number | string;
  is_percentage: boolean | number;
  is_active: boolean | number;
  expires_at: string;
  usage_limit: number | string;
}

export interface UpdatePromoCodeRequest extends Partial<CreatePromoCodeRequest> {
  _method?: "patch";
}

// ================== Delivery Method Types ==================
export interface DeliveryMethod {
  id: number;
  name_ar: string;
  name_en: string;
  image?: string | null;
  is_active: boolean;
  has_shipping_cost: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreateDeliveryMethodRequest {
  name_ar: string;
  name_en: string;
  image?: File | string | null;
  is_active: boolean | number;
  has_shipping_cost: boolean | number;
}

export interface UpdateDeliveryMethodRequest extends Partial<CreateDeliveryMethodRequest> {
  _method?: "patch";
}

// ================== Payment Method Types ==================
export interface PaymentMethod {
  id: number;
  name_ar: string;
  name_en: string;
  image?: string | null;
  is_active: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePaymentMethodRequest {
  name_ar: string;
  name_en: string;
  image?: File | string | null;
  is_active: boolean | number;
}

export interface UpdatePaymentMethodRequest extends Partial<CreatePaymentMethodRequest> {
  _method?: "patch";
}

// ================== Payment Gateway Types ==================
export interface PaymentGateway {
  id: number;
  name_ar: string;
  name_en: string;
  gateway: string;
  is_active: boolean;
  image?: string | null;
  payment_method?: PaymentMethod;
  created_at?: string;
  updated_at?: string;
}

export interface CreatePaymentGatewayRequest {
  name_ar: string;
  name_en: string;
  gateway: string;
  is_active: boolean | number;
  image?: File | string | null;
  payment_method_id: number;
}

export interface UpdatePaymentGatewayRequest extends Partial<CreatePaymentGatewayRequest> {
  _method?: "patch";
}

// ================== Product Types ==================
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
  price?: number;
  offer?: number;
  rating?: {
    average: number;
    count: number;
  };
  meta_title_ar?: string;
  meta_title_en?: string;
  meta_description_ar?: string;
  meta_description_en?: string;
  category?: Category;
  brand?: Brand;
  images?: ProductImage[];
  variations?: ProductVariation[];
  created_at?: string;
  updated_at?: string;
}

export interface ProductImage {
  id?: number;
  product_id?: number;
  name?: string;
  image?: string;
  url?: string;
  is_primary?: boolean;
  created_at?: string;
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
  offer?: number | null;
  offer_started_date?: string | null;
  offer_expired_date?: string | null;
  color?: Color;
  size?: Size;
  properties?: ProductVariationProperty[];
  created_at?: string;
  updated_at?: string;
}

export interface ProductVariationProperty {
  id: number;
  product_variation_id: number;
  name_ar: string;
  name_en: string;
  value_ar: string;
  value_en: string;
}

export interface CreateProductVariationPayload {
  color_id: number | null;
  size_id: number | null;
  sku: string;
  price: number;
  stock_quantity: number;
  is_active: boolean;
  tax?: number | null;
  offer?: number | null;
  offer_started_date?: string | null;
  offer_expired_date?: string | null;
}

export interface CreateProductRequest {
  name_ar: string;
  name_en: string;
  description_ar: string;
  description_en: string;
  slug_ar: string;
  slug_en: string;
  category_id: number;
  brand_id: number;
  is_published: boolean;
  meta_title_ar?: string;
  meta_title_en?: string;
  meta_description_ar?: string;
  meta_description_en?: string;
  variations?: CreateProductVariationPayload[];
}

export interface UpdateProductRequest extends Partial<CreateProductRequest> {
  _method?: "patch";
  images?: File[];
}

export interface CreateProductVariationRequest {
  color_id: number | null;
  size_id: number | null;
  stock_quantity: number;
  price: number;
  sku: string;
  is_active: boolean;
  tax?: number | null;
}

export interface UpdateProductVariationRequest extends Partial<CreateProductVariationRequest> {
  _method?: "patch";
}

// ================== Order Types ==================
export type OrderStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "canceled";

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
  user?: User;
  address?: Address;
  payment_gateway?: PaymentGateway;
  delivery_method?: DeliveryMethod;
  items?: OrderItem[];
  created_at: string;
  updated_at: string;
}

export interface OrderItem {
  id: number;
  order_id: string;
  product_variation_id: number;
  quantity: number;
  price: number;
  product_variation?: ProductVariation & { product?: Product };
}

export interface UpdateOrderStatusRequest {
  _method?: "patch";
  status: OrderStatus;
}

// ================== User Types ==================
export interface User {
  id: number;
  name: string;
  email: string;
  phone?: string;
  email_verified_at?: string;
  addresses?: Address[];
  created_at: string;
  updated_at?: string;
}

export interface Address {
  id: number;
  user_id: number;
  city_id: number;
  name: string;
  value: string;
  city?: City;
  created_at?: string;
}

// ================== Review Types ==================
export interface Review {
  id: number;
  product_id: number;
  user_id: number;
  product_name?: string;
  rating: number;
  comment: string;
  product?: Product;
  user?: User;
  created_at: string;
  updated_at?: string;
}

export interface CreateReviewRequest {
  product_id: number;
  rating: number;
  comment: string;
}

export interface UpdateReviewRequest extends Partial<CreateReviewRequest> {
  _method?: "patch";
}

// ================== Role & Permission Types ==================
export interface Role {
  id: number;
  name: string;
  // guard_name?: string;
  // users_count?: number;
  permissions_count?: number;
  permissions?: string[];
  created_at?: string;
  updated_at?: string;
}

export interface Permission {
  id: number;
  name: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateRoleRequest {
  name: string;
  permissions?: { id: number }[];
}

export interface UpdateRoleRequest extends Partial<CreateRoleRequest> {
  _method?: "patch";
}

export interface AssignRoleToUserRequest {
  role_id: number;
  user_id: number;
}

// ================== Admin Management Types ==================
export interface CreateAdminRequest {
  name: string;
  email: string;
  password: string;
  is_active?: boolean;
  role_id?: number;
}

export interface UpdateAdminRequest extends Partial<CreateAdminRequest> {
  _method?: "patch";
}

// ================== Common Questions Types ==================
export interface CommonQuestion {
  id: number;
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateCommonQuestionRequest {
  question_ar: string;
  question_en: string;
  answer_ar: string;
  answer_en: string;
}

export interface UpdateCommonQuestionRequest extends Partial<CreateCommonQuestionRequest> {
  _method?: "patch";
}

// ================== Banner Types ==================
export interface BannerMediaItem {
  id: number;
  name: string;
  url: string;
}

export interface Banner {
  id: number;
  title_ar: string;
  title_en: string;
  position: string;
  is_active: boolean;
  redirect_url?: string;
  banners?: BannerMediaItem[];
  created_at?: string;
  updated_at?: string;
}

export interface BannerImage {
  id: number;
  banner_id: number;
  image: string;
}

export interface CreateBannerRequest {
  title_ar: string;
  title_en: string;
  position: string;
  is_active: boolean | number;
  redirect_url?: string;
  banners?: File[];
}

export interface UpdateBannerRequest {
  redirect_url?: string;
  is_active?: boolean;
  banners?: File[];
}

// ================== Cart Types (Website) ==================
export interface CartItem {
  id: number;
  product_variation_id: number;
  quantity: number;
  product_variation?: ProductVariation & { product?: Product };
}

export interface AddToCartRequest {
  product_variation_id: number;
  quantity: number;
}

export interface UpdateCartRequest {
  _method?: "patch";
  quantity: number;
}

// ================== Checkout Types (Website) ==================
export interface CheckoutRequest {
  address_id: number;
  payment_gateway_id: number;
  delivery_method_id: number;
  promo_code?: string;
}

// ================== Favourite Types (Website) ==================
export interface Favourite {
  id: number;
  product_id: number;
  product?: Product;
  created_at?: string;
}

// ================== Setting Types ==================
export interface Setting {
  id: number;
  facebook?: string | null;
  instagram?: string | null;
  x?: string | null;
  snapchat?: string | null;
  tiktok?: string | null;
  linkedin?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  telegram?: string | null;
  image?: string | null;
  created_at?: string;
  updated_at?: string;
}

export interface CreateOrUpdateSettingRequest {
  facebook?: string | null;
  instagram?: string | null;
  x?: string | null;
  snapchat?: string | null;
  tiktok?: string | null;
  linkedin?: string | null;
  address?: string | null;
  phone?: string | null;
  email?: string | null;
  whatsapp?: string | null;
  telegram?: string | null;
  image?: File | string | null;
}

// ================== Dashboard Stats Types ==================
export interface DashboardStats {
  totalOrders: number;
  totalRevenue: number;
  totalProducts: number;
  totalCustomers: number;
  pendingOrders: number;
  recentOrders: Order[];
  monthlySales: { month: string; sales: number }[];
}

// ================== FCM Notification Types ==================
export type FCMNotificationType = "all" | "users";

export interface FCMNotificationBase {
  title: string;
  body: string;
}

export interface SendToAllRequest extends FCMNotificationBase {
  topic: string;
}

export interface SendToUsersRequest extends FCMNotificationBase {
  users: number[];
}

export type SendFCMNotificationRequest = SendToAllRequest | SendToUsersRequest;

export interface FCMNotificationResponse {
  id?: number;
  title: string;
  body: string;
  topic?: string;
  users?: number[];
  sent_at?: string;
  created_at?: string;
}

export interface SendNotificationResult {
  success: boolean;
  message: string;
  data?: FCMNotificationResponse;
}

// ================== Static Page Types ==================
export interface StaticPage {
  id: number;
  title_ar: string;
  title_en: string;
  slug_ar: string;
  slug_en: string;
  content_ar: string;
  content_en: string;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
  created_at?: string;
  updated_at?: string;
}

export interface CreateStaticPageRequest {
  title_ar: string;
  title_en: string;
  content_ar: string;
  content_en: string;
  meta_title_ar: string;
  meta_title_en: string;
  meta_description_ar: string;
  meta_description_en: string;
}

export interface UpdateStaticPageRequest extends Partial<CreateStaticPageRequest> {
  _method?: "patch";
}

// ================== Contact Us Types ==================
export interface ContactMessage {
  id: string;
  name: string;
  phone: string;
  message: string;
  contacted: boolean;
  created_at?: string;
  updated_at?: string;
}

export interface MarkContactedRequest {
  _method?: "patch";
  contacted: boolean | number;
}
