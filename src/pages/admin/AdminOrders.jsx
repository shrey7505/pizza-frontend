import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  CircularProgress,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Slide,
} from "@mui/material";
import {
  CheckCircle,
  Restaurant,
  DoneAll,
  Cancel,
  Refresh,
  NotificationsActive,
  Storefront,
  LocalShipping,
  Search,
  Warning,
  Receipt,
  Payment,
  LocalPizza,
} from "@mui/icons-material";
import API_URL from "../../config/api";
import "./css/AdminOrders.css";

const Transition = React.forwardRef(function Transition(props, ref) {
  return <Slide direction="up" ref={ref} {...props} />;
});

// Food icons scattered in background
const BG_FOOD_ICONS = [
  "🍕",
  "🍔",
  "🌮",
  "🍜",
  "🍣",
  "🥗",
  "🍟",
  "🧆",
  "🥙",
  "🍱",
];

const AdminOrders = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [newOrderAlert, setNewOrderAlert] = useState(false);
  const [newOrdersCount, setNewOrdersCount] = useState(0);
  const [filterType, setFilterType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Status Update Dialog
  const [statusDialogOpen, setStatusDialogOpen] = useState(false);
  const [pendingOrder, setPendingOrder] = useState(null);
  const [pendingStatus, setPendingStatus] = useState("");
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);

  const intervalRef = useRef(null);

  useEffect(() => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (!storedToken || !storedUser) {
      navigate("/admin/login");
      return;
    }
    const parsedUser = JSON.parse(storedUser);
    if (parsedUser.role !== "admin") {
      navigate("/admin/login");
      return;
    }
  }, [navigate]);

  const fetchOrders = async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        navigate("/admin/login");
        return;
      }

      const res = await fetch(`${API_URL}/admin/orders`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/admin/login");
        return;
      }

      const data = await res.json();
      if (data.success) {
        const newList = data.data || [];
        if (orders.length > 0 && newList.length > orders.length) {
          setNewOrdersCount(newList.length - orders.length);
          setNewOrderAlert(true);
        }
        setOrders(newList);
        setError("");
      } else {
        setError(data.message || "Failed to fetch orders");
      }
    } catch (err) {
      setError(err.message || "Error fetching orders");
    } finally {
      if (showLoading) setLoading(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) fetchOrders(true);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    intervalRef.current = setInterval(() => fetchOrders(false), 10000);
    return () => clearInterval(intervalRef.current);
  }, [orders.length]);

  const openStatusDialog = (order, status) => {
    setPendingOrder(order);
    setPendingStatus(status);
    setStatusDialogOpen(true);
  };

  const closeStatusDialog = () => {
    setStatusDialogOpen(false);
    setPendingOrder(null);
    setPendingStatus("");
  };

  const getStatusMeta = (status) => {
    const map = {
      confirmed: {
        title: "Confirm Order",
        msg: "Are you sure you want to confirm this order?",
        action: "Confirm",
        icon: "✅",
        color: "blue",
      },
      preparing: {
        title: "Start Preparing",
        msg: "Are you sure you want to start preparing this order?",
        action: "Start Preparing",
        icon: "👨‍🍳",
        color: "amber",
      },
      ready_for_pickup: {
        title: "Ready for Pickup",
        msg: "Mark this order as ready for customer pickup?",
        action: "Mark Ready",
        icon: "🏪",
        color: "green",
      },
      ready_for_delivery: {
        title: "Ready for Delivery",
        msg: "Mark this order as ready for delivery?",
        action: "Mark Ready",
        icon: "✅",
        color: "green",
      },
      completed: {
        title: "Complete Order",
        msg: "Mark this pickup order as completed?",
        action: "Complete",
        icon: "🎉",
        color: "green",
      },
      cancelled: {
        title: "Cancel Order",
        msg: "Are you sure you want to cancel? This cannot be undone.",
        action: "Cancel Order",
        icon: "❌",
        color: "red",
      },
    };
    return (
      map[status] || {
        title: "Update Status",
        msg: `Update status to ${status?.replace(/_/g, " ")}?`,
        action: "Update",
        icon: "⚠️",
        color: "amber",
      }
    );
  };

  const updateOrderStatus = async (orderId, newStatus) => {
    setStatusUpdateLoading(true);
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${API_URL}/admin/order/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderStatus: newStatus }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        await fetchOrders(false);
        closeStatusDialog();
      } else {
        setError(data.message || "Failed to update status");
      }
    } catch (err) {
      setError("Error updating order status");
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  const getStatusColor = (status) =>
    ({
      pending: "status-pending",
      confirmed: "status-confirmed",
      preparing: "status-preparing",
      ready_for_pickup: "status-ready",
      ready_for_delivery: "status-ready",
      assigned: "status-assigned",
      picked_up: "status-assigned",
      out_for_delivery: "status-out",
      delivered: "status-done",
      completed: "status-done",
      cancelled: "status-cancelled",
    })[status] || "status-pending";

  const isPickup = (order) =>
    order.deliveryDetails?.deliveryOption === "pickup";

  const getActions = (order) => {
    const pickup = isPickup(order);
    const flow = pickup
      ? {
          pending: ["confirmed", "cancelled"],
          confirmed: ["preparing"],
          preparing: ["ready_for_pickup"],
          ready_for_pickup: ["completed"],
        }
      : {
          pending: ["confirmed", "cancelled"],
          confirmed: ["preparing"],
          preparing: ["ready_for_delivery"],
        };

    const nextStatuses = flow[order.orderStatus] || [];
    if (!nextStatuses.length) return null;

    return nextStatuses.map((s) => (
      <button
        key={s}
        className={`ao-action-btn ao-action-${s === "cancelled" ? "danger" : "primary"}`}
        onClick={() => openStatusDialog(order, s)}
      >
        {s === "confirmed" && (
          <>
            <CheckCircle className="ao-btn-icon" /> Confirm
          </>
        )}
        {s === "cancelled" && (
          <>
            <Cancel className="ao-btn-icon" /> Cancel
          </>
        )}
        {s === "preparing" && (
          <>
            <Restaurant className="ao-btn-icon" /> Prepare
          </>
        )}
        {s === "ready_for_pickup" && (
          <>
            <Storefront className="ao-btn-icon" /> Ready Pickup
          </>
        )}
        {s === "ready_for_delivery" && (
          <>
            <DoneAll className="ao-btn-icon" /> Ready Delivery
          </>
        )}
        {s === "completed" && (
          <>
            <DoneAll className="ao-btn-icon" /> Complete
          </>
        )}
      </button>
    ));
  };

  const filteredOrders = orders.filter((o) => {
    if (filterType === "delivery" && isPickup(o)) return false;
    if (filterType === "pickup" && !isPickup(o)) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        o.orderId?.toLowerCase().includes(q) ||
        o.deliveryDetails?.fullName?.toLowerCase().includes(q) ||
        o.deliveryDetails?.phone?.includes(q)
      );
    }
    return true;
  });

  const deliveryCount = orders.filter((o) => !isPickup(o)).length;
  const pickupCount = orders.filter((o) => isPickup(o)).length;
  const pendingCount = orders.filter((o) => o.orderStatus === "pending").length;
  const dialogMeta = pendingStatus ? getStatusMeta(pendingStatus) : {};

  // Helper function to get toppings display for order items
  const getToppingsDisplay = (item) => {
    // Check for selectedToppings in the new structure
    if (item.selectedToppings && item.selectedToppings.length > 0) {
      return item.selectedToppings.map((topping, idx) => (
        <span key={idx} className="ao-topping-badge">
          🧀 {topping.name} (+₹{topping.price})
        </span>
      ));
    }
    return null;
  };

  // Get item details including size, crust, and toppings
  const getItemDetails = (item) => {
    const details = [];

    // Check for size in new structure
    if (item.selectedSize?.name) {
      details.push({ type: "size", value: `Size: ${item.selectedSize.name}` });
    } else if (item.size && item.size !== "none" && item.size !== "regular") {
      details.push({ type: "size", value: `Size: ${item.size}` });
    }

    // Check for crust in new structure
    if (item.selectedCrust?.name) {
      details.push({
        type: "crust",
        value: `Crust: ${item.selectedCrust.name}`,
      });
    } else if (item.crust && item.crust !== "none") {
      details.push({ type: "crust", value: `Crust: ${item.crust}` });
    }

    return details;
  };

  if (loading) {
    return (
      <div className="ao-loading">
        {BG_FOOD_ICONS.map((ic, i) => (
          <span key={i} className="ao-bg-icon" style={{ "--i": i }}>
            {ic}
          </span>
        ))}
        <span className="ao-loading-pizza">🍕</span>
        <CircularProgress sx={{ color: "var(--deep-red)" }} />
        <span className="ao-loading-text">Loading orders…</span>
      </div>
    );
  }

  return (
    <div className="ao-root">
      {/* Decorative food background icons */}
      {BG_FOOD_ICONS.map((ic, i) => (
        <span key={i} className="ao-bg-icon" style={{ "--i": i }}>
          {ic}
        </span>
      ))}

      {/* New order toast */}
      {newOrderAlert && (
        <div className="ao-toast" onClick={() => setNewOrderAlert(false)}>
          <NotificationsActive className="ao-toast-icon" />
          <span>
            {newOrdersCount} new order{newOrdersCount > 1 ? "s" : ""} received!
          </span>
          <button className="ao-toast-close">✕</button>
        </div>
      )}

      <div className="ao-container">
        {/* ── Header ──────────────────────────────────────────────── */}
        <div className="ao-header">
          <div className="ao-header-left">
            <h1 className="ao-title">📦 Order Management</h1>
            <p className="ao-subtitle">
              Auto-refreshes every 10s &nbsp;·&nbsp; Delivery:{" "}
              <strong>{deliveryCount}</strong> &nbsp;·&nbsp; Pickup:{" "}
              <strong>{pickupCount}</strong>
            </p>
          </div>
          <button className="ao-refresh-btn" onClick={() => fetchOrders(true)}>
            <Refresh /> Refresh
          </button>
        </div>

        {/* ── Stats row ───────────────────────────────────────────── */}
        <div className="ao-stats">
          <div className="ao-stat ao-stat-total">
            <span className="ao-stat-icon">📋</span>
            <div>
              <p className="ao-stat-num">{orders.length}</p>
              <p className="ao-stat-lbl">Total Orders</p>
            </div>
          </div>
          <div className="ao-stat ao-stat-pending">
            <span className="ao-stat-icon">⏳</span>
            <div>
              <p className="ao-stat-num">{pendingCount}</p>
              <p className="ao-stat-lbl">Pending</p>
            </div>
          </div>
          <div className="ao-stat ao-stat-delivery">
            <span className="ao-stat-icon">🚚</span>
            <div>
              <p className="ao-stat-num">{deliveryCount}</p>
              <p className="ao-stat-lbl">Delivery</p>
            </div>
          </div>
          <div className="ao-stat ao-stat-pickup">
            <span className="ao-stat-icon">🏪</span>
            <div>
              <p className="ao-stat-num">{pickupCount}</p>
              <p className="ao-stat-lbl">Pickup</p>
            </div>
          </div>
        </div>

        {/* ── Search + Filter ──────────────────────────────────────── */}
        <div className="ao-toolbar">
          <div className="ao-search-wrap">
            <Search className="ao-search-icon" />
            <input
              className="ao-search"
              placeholder="Search by Order ID, name or phone…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                className="ao-search-clear"
                onClick={() => setSearchQuery("")}
              >
                ✕
              </button>
            )}
          </div>
          <div className="ao-filter-tabs">
            {["all", "delivery", "pickup"].map((f) => (
              <button
                key={f}
                className={`ao-filter-tab${filterType === f ? " ao-filter-active" : ""}`}
                onClick={() => setFilterType(f)}
              >
                {f === "all"
                  ? "All"
                  : f === "delivery"
                    ? "🚚 Delivery"
                    : "🏪 Pickup"}
              </button>
            ))}
          </div>
        </div>

        {/* ── Error ───────────────────────────────────────────────── */}
        {error && (
          <div className="ao-alert ao-alert-error">
            ⚠️ {error}
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* ── Search result count ─────────────────────────────────── */}
        {searchQuery && (
          <div className="ao-alert ao-alert-info">
            🔍 Found <strong>{filteredOrders.length}</strong> order
            {filteredOrders.length !== 1 ? "s" : ""} matching "
            <em>{searchQuery}</em>"
          </div>
        )}

        {/* ── Empty state ──────────────────────────────────────────── */}
        {filteredOrders.length === 0 && !error && (
          <div className="ao-empty">
            <span className="ao-empty-icon">🍕</span>
            <p className="ao-empty-msg">
              {searchQuery
                ? `No orders matching "${searchQuery}"`
                : `No ${filterType !== "all" ? filterType : ""} orders found.`}
            </p>
          </div>
        )}

        {/* ── Order Cards ──────────────────────────────────────────── */}
        <div className="ao-cards">
          {filteredOrders.map((order, idx) => (
            <div
              key={order._id}
              className={`ao-card${order.orderStatus === "pending" ? " ao-card-pending" : ""}`}
              style={{ "--delay": `${idx * 0.04}s` }}
            >
              {/* Card top row */}
              <div className="ao-card-top">
                <div className="ao-card-id-wrap">
                  <button
                    className="ao-order-id"
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowDetails(true);
                    }}
                  >
                    #{order.orderId}
                  </button>
                  <span
                    className={`ao-type-badge ${isPickup(order) ? "ao-type-pickup" : "ao-type-delivery"}`}
                  >
                    {isPickup(order) ? (
                      <>
                        <Storefront /> Pickup
                      </>
                    ) : (
                      <>
                        <LocalShipping /> Delivery
                      </>
                    )}
                  </span>
                </div>
                <span
                  className={`ao-status-badge ${getStatusColor(order.orderStatus)}`}
                >
                  {order.orderStatus?.replace(/_/g, " ").toUpperCase()}
                </span>
              </div>

              {/* Card body */}
              <div className="ao-card-body">
                <div className="ao-card-info">
                  <span className="ao-info-icon">👤</span>
                  <span className="ao-info-val">
                    {order.deliveryDetails?.fullName || "—"}
                  </span>
                </div>
                <div className="ao-card-info">
                  <span className="ao-info-icon">📞</span>
                  <span className="ao-info-val">
                    {order.deliveryDetails?.phone || "—"}
                  </span>
                </div>
                <div className="ao-card-info">
                  <span className="ao-info-icon">🛒</span>
                  <span className="ao-info-val">
                    {order.items?.length} item
                    {order.items?.length !== 1 ? "s" : ""}
                  </span>
                </div>
                <div className="ao-card-info">
                  <span className="ao-info-icon">💰</span>
                  <span className="ao-info-val ao-price">
                    ₹{order.totalAmount}
                  </span>
                </div>
              </div>

              {/* Card actions */}
              <div className="ao-card-actions">
                <button
                  className="ao-details-btn"
                  onClick={() => {
                    setSelectedOrder(order);
                    setShowDetails(true);
                  }}
                >
                  View Details
                </button>
                {getActions(order)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Status Confirm Dialog ─────────────────────────────────── */}
      <Dialog
        open={statusDialogOpen}
        onClose={closeStatusDialog}
        TransitionComponent={Transition}
        maxWidth="xs"
        fullWidth
        PaperProps={{ className: "ao-dialog-paper" }}
      >
        <DialogTitle className="ao-dialog-title">
          {dialogMeta.title}
        </DialogTitle>
        <DialogContent className="ao-dialog-content">
          <div className="ao-dialog-icon">{dialogMeta.icon}</div>
          <p className="ao-dialog-msg">{dialogMeta.msg}</p>
          {pendingOrder && (
            <div className="ao-dialog-order-card">
              <div className="ao-dialog-row">
                <span className="ao-dialog-lbl">Order ID</span>
                <span className="ao-dialog-val">{pendingOrder.orderId}</span>
              </div>
              <div className="ao-dialog-row">
                <span className="ao-dialog-lbl">Customer</span>
                <span className="ao-dialog-val">
                  {pendingOrder.deliveryDetails?.fullName}
                </span>
              </div>
              <div className="ao-dialog-row">
                <span className="ao-dialog-lbl">Total</span>
                <span className="ao-dialog-val ao-dialog-price">
                  ₹{pendingOrder.totalAmount}
                </span>
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions className="ao-dialog-actions">
          <button
            className="ao-dlg-btn ao-dlg-cancel"
            onClick={closeStatusDialog}
          >
            Cancel
          </button>
          <button
            className={`ao-dlg-btn ao-dlg-confirm${pendingStatus === "cancelled" ? " ao-dlg-danger" : ""}`}
            onClick={() =>
              updateOrderStatus(pendingOrder?.orderId, pendingStatus)
            }
            disabled={statusUpdateLoading}
          >
            {statusUpdateLoading ? (
              <CircularProgress size={18} sx={{ color: "#fff" }} />
            ) : (
              dialogMeta.action
            )}
          </button>
        </DialogActions>
      </Dialog>

      {/* ── Order Details Dialog with Toppings Highlighted ────────── */}
      <Dialog
        open={showDetails}
        onClose={() => setShowDetails(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ className: "ao-dialog-paper" }}
      >
        <DialogTitle className="ao-dialog-title">
          Order Details — #{selectedOrder?.orderId}
          <button
            className="ao-dialog-close"
            onClick={() => setShowDetails(false)}
          >
            ✕
          </button>
        </DialogTitle>
        <DialogContent className="ao-dialog-content">
          {selectedOrder && (
            <div className="ao-details">
              <div
                className={`ao-details-type-badge ${isPickup(selectedOrder) ? "ao-type-pickup" : "ao-type-delivery"}`}
              >
                {isPickup(selectedOrder)
                  ? "🏪 Pickup from Store"
                  : "🚚 Home Delivery"}
              </div>

              {/* Customer Information */}
              <h3 className="ao-details-section">Customer Information</h3>
              <div className="ao-details-grid">
                <div className="ao-details-row">
                  <span>Name</span>
                  <span>{selectedOrder.deliveryDetails?.fullName}</span>
                </div>
                <div className="ao-details-row">
                  <span>Phone</span>
                  <span>{selectedOrder.deliveryDetails?.phone}</span>
                </div>
                {!isPickup(selectedOrder) && (
                  <>
                    <div className="ao-details-row">
                      <span>Address</span>
                      <span>{selectedOrder.deliveryDetails?.address}</span>
                    </div>
                    <div className="ao-details-row">
                      <span>City</span>
                      <span>{selectedOrder.deliveryDetails?.city}</span>
                    </div>
                    <div className="ao-details-row">
                      <span>Pincode</span>
                      <span>{selectedOrder.deliveryDetails?.pincode}</span>
                    </div>
                  </>
                )}
              </div>

              {/* Order Items with Toppings Highlighted */}
              <h3 className="ao-details-section">Order Items</h3>
              <div className="ao-items-list">
                {selectedOrder.items?.map((item, i) => {
                  const itemDetails = getItemDetails(item);
                  const toppings = getToppingsDisplay(item);

                  return (
                    <div key={i} className="ao-item-row">
                      <div className="ao-item-left">
                        <div className="ao-item-name-wrap">
                          <span className="ao-item-name">{item.name}</span>
                          {itemDetails.length > 0 && (
                            <div className="ao-item-details-list">
                              {itemDetails.map((detail, idx) => (
                                <span
                                  key={idx}
                                  className="ao-item-detail-badge"
                                >
                                  {detail.value}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                        {toppings && (
                          <div className="ao-item-toppings-section">
                            <div className="ao-toppings-header">
                              <LocalPizza className="ao-toppings-icon" />
                              <span className="ao-toppings-title">
                                Added Toppings:
                              </span>
                            </div>
                            <div className="ao-toppings-badges">{toppings}</div>
                          </div>
                        )}
                      </div>
                      <div className="ao-item-right">
                        <span className="ao-item-qty">×{item.quantity}</span>
                        <span className="ao-item-price">
                          ₹{item.price || item.basePrice} each
                        </span>
                        <span className="ao-item-total">
                          ₹{item.totalPrice}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Price Breakdown */}
              <h3 className="ao-details-section">Price Breakdown</h3>
              <div className="ao-price-breakdown">
                <div className="ao-price-row">
                  <span className="ao-price-label">Subtotal</span>
                  <span className="ao-price-value">
                    ₹{selectedOrder.subtotal || 0}
                  </span>
                </div>

                {!isPickup(selectedOrder) && selectedOrder.deliveryFee > 0 && (
                  <div className="ao-price-row">
                    <span className="ao-price-label">Delivery Fee</span>
                    <span className="ao-price-value">
                      ₹{selectedOrder.deliveryFee}
                    </span>
                  </div>
                )}

                {selectedOrder.gstAmount > 0 && (
                  <div className="ao-price-row">
                    <span className="ao-price-label">GST</span>
                    <span className="ao-price-value">
                      ₹{selectedOrder.gstAmount}
                    </span>
                  </div>
                )}

                {selectedOrder.discountAmount > 0 && (
                  <div className="ao-price-row ao-price-discount">
                    <span className="ao-price-label">
                      Discount{" "}
                      {selectedOrder.appliedPromoCode &&
                        `(${selectedOrder.appliedPromoCode})`}
                    </span>
                    <span className="ao-price-value">
                      -₹{selectedOrder.discountAmount}
                    </span>
                  </div>
                )}

                <div className="ao-price-divider"></div>

                <div className="ao-price-row ao-price-total">
                  <span className="ao-price-label">Grand Total</span>
                  <span className="ao-price-value">
                    ₹{selectedOrder.totalAmount}
                  </span>
                </div>
              </div>

              {/* Payment Information */}
              <h3 className="ao-details-section">Payment Information</h3>
              <div className="ao-details-grid">
                <div className="ao-details-row">
                  <span>Method</span>
                  <span>
                    {selectedOrder.paymentMethod === "cod"
                      ? "Cash on Delivery"
                      : selectedOrder.paymentMethod === "razorpay"
                        ? "Online (Razorpay)"
                        : selectedOrder.paymentMethod}
                  </span>
                </div>
                <div className="ao-details-row">
                  <span>Status</span>
                  <span
                    className={`ao-payment-status ${selectedOrder.paymentStatus === "paid" ? "ao-paid" : "ao-pending"}`}
                  >
                    {selectedOrder.paymentStatus === "paid"
                      ? "✓ Paid"
                      : "⏳ Pending"}
                  </span>
                </div>
              </div>

              {/* Order Status Timeline */}
              <h3 className="ao-details-section">Order Timeline</h3>
              <div className="ao-timeline">
                <div className="ao-timeline-item">
                  <span className="ao-timeline-status">Order Placed</span>
                  <span className="ao-timeline-date">
                    {new Date(selectedOrder.createdAt).toLocaleString()}
                  </span>
                </div>
                {selectedOrder.confirmedAt && (
                  <div className="ao-timeline-item">
                    <span className="ao-timeline-status">Confirmed</span>
                    <span className="ao-timeline-date">
                      {new Date(selectedOrder.confirmedAt).toLocaleString()}
                    </span>
                  </div>
                )}
                {selectedOrder.deliveredAt && (
                  <div className="ao-timeline-item">
                    <span className="ao-timeline-status">Delivered</span>
                    <span className="ao-timeline-date">
                      {new Date(selectedOrder.deliveredAt).toLocaleString()}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}
        </DialogContent>
        <DialogActions className="ao-dialog-actions">
          <button
            className="ao-dlg-btn ao-dlg-cancel"
            onClick={() => setShowDetails(false)}
          >
            Close
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AdminOrders;
