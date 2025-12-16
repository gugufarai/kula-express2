import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { CartProvider } from "@/contexts/CartContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import NotFound from "./pages/NotFound";

// Customer pages
import StorePage from "./pages/customer/Store";
import CartPage from "./pages/customer/Cart";
import CheckoutPage from "./pages/customer/Checkout";
import OrdersPage from "./pages/customer/Orders";
import OrderTrackingPage from "./pages/customer/OrderTracking";
import ProfilePage from "./pages/customer/Profile";

// Store pages
import StoreRegister from "./pages/store/Register";
import StoreDashboard from "./pages/store/Dashboard";
import StoreOrders from "./pages/store/Orders";
import StoreProducts from "./pages/store/Products";
import StoreSettings from "./pages/store/Settings";

// Driver pages
import DriverRegister from "./pages/driver/Register";
import DriverDashboard from "./pages/driver/Dashboard";
import ActiveDelivery from "./pages/driver/ActiveDelivery";
import DriverMap from "./pages/driver/Map";
import DriverHistory from "./pages/driver/History";

// Admin pages
import AdminDashboard from "./pages/admin/Dashboard";
import AdminDrivers from "./pages/admin/Drivers";
import AdminStores from "./pages/admin/Stores";
import AdminOrders from "./pages/admin/Orders";
import AdminUsers from "./pages/admin/Users";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <CartProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/auth" element={<Auth />} />
              
              {/* Customer routes */}
              <Route path="/store/:id" element={<StorePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/orders" element={<OrdersPage />} />
              <Route path="/order/:id" element={<OrderTrackingPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              
              {/* Store routes */}
              <Route path="/store/register" element={<StoreRegister />} />
              <Route path="/store/dashboard" element={<StoreDashboard />} />
              <Route path="/store/orders" element={<StoreOrders />} />
              <Route path="/store/products" element={<StoreProducts />} />
              <Route path="/store/settings" element={<StoreSettings />} />
              
              {/* Driver routes */}
              <Route path="/driver/register" element={<DriverRegister />} />
              <Route path="/driver/dashboard" element={<DriverDashboard />} />
              <Route path="/driver/map" element={<DriverMap />} />
              <Route path="/driver/delivery/:id" element={<ActiveDelivery />} />
              <Route path="/driver/history" element={<DriverHistory />} />
              
              {/* Admin routes */}
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/drivers" element={<AdminDrivers />} />
              <Route path="/admin/stores" element={<AdminStores />} />
              <Route path="/admin/orders" element={<AdminOrders />} />
              <Route path="/admin/users" element={<AdminUsers />} />
              
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </CartProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;
