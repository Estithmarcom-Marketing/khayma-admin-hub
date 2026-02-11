import { Product, Category, Brand, Order, User, DashboardStats, Color, Size, PromoCode, Review, Admin, Role } from '@/types';
import { Permission } from '@/types/api';

export const mockPermissions: Permission[] = [
  { id: 1, name: 'عرض المنتجات' },
  { id: 2, name: 'إضافة المنتجات' },
  { id: 3, name: 'تعديل المنتجات' },
  { id: 4, name: 'حذف المنتجات' },
  { id: 5, name: 'عرض الطلبات' },
  { id: 6, name: 'تعديل الطلبات' },
  { id: 7, name: 'عرض المشرفين' },
  { id: 8, name: 'إضافة المشرفين' },
  { id: 9, name: 'عرض التقارير' },
  { id: 10, name: 'إدارة الإعدادات' },
];

export const mockColors: Color[] = [
  { id: 1, name_ar: 'أحمر', name_en: 'Red', hex_code: '#EF4444' },
  { id: 2, name_ar: 'أزرق', name_en: 'Blue', hex_code: '#3B82F6' },
  { id: 3, name_ar: 'أخضر', name_en: 'Green', hex_code: '#22C55E' },
  { id: 4, name_ar: 'أسود', name_en: 'Black', hex_code: '#1F2937' },
  { id: 5, name_ar: 'أبيض', name_en: 'White', hex_code: '#F9FAFB' },
  { id: 6, name_ar: 'برتقالي', name_en: 'Orange', hex_code: '#F97316' },
  { id: 7, name_ar: 'بنفسجي', name_en: 'Purple', hex_code: '#A855F7' },
  { id: 8, name_ar: 'وردي', name_en: 'Pink', hex_code: '#EC4899' },
];

export const mockSizes: Size[] = [
  { id: 1, name_ar: 'صغير', name_en: 'Small' },
  { id: 2, name_ar: 'متوسط', name_en: 'Medium' },
  { id: 3, name_ar: 'كبير', name_en: 'Large' },
  { id: 4, name_ar: 'كبير جداً', name_en: 'X-Large' },
  { id: 5, name_ar: 'صغير جداً', name_en: 'X-Small' },
  { id: 6, name_ar: 'كبير جداً جداً', name_en: 'XX-Large' },
];

export const mockCategories: Category[] = [
  { id: 1, name_ar: 'إلكترونيات', name_en: 'Electronics', slug_ar: 'الكترونيات', slug_en: 'electronics', parent_id: null, products_count: 45 },
  { id: 2, name_ar: 'ملابس', name_en: 'Clothing', slug_ar: 'ملابس', slug_en: 'clothing', parent_id: null, products_count: 120 },
  { id: 3, name_ar: 'أجهزة منزلية', name_en: 'Home Appliances', slug_ar: 'اجهزة-منزلية', slug_en: 'home-appliances', parent_id: null, products_count: 35 },
  { id: 4, name_ar: 'هواتف ذكية', name_en: 'Smartphones', slug_ar: 'هواتف-ذكية', slug_en: 'smartphones', parent_id: 1, products_count: 28 },
  { id: 5, name_ar: 'رجالي', name_en: 'Men', slug_ar: 'رجالي', slug_en: 'men', parent_id: 2, products_count: 65 },
  { id: 6, name_ar: 'نسائي', name_en: 'Women', slug_ar: 'نسائي', slug_en: 'women', parent_id: 2, products_count: 55 },
  { id: 7, name_ar: 'أطفال', name_en: 'Kids', slug_ar: 'اطفال', slug_en: 'kids', parent_id: 2, products_count: 40 },
  { id: 8, name_ar: 'لابتوب', name_en: 'Laptops', slug_ar: 'لابتوب', slug_en: 'laptops', parent_id: 1, products_count: 17 },
];

export const mockBrands: Brand[] = [
  { id: 1, name_ar: 'سامسونج', name_en: 'Samsung' },
  { id: 2, name_ar: 'أبل', name_en: 'Apple' },
  { id: 3, name_ar: 'نايكي', name_en: 'Nike' },
  { id: 4, name_ar: 'أديداس', name_en: 'Adidas' },
  { id: 5, name_ar: 'سوني', name_en: 'Sony' },
  { id: 6, name_ar: 'إل جي', name_en: 'LG' },
];

export const mockUsers: User[] = [
  { id: 1, name: 'أحمد محمد', email: 'ahmed@example.com', phone: '+966501234567', created_at: '2024-01-15' },
  { id: 2, name: 'سارة أحمد', email: 'sara@example.com', phone: '+966507654321', created_at: '2024-02-20' },
  { id: 3, name: 'محمد علي', email: 'mohamed@example.com', phone: '+966509876543', created_at: '2024-03-10' },
  { id: 4, name: 'فاطمة حسن', email: 'fatima@example.com', phone: '+966508765432', created_at: '2024-04-05' },
  { id: 5, name: 'خالد عبدالله', email: 'khaled@example.com', phone: '+966506543210', created_at: '2024-05-12' },
];

export const mockRoles: Role[] = [
  { id: 'admin', name_ar: 'مدير', name_en: 'Admin', description_ar: 'صلاحيات كاملة للنظام', description_en: 'Full system access' },
  { id: 'moderator', name_ar: 'مشرف', name_en: 'Moderator', description_ar: 'إدارة المحتوى والطلبات', description_en: 'Manage content and orders' },
  { id: 'editor', name_ar: 'محرر', name_en: 'Editor', description_ar: 'تعديل المنتجات والتصنيفات', description_en: 'Edit products and categories' },
  { id: 'viewer', name_ar: 'مشاهد', name_en: 'Viewer', description_ar: 'عرض فقط بدون تعديل', description_en: 'View only, no editing' },
];

export const mockAdmins: Admin[] = [
  { id: 1, name: 'عبدالرحمن الخيمة', email: 'admin@alkhayma.com', phone: '+966501111111', role: 'admin', is_active: true, created_at: '2024-01-01', last_login: '2025-01-18' },
  { id: 2, name: 'محمد السعيد', email: 'mohamed@alkhayma.com', phone: '+966502222222', role: 'moderator', is_active: true, created_at: '2024-03-15', last_login: '2025-01-17' },
  { id: 3, name: 'سارة العتيبي', email: 'sara@alkhayma.com', phone: '+966503333333', role: 'editor', is_active: true, created_at: '2024-06-20', last_login: '2025-01-16' },
  { id: 4, name: 'خالد الحربي', email: 'khaled@alkhayma.com', phone: '+966504444444', role: 'viewer', is_active: false, created_at: '2024-08-10', last_login: '2024-12-01' },
  { id: 5, name: 'نورة القحطاني', email: 'noura@alkhayma.com', phone: '+966505555555', role: 'editor', is_active: true, created_at: '2024-10-05', last_login: '2025-01-15' },
];

export const mockPromoCodes: PromoCode[] = [
  { id: 1, code: 'SAVE10', value: 10, is_percentage: true, expires_at: '2025-06-30', is_active: true, usage_limit: 100, times_used: 45 },
  { id: 2, code: 'FLAT50', value: 50, is_percentage: false, expires_at: '2025-03-15', is_active: true, usage_limit: 50, times_used: 12 },
  { id: 3, code: 'SUMMER20', value: 20, is_percentage: true, expires_at: '2025-08-31', is_active: true, usage_limit: 200, times_used: 89 },
  { id: 4, code: 'WELCOME15', value: 15, is_percentage: true, expires_at: '2025-12-31', is_active: true, usage_limit: 1000, times_used: 234 },
  { id: 5, code: 'EXPIRED2024', value: 25, is_percentage: true, expires_at: '2024-12-31', is_active: false, usage_limit: 100, times_used: 100 },
];

export const mockProducts: Product[] = [
  {
    id: 1,
    name_ar: 'هاتف سامسونج جالاكسي S24',
    name_en: 'Samsung Galaxy S24',
    description_ar: 'هاتف ذكي متطور بكاميرا احترافية',
    description_en: 'Advanced smartphone with professional camera',
    slug_ar: 'سامسونج-جالاكسي-s24',
    slug_en: 'samsung-galaxy-s24',
    category_id: 4,
    brand_id: 1,
    is_published: true,
    meta_title_ar: 'سامسونج جالاكسي S24',
    meta_title_en: 'Samsung Galaxy S24',
    meta_description_ar: 'اشتري الآن',
    meta_description_en: 'Buy now',
    created_at: '2024-01-10',
    updated_at: '2024-01-10',
    category: mockCategories[3],
    brand: mockBrands[0],
    variations: [
      { id: 1, product_id: 1, color_id: 4, size_id: 1, stock_quantity: 50, price: 3999, sku: 'SAM-S24-BLK', is_active: true, color: mockColors[3], size: mockSizes[0] },
      { id: 2, product_id: 1, color_id: 5, size_id: 1, stock_quantity: 30, price: 3999, sku: 'SAM-S24-WHT', is_active: true, color: mockColors[4], size: mockSizes[0] },
    ]
  },
  {
    id: 2,
    name_ar: 'تيشيرت نايكي رياضي',
    name_en: 'Nike Sport T-Shirt',
    description_ar: 'تيشيرت رياضي مريح',
    description_en: 'Comfortable sport t-shirt',
    slug_ar: 'تيشيرت-نايكي',
    slug_en: 'nike-sport-tshirt',
    category_id: 5,
    brand_id: 3,
    is_published: true,
    meta_title_ar: 'تيشيرت نايكي',
    meta_title_en: 'Nike T-Shirt',
    meta_description_ar: 'ملابس رياضية',
    meta_description_en: 'Sportswear',
    created_at: '2024-02-05',
    updated_at: '2024-02-05',
    category: mockCategories[4],
    brand: mockBrands[2],
    variations: [
      { id: 3, product_id: 2, color_id: 1, size_id: 2, stock_quantity: 100, price: 199, sku: 'NIK-TS-RED-M', is_active: true, color: mockColors[0], size: mockSizes[1] },
      { id: 4, product_id: 2, color_id: 2, size_id: 3, stock_quantity: 80, price: 199, sku: 'NIK-TS-BLU-L', is_active: true, color: mockColors[1], size: mockSizes[2] },
    ]
  },
  {
    id: 3,
    name_ar: 'آيفون 15 برو ماكس',
    name_en: 'iPhone 15 Pro Max',
    description_ar: 'أحدث هواتف أبل',
    description_en: 'Latest Apple phone',
    slug_ar: 'ايفون-15-برو-ماكس',
    slug_en: 'iphone-15-pro-max',
    category_id: 4,
    brand_id: 2,
    is_published: true,
    meta_title_ar: 'آيفون 15 برو ماكس',
    meta_title_en: 'iPhone 15 Pro Max',
    meta_description_ar: 'اشتري الآن',
    meta_description_en: 'Buy now',
    created_at: '2024-01-20',
    updated_at: '2024-01-20',
    category: mockCategories[3],
    brand: mockBrands[1],
    variations: [
      { id: 5, product_id: 3, color_id: 4, size_id: 1, stock_quantity: 25, price: 5499, sku: 'APL-15PM-BLK', is_active: true, color: mockColors[3], size: mockSizes[0] },
    ]
  },
  {
    id: 4,
    name_ar: 'حذاء أديداس رياضي',
    name_en: 'Adidas Sport Shoes',
    description_ar: 'حذاء رياضي مريح للجري',
    description_en: 'Comfortable running shoes',
    slug_ar: 'حذاء-اديداس',
    slug_en: 'adidas-sport-shoes',
    category_id: 5,
    brand_id: 4,
    is_published: false,
    meta_title_ar: 'حذاء أديداس',
    meta_title_en: 'Adidas Shoes',
    meta_description_ar: 'أحذية رياضية',
    meta_description_en: 'Sport shoes',
    created_at: '2024-03-01',
    updated_at: '2024-03-01',
    category: mockCategories[4],
    brand: mockBrands[3],
    variations: [
      { id: 6, product_id: 4, color_id: 4, size_id: 2, stock_quantity: 0, price: 450, sku: 'ADI-SH-BLK-M', is_active: false, color: mockColors[3], size: mockSizes[1] },
    ]
  },
];

export const mockReviews: Review[] = [
  { id: 1, product_id: 1, user_id: 1, rating: 5, comment: 'منتج ممتاز جداً وجودة عالية', created_at: '2024-12-10', product: mockProducts[0], user: mockUsers[0] },
  { id: 2, product_id: 1, user_id: 2, rating: 4, comment: 'جيد لكن السعر مرتفع قليلاً', created_at: '2024-12-12', product: mockProducts[0], user: mockUsers[1] },
  { id: 3, product_id: 2, user_id: 3, rating: 5, comment: 'قماش ممتاز ومريح جداً', created_at: '2024-12-15', product: mockProducts[1], user: mockUsers[2] },
  { id: 4, product_id: 3, user_id: 4, rating: 5, comment: 'أفضل هاتف استخدمته', created_at: '2024-12-18', product: mockProducts[2], user: mockUsers[3] },
  { id: 5, product_id: 2, user_id: 5, rating: 3, comment: 'جودة متوسطة', created_at: '2024-12-20', product: mockProducts[1], user: mockUsers[4] },
];

export const mockOrders: Order[] = [
  {
    id: 'ORD-001',
    user_id: 1,
    address_id: 1,
    payment_gateway_id: 1,
    delivery_method_id: 1,
    total_price: 4198,
    subtotal_price: 3999,
    shipping_cost: 50,
    tax_amount: 149,
    discount_amount: 0,
    promo_code: null,
    status: 'delivered',
    created_at: '2024-12-01',
    updated_at: '2024-12-05',
    user: mockUsers[0],
    items: [
      { id: 1, order_id: 'ORD-001', product_variation_id: 1, quantity: 1, price: 3999 }
    ]
  },
  {
    id: 'ORD-002',
    user_id: 2,
    address_id: 2,
    payment_gateway_id: 1,
    delivery_method_id: 1,
    total_price: 448,
    subtotal_price: 398,
    shipping_cost: 25,
    tax_amount: 25,
    discount_amount: 0,
    promo_code: null,
    status: 'processing',
    created_at: '2024-12-10',
    updated_at: '2024-12-10',
    user: mockUsers[1],
    items: [
      { id: 2, order_id: 'ORD-002', product_variation_id: 3, quantity: 2, price: 199 }
    ]
  },
  {
    id: 'ORD-003',
    user_id: 3,
    address_id: 3,
    payment_gateway_id: 2,
    delivery_method_id: 2,
    total_price: 5749,
    subtotal_price: 5499,
    shipping_cost: 50,
    tax_amount: 200,
    discount_amount: 0,
    promo_code: null,
    status: 'pending',
    created_at: '2024-12-15',
    updated_at: '2024-12-15',
    user: mockUsers[2],
    items: [
      { id: 3, order_id: 'ORD-003', product_variation_id: 5, quantity: 1, price: 5499 }
    ]
  },
  {
    id: 'ORD-004',
    user_id: 1,
    address_id: 1,
    payment_gateway_id: 1,
    delivery_method_id: 1,
    total_price: 650,
    subtotal_price: 600,
    shipping_cost: 25,
    tax_amount: 25,
    discount_amount: 0,
    promo_code: null,
    status: 'shipped',
    created_at: '2024-12-18',
    updated_at: '2024-12-20',
    user: mockUsers[0],
    items: [
      { id: 4, order_id: 'ORD-004', product_variation_id: 4, quantity: 3, price: 199 }
    ]
  },
  {
    id: 'ORD-005',
    user_id: 2,
    address_id: 2,
    payment_gateway_id: 1,
    delivery_method_id: 1,
    total_price: 4500,
    subtotal_price: 4200,
    shipping_cost: 100,
    tax_amount: 200,
    discount_amount: 0,
    promo_code: 'SAVE10',
    status: 'cancelled',
    created_at: '2024-12-20',
    updated_at: '2024-12-21',
    user: mockUsers[1],
    items: []
  },
  {
    id: 'ORD-006',
    user_id: 4,
    address_id: 4,
    payment_gateway_id: 1,
    delivery_method_id: 1,
    total_price: 2150,
    subtotal_price: 2000,
    shipping_cost: 50,
    tax_amount: 100,
    discount_amount: 0,
    promo_code: null,
    status: 'pending',
    created_at: '2024-12-22',
    updated_at: '2024-12-22',
    user: mockUsers[3],
    items: []
  },
  {
    id: 'ORD-007',
    user_id: 5,
    address_id: 5,
    payment_gateway_id: 2,
    delivery_method_id: 1,
    total_price: 1250,
    subtotal_price: 1150,
    shipping_cost: 50,
    tax_amount: 50,
    discount_amount: 0,
    promo_code: null,
    status: 'processing',
    created_at: '2024-12-23',
    updated_at: '2024-12-23',
    user: mockUsers[4],
    items: []
  },
];

export const mockDashboardStats: DashboardStats = {
  totalOrders: 156,
  totalRevenue: 87450,
  totalProducts: 245,
  totalCustomers: 89,
  pendingOrders: 12,
  recentOrders: mockOrders.slice(0, 5),
  monthlySales: [
    { month: 'يناير', sales: 12500 },
    { month: 'فبراير', sales: 15200 },
    { month: 'مارس', sales: 18900 },
    { month: 'أبريل', sales: 14300 },
    { month: 'مايو', sales: 21000 },
    { month: 'يونيو', sales: 19800 },
  ]
};
