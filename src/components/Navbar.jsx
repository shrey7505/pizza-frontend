import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import {
  Home,
  UtensilsCrossed,
  Info,
  Package,
  LayoutDashboard,
  Truck,
  ShoppingCart,
  Sun,
  Moon,
  LogOut,
  Menu,
  X,
  ChevronDown,
} from "lucide-react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { fetchShopSettings } from "../services/shopService";
import logoImg from "../assets/logo.png";
import "./css/Navbar.css";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { itemCount } = useCart();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [shopSettings, setShopSettings] = useState({
    shopName: "Pizza Shop",
    shopLogo: "",
    tagline: "Delicious Pizza Since 2024",
  });
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute("data-theme") === "dark",
  );

  useEffect(() => {
    loadShopSettings();
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const loadShopSettings = async () => {
    const settings = await fetchShopSettings();
    if (settings) {
      setShopSettings({
        shopName: settings.shopName || "Pizza Shop",
        shopLogo: settings.shopLogo || "",
        tagline: settings.tagline || "Delicious Pizza Since 2024",
      });
    }
  };

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    setIsDark(!isDark);
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  };

  const userRole = user?.role;

  const getUserInitial = () =>
    user?.name ? user.name.charAt(0).toUpperCase() : "U";

  const getAvatarColor = () => {
    if (userRole === "admin") return "var(--deep-red)";
    if (userRole === "delivery_boy") return "#3b82f6";
    return "var(--amber)";
  };

  const getNavItems = () => {
    const items = [
      { label: "Home", path: "/", Icon: Home },
      { label: "Menu", path: "/menu", Icon: UtensilsCrossed },
      { label: "About", path: "/about", Icon: Info },
    ];
    if (user) {
      items.push({ label: "My Orders", path: "/orders", Icon: Package });
    }
    if (user && userRole === "admin") {
      items.push({
        label: "Admin Panel",
        path: "/admin/dashboard",
        Icon: LayoutDashboard,
      });
    }
    if (user && userRole === "delivery_boy") {
      items.push({
        label: "Delivery Panel",
        path: "/delivery/dashboard",
        Icon: Truck,
      });
    }
    return items;
  };

  const navItems = getNavItems();

  /* Resolve logo: prefer uploaded shopLogo, fallback to local asset */
  const resolvedLogo = shopSettings.shopLogo || logoImg;

  return (
    <>
      <nav className={`navbar ${scrolled ? "scrolled" : ""}`}>
        {/* Animated gradient background */}
        <div className="navbar-bg" />
        {/* Glass overlay */}
        <div className="navbar-glass" />

        <div className="navbar-container">
          {/* ── Logo ── */}
          <div className="navbar-logo" onClick={() => navigate("/")}>
            <div className="logo-wrapper">
              <div className="logo-glow" />
              <img
                src={resolvedLogo}
                alt={shopSettings.shopName}
                className="logo-image"
              />
              <div className="logo-text">
                <span className="shop-name">{shopSettings.shopName}</span>
                <span className="shop-tagline">{shopSettings.tagline}</span>
              </div>
            </div>
          </div>

          {/* ── Desktop Navigation ── */}
          <div className="navbar-desktop">
            <div className="nav-links">
              {navItems.map(({ label, path, Icon }) => (
                <button
                  key={label}
                  className="nav-link"
                  onClick={() => navigate(path)}
                >
                  <span className="nav-icon">
                    <Icon size={15} strokeWidth={2} />
                  </span>
                  <span className="nav-label">{label}</span>
                  <div className="nav-hover-effect" />
                </button>
              ))}
            </div>

            <div className="navbar-actions">
              {/* Theme Toggle */}
              <button
                className="theme-toggle-btn"
                onClick={toggleTheme}
                title="Toggle theme"
              >
                <div className="theme-toggle-glow" />
                <span className="theme-icon">
                  {isDark ? (
                    <Moon size={14} strokeWidth={2} />
                  ) : (
                    <Sun size={14} strokeWidth={2} />
                  )}
                </span>
              
              </button>

              {/* Cart */}
              <button
                className="cart-btn"
                onClick={() => navigate("/cart")}
                title="Cart"
              >
                <div className="cart-glow" />
                <span className="cart-icon">
                  <ShoppingCart size={17} strokeWidth={2} />
                </span>
                {itemCount > 0 && (
                  <span className="cart-badge">{itemCount}</span>
                )}
              </button>

              {/* Auth */}
              {!user ? (
                <div className="auth-buttons">
                  <button
                    className="login-btn"
                    onClick={() => navigate("/login")}
                  >
                    Login
                  </button>
                  <button
                    className="signup-btn"
                    onClick={() => navigate("/signup")}
                  >
                    Sign Up
                  </button>
                </div>
              ) : (
                <div className="user-menu-container">
                  <button
                    className="user-avatar-btn"
                    onClick={() => setUserMenuOpen(!userMenuOpen)}
                    title="Account"
                  >
                    <div
                      className="user-avatar"
                      style={{ backgroundColor: getAvatarColor() }}
                    >
                      {getUserInitial()}
                    </div>
                  </button>

                  {userMenuOpen && (
                    <>
                      <div
                        className="user-menu-overlay"
                        onClick={() => setUserMenuOpen(false)}
                      />
                      <div className="user-menu">
                        <div className="user-menu-header">
                          <div
                            className="user-menu-avatar"
                            style={{ backgroundColor: getAvatarColor() }}
                          >
                            {getUserInitial()}
                          </div>
                          <div className="user-menu-info">
                            <div className="user-menu-name">{user.name}</div>
                            <div className="user-menu-email">{user.email}</div>
                            <div className="user-menu-role">
                              {userRole === "delivery_boy"
                                ? "Delivery Partner"
                                : userRole === "admin"
                                  ? "Administrator"
                                  : "Customer"}
                            </div>
                          </div>
                        </div>
                        <div className="user-menu-divider" />
                        <button
                          className="user-menu-item"
                          onClick={handleLogout}
                        >
                          <span className="menu-item-icon">
                            <LogOut size={15} strokeWidth={2} />
                          </span>
                          Logout
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* ── Mobile top-right buttons ── */}
          <div className="navbar-mobile">
            <button
              className="cart-btn"
              onClick={() => navigate("/cart")}
              title="Cart"
            >
              <ShoppingCart size={17} strokeWidth={2} />
              {itemCount > 0 && <span className="cart-badge">{itemCount}</span>}
            </button>
            <button
              className="mobile-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
              title="Menu"
            >
              <span className="menu-icon">
                <Menu size={20} strokeWidth={2} color="#fff" />
              </span>
            </button>
          </div>
        </div>
      </nav>

      {/* ── Mobile Drawer ── */}
      <div className={`mobile-drawer ${mobileMenuOpen ? "open" : ""}`}>
        <div className="drawer-bg" />
        <div className="drawer-glass" />

        <div className="drawer-header">
          <div className="drawer-logo">
            <img
              src={resolvedLogo}
              alt={shopSettings.shopName}
              className="drawer-logo-image"
            />
            <div className="drawer-logo-text">
              <div className="drawer-shop-name">{shopSettings.shopName}</div>
              <div className="drawer-tagline">{shopSettings.tagline}</div>
            </div>
          </div>
          <button
            className="drawer-close"
            onClick={() => setMobileMenuOpen(false)}
          >
            <X size={14} strokeWidth={2.5} />
          </button>
        </div>

        {user && (
          <div className="drawer-user">
            <div
              className="drawer-user-avatar"
              style={{ backgroundColor: getAvatarColor() }}
            >
              {getUserInitial()}
            </div>
            <div className="drawer-user-info">
              <div className="drawer-user-name">{user.name}</div>
              <div className="drawer-user-email">{user.email}</div>
              <div className="drawer-user-role">
                {userRole === "delivery_boy"
                  ? "Delivery Partner"
                  : userRole === "admin"
                    ? "Administrator"
                    : "Customer"}
              </div>
            </div>
          </div>
        )}

        <div className="drawer-nav">
          {navItems.map(({ label, path, Icon }) => (
            <button
              key={label}
              className="drawer-nav-item"
              onClick={() => {
                navigate(path);
                setMobileMenuOpen(false);
              }}
            >
              <span className="drawer-nav-icon">
                <Icon size={18} strokeWidth={1.8} />
              </span>
              <span className="drawer-nav-label">{label}</span>
            </button>
          ))}
        </div>

        <div className="drawer-footer">
          <button className="drawer-theme-toggle" onClick={toggleTheme}>
            <span className="drawer-theme-icon">
              {isDark ? (
                <Moon size={16} strokeWidth={2} />
              ) : (
                <Sun size={16} strokeWidth={2} />
              )}
            </span>
            <span className="drawer-theme-text">
              {isDark ? "Dark Mode" : "Light Mode"}
            </span>
            <div className={`drawer-theme-switch ${isDark ? "dark" : "light"}`}>
              <div className="drawer-switch-handle" />
            </div>
          </button>

          {!user ? (
            <div className="drawer-auth-buttons">
              <button
                className="drawer-login-btn"
                onClick={() => {
                  navigate("/login");
                  setMobileMenuOpen(false);
                }}
              >
                Login
              </button>
              <button
                className="drawer-signup-btn"
                onClick={() => {
                  navigate("/signup");
                  setMobileMenuOpen(false);
                }}
              >
                Sign Up
              </button>
            </div>
          ) : (
            <button className="drawer-logout-btn" onClick={handleLogout}>
              <span className="drawer-logout-icon">
                <LogOut size={15} strokeWidth={2} />
              </span>
              Logout
            </button>
          )}
        </div>
      </div>

      {mobileMenuOpen && (
        <div
          className="drawer-overlay"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}
    </>
  );
}

export default Navbar;
