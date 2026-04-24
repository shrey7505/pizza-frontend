import React, { useState, useEffect, useCallback } from "react";
import { Outlet, useNavigate, useLocation } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import AdminSidebar from "./AdminSidebar";
import API_URL from "../../config/api";
import "./css/AdminLayout.css";

const BOTTOM_NAV = [
  {
    key: "dashboard",
    label: "Dashboard",
    icon: "📊",
    path: "/admin/dashboard",
  },
  { key: "orders", label: "Orders", icon: "📦", path: "/admin/orders" },
  { key: "products", label: "Products", icon: "🍕", path: "/admin/products" },
  { key: "more", label: "More", icon: "☰", path: null },
];

const MORE_ITEMS = [
  { label: "Dashboard", icon: "📊", path: "/admin/dashboard" },
  { label: "Orders", icon: "📦", path: "/admin/orders" },
  { label: "Products", icon: "🍕", path: "/admin/products" },
  { label: "Categories", icon: "📂", path: "/admin/categories" },
  { label: "Users", icon: "👥", path: "/admin/users" },
  { label: "Delivery", icon: "🚚", path: "/admin/delivery-charge" },
  { label: "Reviews", icon: "⭐", path: "/admin/reviews" },
  { label: "Settings", icon: "⚙️", path: "/admin/settings" },
  { label: "Promo Codes", icon: "🏷️", path: "/admin/promo-codes" },
];

const AdminLayout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showMore, setShowMore] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 900);

  // Notification badge counts
  const [badges, setBadges] = useState({ orders: 0, reviews: 0 });

  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute("data-theme") === "dark",
  );

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    document.documentElement.setAttribute(
      "data-theme",
      next ? "dark" : "light",
    );
  };

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 900);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const checkAdminAuth = async () => {
      const token = localStorage.getItem("token");
      const userStr = localStorage.getItem("user");
      if (!token || !userStr) {
        navigate("/admin/login");
        return;
      }
      try {
        const user = JSON.parse(userStr);
        if (user.role !== "admin") {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/admin/login");
          return;
        }
        const response = await fetch(`${API_URL}/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!response.ok) {
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          navigate("/admin/login");
        }
      } catch (err) {
        console.error("Auth check error:", err);
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/admin/login");
      } finally {
        setCheckingAuth(false);
      }
    };
    checkAdminAuth();
  }, [navigate]);

  // ── Fetch notification counts (same endpoints as AdminSidebar) ─
  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const headers = { Authorization: `Bearer ${token}` };

      const [ordersRes, reviewsRes] = await Promise.allSettled([
        fetch(`${API_URL}/admin/orders`, { headers }),
        fetch(`${API_URL}/reviews/pending`, { headers }),
      ]);

      let newOrders = 0;
      let newReviews = 0;

      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const data = await ordersRes.value.json();
        if (data.success) {
          newOrders = data.data.filter(
            (o) => o.orderStatus === "pending",
          ).length;
        }
      }

      if (reviewsRes.status === "fulfilled" && reviewsRes.value.ok) {
        const data = await reviewsRes.value.json();
        if (data.success) {
          newReviews = data.data.length;
        }
      }

      setBadges({ orders: newOrders, reviews: newReviews });
    } catch (err) {
      console.error("Notification fetch error:", err);
    }
  }, []);

  // Poll every 30 seconds once auth is resolved
  useEffect(() => {
    if (checkingAuth) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 30_000);
    return () => clearInterval(interval);
  }, [checkingAuth, fetchNotifications]);

  // Clear badge when user visits the relevant page
  useEffect(() => {
    if (location.pathname === "/admin/orders" && badges.orders > 0) {
      // Store the current "seen" baseline (you'd ideally get actual total from API)
      // Here we simply clear the badge by bumping the stored count
      setBadges((prev) => ({ ...prev, orders: 0 }));
      // Optionally persist: localStorage.setItem(STORAGE_KEYS.orders, currentTotal)
    }
    if (location.pathname === "/admin/reviews" && badges.reviews > 0) {
      setBadges((prev) => ({ ...prev, reviews: 0 }));
    }
  }, [location.pathname]); // eslint-disable-line react-hooks/exhaustive-deps

  // Badge count for "more" button = reviews badge (since reviews page is in More)
  const moreBadge = badges.reviews;

  const handleMoreItem = (item) => {
    setShowMore(false);
    if (item.path === "logout") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      navigate("/admin/login");
    } else {
      navigate(item.path);
    }
  };

  const isActive = (path) => path && location.pathname === path;

  if (checkingAuth) {
    return (
      <div className="al-auth-loading">
        <span style={{ fontSize: "3rem" }}>🍕</span>
        <CircularProgress sx={{ color: "var(--deep-red)" }} />
        <span className="al-auth-text">Verifying admin access…</span>
      </div>
    );
  }

  // Map badge counts to nav keys
  const navBadge = {
    orders: badges.orders,
    more: moreBadge,
  };

  return (
    <div className="al-root">
      {/* ── Sidebar: always rendered on desktop, overlay on mobile ── */}
      {!isMobile && (
        <AdminSidebar open={false} onClose={() => {}} isMobile={false} />
      )}
      {isMobile && mobileOpen && (
        <AdminSidebar
          open={true}
          onClose={() => setMobileOpen(false)}
          isMobile={true}
        />
      )}

      {/* ── Main content ─────────────────────────────────────────── */}
      <main className="al-main">
        <Outlet />
      </main>

      {/* ── Mobile bottom nav ─────────────────────────────────────── */}
      {isMobile && (
        <>
          <nav className="al-bottom-nav">
            {BOTTOM_NAV.map((item) => {
              const badgeCount = navBadge[item.key] ?? 0;
              return (
                <button
                  key={item.key}
                  className={`al-bnav-btn${isActive(item.path) ? " al-bnav-active" : ""}${item.key === "more" ? " al-bnav-more" : ""}`}
                  onClick={() =>
                    item.key === "more"
                      ? setShowMore(true)
                      : navigate(item.path)
                  }
                >
                  <span className="al-bnav-icon-wrap">
                    <span className="al-bnav-icon">{item.icon}</span>
                    {badgeCount > 0 && (
                      <span className="al-badge">
                        {badgeCount > 99 ? "99+" : badgeCount}
                      </span>
                    )}
                  </span>
                  <span className="al-bnav-label">{item.label}</span>
                  {isActive(item.path) && <span className="al-bnav-dot" />}
                </button>
              );
            })}
          </nav>

          {showMore && (
            <div
              className="al-more-backdrop"
              onClick={() => setShowMore(false)}
            >
              <div
                className="al-more-sheet"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="al-more-handle" />
                <p className="al-more-title">⚡ Quick Menu</p>

                <div className="al-more-grid">
                  {MORE_ITEMS.map((item) => {
                    // Show review badge inside the More sheet on the Reviews item
                    const isReviews = item.path === "/admin/reviews";
                    const isOrders = item.path === "/admin/orders";
                    const itemBadge = isReviews
                      ? badges.reviews
                      : isOrders
                        ? badges.orders
                        : 0;

                    return (
                      <button
                        key={item.label}
                        className={`al-more-item${isActive(item.path) ? " al-more-current" : ""}`}
                        onClick={() => handleMoreItem(item)}
                      >
                        <span className="al-more-icon-wrap">
                          <span className="al-more-icon">{item.icon}</span>
                          {itemBadge > 0 && (
                            <span className="al-badge al-badge-sm">
                              {itemBadge > 99 ? "99+" : itemBadge}
                            </span>
                          )}
                        </span>
                        <span className="al-more-label">{item.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Theme toggle row */}
                <div className="al-theme-row">
                  <div className="al-theme-left">
                    <span className="al-more-icon">{isDark ? "☀️" : "🌙"}</span>
                    <span className="al-theme-label">
                      {isDark ? "Light Mode" : "Dark Mode"}
                    </span>
                  </div>
                  <div
                    className={`al-toggle${isDark ? " al-toggle-on" : ""}`}
                    onClick={toggleTheme}
                  >
                    <div className="al-toggle-thumb" />
                  </div>
                </div>

                {/* Divider + Logout */}
                <hr className="al-more-divider" />
                <button
                  className="al-logout-btn"
                  onClick={() => handleMoreItem({ path: "logout" })}
                >
                  <span className="al-more-icon">🚪</span>
                  <span className="al-logout-label">Logout</span>
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default AdminLayout;
