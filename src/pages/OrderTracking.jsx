import React, { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import CancelOrderDialog from "../components/CancelOrderDialog";
import { Dialog, Rating, CircularProgress } from "@mui/material";
import {
  AccessTime,
  Cancel,
  CheckCircle,
  DoneAll,
  LocalShipping,
  LocationOn,
  Phone,
  RateReview,
  Restaurant,
  Search,
  Star,
  Storefront,
  TwoWheeler,
  Person,
  Inventory2,
  TaskAlt,
  DirectionsBike,
} from "@mui/icons-material";
import API_URL from "../config/api";
import "./css/OrderTracking.css";

const OrderTracking = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState("");
  const [orderStatus, setOrderStatus] = useState(null);
  const [orderDetails, setOrderDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [showDeliveryRating, setShowDeliveryRating] = useState(false);
  const [deliveryRating, setDeliveryRating] = useState(0);
  const [deliveryReview, setDeliveryReview] = useState("");
  const [submittingDelivery, setSubmittingDelivery] = useState(false);
  const [showProductList, setShowProductList] = useState(false);
  const [hasRatedDelivery, setHasRatedDelivery] = useState(false);
  const [ratedProducts, setRatedProducts] = useState({});

  // Dialog state
  const [dialog, setDialog] = useState({
    open: false,
    type: "info",
    title: "",
    message: "",
    submessage: "",
    onConfirm: null,
    confirmText: "OK",
    cancelText: "Cancel",
  });

  const isPickupOrder = () =>
    orderDetails?.deliveryDetails?.deliveryOption === "pickup";

  // Dialog helper functions
  const showDialog = (
    type,
    title,
    message,
    submessage = "",
    onConfirm = null,
    confirmText = "OK",
    cancelText = "Cancel",
  ) => {
    setDialog({
      open: true,
      type,
      title,
      message,
      submessage,
      onConfirm,
      confirmText,
      cancelText,
    });
  };

  const hideDialog = () => {
    setDialog({
      open: false,
      type: "info",
      title: "",
      message: "",
      submessage: "",
      onConfirm: null,
      confirmText: "OK",
      cancelText: "Cancel",
    });
  };

  const handleDialogConfirm = () => {
    if (dialog.onConfirm) {
      dialog.onConfirm();
    }
    hideDialog();
  };

  // ─── Stepper steps with unique icons per step ───────────────────────────────
  const getStatusSteps = () => {
    if (isPickupOrder()) {
      return [
        { label: "Pending", icon: <AccessTime />, colorKey: "pending" },
        { label: "Confirmed", icon: <CheckCircle />, colorKey: "confirmed" },
        { label: "Preparing", icon: <Restaurant />, colorKey: "preparing" },
        { label: "Ready for Pickup", icon: <Storefront />, colorKey: "ready" },
        { label: "Completed", icon: <TaskAlt />, colorKey: "completed" },
      ];
    }
    return [
      { label: "Pending", icon: <AccessTime />, colorKey: "pending" },
      { label: "Confirmed", icon: <CheckCircle />, colorKey: "confirmed" },
      { label: "Preparing", icon: <Restaurant />, colorKey: "preparing" },
      { label: "Ready for Delivery", icon: <Inventory2 />, colorKey: "ready" },
      { label: "Assigned", icon: <TwoWheeler />, colorKey: "assigned" },
      { label: "Picked Up", icon: <DirectionsBike />, colorKey: "picked_up" },
      {
        label: "Out for Delivery",
        icon: <LocalShipping />,
        colorKey: "out_delivery",
      },
      { label: "Delivered", icon: <TaskAlt />, colorKey: "delivered" },
    ];
  };

  const getStatusMap = () => {
    if (isPickupOrder()) {
      return {
        pending: 0,
        confirmed: 1,
        preparing: 2,
        ready_for_pickup: 3,
        completed: 4,
        cancelled: -1,
      };
    }
    return {
      pending: 0,
      confirmed: 1,
      preparing: 2,
      ready_for_delivery: 3,
      assigned: 4,
      picked_up: 5,
      out_for_delivery: 6,
      delivered: 7,
      cancelled: -1,
    };
  };

  const trackOrder = async (orderIdToTrack = orderId) => {
    if (!orderIdToTrack) return;
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/delivery/order/${orderIdToTrack}/status`,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      const data = await response.json();

      if (data.success) {
        setOrderStatus(data.data);

        const orderResponse = await fetch(
          `${API_URL}/orders/${orderIdToTrack}`,
          {
            headers: { Authorization: `Bearer ${token}` },
          },
        );
        const orderData = await orderResponse.json();
        if (orderData.success) setOrderDetails(orderData.data);

        setHasRatedDelivery(
          !!localStorage.getItem(`rated_delivery_${orderIdToTrack}`),
        );
        setRatedProducts(
          JSON.parse(
            localStorage.getItem(`rated_products_${orderIdToTrack}`) || "{}",
          ),
        );
      } else {
        setError("Order not found");
      }
    } catch {
      setError("Error tracking order");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const orderIdFromUrl = searchParams.get("orderId");
    if (orderIdFromUrl) {
      setOrderId(orderIdFromUrl);
      trackOrder(orderIdFromUrl);
    }
  }, [searchParams]);

  const canCancelOrder = (status) =>
    ["pending", "confirmed", "preparing"].includes(status);

  const shouldShowLiveTracking = () =>
    !isPickupOrder() &&
    orderStatus &&
    ["assigned", "picked_up", "out_for_delivery"].includes(
      orderStatus.orderStatus,
    );

  const isOrderDelivered = () =>
    isPickupOrder()
      ? orderStatus?.orderStatus === "completed"
      : orderStatus?.orderStatus === "delivered";

  const isOrderCancelled = () => orderStatus?.orderStatus === "cancelled";

  const submitDeliveryRating = async () => {
    if (deliveryRating === 0) {
      showDialog(
        "warning",
        "Rating Required",
        "Please select a rating before submitting.",
        "",
        null,
        "OK",
      );
      return;
    }
    setSubmittingDelivery(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/delivery-ratings/order/${orderId}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            rating: deliveryRating,
            review: deliveryReview,
            tags: [],
          }),
        },
      );
      const data = await response.json();
      if (data.success) {
        localStorage.setItem(`rated_delivery_${orderId}`, "true");
        setHasRatedDelivery(true);
        setShowDeliveryRating(false);
        setDeliveryRating(0);
        setDeliveryReview("");

        showDialog(
          "success",
          "Thank You!",
          `You rated ${deliveryRating} star${deliveryRating !== 1 ? "s" : ""} for your delivery experience!`,
          deliveryReview ? `Review: "${deliveryReview}"` : "",
          null,
          "Great!",
        );
      } else {
        showDialog(
          "error",
          "Submission Failed",
          data.message || "Failed to submit rating",
          "",
          null,
          "Try Again",
        );
      }
    } catch {
      showDialog(
        "error",
        "Network Error",
        "Unable to connect to server. Please check your internet connection.",
        "",
        null,
        "OK",
      );
    } finally {
      setSubmittingDelivery(false);
    }
  };

  const extractProductId = (item) => {
    if (item.productId && typeof item.productId === "string")
      return item.productId;
    if (item.productId && item.productId._id) return item.productId._id;
    if (item.product && typeof item.product === "string") return item.product;
    if (item.product && item.product._id) return item.product._id;
    return null;
  };

  const getOrderItems = () => {
    let items = [];
    if (orderDetails?.items?.length > 0) items = orderDetails.items;
    else if (orderStatus?.items?.length > 0) items = orderStatus.items;
    return items.map((item) => ({
      ...item,
      extractedProductId: extractProductId(item),
    }));
  };

  const redirectToProductReview = (product) => {
    let productId = null;
    if (product.productId && typeof product.productId === "string")
      productId = product.productId;
    else if (product.productId && product.productId._id)
      productId = product.productId._id;
    else if (product.product?._id) productId = product.product._id;
    else if (product.product && typeof product.product === "string")
      productId = product.product;
    else if (product._id) productId = product._id;

    if (productId && typeof productId === "string") {
      navigate(`/product/${productId}?review=true`);
    } else {
      showDialog(
        "error",
        "Cannot Review",
        "Unable to review this product at this time.",
        "",
        null,
        "OK",
      );
    }
  };

  const getStatusMessage = (status) => {
    if (isPickupOrder()) {
      const msgs = {
        pending:
          "Your pickup order has been received and is pending confirmation.",
        confirmed:
          "Your pickup order has been confirmed and will be prepared soon.",
        preparing: "Your order is being prepared by our chefs.",
        ready_for_pickup:
          "Your order is ready! Come to the store to pick it up.",
        completed:
          "Thank you for picking up your order! We hope you enjoy your meal!",
      };
      return msgs[status] || "Your pickup order is being processed.";
    }
    const msgs = {
      pending: "Your order has been received and is pending confirmation.",
      confirmed: "Your order has been confirmed and will be prepared soon.",
      preparing: "Your order is being prepared by our chefs.",
      ready_for_delivery:
        "Your order is ready and waiting for delivery assignment.",
      assigned: "A delivery partner has been assigned to your order.",
      picked_up: "Your order has been picked up by the delivery partner.",
      out_for_delivery: "Your order is out for delivery and on its way!",
      delivered: "Your order has been delivered. Enjoy your meal!",
    };
    return msgs[status] || "Your order is being processed.";
  };

  const getStatusIcon = (status) => {
    if (isPickupOrder()) {
      switch (status) {
        case "pending":
          return <AccessTime />;
        case "confirmed":
          return <CheckCircle />;
        case "preparing":
          return <Restaurant />;
        case "ready_for_pickup":
          return <Storefront />;
        case "completed":
          return <TaskAlt />;
        default:
          return <AccessTime />;
      }
    }
    switch (status) {
      case "pending":
        return <AccessTime />;
      case "confirmed":
        return <CheckCircle />;
      case "preparing":
        return <Restaurant />;
      case "ready_for_delivery":
        return <Inventory2 />;
      case "assigned":
        return <TwoWheeler />;
      case "picked_up":
        return <DirectionsBike />;
      case "out_for_delivery":
        return <LocalShipping />;
      case "delivered":
        return <TaskAlt />;
      default:
        return <AccessTime />;
    }
  };

  const orderItems = getOrderItems();
  const statusSteps = getStatusSteps();
  const statusMap = getStatusMap();
  const activeStep = statusMap[orderStatus?.orderStatus] ?? 0;

  // ─── Cancelled view ──────────────────────────────────────────────────────────
  if (activeStep === -1) {
    return (
      <div className="order-tracking-container">
        <div className="order-tracking-bg-circle-1"></div>
        <div className="order-tracking-bg-circle-2"></div>
        <div className="order-tracking-main">
          <div className="order-tracking-header">
            <h1>Track Your Order</h1>
            <p>Enter your order ID to get real-time updates on your delivery</p>
          </div>
          <div className="order-tracking-search">
            <div className="order-tracking-search-box">
              <input
                type="text"
                className="order-tracking-input"
                placeholder="Enter Order ID"
                value={orderId}
                onChange={(e) => setOrderId(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && trackOrder()}
              />
              <button
                className="order-tracking-btn"
                onClick={() => trackOrder()}
                disabled={loading}
              >
                {loading ? (
                  <div className="order-tracking-spinner"></div>
                ) : (
                  <>
                    <Search /> Track
                  </>
                )}
              </button>
            </div>
          </div>
          {orderStatus && (
            <div className="order-tracking-cancelled-alert">
              ❌ This order has been cancelled.
            </div>
          )}
        </div>

        {/* Custom Dialog */}
        {dialog.open && (
          <div
            className="custom-dialog-overlay"
            onClick={dialog.onConfirm ? undefined : hideDialog}
          >
            <div
              className={`custom-dialog ${dialog.type}-dialog`}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="custom-dialog-header">
                <div className={`custom-dialog-icon ${dialog.type}`}>
                  {dialog.type === "success" && "✓"}
                  {dialog.type === "error" && "✗"}
                  {dialog.type === "warning" && "⚠"}
                  {dialog.type === "info" && "ℹ"}
                  {dialog.type === "confirm" && "?"}
                </div>
                <h3 className="custom-dialog-title">{dialog.title}</h3>
              </div>

              <div className="custom-dialog-body">
                <p className="custom-dialog-message">{dialog.message}</p>
                {dialog.submessage && (
                  <p className="custom-dialog-submessage">
                    {dialog.submessage}
                  </p>
                )}
              </div>

              <div className="custom-dialog-footer">
                {dialog.type === "confirm" && (
                  <button
                    className="custom-dialog-btn custom-dialog-btn-secondary"
                    onClick={hideDialog}
                  >
                    {dialog.cancelText}
                  </button>
                )}
                <button
                  className={`custom-dialog-btn ${
                    dialog.type === "error" || dialog.type === "confirm"
                      ? "custom-dialog-btn-danger"
                      : "custom-dialog-btn-primary"
                  }`}
                  onClick={handleDialogConfirm}
                >
                  {dialog.confirmText}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // ─── Main view ───────────────────────────────────────────────────────────────
  return (
    <div className="order-tracking-container">
      <div className="order-tracking-bg-circle-1"></div>
      <div className="order-tracking-bg-circle-2"></div>

      <div className="order-tracking-main">
        {/* ── Header ── */}
        <div className="order-tracking-header">
          <div className="order-type-badge-wrapper">
            <span
              className={`order-type-badge ${
                isPickupOrder() ? "pickup" : "delivery"
              }`}
            >
              {isPickupOrder() ? "📦 Pickup Order" : "🚚 Delivery Order"}
            </span>
          </div>
          <h1>Track Your Order</h1>
          <p>
            {isPickupOrder()
              ? "Track your pickup order status in real-time"
              : "Enter your order ID to get real-time updates on your delivery"}
          </p>
        </div>

        {/* ── Search ── */}
        <div className="order-tracking-search">
          <div className="order-tracking-search-box">
            <input
              type="text"
              className="order-tracking-input"
              placeholder="Enter Order ID"
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && trackOrder()}
            />
            <button
              className="order-tracking-btn"
              onClick={() => trackOrder()}
              disabled={loading}
            >
              {loading ? (
                <div className="order-tracking-spinner"></div>
              ) : (
                <>
                  <Search /> Track
                </>
              )}
            </button>
          </div>
        </div>

        {loading && (
          <div className="order-tracking-loader">
            <div className="order-tracking-spinner-large"></div>
          </div>
        )}
        {error && <div className="order-tracking-error">{error}</div>}

        {orderStatus && (
          <div className="order-tracking-content">
            {/* ── Status Card ── */}
            <div className="order-tracking-status-card">
              <div className="order-status-header">
                <div className="order-status-icon">
                  {getStatusIcon(orderStatus.orderStatus)}
                </div>
                <div className="order-status-title">
                  Order Status:
                  <span
                    className={`order-status-chip ${orderStatus.orderStatus}`}
                  >
                    {orderStatus.orderStatus.toUpperCase().replace(/_/g, " ")}
                  </span>
                </div>
                {canCancelOrder(orderStatus.orderStatus) && (
                  <button
                    className="order-cancel-btn"
                    onClick={() => setShowCancelDialog(true)}
                  >
                    <Cancel /> Cancel Order
                  </button>
                )}
              </div>

              <div
                className={`order-status-message ${
                  isOrderDelivered()
                    ? "success"
                    : isOrderCancelled()
                      ? "error"
                      : "info"
                }`}
              >
                {getStatusIcon(orderStatus.orderStatus)}
                <span>{getStatusMessage(orderStatus.orderStatus)}</span>
              </div>

              {isOrderDelivered() && (
                <div className="order-delivery-success">
                  <p>
                    {isPickupOrder()
                      ? "🎉 Thank you for picking up your order! 🍕"
                      : "🎉 Your order has been delivered successfully! 🍕"}
                  </p>
                  <div className="order-rating-buttons">
                    {!isPickupOrder() && !hasRatedDelivery && (
                      <button
                        className="order-rate-delivery-btn"
                        onClick={() => setShowDeliveryRating(true)}
                      >
                        <Star /> Rate Delivery
                      </button>
                    )}
                    <button
                      className="order-review-items-btn"
                      onClick={() => setShowProductList(true)}
                    >
                      <RateReview /> Review Items ({orderItems.length})
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* ── Stepper with unique colors + icons per step ── */}
            <div className="order-tracking-stepper">
              <div className="stepper-container">
                {statusSteps.map((step, index) => {
                  const isCompleted = index <= activeStep;
                  const isActive = index === activeStep;

                  return (
                    <div
                      key={step.label}
                      className={`stepper-step${
                        isCompleted ? " active" : ""
                      }${isActive ? " current" : ""}`}
                      data-step={index}
                    >
                      <div
                        className={`stepper-circle${
                          isCompleted ? " completed" : ""
                        }`}
                      >
                        <span
                          style={{
                            display: "flex",
                            alignItems: "center",
                            fontSize: 18,
                            color: isCompleted ? "white" : "var(--text-muted)",
                            opacity: isCompleted ? 1 : 0.45,
                          }}
                        >
                          {step.icon}
                        </span>
                      </div>
                      <div
                        className="stepper-label"
                        style={isActive ? { fontWeight: 700 } : {}}
                      >
                        {step.label}
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={`stepper-line${
                            index < activeStep ? " completed" : ""
                          }`}
                        ></div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* ── Live Tracking ── */}
            {shouldShowLiveTracking() && (
              <div className="order-live-tracking">
                <h3>
                  <TwoWheeler /> Live Tracking Active
                </h3>
                {orderStatus.assignedDeliveryBoy && (
                  <div className="delivery-boy-info">
                    <div className="delivery-boy-avatar">
                      <Person />
                    </div>
                    <div className="delivery-boy-details">
                      <h4>{orderStatus.assignedDeliveryBoy.name}</h4>
                      <p>
                        <Phone /> {orderStatus.assignedDeliveryBoy.phone}
                      </p>
                      <p>
                        Vehicle: {orderStatus.assignedDeliveryBoy.vehicleType} (
                        {orderStatus.assignedDeliveryBoy.vehicleNumber})
                      </p>
                      <p>
                        Rating: ⭐ {orderStatus.assignedDeliveryBoy.rating} / 5
                      </p>
                    </div>
                    {orderStatus.deliveryBoyLocation &&
                      orderStatus.deliveryBoyLocation.lat !== 0 && (
                        <button
                          className="track-location-btn"
                          onClick={() =>
                            window.open(
                              `https://www.google.com/maps?q=${orderStatus.deliveryBoyLocation.lat},${orderStatus.deliveryBoyLocation.lng}`,
                              "_blank",
                            )
                          }
                        >
                          <LocationOn /> Track Live Location
                        </button>
                      )}
                  </div>
                )}
              </div>
            )}

            {/* ── Delivered Card ── */}
            {isOrderDelivered() && (
              <div className="order-delivered-card">
                <TaskAlt style={{ fontSize: 50, color: "#22c55e" }} />
                <h3>
                  {isPickupOrder()
                    ? "Pickup Completed!"
                    : "Delivery Completed!"}
                </h3>
                <p>
                  {isPickupOrder()
                    ? "Your order has been successfully picked up."
                    : "Your order has been successfully delivered."}
                </p>
                <p>Thank you for choosing Pizza Shop!</p>
              </div>
            )}

            {/* ── Estimated Time ── */}
            {!isPickupOrder() &&
              orderStatus.orderStatus !== "delivered" &&
              orderStatus.orderStatus !== "cancelled" && (
                <div className="order-estimated-time">
                  <AccessTime />
                  <span>
                    Estimated Delivery Time:{" "}
                    <strong>{orderStatus.estimatedDeliveryTime}</strong>
                  </span>
                </div>
              )}

            {/* ── Order Timeline ── */}
            <div className="order-timeline">
              <h3>📋 Order Timeline</h3>
              <div className="timeline-list">
                {orderStatus.timestamps?.confirmed && (
                  <div className="timeline-item confirmed">
                    <CheckCircle />
                    <span>Order Confirmed</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.confirmed,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
                {orderStatus.timestamps?.preparing && (
                  <div className="timeline-item preparing">
                    <Restaurant />
                    <span>Order Being Prepared</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.preparing,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
                {orderStatus.timestamps?.ready_for_pickup && (
                  <div className="timeline-item ready">
                    <Storefront />
                    <span>Ready for Pickup</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.ready_for_pickup,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
                {orderStatus.timestamps?.assigned && !isPickupOrder() && (
                  <div className="timeline-item assigned">
                    <TwoWheeler />
                    <span>Delivery Partner Assigned</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.assigned,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
                {orderStatus.timestamps?.outForDelivery && !isPickupOrder() && (
                  <div className="timeline-item out-for-delivery">
                    <LocalShipping />
                    <span>Out for Delivery</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.outForDelivery,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
                {orderStatus.timestamps?.delivered && !isPickupOrder() && (
                  <div className="timeline-item delivered">
                    <TaskAlt />
                    <span>Order Delivered</span>
                    <small>
                      {new Date(
                        orderStatus.timestamps.delivered,
                      ).toLocaleString()}
                    </small>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ── Delivery Rating Dialog ── */}
      <Dialog
        open={showDeliveryRating}
        onClose={() => setShowDeliveryRating(false)}
        maxWidth="sm"
        fullWidth
        className="order-tracking-dialog"
      >
        <div className="rating-dialog">
          <h2>Rate Your Delivery Experience</h2>
          <p>How was your delivery?</p>
          <Rating
            value={deliveryRating}
            onChange={(e, v) => setDeliveryRating(v || 0)}
            size="large"
          />
          <textarea
            placeholder="Share your experience (Optional)"
            value={deliveryReview}
            onChange={(e) => setDeliveryReview(e.target.value)}
            rows={3}
          />
          <div className="rating-dialog-actions">
            <button
              className="rating-later"
              onClick={() => setShowDeliveryRating(false)}
            >
              Later
            </button>
            <button
              className="rating-submit"
              onClick={submitDeliveryRating}
              disabled={submittingDelivery || deliveryRating === 0}
            >
              {submittingDelivery ? "Submitting..." : "Submit Rating"}
            </button>
          </div>
        </div>
      </Dialog>

      {/* ── Product List Dialog ── */}
      <Dialog
        open={showProductList}
        onClose={() => setShowProductList(false)}
        maxWidth="sm"
        fullWidth
        className="order-tracking-dialog"
      >
        <div className="product-list-dialog">
          <h2>Review Your Items ({orderItems.length})</h2>
          <div className="product-list">
            {orderItems.map((item, index) => {
              const productId = extractProductId(item);
              const isReviewed = ratedProducts[productId];
              return (
                <div
                  key={item._id || index}
                  className={`product-item ${isReviewed ? "reviewed" : ""}`}
                >
                  <div className="product-emoji">🍕</div>
                  <div className="product-info">
                    <div className="product-name">{item.name}</div>
                    <div className="product-details">
                      Quantity: {item.quantity} | Price: ₹
                      {item.totalPrice || item.price * item.quantity}
                    </div>
                  </div>
                  {isReviewed ? (
                    <span className="reviewed-badge">
                      <CheckCircle style={{ fontSize: 14 }} /> Reviewed
                    </span>
                  ) : (
                    <button
                      className="review-now-btn"
                      onClick={() => redirectToProductReview(item)}
                    >
                      Review Now
                    </button>
                  )}
                </div>
              );
            })}
          </div>
          {orderItems.length > 0 &&
            orderItems.every(
              (item) => ratedProducts[extractProductId(item)],
            ) && (
              <div className="all-reviewed-alert">
                You've reviewed all items! Thank you for your feedback. ⭐
              </div>
            )}
          <div className="product-list-close">
            <button onClick={() => setShowProductList(false)}>Close</button>
          </div>
        </div>
      </Dialog>

      {/* ── Cancel Order Dialog ── */}
      <CancelOrderDialog
        open={showCancelDialog}
        onClose={() => setShowCancelDialog(false)}
        orderId={orderId}
        onCancelSuccess={() => {
          setShowCancelDialog(false);
          trackOrder();
          showDialog(
            "success",
            "Order Cancelled",
            "Your order has been cancelled successfully.",
            "The amount will be refunded within 3-5 business days.",
            null,
            "OK",
          );
        }}
      />

      {/* ── Custom Dialog for Alerts ── */}
      {dialog.open && (
        <div
          className="custom-dialog-overlay"
          onClick={dialog.onConfirm ? undefined : hideDialog}
        >
          <div
            className={`custom-dialog ${dialog.type}-dialog`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="custom-dialog-header">
              <div className={`custom-dialog-icon ${dialog.type}`}>
                {dialog.type === "success" && "✓"}
                {dialog.type === "error" && "✗"}
                {dialog.type === "warning" && "⚠"}
                {dialog.type === "info" && "ℹ"}
                {dialog.type === "confirm" && "?"}
              </div>
              <h3 className="custom-dialog-title">{dialog.title}</h3>
            </div>

            <div className="custom-dialog-body">
              <p className="custom-dialog-message">{dialog.message}</p>
              {dialog.submessage && (
                <p className="custom-dialog-submessage">{dialog.submessage}</p>
              )}
            </div>

            <div className="custom-dialog-footer">
              {dialog.type === "confirm" && (
                <button
                  className="custom-dialog-btn custom-dialog-btn-secondary"
                  onClick={hideDialog}
                >
                  {dialog.cancelText}
                </button>
              )}
              <button
                className={`custom-dialog-btn ${
                  dialog.type === "error" || dialog.type === "confirm"
                    ? "custom-dialog-btn-danger"
                    : "custom-dialog-btn-primary"
                }`}
                onClick={handleDialogConfirm}
              >
                {dialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderTracking;
