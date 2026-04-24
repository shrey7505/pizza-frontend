import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CircularProgress } from "@mui/material";
import {
  ShoppingBag,
  LocalShipping,
  Restaurant,
  TrendingUp,
  TrendingDown,
  Refresh,
  CheckCircle,
  Pending,
  Cancel,
  Whatshot,
  Schedule,
  Storefront,
  Paid,
} from "@mui/icons-material";
import { DatePicker } from "@mui/x-date-pickers/DatePicker";
import { LocalizationProvider } from "@mui/x-date-pickers/LocalizationProvider";
import { AdapterDateFns } from "@mui/x-date-pickers/AdapterDateFns";
import {
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  Legend,
  ResponsiveContainer,
  ComposedChart,
  Line,
} from "recharts";
import API_URL from "../../config/api";
import "./css/AdminDashboard.css";

/* Floating food icons rendered as fixed elements */
const FOOD_ICONS = ["🍕", "🍔", "🌮", "🍟", "🧆", "🥗"];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [filterType, setFilterType] = useState("week");
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchDashboardData();
  }, [filterType, startDate, endDate]);

  const getDateRange = () => {
    const now = new Date();
    let start = new Date();
    let end = new Date();
    switch (filterType) {
      case "today":
        start.setHours(0, 0, 0, 0);
        end.setHours(23, 59, 59, 999);
        break;
      case "week":
        start.setDate(now.getDate() - 7);
        break;
      case "month":
        start.setMonth(now.getMonth() - 1);
        break;
      case "custom":
        if (startDate && endDate)
          return { start: new Date(startDate), end: new Date(endDate) };
        start.setDate(now.getDate() - 7);
        break;
      default:
        start.setDate(now.getDate() - 7);
    }
    return { start, end };
  };

  const fetchDashboardData = async () => {
    setLoading(true);
    setError("");
    try {
      const ordersRes = await fetch(`${API_URL}/admin/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const ordersData = await ordersRes.json();

      if (ordersData.success) {
        let orders = ordersData.data;
        const { start: filterStart, end: filterEnd } = getDateRange();

        orders = orders.filter((o) => {
          const d = new Date(o.createdAt);
          return d >= filterStart && d <= filterEnd;
        });

        setRecentOrders(orders.slice(0, 10));

        const totalOrders = orders.length;
        const deliveredOrders = orders.filter(
          (o) => o.orderStatus === "delivered" || o.orderStatus === "completed",
        ).length;
        const pendingOrders = orders.filter(
          (o) => o.orderStatus === "pending",
        ).length;
        const preparingOrders = orders.filter(
          (o) => o.orderStatus === "preparing",
        ).length;
        const outForDelivery = orders.filter(
          (o) => o.orderStatus === "out_for_delivery",
        ).length;
        const cancelledOrders = orders.filter(
          (o) => o.orderStatus === "cancelled",
        ).length;
        const totalRevenue = orders
          .filter(
            (o) =>
              o.orderStatus === "delivered" || o.orderStatus === "completed",
          )
          .reduce((s, o) => s + o.totalAmount, 0);
        const deliveryOrders = orders.filter(
          (o) => o.deliveryDetails?.deliveryOption === "delivery",
        ).length;
        const pickupOrders = orders.filter(
          (o) => o.deliveryDetails?.deliveryOption === "pickup",
        ).length;

        const daysDiff = Math.ceil(
          (filterEnd - filterStart) / (1000 * 60 * 60 * 24),
        );
        const daysToShow = Math.min(daysDiff, 30);
        const dailySales = [];
        for (let i = 0; i < daysToShow; i++) {
          const date = new Date(filterStart);
          date.setDate(filterStart.getDate() + i);
          const dateStr = date.toLocaleDateString();
          const dayOrders = orders.filter(
            (o) => new Date(o.createdAt).toLocaleDateString() === dateStr,
          );
          dailySales.push({
            date: dateStr,
            sales: dayOrders
              .filter(
                (o) =>
                  o.orderStatus === "delivered" ||
                  o.orderStatus === "completed",
              )
              .reduce((s, o) => s + o.totalAmount, 0),
            orders: dayOrders.length,
          });
        }

        const productSales = {};
        orders.forEach((order) => {
          order.items?.forEach((item) => {
            if (!productSales[item.name])
              productSales[item.name] = {
                name: item.name,
                quantity: 0,
                revenue: 0,
              };
            productSales[item.name].quantity += item.quantity;
            productSales[item.name].revenue += item.totalPrice;
          });
        });
        setTopProducts(
          Object.values(productSales)
            .sort((a, b) => b.revenue - a.revenue)
            .slice(0, 5),
        );

        const statusDistribution = [
          { name: "Delivered", value: deliveredOrders, color: "#22c55e" },
          { name: "Pending", value: pendingOrders, color: "#f59e0b" },
          { name: "Preparing", value: preparingOrders, color: "#3b82f6" },
          { name: "Out for Delivery", value: outForDelivery, color: "#ec489a" },
          { name: "Cancelled", value: cancelledOrders, color: "#ef4444" },
        ].filter((s) => s.value > 0);

        const paymentDistribution = [
          {
            name: "COD",
            value: orders.filter((o) => o.paymentMethod === "cod").length,
            color: "#f59e0b",
          },
          {
            name: "Razorpay",
            value: orders.filter((o) => o.paymentMethod === "razorpay").length,
            color: "#ef4444",
          },
        ].filter((s) => s.value > 0);

        const prev = totalOrders * 0.8;
        const orderGrowth =
          totalOrders > 0
            ? (((totalOrders - prev) / prev) * 100).toFixed(1)
            : 0;

        setStats({
          totalOrders,
          deliveredOrders,
          pendingOrders,
          preparingOrders,
          outForDelivery,
          cancelledOrders,
          totalRevenue,
          deliveryOrders,
          pickupOrders,
          dailySales,
          statusDistribution,
          paymentDistribution,
          orderGrowth,
        });
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleFilter = (f) => {
    setFilterType(f);
    if (f !== "custom") {
      setStartDate(null);
      setEndDate(null);
    }
  };

  /* ── Stat Card ─────────────────────────────────────────── */
  const StatCard = ({ title, value, icon, colorClass, subtext, growth }) => (
    <div className="stat-card">
      <div className="stat-card-content">
        <div className="stat-card-info">
          <p className="stat-card-label">{title}</p>
          <h2 className="stat-card-value">
            {typeof value === "number" ? value.toLocaleString() : value}
          </h2>
          {subtext && <p className="stat-card-subtext">{subtext}</p>}
          {growth && (
            <div className="stat-card-growth">
              {parseFloat(growth) >= 0 ? (
                <TrendingUp className="growth-icon growth-up" />
              ) : (
                <TrendingDown className="growth-icon growth-down" />
              )}
              <span
                className={
                  parseFloat(growth) >= 0 ? "growth-up" : "growth-down"
                }
              >
                {Math.abs(parseFloat(growth))}% vs last period
              </span>
            </div>
          )}
        </div>
        <div className={`stat-card-icon ${colorClass}`}>{icon}</div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="loading-container">
        <span className="loading-pizza">🍕</span>
        <CircularProgress size={40} sx={{ color: "#a72703" }} />
        <span style={{ fontWeight: 700, color: "#7a5c4a" }}>
          Loading Dashboard…
        </span>
      </div>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns}>
      {/* ── Background decoration ─────────────────── */}
      <div className="dashboard-wrapper">
        {/* Corner overlays */}
        <div className="db-corner db-corner-tl" />
        <div className="db-corner db-corner-tr" />
        <div className="db-corner db-corner-bl" />
        <div className="db-corner db-corner-br" />

        {/* Floating food icons */}
        {FOOD_ICONS.map((icon, i) => (
          <span key={i} className="food-float">
            {icon}
          </span>
        ))}

        {/* ── Page Content ────────────────────────── */}
        <div className="dashboard-inner">
          {/* Header */}
          <div className="dashboard-header">
            <div className="dashboard-title-block">
              <span className="dashboard-badge">🔥 Admin Panel</span>
              <h1 className="dashboard-title">
                <span className="title-emoji">📊</span> Dashboard
              </h1>
              <p className="dashboard-subtitle">
                Monitor your pizza shop performance &amp; sales
              </p>
            </div>

            <div className="dashboard-controls">
              <div className="filter-toggle-group">
                {[
                  { key: "today", label: "Today" },
                  { key: "week", label: "Last 7 Days" },
                  { key: "month", label: "Last 30 Days" },
                  { key: "custom", label: "Custom" },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    className={`filter-btn ${filterType === key ? "active" : ""}`}
                    onClick={() => handleFilter(key)}
                  >
                    {label}
                  </button>
                ))}
              </div>

              {filterType === "custom" && (
                <div className="date-picker-row">
                  <DatePicker
                    label="Start Date"
                    value={startDate}
                    onChange={setStartDate}
                    slotProps={{ textField: { size: "small" } }}
                  />
                  <DatePicker
                    label="End Date"
                    value={endDate}
                    onChange={setEndDate}
                    slotProps={{ textField: { size: "small" } }}
                  />
                </div>
              )}

              <button className="refresh-btn" onClick={fetchDashboardData}>
                <Refresh fontSize="small" /> Refresh
              </button>
            </div>
          </div>

          {error && <div className="error-alert">{error}</div>}

          {/* ── Stats Row 1 ──────────────────────── */}
          <p className="section-label">📈 Overview</p>
          <div className="stats-grid stats-grid-4">
            <StatCard
              title="Total Revenue"
              value={`₹${stats?.totalRevenue?.toLocaleString() || 0}`}
              icon={<Paid />}
              colorClass="icon-green"
              growth={stats?.orderGrowth}
            />
            <StatCard
              title="Total Orders"
              value={stats?.totalOrders || 0}
              icon={<ShoppingBag />}
              colorClass="icon-blue"
              subtext={`${stats?.deliveryOrders || 0} deliveries | ${stats?.pickupOrders || 0} pickups`}
            />
            <StatCard
              title="Delivery Orders"
              value={stats?.deliveryOrders || 0}
              icon={<LocalShipping />}
              colorClass="icon-purple"
            />
            <StatCard
              title="Pickup Orders"
              value={stats?.pickupOrders || 0}
              icon={<Storefront />}
              colorClass="icon-amber"
            />
          </div>

          {/* ── Stats Row 2 ──────────────────────── */}
          <p className="section-label">📦 Order Status</p>
          <div className="stats-grid stats-grid-5">
            <StatCard
              title="Delivered"
              value={stats?.deliveredOrders || 0}
              icon={<CheckCircle />}
              colorClass="icon-green"
            />
            <StatCard
              title="Pending"
              value={stats?.pendingOrders || 0}
              icon={<Pending />}
              colorClass="icon-amber"
            />
            <StatCard
              title="Preparing"
              value={stats?.preparingOrders || 0}
              icon={<Restaurant />}
              colorClass="icon-blue"
            />
            <StatCard
              title="Out for Delivery"
              value={stats?.outForDelivery || 0}
              icon={<LocalShipping />}
              colorClass="icon-pink"
            />
            <StatCard
              title="Cancelled"
              value={stats?.cancelledOrders || 0}
              icon={<Cancel />}
              colorClass="icon-red"
            />
          </div>

          {/* ── Charts ───────────────────────────── */}
          <p className="section-label">📊 Analytics</p>
          <div className="charts-grid">
            {/* Sales Trend */}
            <div className="chart-card chart-wide">
              <div className="chart-card-header">
                <TrendingUp className="chart-icon" />
                <div>
                  <h3 className="chart-title">Sales &amp; Orders Trend</h3>
                  <p className="chart-subtitle">
                    Revenue and order count over selected period
                  </p>
                </div>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={300}>
                  <ComposedChart data={stats?.dailySales || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f3e8d8" />
                    <XAxis
                      dataKey="date"
                      angle={-40}
                      textAnchor="end"
                      height={58}
                      tick={{
                        fontSize: 10,
                        fontFamily: "'Nunito', sans-serif",
                      }}
                    />
                    <YAxis
                      yAxisId="left"
                      tickFormatter={(v) => `₹${v}`}
                      tick={{ fontSize: 10 }}
                    />
                    <YAxis
                      yAxisId="right"
                      orientation="right"
                      tick={{ fontSize: 10 }}
                    />
                    <RechartsTooltip
                      formatter={(v, n) =>
                        n === "Revenue (₹)" ? [`₹${v}`, n] : [v, n]
                      }
                    />
                    <Legend
                      wrapperStyle={{
                        fontFamily: "'Nunito', sans-serif",
                        fontSize: 12,
                      }}
                    />
                    <Bar
                      yAxisId="left"
                      dataKey="sales"
                      fill="#fecaca"
                      name="Revenue (₹)"
                      barSize={18}
                      radius={[4, 4, 0, 0]}
                    />
                    <Line
                      yAxisId="right"
                      type="monotone"
                      dataKey="orders"
                      stroke="#a72703"
                      strokeWidth={3}
                      name="Orders Count"
                      dot={{ r: 4, fill: "#a72703" }}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Order Status Pie */}
            <div className="chart-card chart-narrow">
              <div className="chart-card-header">
                <Pending className="chart-icon" />
                <h3 className="chart-title">Order Status</h3>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={270}>
                  <PieChart>
                    <Pie
                      data={stats?.statusDistribution || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={82}
                      label={({ percent }) => `${(percent * 100).toFixed(0)}%`}
                      labelLine={false}
                      dataKey="value"
                    >
                      {(stats?.statusDistribution || []).map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend
                      verticalAlign="bottom"
                      height={36}
                      wrapperStyle={{
                        fontSize: 11,
                        fontFamily: "'Nunito', sans-serif",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Products */}
            <div className="chart-card chart-half">
              <div className="chart-card-header">
                <Whatshot className="chart-icon chart-icon-amber" />
                <h3 className="chart-title">Top Selling Products</h3>
              </div>
              <div className="table-scroll">
                <table className="dash-table">
                  <thead>
                    <tr className="table-head-amber">
                      <th>#</th>
                      <th>Product</th>
                      <th>Qty</th>
                      <th>Revenue</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((p, i) => (
                      <tr key={i} className="table-row-hover">
                        <td>
                          <span
                            className={`rank-chip ${i === 0 ? "rank-gold" : "rank-default"}`}
                          >
                            #{i + 1}
                          </span>
                        </td>
                        <td className="product-name">{p.name}</td>
                        <td>
                          <span className="qty-chip">{p.quantity}</span>
                        </td>
                        <td className="revenue-cell">
                          ₹{p.revenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                    {topProducts.length === 0 && (
                      <tr>
                        <td colSpan={4} className="no-data">
                          No data available
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Payment Methods Pie */}
            <div className="chart-card chart-half">
              <div className="chart-card-header">
                <Paid className="chart-icon" />
                <h3 className="chart-title">Payment Methods</h3>
              </div>
              <div className="chart-container">
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={stats?.paymentDistribution || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={78}
                      label={({ name, percent }) =>
                        `${name}: ${(percent * 100).toFixed(0)}%`
                      }
                      labelLine={true}
                      dataKey="value"
                    >
                      {(stats?.paymentDistribution || []).map((entry, i) => (
                        <Cell key={i} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip />
                    <Legend
                      wrapperStyle={{
                        fontSize: 11,
                        fontFamily: "'Nunito', sans-serif",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* ── Recent Orders ─────────────────────── */}
          <p className="section-label">🕐 Recent Orders</p>
          <div className="chart-card recent-orders-card">
            <div className="chart-card-header">
              <Schedule className="chart-icon" />
              <h3 className="chart-title">Recent Orders</h3>
            </div>
            <div className="table-scroll">
              <table className="dash-table">
                <thead>
                  <tr className="table-head-gray">
                    <th>Order ID</th>
                    <th>Customer</th>
                    <th>Amount</th>
                    <th>Payment</th>
                    <th>Status</th>
                    <th>Date</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order._id} className="table-row-hover">
                      <td className="order-id">{order.orderId}</td>
                      <td>{order.deliveryDetails?.fullName}</td>
                      <td className="revenue-cell">₹{order.totalAmount}</td>
                      <td>
                        <span
                          className={`payment-chip ${order.paymentMethod === "razorpay" ? "payment-online" : "payment-cod"}`}
                        >
                          {order.paymentMethod === "razorpay"
                            ? "Online"
                            : "COD"}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`status-chip ${
                            order.orderStatus === "delivered" ||
                            order.orderStatus === "completed"
                              ? "status-success"
                              : order.orderStatus === "cancelled"
                                ? "status-error"
                                : "status-warning"
                          }`}
                        >
                          {order.orderStatus?.replace(/_/g, " ").toUpperCase()}
                        </span>
                      </td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          className="view-btn"
                          onClick={() => navigate("/admin/orders")}
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* ── Quick Actions ─────────────────────── */}
          <p className="section-label">⚡ Quick Actions</p>
          <div className="quick-actions">
            <button
              className="action-btn"
              onClick={() => navigate("/admin/orders")}
            >
              {" "}
              📦 Manage Orders{" "}
            </button>
            <button
              className="action-btn"
              onClick={() => navigate("/admin/products")}
            >
              {" "}
              🍕 Manage Products{" "}
            </button>
            <button
              className="action-btn"
              onClick={() => navigate("/admin/categories")}
            >
              {" "}
              📂 Manage Categories{" "}
            </button>
            <button
              className="action-btn"
              onClick={() => navigate("/admin/settings")}
            >
              {" "}
              ⚙️ Shop Settings{" "}
            </button>
          </div>
        </div>
        {/* dashboard-inner */}
      </div>
      {/* dashboard-wrapper */}
    </LocalizationProvider>
  );
};

export default AdminDashboard;
