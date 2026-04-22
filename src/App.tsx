import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ProtectedRoute } from "@/components/auth/ProtectedRoute";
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
import Customers from "./pages/Customers";
import CustomerView from "./pages/CustomerView";
import Settings from "./pages/Settings";
import Colors from "./pages/Colors";
import Sizes from "./pages/Sizes";
import PromoCodes from "./pages/PromoCodes";
import DeliveryMethods from "./pages/DeliveryMethods";
import PaymentMethods from "./pages/PaymentMethods";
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

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products"
            element={
              <ProtectedRoute>
                <Products />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/new"
            element={
              <ProtectedRoute>
                <ProductForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/:id"
            element={
              <ProtectedRoute>
                <ProductView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/products/:id/edit"
            element={
              <ProtectedRoute>
                <ProductForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders"
            element={
              <ProtectedRoute>
                <Orders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/orders/:id"
            element={
              <ProtectedRoute>
                <OrderView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sales-report"
            element={
              <ProtectedRoute>
                <SalesReport />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories"
            element={
              <ProtectedRoute>
                <Categories />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/new"
            element={
              <ProtectedRoute>
                <CategoryForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/:categoryId/subcategories/new"
            element={
              <ProtectedRoute>
                <SubcategoryForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/:categoryId/subcategories/:subCategoryId/edit"
            element={
              <ProtectedRoute>
                <SubcategoryForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/:id/edit"
            element={
              <ProtectedRoute>
                <CategoryForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/categories/:id"
            element={
              <ProtectedRoute>
                <CategoryView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/brands"
            element={
              <ProtectedRoute>
                <Brands />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers"
            element={
              <ProtectedRoute>
                <Customers />
              </ProtectedRoute>
            }
          />
          <Route
            path="/customers/:id"
            element={
              <ProtectedRoute>
                <CustomerView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/contact-us"
            element={
              <ProtectedRoute>
                <ContactUs />
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <Settings />
              </ProtectedRoute>
            }
          />
          <Route
            path="/colors"
            element={
              <ProtectedRoute>
                <Colors />
              </ProtectedRoute>
            }
          />
          <Route
            path="/sizes"
            element={
              <ProtectedRoute>
                <Sizes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/promo-codes"
            element={
              <ProtectedRoute>
                <PromoCodes />
              </ProtectedRoute>
            }
          />
          <Route
            path="/delivery-methods"
            element={
              <ProtectedRoute>
                <DeliveryMethods />
              </ProtectedRoute>
            }
          />
          <Route
            path="/low-stock"
            element={
              <ProtectedRoute>
                <LowStock />
              </ProtectedRoute>
            }
          />
          <Route
            path="/payment-methods"
            element={
              <ProtectedRoute>
                <PaymentMethods />
              </ProtectedRoute>
            }
          />
          <Route
            path="/cities"
            element={
              <ProtectedRoute>
                <Cities />
              </ProtectedRoute>
            }
          />
          <Route
            path="/common-questions"
            element={
              <ProtectedRoute>
                <CommonQuestions />
              </ProtectedRoute>
            }
          />
          <Route
            path="/reviews"
            element={
              <ProtectedRoute>
                <Reviews />
              </ProtectedRoute>
            }
          />
          <Route
            path="/banners"
            element={
              <ProtectedRoute>
                <Banners />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admins"
            element={
              <ProtectedRoute>
                <Admins />
              </ProtectedRoute>
            }
          />
          <Route
            path="/product-reminders"
            element={
              <ProtectedRoute>
                <ProductReminders />
              </ProtectedRoute>
            }
          />
          <Route
            path="/custom-tents"
            element={
              <ProtectedRoute>
                <CustomTents />
              </ProtectedRoute>
            }
          />
          <Route
            path="/custom-tents/:id"
            element={
              <ProtectedRoute>
                <CustomTentView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/fcm-notifications"
            element={
              <ProtectedRoute>
                <FCMNotifications />
              </ProtectedRoute>
            }
          />
          <Route
            path="/static-pages"
            element={
              <ProtectedRoute>
                <StaticPages />
              </ProtectedRoute>
            }
          />
          <Route
            path="/static-pages/new"
            element={
              <ProtectedRoute>
                <StaticPageForm />
              </ProtectedRoute>
            }
          />
          <Route
            path="/static-pages/:id"
            element={
              <ProtectedRoute>
                <StaticPageView />
              </ProtectedRoute>
            }
          />
          <Route
            path="/static-pages/:id/edit"
            element={
              <ProtectedRoute>
                <StaticPageForm />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
