import React, { useState, useEffect } from "react";
import { Dialog, Rating, CircularProgress } from "@mui/material";
import {
  Cancel,
  Receipt,
  TrackChanges,
  Star,
  CheckCircle,
  Close,
  ExpandMore,
  ExpandLess,
} from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import CancelOrderDialog from "../components/CancelOrderDialog";
import Invoice from "../components/Invoice";
import API_URL from "../config/api";
import "./css/OrderHistory.css";

const FOOD_ICONS = [
  "🍕","🥤","🍔","🍟","🍩","🌮","🧁","🍦","🥪","🍿",
  "🍫","🧆","🥗","🍜","🥘","🍝","🍛","🍣","🥟","🍱",
  "🍚","🍢","🍡","🍧",
];

const OrderHistory = () => {
  const navigate = useNavigate();
  const { token, user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancellingOrder, setCancellingOrder] = useState(null);
  const [showInvoice, setShowInvoice] = useState(false);
  const [shopSettings, setShopSettings] = useState(null);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [showRatingDialog, setShowRatingDialog] = useState(false);
  const [ratingOrder, setRatingOrder] = useState(null);
  const [deliveryBoy, setDeliveryBoy] = useState(null);
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [submittingRating, setSubmittingRating] = useState(false);
  const [ratingError, setRatingError] = useState("");
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [deliveredOrder, setDeliveredOrder] = useState(null);
  const [snackbar, setSnackbar] = useState({ open: false, message: "", type: "success" });
  const [expandedItems, setExpandedItems] = useState({});
  const [foodIconPositions, setFoodIconPositions] = useState([]);

  useEffect(() => {
    const positions = FOOD_ICONS.map(() => ({
      top: Math.random() * 90,
      left: Math.random() * 95,
      duration: 14 + Math.random() * 14,
      delay: Math.random() * 10,
      size: 1.4 + Math.random() * 1.6,
    }));
    setFoodIconPositions(positions);
  }, []);

  const showSnackbar = (message, type = "success") => {
    setSnackbar({ open: true, message, type });
    setTimeout(() => setSnackbar((prev) => ({ ...prev, open: false })), 3000);
  };

  const toggleItems = (orderId) => {
    setExpandedItems((prev) => ({ ...prev, [orderId]: !prev[orderId] }));
  };

  const fetchShopSettings = async () => {
    try {
      const response = await fetch(`${API_URL}/shop-settings`);
      const data = await response.json();
      if (data.success) setShopSettings(data.data);
    } catch (err) {
      console.error("Error fetching shop settings:", err);
    } finally {
      setSettingsLoading(false);
    }
  };

  const fetchOrders = async () => {
    try {
      const response = await fetch(`${API_URL}/orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setOrders(data.data);
        const justDelivered = data.data.find(
          (order) =>
            order.orderStatus === "delivered" &&
            !localStorage.getItem(`rated_${order.orderId}`) &&
            new Date(order.deliveredAt) > new Date(Date.now() - 5 * 60 * 1000)
        );
        if (justDelivered && !localStorage.getItem(`success_shown_${justDelivered.orderId}`)) {
          setDeliveredOrder(justDelivered);
          setShowSuccessDialog(true);
          localStorage.setItem(`success_shown_${justDelivered.orderId}`, "true");
        }
      }
    } catch (err) {
      setError("Error fetching orders");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchShopSettings();
    fetchOrders();
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, []);

  const canCancelOrder = (order) => {
    if (["cancelled", "delivered", "completed"].includes(order.orderStatus)) return false;
    if (!["pending", "confirmed", "preparing"].includes(order.orderStatus)) return false;
    if (order.cancellationWindowExpiresAt) {
      if (new Date() > new Date(order.cancellationWindowExpiresAt)) return false;
    }
    return true;
  };

  const getCancellationTimeRemaining = (order) => {
    if (!order.cancellationWindowExpiresAt) return null;
    const diffMs = new Date(order.cancellationWindowExpiresAt) - new Date();
    if (diffMs <= 0) return null;
    return { minutes: Math.floor(diffMs / 60000), seconds: Math.floor((diffMs % 60000) / 1000) };
  };

  const canRateDelivery = (order) =>
    order.orderStatus === "delivered" && !localStorage.getItem(`rated_${order.orderId}`);

  const handleTrackOrder = (orderId) => navigate(`/track-order?orderId=${orderId}`);

  const openRatingDialog = async (order) => {
    setRatingOrder(order);
    setRating(0);
    setReview("");
    setRatingError("");
    if (order.assignedDeliveryBoy) {
      try {
        const response = await fetch(`${API_URL}/users/${order.assignedDeliveryBoy}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        setDeliveryBoy(data.data);
      } catch (err) {
        console.error("Error fetching delivery boy:", err);
      }
    }
    setShowRatingDialog(true);
  };

  const submitRating = async () => {
    if (rating === 0) { setRatingError("Please select a rating"); return; }
    setSubmittingRating(true);
    setRatingError("");
    try {
      const response = await fetch(`${API_URL}/delivery-ratings/order/${ratingOrder.orderId}`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ rating, review, tags: [] }),
      });
      const data = await response.json();
      if (data.success) {
        localStorage.setItem(`rated_${ratingOrder.orderId}`, "true");
        setShowRatingDialog(false);
        showSnackbar("Thank you for rating your delivery experience! ⭐", "success");
        fetchOrders();
      } else {
        setRatingError(data.message || "Failed to submit rating");
      }
    } catch (err) {
      setRatingError("Network error. Please try again.");
    } finally {
      setSubmittingRating(false);
    }
  };

  const closeSuccessDialog = () => {
    setShowSuccessDialog(false);
    if (deliveredOrder && canRateDelivery(deliveredOrder)) openRatingDialog(deliveredOrder);
    setDeliveredOrder(null);
  };

  const handleCancelSuccess = (updatedOrder) => {
    fetchOrders();
    showSnackbar(`Order ${updatedOrder.orderId} cancelled successfully`, "success");
  };

  if (loading || settingsLoading) {
    return (
      <div className="oh-loading">
        <CircularProgress sx={{ color: "var(--amber)" }} />
        <span>Loading your orders…</span>
      </div>
    );
  }

  return (
    <div className="oh-root">
      {/* Floating food icons */}
      <div className="oh-floats" aria-hidden="true">
        {foodIconPositions.map((pos, i) => (
          <span
            key={i}
            className="oh-float-icon"
            style={{
              top: `${pos.top}%`,
              left: `${pos.left}%`,
              animationDuration: `${pos.duration}s`,
              animationDelay: `-${pos.delay}s`,
              fontSize: `${pos.size}rem`,
            }}
          >
            {FOOD_ICONS[i % FOOD_ICONS.length]}
          </span>
        ))}
      </div>

      {/* Decorative blobs */}
      <div className="oh-blob oh-blob-1" aria-hidden="true" />
      <div className="oh-blob oh-blob-2" aria-hidden="true" />

      <div className="oh-wrapper">
        <div className="oh-card">
          <h1 className="oh-title">My Orders</h1>

          {error && <div className="oh-error">{error}</div>}

          {orders.length === 0 ? (
            <div className="oh-empty">
              <div className="oh-empty-icon">📦</div>
              <p>No orders yet. Let's fix that!</p>
              <button className="oh-shop-btn" onClick={() => navigate("/menu")}>
                Browse Menu
              </button>
            </div>
          ) : (
            <>
              {/* ── Desktop Table ── */}
              <div className="oh-table-wrap">
                <table className="oh-table">
                  <thead>
                    <tr>
                      <th>Order ID</th>
                      <th>Date</th>
                      <th>Items</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((order) => {
                      const timeRemaining = getCancellationTimeRemaining(order);
                      const showCancel = canCancelOrder(order);
                      return (
                        <tr key={order._id} className={order.orderStatus === "cancelled" ? "oh-row-cancelled" : ""}>
                          <td><span className="oh-order-id">{order.orderId}</span></td>
                          <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                          <td>{order.items.length} items</td>
                          <td className="oh-price">₹{order.totalAmount}</td>
                          <td>
                            <span className={`oh-badge oh-badge-${order.orderStatus}`}>
                              {order.orderStatus.toUpperCase().replace(/_/g, " ")}
                            </span>
                            {showCancel && timeRemaining && (
                              <div className="oh-timer">
                                ⏱ {timeRemaining.minutes}m {timeRemaining.seconds}s
                              </div>
                            )}
                          </td>
                          <td>
                            <div className="oh-actions">
                              <button className="oh-btn oh-btn-track" onClick={() => handleTrackOrder(order.orderId)}>
                                <TrackChanges fontSize="small" /> Track
                              </button>
                              <button className="oh-btn oh-btn-icon oh-btn-invoice" onClick={() => { setSelectedOrder(order); setShowInvoice(true); }}>
                                <Receipt fontSize="small" />
                              </button>
                              {showCancel && (
                                <button className="oh-btn oh-btn-icon oh-btn-cancel" onClick={() => { setCancellingOrder(order); setShowCancelDialog(true); }}>
                                  <Cancel fontSize="small" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {/* ── Mobile Cards ── */}
              <div className="oh-cards">
                {orders.map((order) => {
                  const timeRemaining = getCancellationTimeRemaining(order);
                  const showCancel = canCancelOrder(order);
                  const isExpanded = expandedItems[order._id];
                  return (
                    <div key={order._id} className={`oh-m-card${order.orderStatus === "cancelled" ? " oh-m-card-cancelled" : ""}`}>
                      <div className="oh-m-head">
                        <div>
                          <div className="oh-m-id-label">Order ID</div>
                          <div className="oh-m-id">{order.orderId}</div>
                        </div>
                        <div className="oh-m-date">{new Date(order.createdAt).toLocaleDateString()}</div>
                      </div>

                      <div className="oh-m-body">
                        <div className="oh-m-row">
                          <span className="oh-m-label">Items</span>
                          <span>{order.items.length} items</span>
                        </div>
                        <div className="oh-m-row">
                          <span className="oh-m-label">Total</span>
                          <span className="oh-price">₹{order.totalAmount}</span>
                        </div>
                        <div className="oh-m-row">
                          <span className="oh-m-label">Status</span>
                          <span className={`oh-badge oh-badge-${order.orderStatus}`}>
                            {order.orderStatus.toUpperCase().replace(/_/g, " ")}
                          </span>
                        </div>
                        {showCancel && timeRemaining && (
                          <div className="oh-timer">⏱ Cancel within: {timeRemaining.minutes}m {timeRemaining.seconds}s</div>
                        )}

                        <button className="oh-toggle" onClick={() => toggleItems(order._id)}>
                          {isExpanded ? <ExpandLess fontSize="small" /> : <ExpandMore fontSize="small" />}
                          {isExpanded ? "Hide Items" : "Show Items"} ({order.items.length})
                        </button>

                        {isExpanded && (
                          <div className="oh-items-list">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="oh-item">
                                <span className="oh-item-name">{item.name}</span>
                                <span className="oh-item-qty">×{item.quantity}</span>
                                <span className="oh-item-price">₹{item.totalPrice || item.price * item.quantity}</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="oh-m-foot">
                        <button className="oh-btn oh-btn-track" onClick={() => handleTrackOrder(order.orderId)}>
                          <TrackChanges fontSize="small" /> Track
                        </button>
                        <button className="oh-btn oh-btn-icon oh-btn-invoice" onClick={() => { setSelectedOrder(order); setShowInvoice(true); }}>
                          <Receipt fontSize="small" />
                        </button>
                        {showCancel && (
                          <button className="oh-btn oh-btn-icon oh-btn-cancel" onClick={() => { setCancellingOrder(order); setShowCancelDialog(true); }}>
                            <Cancel fontSize="small" />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>

      {/* ── Delivery Success Dialog ── */}
      <Dialog open={showSuccessDialog} onClose={closeSuccessDialog} maxWidth="sm" fullWidth PaperProps={{ className: "oh-dialog-paper" }}>
        <div className="oh-dialog-body">
          <div className="oh-success-icon"><CheckCircle /></div>
          <h2>Order Delivered! 🎉</h2>
          {deliveredOrder && (
            <>
              <p>Order <strong>{deliveredOrder.orderId}</strong> delivered successfully!</p>
              <p className="oh-dialog-sub">Hope you loved your meal. Rate your delivery?</p>
              <div className="oh-dialog-btns">
                <button className="oh-dlg-btn oh-dlg-btn-ghost" onClick={closeSuccessDialog}>Maybe Later</button>
                <button className="oh-dlg-btn oh-dlg-btn-primary" onClick={closeSuccessDialog}>Rate Delivery</button>
              </div>
            </>
          )}
        </div>
      </Dialog>

      {/* ── Rating Dialog ── */}
      <Dialog open={showRatingDialog} onClose={() => setShowRatingDialog(false)} maxWidth="sm" fullWidth PaperProps={{ className: "oh-dialog-paper" }}>
        <div className="oh-dialog-body">
          <h2>Rate Your Delivery</h2>
          {deliveryBoy && (
            <div className="oh-delivery-info">Delivered by <strong>{deliveryBoy.name}</strong></div>
          )}
          <p className="oh-dialog-sub">How was your experience?</p>
          <Rating
            value={rating}
            onChange={(e, v) => setRating(v || 0)}
            size="large"
            icon={<Star style={{ color: "var(--amber)" }} />}
            emptyIcon={<Star style={{ opacity: 0.3 }} />}
          />
          <textarea
            className="oh-textarea"
            placeholder="Share your experience (optional)"
            value={review}
            onChange={(e) => setReview(e.target.value)}
            rows={3}
          />
          {ratingError && <div className="oh-rating-error">{ratingError}</div>}
          <div className="oh-dialog-btns">
            <button className="oh-dlg-btn oh-dlg-btn-ghost" onClick={() => setShowRatingDialog(false)}>Skip</button>
            <button className="oh-dlg-btn oh-dlg-btn-primary" onClick={submitRating} disabled={submittingRating}>
              {submittingRating ? "Submitting…" : "Submit Rating"}
            </button>
          </div>
        </div>
      </Dialog>

      {/* ── Cancel Dialog ── */}
      <CancelOrderDialog
        open={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        orderId={cancellingOrder?.orderId}
        onCancelSuccess={handleCancelSuccess}
      />

      {/* ── Invoice Dialog ── */}
      <Dialog open={showInvoice} onClose={() => setShowInvoice(false)} maxWidth="md" fullWidth PaperProps={{ className: "oh-dialog-paper" }}>
        <div className="oh-invoice-header">
          <h2>Invoice — {selectedOrder?.orderId}</h2>
          <button className="oh-icon-close" onClick={() => setShowInvoice(false)}><Close /></button>
        </div>
        <div className="oh-invoice-body">
          <Invoice order={selectedOrder} onClose={() => setShowInvoice(false)} />
        </div>
      </Dialog>

      {/* ── Snackbar ── */}
      {snackbar.open && (
        <div className={`oh-snackbar oh-snackbar-${snackbar.type}`}>
          <span>{snackbar.message}</span>
          <button onClick={() => setSnackbar((p) => ({ ...p, open: false }))}><Close fontSize="small" /></button>
        </div>
      )}
    </div>
  );
};

export default OrderHistory;