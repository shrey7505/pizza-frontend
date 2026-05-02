import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  Container,
  Paper,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  Button,
  Chip,
  List,
  ListItem,
  ListItemText,
  Divider,
  Alert,
  CircularProgress,
  Tabs,
  Tab,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
  Rating,
  LinearProgress,
} from "@mui/material";
import {
  TwoWheeler,
  CheckCircle,
  LocalShipping,
  Assignment,
  History,
  LocationOn,
  Phone,
  Wifi,
  WifiOff,
  Star,
  Warning,
  Dashboard,
} from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import { useSocket } from "../../context/SocketContext"; // ADD THIS
import API_URL from "../../config/api";
import "./css/DeliveryDashboard.css";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const DeliveryDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { socket, isConnected: socketConnected } = useSocket(); // ADD THIS

  const [activeTab, setActiveTab] = useState(0);
  const [availableOrders, setAvailableOrders] = useState([]);
  const [myOrders, setMyOrders] = useState([]);
  const [history, setHistory] = useState([]);
  const [stats, setStats] = useState({});
  const [isOnline, setIsOnline] = useState(false);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState(null);
  const [deliveryRatings, setDeliveryRatings] = useState({
    stats: {},
    ratings: [],
  });
  const [authChecked, setAuthChecked] = useState(false);
  const [initialLoad, setInitialLoad] = useState(true);
  const [analytics, setAnalytics] = useState({
    weeklyEarnings: [],
    monthlyEarnings: [],
    averageDeliveryTime: 0,
    totalDistance: 0,
    completionRate: 0,
    peakHours: [],
  });

  const [showStatusDialog, setShowStatusDialog] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(false);
  const [actionDialogOpen, setActionDialogOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [pendingOrderId, setPendingOrderId] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const getAuthToken = () => {
    const storedToken = localStorage.getItem("token");
    if (!storedToken) return null;
    return storedToken;
  };

  useEffect(() => {
    const checkAuth = async () => {
      const storedToken = localStorage.getItem("token");
      const storedUser = localStorage.getItem("user");
      if (!storedToken || !storedUser) {
        navigate("/delivery/login");
        return;
      }
      try {
        const parsedUser = JSON.parse(storedUser);
        if (parsedUser.role !== "delivery_boy") {
          navigate("/");
          return;
        }
        setAuthChecked(true);
      } catch {
        navigate("/delivery/login");
      }
    };
    checkAuth();
  }, [navigate]);

  const fetchAnalytics = async () => {
    const freshToken = getAuthToken();
    if (!freshToken) return;
    try {
      const response = await fetch(`${API_URL}/delivery/my-analytics`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const data = await response.json();
      if (data.success) setAnalytics(data.data);
    } catch (error) {
      console.error("Error fetching analytics:", error);
    }
  };

  const fetchData = async () => {
    if (!authChecked) return;
    const freshToken = getAuthToken();
    if (!freshToken) {
      navigate("/delivery/login");
      return;
    }
    setLoading(true);
    try {
      const availableRes = await fetch(`${API_URL}/delivery/available-orders`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      if (availableRes.status === 401 || availableRes.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/delivery/login");
        return;
      }
      const availableData = await availableRes.json();
      if (availableData.success) setAvailableOrders(availableData.data || []);

      const myOrdersRes = await fetch(`${API_URL}/delivery/my-orders`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const myOrdersData = await myOrdersRes.json();
      if (myOrdersData.success) setMyOrders(myOrdersData.data || []);

      const historyRes = await fetch(`${API_URL}/delivery/my-history`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const historyData = await historyRes.json();
      if (historyData.success) setHistory(historyData.data || []);

      const statsRes = await fetch(`${API_URL}/delivery/my-stats`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const statsData = await statsRes.json();
      if (statsData.success) setStats(statsData.data || {});

      const ratingsRes = await fetch(`${API_URL}/delivery-ratings/my-ratings`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const ratingsData = await ratingsRes.json();
      if (ratingsData.success) setDeliveryRatings(ratingsData.data);

      const userRes = await fetch(`${API_URL}/auth/me`, {
        headers: {
          Authorization: `Bearer ${freshToken}`,
          "Content-Type": "application/json",
        },
      });
      const userData = await userRes.json();
      if (userData.success) setIsOnline(userData.data?.isOnline || false);

      await fetchAnalytics();
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
      setInitialLoad(false);
    }
  };

  useEffect(() => {
    if (authChecked) fetchData();
  }, [authChecked]);

  useEffect(() => {
    if (!authChecked) return;
    const interval = setInterval(() => fetchData(), 10000);
    return () => clearInterval(interval);
  }, [authChecked]);

  // ========== ENHANCED LOCATION TRACKING WITH SOCKET.IO ==========
  useEffect(() => {
    if (!authChecked || !user || !socket) return;

    // Join socket room when online
    if (isOnline && socketConnected) {
      socket.emit("delivery-join", {
        deliveryBoyId: user._id,
        name: user.name,
      });
      console.log("🛵 Delivery boy joined socket room");
    }

    // Location tracking
    let watchId;

    if (navigator.geolocation && isOnline) {
      watchId = navigator.geolocation.watchPosition(
        async (position) => {
          const { latitude, longitude, speed, heading } = position.coords;
          setLocation({ lat: latitude, lng: longitude });

          const freshToken = getAuthToken();
          if (!freshToken) return;

          // Update to database
          await fetch(`${API_URL}/delivery/update-location`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${freshToken}`,
            },
            body: JSON.stringify({
              lat: latitude,
              lng: longitude,
              speed: speed || null,
              heading: heading || null,
            }),
          });

          // Send real-time update via Socket.IO
          if (socketConnected && socket) {
            // Find active order
            const activeOrder = myOrders.find((o) =>
              ["assigned", "picked_up", "out_for_delivery"].includes(
                o.orderStatus,
              ),
            );

            if (activeOrder) {
              socket.emit("send-location", {
                deliveryBoyId: user._id,
                orderId: activeOrder.orderId,
                lat: latitude,
                lng: longitude,
                status: activeOrder.orderStatus,
              });
              console.log(`📍 Location sent for order ${activeOrder.orderId}`);
            }
          }
        },
        (error) => {
          console.error("Location error:", error);
          if (error.code === 1) {
            console.log("Location permission denied");
          }
        },
        {
          enableHighAccuracy: true,
          maximumAge: 0,
          timeout: 5000,
        },
      );
    }

    return () => {
      if (watchId) navigator.geolocation.clearWatch(watchId);
      if (socket && socketConnected) {
        socket.emit("delivery-offline", user._id);
      }
    };
  }, [authChecked, user, isOnline, myOrders, socket, socketConnected]);

  const handleStatusToggle = () => {
    setPendingStatus(!isOnline);
    setShowStatusDialog(true);
  };

  const confirmStatusChange = async () => {
    const newStatus = pendingStatus;
    const freshToken = getAuthToken();
    if (!freshToken) {
      navigate("/delivery/login");
      return;
    }
    try {
      const response = await fetch(`${API_URL}/delivery/toggle-status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${freshToken}`,
        },
        body: JSON.stringify({ isOnline: newStatus }),
      });
      const data = await response.json();
      if (data.success) {
        setIsOnline(newStatus);
        setShowStatusDialog(false);
        fetchData();
      }
    } catch (error) {
      console.error("Error toggling status:", error);
    }
  };

  const openActionDialog = (action, orderId) => {
    setPendingAction(action);
    setPendingOrderId(orderId);
    setActionDialogOpen(true);
  };

  const closeActionDialog = () => {
    setActionDialogOpen(false);
    setPendingAction(null);
    setPendingOrderId(null);
    setActionLoading(false);
  };

  const getActionDetails = () => {
    const actions = {
      accept: {
        title: "Accept Order",
        message: "Are you sure you want to accept this delivery order?",
        confirmText: "Accept Order",
        icon: <CheckCircle />,
        color: "#22c55e",
      },
      pickup: {
        title: "Picked Up",
        message: "Have you picked up the order from the restaurant?",
        confirmText: "Yes, Picked Up",
        icon: <LocalShipping />,
        color: "#3b82f6",
      },
      "out-for-delivery": {
        title: "Start Delivery",
        message:
          "Are you ready to start delivering this order to the customer?",
        confirmText: "Start Delivery",
        icon: <TwoWheeler />,
        color: "#f59e0b",
      },
      delivered: {
        title: "Mark as Delivered",
        message: "Confirm that you have delivered this order to the customer.",
        confirmText: "Mark Delivered",
        icon: <CheckCircle />,
        color: "#22c55e",
      },
    };
    return (
      actions[pendingAction] || {
        title: "Confirm Action",
        message: "Are you sure?",
        confirmText: "Confirm",
        icon: <Warning />,
        color: "#f59e0b",
      }
    );
  };

  const executeAction = async () => {
    setActionLoading(true);
    if (pendingAction === "accept") await executeAcceptOrder();
    else await executeUpdateOrderStatus();
  };

  const executeAcceptOrder = async () => {
    if (!isOnline) {
      closeActionDialog();
      setPendingAction("offline");
      setActionDialogOpen(true);
      return;
    }
    const freshToken = getAuthToken();
    if (!freshToken) {
      navigate("/delivery/login");
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/delivery/order/${pendingOrderId}/accept`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${freshToken}`,
            "Content-Type": "application/json",
          },
        },
      );
      const data = await response.json();
      if (data.success) {
        fetchData();
        closeActionDialog();
      } else {
        closeActionDialog();
        setPendingAction("error");
        setActionDialogOpen(true);
      }
    } catch {
      closeActionDialog();
      setPendingAction("error");
      setActionDialogOpen(true);
    }
  };

  const executeUpdateOrderStatus = async () => {
    const freshToken = getAuthToken();
    if (!freshToken) {
      navigate("/delivery/login");
      return;
    }
    try {
      const response = await fetch(
        `${API_URL}/delivery/order/${pendingOrderId}/${pendingAction}`,
        {
          method: "PUT",
          headers: {
            Authorization: `Bearer ${freshToken}`,
            "Content-Type": "application/json",
          },
        },
      );
      const data = await response.json();
      if (data.success) {
        fetchData();
        closeActionDialog();
      } else {
        closeActionDialog();
        setPendingAction("error");
        setActionDialogOpen(true);
      }
    } catch {
      closeActionDialog();
      setPendingAction("error");
      setActionDialogOpen(true);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      assigned: "warning",
      picked_up: "info",
      out_for_delivery: "secondary",
      delivered: "success",
    };
    return colors[status] || "default";
  };

  const getRatingPercentage = (rating) => {
    const statsData = deliveryRatings.stats;
    if (!statsData || statsData.totalRatings === 0) return 0;
    return (statsData.distribution?.[rating] / statsData.totalRatings) * 100;
  };

  const actionDetails = getActionDetails();

  if (!authChecked || initialLoad) {
    return (
      <div className="dd-splash-screen">
        <div className="dd-splash-inner">
          <div className="dd-splash-icon">
            <TwoWheeler />
          </div>
          <div className="dd-splash-spinner"></div>
          <p className="dd-splash-text">Loading your dashboard…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="dd-root">
      {/* Animated Background */}
      <div className="dd-bg-blob dd-bg-blob--1"></div>
      <div className="dd-bg-blob dd-bg-blob--2"></div>
      <div className="dd-bg-blob dd-bg-blob--3"></div>

      <div className="dd-layout">
        {/* ── HEADER ── */}
        <header className="dd-header">
          <div className="dd-header__left">
            <div className="dd-header__avatar">
              <TwoWheeler className="dd-header__avatar-icon" />
            </div>
            <div className="dd-header__info">
              <h1 className="dd-header__title">Delivery Dashboard</h1>
              <p className="dd-header__subtitle">
                Welcome back, <strong>{user?.name}</strong>
              </p>
            </div>
          </div>
          <div className="dd-header__actions">
            <button
              className={`dd-status-pill ${isOnline ? "dd-status-pill--online" : "dd-status-pill--offline"}`}
              onClick={handleStatusToggle}
            >
              <span
                className={`dd-status-dot ${isOnline ? "dd-status-dot--pulse" : ""}`}
              ></span>
              {isOnline ? (
                <Wifi className="dd-btn-icon" />
              ) : (
                <WifiOff className="dd-btn-icon" />
              )}
              <span>{isOnline ? "Online" : "Offline"}</span>
            </button>
            <button className="dd-logout-btn" onClick={logout}>
              Logout
            </button>
          </div>
        </header>

        {/* ── ALERTS ── */}
        {location && isOnline && (
          <div className="dd-alert dd-alert--success dd-alert--animate">
            <LocationOn className="dd-alert__icon" />
            <span>Live location active — you're receiving orders</span>
          </div>
        )}
        {!isOnline && (
          <div className="dd-alert dd-alert--warning dd-alert--animate">
            <WifiOff className="dd-alert__icon" />
            <span>
              You're offline. Tap <strong>Online</strong> to start receiving
              requests.
            </span>
          </div>
        )}

        {/* ── TABS ── */}
        <div className="dd-tabs-wrapper">
          <nav className="dd-tabs">
            {[
              {
                label: "Available",
                count: availableOrders.length,
                icon: <Assignment />,
              },
              {
                label: "My Orders",
                count: myOrders.length,
                icon: <LocalShipping />,
              },
              { label: "History", count: null, icon: <History /> },
              { label: "Reviews", count: null, icon: <Star /> },
              { label: "Analytics", count: null, icon: <Dashboard /> },
            ].map((tab, i) => (
              <button
                key={i}
                className={`dd-tab ${activeTab === i ? "dd-tab--active" : ""}`}
                onClick={() => setActiveTab(i)}
              >
                <span className="dd-tab__icon">{tab.icon}</span>
                <span className="dd-tab__label">{tab.label}</span>
                {tab.count !== null && (
                  <span
                    className={`dd-tab__badge ${tab.count > 0 ? "dd-tab__badge--hot" : ""}`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        {/* ── PANEL CONTENT ── */}
        <main className="dd-panel">
          {/* SECTION 1: Available Orders */}
          {activeTab === 0 && (
            <div className="dd-section dd-section--available">
              {!isOnline && availableOrders.length > 0 && (
                <div className="dd-info-banner">
                  <span>
                    {availableOrders.length} order(s) waiting — go online to
                    accept them.
                  </span>
                </div>
              )}
              {availableOrders.length === 0 ? (
                <div className="dd-empty-state">
                  <div className="dd-empty-state__icon">🛵</div>
                  <p className="dd-empty-state__title">No available orders</p>
                  <p className="dd-empty-state__sub">
                    Check back soon or ensure you're online.
                  </p>
                </div>
              ) : (
                <div className="dd-order-grid">
                  {availableOrders.map((order, idx) => (
                    <div
                      className="dd-order-card"
                      key={order._id}
                      style={{ animationDelay: `${idx * 0.07}s` }}
                    >
                      <div className="dd-order-card__header">
                        <span className="dd-order-card__id">
                          #{order.orderId}
                        </span>
                        <span className="dd-badge dd-badge--ready">Ready</span>
                      </div>
                      <div className="dd-order-card__body">
                        <div className="dd-order-card__row">
                          <span className="dd-order-card__label">Customer</span>
                          <span className="dd-order-card__value">
                            {order.deliveryDetails.fullName}
                          </span>
                        </div>
                        <div className="dd-order-card__row">
                          <Phone className="dd-order-card__icon" />
                          <span className="dd-order-card__value">
                            {order.deliveryDetails.phone}
                          </span>
                        </div>
                        <div className="dd-order-card__row">
                          <LocationOn className="dd-order-card__icon" />
                          <span className="dd-order-card__value dd-order-card__address">
                            {order.deliveryDetails.address},{" "}
                            {order.deliveryDetails.city}
                          </span>
                        </div>
                        <div className="dd-order-card__amount">
                          ₹{order.totalAmount}
                        </div>
                      </div>
                      <button
                        className={`dd-cta-btn ${!isOnline ? "dd-cta-btn--disabled" : ""}`}
                        onClick={() =>
                          openActionDialog("accept", order.orderId)
                        }
                        disabled={!isOnline}
                      >
                        {isOnline ? "Accept Order" : "Go Online to Accept"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 2: My Orders */}
          {activeTab === 1 && (
            <div className="dd-section">
              {myOrders.length === 0 ? (
                <div className="dd-empty-state">
                  <div className="dd-empty-state__icon">📦</div>
                  <p className="dd-empty-state__title">No active orders</p>
                  <p className="dd-empty-state__sub">
                    Accept an available order to get started.
                  </p>
                </div>
              ) : (
                <div className="dd-order-grid">
                  {myOrders.map((order, idx) => (
                    <div
                      className="dd-order-card dd-order-card--active"
                      key={order._id}
                      style={{ animationDelay: `${idx * 0.07}s` }}
                    >
                      <div className="dd-order-card__header">
                        <span className="dd-order-card__id">
                          #{order.orderId}
                        </span>
                        <span
                          className={`dd-badge dd-badge--status-${order.orderStatus}`}
                        >
                          {order.orderStatus?.replace(/_/g, " ").toUpperCase()}
                        </span>
                      </div>
                      <div className="dd-order-card__body">
                        <div className="dd-order-card__row">
                          <span className="dd-order-card__label">Customer</span>
                          <span className="dd-order-card__value">
                            {order.deliveryDetails.fullName}
                          </span>
                        </div>
                        <div className="dd-order-card__row">
                          <Phone className="dd-order-card__icon" />
                          <span className="dd-order-card__value">
                            {order.deliveryDetails.phone}
                          </span>
                        </div>
                        <div className="dd-order-card__row">
                          <LocationOn className="dd-order-card__icon" />
                          <span className="dd-order-card__value dd-order-card__address">
                            {order.deliveryDetails.address},{" "}
                            {order.deliveryDetails.city}
                          </span>
                        </div>
                        <div className="dd-order-card__amount">
                          ₹{order.totalAmount}
                        </div>
                      </div>
                      <div className="dd-order-card__actions">
                        {order.orderStatus === "assigned" && (
                          <button
                            className="dd-cta-btn dd-cta-btn--blue"
                            onClick={() =>
                              openActionDialog("pickup", order.orderId)
                            }
                          >
                            Picked Up
                          </button>
                        )}
                        {order.orderStatus === "picked_up" && (
                          <button
                            className="dd-cta-btn dd-cta-btn--amber"
                            onClick={() =>
                              openActionDialog(
                                "out-for-delivery",
                                order.orderId,
                              )
                            }
                          >
                            Start Delivery
                          </button>
                        )}
                        {order.orderStatus === "out_for_delivery" && (
                          <button
                            className="dd-cta-btn dd-cta-btn--green"
                            onClick={() =>
                              openActionDialog("delivered", order.orderId)
                            }
                          >
                            Mark Delivered
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 3: History */}
          {activeTab === 2 && (
            <div className="dd-section">
              <h2 className="dd-section-title">Delivery History</h2>
              {history.length === 0 ? (
                <div className="dd-empty-state">
                  <div className="dd-empty-state__icon">📋</div>
                  <p className="dd-empty-state__title">No history yet</p>
                  <p className="dd-empty-state__sub">
                    Completed deliveries will appear here.
                  </p>
                </div>
              ) : (
                <div className="dd-history-list">
                  {history.map((order, idx) => (
                    <div
                      className="dd-history-item"
                      key={order._id}
                      style={{ animationDelay: `${idx * 0.05}s` }}
                    >
                      <div className="dd-history-item__left">
                        <span className="dd-history-item__id">
                          #{order.orderId}
                        </span>
                        <span className="dd-history-item__date">
                          {new Date(order.deliveredAt).toLocaleDateString(
                            "en-IN",
                            { day: "numeric", month: "short", year: "numeric" },
                          )}
                        </span>
                      </div>
                      <div className="dd-history-item__right">
                        <span className="dd-history-item__amount">
                          ₹{order.totalAmount}
                        </span>
                        <span className="dd-badge dd-badge--done">
                          Delivered
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 4: Reviews */}
          {activeTab === 3 && (
            <div className="dd-section">
              <h2 className="dd-section-title">Customer Reviews</h2>
              {!deliveryRatings.ratings?.length ? (
                <div className="dd-empty-state">
                  <div className="dd-empty-state__icon">⭐</div>
                  <p className="dd-empty-state__title">No reviews yet</p>
                  <p className="dd-empty-state__sub">
                    Ratings from customers will appear here.
                  </p>
                </div>
              ) : (
                <div className="dd-reviews-list">
                  {deliveryRatings.ratings.map((rating, idx) => (
                    <div
                      className="dd-review-card"
                      key={rating._id}
                      style={{ animationDelay: `${idx * 0.06}s` }}
                    >
                      <div className="dd-review-card__top">
                        <div className="dd-review-card__stars">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <span
                              key={s}
                              className={`dd-star ${s <= rating.rating ? "dd-star--filled" : ""}`}
                            >
                              ★
                            </span>
                          ))}
                        </div>
                        <span className="dd-review-card__score">
                          {rating.rating}/5
                        </span>
                      </div>
                      {rating.review && (
                        <p className="dd-review-card__comment">
                          "{rating.review}"
                        </p>
                      )}
                      {rating.tags?.length > 0 && (
                        <div className="dd-review-card__tags">
                          {rating.tags.map((tag) => (
                            <span key={tag} className="dd-tag">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                      <div className="dd-review-card__meta">
                        <span>{rating.user?.name}</span>
                        <span>
                          {new Date(rating.createdAt).toLocaleDateString(
                            "en-IN",
                          )}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* SECTION 5: Analytics */}
          {activeTab === 4 && (
            <div className="dd-section">
              <h2 className="dd-section-title">Analytics</h2>

              {/* Stat Cards */}
              <div className="dd-stats-grid">
                <div className="dd-stat-card dd-stat-card--red">
                  <span className="dd-stat-card__label">Total Deliveries</span>
                  <span className="dd-stat-card__value">
                    {stats.totalDeliveries || 0}
                  </span>
                </div>
                <div className="dd-stat-card dd-stat-card--amber">
                  <span className="dd-stat-card__label">Today</span>
                  <span className="dd-stat-card__value">
                    {stats.todayDeliveries || 0}
                  </span>
                </div>
                <div className="dd-stat-card dd-stat-card--olive">
                  <span className="dd-stat-card__label">Pending</span>
                  <span className="dd-stat-card__value">
                    {stats.pendingDeliveries || 0}
                  </span>
                </div>
                <div className="dd-stat-card dd-stat-card--rating">
                  <span className="dd-stat-card__label">Rating</span>
                  <div className="dd-stat-card__rating-row">
                    <span className="dd-stat-card__value">
                      {deliveryRatings.stats?.averageRating || 0}
                    </span>
                    <span className="dd-stat-card__star">★</span>
                  </div>
                  <span className="dd-stat-card__sub">
                    {deliveryRatings.stats?.totalRatings || 0} reviews
                  </span>
                </div>
              </div>

              {/* Rating Distribution */}
              {deliveryRatings.stats?.totalRatings > 0 && (
                <div className="dd-rating-dist">
                  <h3 className="dd-rating-dist__title">Rating Breakdown</h3>
                  {[5, 4, 3, 2, 1].map((star) => (
                    <div className="dd-rating-dist__row" key={star}>
                      <span className="dd-rating-dist__label">{star} ★</span>
                      <div className="dd-rating-dist__bar-track">
                        <div
                          className="dd-rating-dist__bar-fill"
                          style={{ width: `${getRatingPercentage(star)}%` }}
                        ></div>
                      </div>
                      <span className="dd-rating-dist__count">
                        {deliveryRatings.stats?.distribution?.[star] || 0}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* ── STATUS DIALOG ── */}
      <Dialog
        open={showStatusDialog}
        onClose={() => setShowStatusDialog(false)}
        TransitionComponent={Transition}
        maxWidth="xs"
        fullWidth
      >
        <div className="dd-dialog">
          <div className="dd-dialog__header">
            <div
              className={`dd-dialog__icon-wrap ${pendingStatus ? "dd-dialog__icon-wrap--green" : "dd-dialog__icon-wrap--gray"}`}
            >
              {pendingStatus ? <Wifi /> : <WifiOff />}
            </div>
            <h2 className="dd-dialog__title">
              {pendingStatus ? "Go Online?" : "Go Offline?"}
            </h2>
          </div>
          <div className="dd-dialog__body">
            <p className="dd-dialog__text">
              {pendingStatus
                ? "You'll start receiving delivery requests. Make sure you're ready."
                : "You'll stop receiving requests. You can go online again anytime."}
            </p>
          </div>
          <div className="dd-dialog__footer">
            <button
              className="dd-dialog__btn dd-dialog__btn--ghost"
              onClick={() => setShowStatusDialog(false)}
            >
              Cancel
            </button>
            <button
              className={`dd-dialog__btn ${pendingStatus ? "dd-dialog__btn--green" : "dd-dialog__btn--red"}`}
              onClick={confirmStatusChange}
            >
              {pendingStatus ? "Go Online" : "Go Offline"}
            </button>
          </div>
        </div>
      </Dialog>

      {/* ── ACTION DIALOG ── */}
      <Dialog
        open={actionDialogOpen}
        onClose={closeActionDialog}
        TransitionComponent={Transition}
        maxWidth="xs"
        fullWidth
      >
        <div className="dd-dialog">
          <div className="dd-dialog__header">
            <div className="dd-dialog__icon-wrap dd-dialog__icon-wrap--amber">
              {pendingAction === "error" ? (
                <Warning />
              ) : pendingAction === "offline" ? (
                <WifiOff />
              ) : (
                actionDetails.icon
              )}
            </div>
            <h2 className="dd-dialog__title">
              {pendingAction === "error"
                ? "Action Failed"
                : pendingAction === "offline"
                  ? "Cannot Accept"
                  : actionDetails.title}
            </h2>
          </div>
          <div className="dd-dialog__body">
            <p className="dd-dialog__text">
              {pendingAction === "error"
                ? "Failed to perform the action. Please try again."
                : pendingAction === "offline"
                  ? "You need to go online first to accept orders."
                  : actionDetails.message}
            </p>
            {pendingAction === "delivered" && (
              <p className="dd-dialog__hint">
                Make sure the customer has received their order.
              </p>
            )}
            {pendingAction === "pickup" && (
              <p className="dd-dialog__hint">
                Confirm you've collected the order from the restaurant.
              </p>
            )}
          </div>
          <div className="dd-dialog__footer">
            {pendingAction !== "error" && pendingAction !== "offline" ? (
              <>
                <button
                  className="dd-dialog__btn dd-dialog__btn--ghost"
                  onClick={closeActionDialog}
                >
                  Cancel
                </button>
                <button
                  className="dd-dialog__btn dd-dialog__btn--primary"
                  onClick={executeAction}
                  disabled={actionLoading}
                >
                  {actionLoading ? (
                    <span className="dd-dialog__spinner"></span>
                  ) : (
                    actionDetails.confirmText
                  )}
                </button>
              </>
            ) : (
              <button
                className="dd-dialog__btn dd-dialog__btn--primary"
                onClick={closeActionDialog}
              >
                OK
              </button>
            )}
          </div>
        </div>
      </Dialog>
    </div>
  );
};

export default DeliveryDashboard;
