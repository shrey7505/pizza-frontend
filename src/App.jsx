import {
  BrowserRouter as Router,
  Routes,
  Route,
  useLocation,
} from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider } from "./context/AuthContext";
import { CartProvider } from "./context/CartContext";
import { SocketProvider } from "./context/SocketContext"; // ADD THIS
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Menu from "./pages/Menu";
import CartPage from "./pages/CartPage";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import OrderHistory from "./pages/OrderHistory";
import OrderTracking from "./pages/OrderTracking";
import OrderDelivered from "./pages/OrderDelivered";
import ProductDetails from "./pages/ProductDetails";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import SeoManager from "./components/SeoManager";
import LiveTracking from "./pages/LiveTracking"; // ADD THIS

// Delivery Imports
import DeliveryLogin from "./pages/delivery/DeliveryLogin";
import DeliveryDashboard from "./pages/delivery/DeliveryDashboard";

// Admin Imports
import AdminLayout from "./pages/admin/AdminLayout";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminCategories from "./pages/admin/AdminCategories";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminDeliveryCharge from "./pages/admin/AdminDeliveryCharge";
import AdminSettings from "./pages/admin/AdminSettings";
import AdminPromoCodes from "./pages/admin/AdminPromoCodes";

/* ── Hides Navbar on admin & delivery pages ─────────────────── */
const ConditionalNavbar = () => {
  const location = useLocation();
  const hidden =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/delivery");
  return hidden ? null : <Navbar />;
};

/* ── Adds padding-top only on public pages (not admin/delivery) ── */
const PageWrapper = ({ children }) => {
  const location = useLocation();
  const isAdminOrDelivery =
    location.pathname.startsWith("/admin") ||
    location.pathname.startsWith("/delivery");

  return (
    <div
      style={
        !isAdminOrDelivery
          ? {
              paddingTop: "var(--public-navbar-offset)",
            }
          : undefined
      }
      className={!isAdminOrDelivery ? "page-wrapper" : ""}
    >
      {children}
    </div>
  );
};

function App() {
  return (
    <Router>
      <AuthProvider>
        <CartProvider>
          <SocketProvider>
            {" "}
            {/* ADD THIS WRAPPER */}
            <div className="min-h-screen bg-gray-50">
              <SeoManager />
              {/* Navbar hidden on /admin/* and /delivery/* */}
              <ConditionalNavbar />

              {/* PageWrapper adds top padding only on public pages */}
              <PageWrapper>
                <Routes>
                  {/* Public Routes */}
                  <Route path="/" element={<Home />} />
                  <Route path="/about" element={<About />} />
                  <Route path="/menu" element={<Menu />} />
                  <Route path="/cart" element={<CartPage />} />
                  <Route path="/checkout" element={<Checkout />} />
                  <Route path="/login" element={<Login />} />
                  <Route path="/signup" element={<Signup />} />
                  <Route path="/forgot-password" element={<ForgotPassword />} />
                  <Route
                    path="/reset-password/:token"
                    element={<ResetPassword />}
                  />
                  <Route path="/product/:id" element={<ProductDetails />} />
                  <Route path="/orders" element={<OrderHistory />} />
                  <Route path="/track-order" element={<OrderTracking />} />
                  <Route path="/order-delivered" element={<OrderDelivered />} />

                  {/* ADD THIS - Live Tracking Route */}
                  <Route path="/track/:orderId" element={<LiveTracking />} />

                  {/* Delivery Routes */}
                  <Route path="/delivery/login" element={<DeliveryLogin />} />
                  <Route
                    path="/delivery/dashboard"
                    element={<DeliveryDashboard />}
                  />

                  {/* Admin Login (standalone) */}
                  <Route path="/admin/login" element={<AdminLogin />} />

                  {/* Admin Panel (with sidebar layout) */}
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route index element={<AdminDashboard />} />
                    <Route path="dashboard" element={<AdminDashboard />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="users" element={<AdminUsers />} />
                    <Route path="reviews" element={<AdminReviews />} />
                    <Route path="promo-codes" element={<AdminPromoCodes />} />
                    <Route
                      path="delivery-charge"
                      element={<AdminDeliveryCharge />}
                    />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>

                  <Route path="*" element={<NotFound />} />
                </Routes>
              </PageWrapper>

              <Toaster position="top-right" />
            </div>
          </SocketProvider>{" "}
          {/* CLOSE SOCKET PROVIDER */}
        </CartProvider>
      </AuthProvider>
    </Router>
  );
}

export default App;
