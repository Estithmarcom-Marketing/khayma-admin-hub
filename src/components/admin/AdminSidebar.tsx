import { memo, useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  LucideIcon,
  LayoutDashboard,
  Package,
  ShoppingCart,
  FolderTree,
  Tag,
  Sliders,
  Users,
  Settings,
  LogOut,
  Palette,
  Ruler,
  Ticket,
  Star,
  ShieldCheck,
  Truck,
  CreditCard,
  HelpCircle,
  MapPin,
  Image,
  BarChart2,
  Bell,
  Tent,
  FileText,
  Mail,
  X,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/authStore";
import { statsService } from "@/services/statsService";

interface MenuItem {
  icon: LucideIcon;
  label: string;
  path: string;
}

interface MenuGroup {
  label: string;
  items: MenuItem[];
}

const menuGroups: MenuGroup[] = [
  {
    label: "الرئيسية",
    items: [{ icon: LayoutDashboard, label: "لوحة التحكم", path: "/" }],
  },
  {
    label: "المبيعات",
    items: [
      { icon: ShoppingCart, label: "الطلبات", path: "/orders" },
      { icon: BarChart2, label: "تقرير المبيعات", path: "/sales-report" },
      { icon: Bell, label: "طلبات توفير المنتجات", path: "/product-reminders" },
      { icon: Bell, label: "نفذ من المخزون", path: "/low-stock" },
      { icon: Tent, label: "الخيام المخصصة", path: "/custom-tents" },
    ],
  },
  {
    label: "المنتجات",
    items: [
      { icon: Package, label: "المنتجات", path: "/products" },
      { icon: FolderTree, label: "التصنيفات", path: "/categories" },
      { icon: Tag, label: "العلامات التجارية", path: "/brands" },
      // { icon: Sliders, label: "الخصائص", path: "/properties" },
      { icon: Palette, label: "الألوان", path: "/colors" },
      { icon: Ruler, label: "المقاسات", path: "/sizes" },
    ],
  },
  {
    label: "العملاء والتسويق",
    items: [
      { icon: Users, label: "العملاء", path: "/customers" },
      { icon: Mail, label: "رسائل التواصل", path: "/contact-us" },
      { icon: Ticket, label: "أكواد الخصم", path: "/promo-codes" },
    ],
  },
  {
    label: "التشغيل",
    items: [
      { icon: Truck, label: "طرق التوصيل", path: "/delivery-methods" },
      { icon: CreditCard, label: "وسائل الدفع", path: "/payment-methods" },
      { icon: ShieldCheck, label: "بوابات الدفع", path: "/payment-gateways" },
      { icon: MapPin, label: "المدن", path: "/cities" },
    ],
  },
  {
    label: "المحتوى",
    items: [
      { icon: HelpCircle, label: "الأسئلة الشائعة", path: "/common-questions" },
      { icon: Star, label: "التقييمات", path: "/reviews" },
      { icon: Image, label: "البنرات", path: "/banners" },
      { icon: FileText, label: "الصفحات الثابتة", path: "/static-pages" },
    ],
  },
  {
    label: "الإدارة",
    items: [
      { icon: ShieldCheck, label: "المشرفين", path: "/admins" },
      { icon: Settings, label: "الإعدادات", path: "/settings" },
      { icon: Bell, label: "إشعارات FCM", path: "/fcm-notifications" },
    ],
  },
];

interface AdminSidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminSidebar = memo(function AdminSidebar({ isOpen, onClose }: AdminSidebarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuthStore();
  const [outOfStockCount, setOutOfStockCount] = useState(0);

  // Close sidebar on route change (mobile navigation)
  useEffect(() => {
    onClose();
  }, [location.pathname, onClose]);

  // Fetch out-of-stock count
  useEffect(() => {
    const fetchOutOfStockCount = async () => {
      try {
        const stats = await statsService.getOutOfStockCount();
        setOutOfStockCount(stats.total);
      } catch (error) {
        console.error("Failed to fetch out-of-stock count:", error);
      }
    };

    fetchOutOfStockCount();
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <>
      {/* Backdrop — mobile only */}
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/50 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed right-0 top-0 z-40 h-screen w-64 bg-sidebar text-sidebar-foreground transition-transform duration-300 ease-in-out",
          "lg:translate-x-0",
          isOpen ? "translate-x-0" : "translate-x-full",
        )}
      >
        <div className="flex h-full flex-col">
          {/* Logo */}
          <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-4">
            <Link to={`/`}>
              <img src={logo} alt="الخيمة" className="h-14 w-auto" />
            </Link>
            {/* Close button — mobile only */}
            <button
              onClick={onClose}
              className="rounded-md p-1 text-sidebar-foreground hover:bg-sidebar-accent lg:hidden"
              aria-label="إغلاق القائمة"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto p-4">
            {menuGroups.map((group) => (
              <div key={group.label} className="mt-3 first:mt-0">
                <p className="px-4 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/50">
                  {group.label}
                </p>
                <ul className="space-y-1">
                  {group.items.map((item) => {
                    const isActive = location.pathname === item.path;
                    const showBadge =
                      item.path === "/low-stock" && outOfStockCount > 0;
                    return (
                      <li key={item.path}>
                        <NavLink
                          to={item.path}
                          className={cn(
                            "flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition-all duration-200",
                            isActive
                              ? "bg-sidebar-primary text-sidebar-primary-foreground"
                              : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                          )}
                        >
                          <item.icon className="h-5 w-5" />
                          <span className="flex items-center gap-2">
                            {item.label}
                            {showBadge && (
                              <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-semibold text-white">
                                {outOfStockCount}
                              </span>
                            )}
                          </span>
                        </NavLink>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </nav>

          {/* Logout */}
          <div className="border-t border-sidebar-border p-4">
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-sidebar-foreground transition-all duration-200 hover:bg-destructive hover:text-destructive-foreground"
            >
              <LogOut className="h-5 w-5" />
              <span>تسجيل الخروج</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
})