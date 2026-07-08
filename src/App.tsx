import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
import { LayoutProvider } from "@/contexts/LayoutContext";
import { RootLayout } from "@/layouts/RootLayout";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Products from "./pages/Products";
import ProductForm from "./pages/ProductForm";
import ProductView from "./pages/ProductView";
import Orders from "./pages/Orders";
import OrderView from "./pages/OrderView";
import SalesReport from "./pages/SalesReport";
import Categories from "./pages/Categories";
import CategoryForm from "./pages/CategoryForm";
import CategoryView from "./pages/CategoryView";
import SubcategoryForm from "./pages/SubcategoryForm";
import Brands from "./pages/Brands";
import Properties from "./pages/Properties";
import Customers from "./pages/Customers";
import CustomerView from "./pages/CustomerView";
import Settings from "./pages/Settings";
import Colors from "./pages/Colors";
import Sizes from "./pages/Sizes";
import PromoCodes from "./pages/PromoCodes";
import DeliveryMethods from "./pages/DeliveryMethods";
import PaymentMethods from "./pages/PaymentMethods";
import PaymentGateways from "./pages/PaymentGateways";
import Cities from "./pages/Cities";
import CommonQuestions from "./pages/CommonQuestions";
import Reviews from "./pages/Reviews";
import Banners from "./pages/Banners";
import Admins from "./pages/Admins";
import ProductReminders from "./pages/ProductReminders";
import CustomTents from "./pages/CustomTents";
import CustomTentView from "./pages/CustomTentView";
import FCMNotifications from "./pages/FCMNotifications";
import StaticPages from "./pages/StaticPages";
import StaticPageForm from "./pages/StaticPageForm";
import StaticPageView from "./pages/StaticPageView";
import ContactUs from "./pages/ContactUs";
import NotFound from "./pages/NotFound";
import LowStock from "./pages/LowStock";

const queryClient = new QueryClient();

const AppRoutes = () => (
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route
      path="/*"
      element={
        <ProtectedRoute>
          <RootLayout>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/products" element={<Products />} />
              <Route path="/products/new" element={<ProductForm />} />
              <Route path="/products/:id" element={<ProductView />} />
              <Route path="/products/:id/edit" element={<ProductForm />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/orders/:id" element={<OrderView />} />
              <Route path="/sales-report" element={<SalesReport />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/categories/new" element={<CategoryForm />} />
              <Route
                path="/categories/:categoryId/subcategories/new"
                element={<SubcategoryForm />}
              />
              <Route
                path="/categories/:categoryId/subcategories/:subCategoryId/edit"
                element={<SubcategoryForm />}
              />
              <Route path="/categories/:id/edit" element={<CategoryForm />} />
              <Route path="/categories/:id" element={<CategoryView />} />
              <Route path="/brands" element={<Brands />} />
              {/* <Route path="/properties" element={<Properties />} /> */}
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/:id" element={<CustomerView />} />
              <Route path="/contact-us" element={<ContactUs />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/colors" element={<Colors />} />
              <Route path="/sizes" element={<Sizes />} />
              <Route path="/promo-codes" element={<PromoCodes />} />
              <Route path="/delivery-methods" element={<DeliveryMethods />} />
              <Route path="/low-stock" element={<LowStock />} />
              <Route path="/payment-methods" element={<PaymentMethods />} />
              <Route path="/payment-gateways" element={<PaymentGateways />} />
              <Route path="/cities" element={<Cities />} />
              <Route path="/common-questions" element={<CommonQuestions />} />
              <Route path="/reviews" element={<Reviews />} />
              <Route path="/banners" element={<Banners />} />
              <Route path="/admins" element={<Admins />} />
              <Route path="/product-reminders" element={<ProductReminders />} />
              <Route path="/custom-tents" element={<CustomTents />} />
              <Route path="/custom-tents/:id" element={<CustomTentView />} />
              <Route path="/fcm-notifications" element={<FCMNotifications />} />
              <Route path="/static-pages" element={<StaticPages />} />
              <Route path="/static-pages/new" element={<StaticPageForm />} />
              <Route path="/static-pages/:id" element={<StaticPageView />} />
              <Route
                path="/static-pages/:id/edit"
                element={<StaticPageForm />}
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </RootLayout>
        </ProtectedRoute>
      }
    />
  </Routes>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <LayoutProvider>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </LayoutProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
