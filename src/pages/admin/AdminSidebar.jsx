import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Drawer } from "@mui/material";
import API_URL from "../../config/api";
import "./css/AdminSidebar.css";

const drawerWidth = 260;

const NAV_ITEMS = [
  { path: "/admin/dashboard", label: "Dashboard", icon: "📊", badgeKey: null },
  { path: "/admin/orders", label: "Orders", icon: "📦", badgeKey: "orders" },
  { path: "/admin/products", label: "Products", icon: "🍕", badgeKey: null },
  {
    path: "/admin/categories",
    label: "Categories",
    icon: "📂",
    badgeKey: null,
  },
  { path: "/admin/users", label: "Users", icon: "👥", badgeKey: null },
  {
    path: "/admin/delivery-charge",
    label: "Delivery Charges",
    icon: "🚚",
    badgeKey: null,
  },
  { path: "/admin/reviews", label: "Reviews", icon: "⭐", badgeKey: "reviews" },
  { path: "/admin/settings", label: "Settings", icon: "⚙️", badgeKey: null },
  {
    path: "/admin/promo-codes",
    label: "Promo Codes",
    icon: "🏷️",
    badgeKey: null,
  },
];

const BG_ICONS = ["🍕", "🍔", "🌮", "🧀", "🍟", "🥗", "🍜", "🧆", "🫓", "🍱"];

const AdminSidebar = ({ open, onClose, isMobile }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "{}");

  const [badges, setBadges] = useState({ orders: 0, reviews: 0 });
  const [isDark, setIsDark] = useState(
    () => document.documentElement.getAttribute("data-theme") === "dark",
  );

  // ── Restore saved theme ──────────────────────────────────────
  useEffect(() => {
    const saved = localStorage.getItem("theme");
    if (saved) {
      document.documentElement.setAttribute("data-theme", saved);
      setIsDark(saved === "dark");
    }
  }, []);

  const toggleTheme = () => {
    const next = isDark ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    localStorage.setItem("theme", next);
    setIsDark(!isDark);
  };

  // ── Fetch badge counts ───────────────────────────────────────
  const fetchBadges = async () => {
    if (!token) return;
    try {
      const [ordersRes, reviewsRes] = await Promise.allSettled([
        fetch(`${API_URL}/admin/orders`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        fetch(`${API_URL}/reviews/pending`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      let orders = 0,
        reviews = 0;

      if (ordersRes.status === "fulfilled" && ordersRes.value.ok) {
        const d = await ordersRes.value.json();
        if (d.success)
          orders = d.data.filter((o) => o.orderStatus === "pending").length;
      }
      if (reviewsRes.status === "fulfilled" && reviewsRes.value.ok) {
        const d = await reviewsRes.value.json();
        if (d.success) reviews = d.data.length;
      }
      setBadges({ orders, reviews });
    } catch (e) {
      console.error("Sidebar badge fetch error:", e);
    }
  };

  useEffect(() => {
    fetchBadges();
    const id = setInterval(fetchBadges, 30000);
    return () => clearInterval(id);
  }, [token]);

  const handleNav = (path) => {
    navigate(path);
    if (isMobile) onClose();
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/admin/login");
  };

  const isActive = (path) => location.pathname === path;

  // ── Sidebar content (shared between mobile + desktop) ────────
  const sidebarContent = (
    <div className="asb-root">
      {/* Floating bg food icons */}
      {BG_ICONS.map((ic, i) => (
        <span key={i} className="asb-bg-icon" style={{ "--i": i }}>
          {ic}
        </span>
      ))}

      {/* ── Brand header ──────────────────────────────────────── */}
      

      {/* ── User card ─────────────────────────────────────────── */}
      <div className="asb-user">
        <div className="asb-avatar">
          {user.name?.charAt(0)?.toUpperCase() || "A"}
        </div>
        <div className="asb-user-info">
          <p className="asb-user-name">{user.name || "Admin User"}</p>
          <p className="asb-user-email">{user.email || "admin@example.com"}</p>
        </div>
      </div>

      <div className="asb-divider" />

      {/* ── Nav list ──────────────────────────────────────────── */}
      <nav className="asb-nav">
        {NAV_ITEMS.map((item) => {
          const badgeCount = item.badgeKey ? (badges[item.badgeKey] ?? 0) : 0;
          return (
            <button
              key={item.path}
              className={`asb-nav-item${isActive(item.path) ? " asb-nav-active" : ""}`}
              onClick={() => handleNav(item.path)}
            >
              <span className="asb-nav-icon">{item.icon}</span>
              <span className="asb-nav-label">{item.label}</span>
              {badgeCount > 0 && (
                <span
                  className={`asb-badge${item.badgeKey === "reviews" ? " asb-badge-amber" : ""}`}
                >
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ── Footer: theme + logout ─────────────────────────────── */}
      <div className="asb-footer">
        <div className="asb-divider" style={{ marginBottom: 14 }} />

        {/* Theme toggle */}
        <div className="asb-theme-row">
          <div className="asb-theme-left">
            <span className="asb-theme-emoji">{isDark ? "🌙" : "☀️"}</span>
            <span className="asb-theme-label">
              {isDark ? "Dark Mode" : "Light Mode"}
            </span>
          </div>
          <div
            className={`asb-toggle${isDark ? " asb-toggle-on" : ""}`}
            onClick={toggleTheme}
          >
            <div className="asb-toggle-thumb">
              <span className="asb-toggle-emoji">{isDark ? "🌙" : "☀️"}</span>
            </div>
          </div>
        </div>

        {/* Logout */}
        <button className="asb-logout" onClick={handleLogout}>
          <span>🚪</span>
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  // ── Mobile: MUI Drawer (overlay) ─────────────────────────────
  if (isMobile) {
    return (
      <Drawer
        anchor="left"
        open={open}
        onClose={onClose}
        PaperProps={{
          className: "asb-drawer-paper",
          style: { width: drawerWidth },
        }}
      >
        {sidebarContent}
      </Drawer>
    );
  }

  // ── Desktop: permanent fixed sidebar ─────────────────────────
  return <aside className="asb-desktop">{sidebarContent}</aside>;
};

export default AdminSidebar;
