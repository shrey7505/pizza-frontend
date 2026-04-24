import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Rating,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Snackbar,
  CircularProgress,
} from "@mui/material";
import { Check, Close, Visibility, Refresh } from "@mui/icons-material";
import { useAuth } from "../../context/AuthContext";
import API_URL from "../../config/api";
import "./css/AdminReviews.css";

const AdminReviews = () => {
  const { token, user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedReview, setSelectedReview] = useState(null);
  const [showDialog, setShowDialog] = useState(false);
  const [adminReply, setAdminReply] = useState("");
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const intervalRef = useRef(null);
  const isMountedRef = useRef(true);

  const getAuthToken = () => {
    const storedToken = localStorage.getItem("token");
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== "admin") {
        setError("You don't have admin access");
        return null;
      }
    }
    return storedToken;
  };

  const fetchPendingReviews = useCallback(
    async (showLoadingIndicator = true) => {
      if (!isMountedRef.current) return;
      if (showLoadingIndicator) setLoading(true);
      setError("");

      try {
        const authToken = getAuthToken();
        if (!authToken) {
          setError("Authentication failed. Please login again.");
          if (showLoadingIndicator) setLoading(false);
          return;
        }

        const response = await fetch(`${API_URL}/reviews/pending`, {
          method: "GET",
          headers: {
            Authorization: `Bearer ${authToken}`,
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
            Pragma: "no-cache",
          },
        });

        if (response.status === 401 || response.status === 403) {
          setError("Session expired. Please logout and login again.");
          localStorage.removeItem("token");
          localStorage.removeItem("user");
          if (showLoadingIndicator) setLoading(false);
          return;
        }

        const data = await response.json();

        if (isMountedRef.current) {
          if (data.success) {
            setReviews(data.data || []);
            if (data.data && data.data.length > 0) {
              sessionStorage.setItem(
                "pending_reviews",
                JSON.stringify(data.data),
              );
              sessionStorage.setItem(
                "pending_reviews_timestamp",
                Date.now().toString(),
              );
            }
          } else {
            setError(data.message || "Error fetching reviews");
            const cached = sessionStorage.getItem("pending_reviews");
            if (cached && JSON.parse(cached).length > 0)
              setReviews(JSON.parse(cached));
          }
        }
      } catch (error) {
        if (isMountedRef.current) {
          setError("Error fetching reviews. Please check your connection.");
          const cached = sessionStorage.getItem("pending_reviews");
          if (cached && JSON.parse(cached).length > 0)
            setReviews(JSON.parse(cached));
        }
      } finally {
        if (isMountedRef.current && showLoadingIndicator) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");
    if (!storedToken || !storedUser) {
      setError("Please login as admin");
      setLoading(false);
      return;
    }
    try {
      const parsedUser = JSON.parse(storedUser);
      if (parsedUser.role !== "admin") {
        setError(
          "You don't have admin access. Please login with admin account.",
        );
        setLoading(false);
      }
    } catch (e) {
      setError("Invalid user data");
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    fetchPendingReviews(true);
    const initialDelay = setTimeout(() => {
      if (isMountedRef.current) fetchPendingReviews(false);
    }, 2000);
    return () => {
      clearTimeout(initialDelay);
      isMountedRef.current = false;
    };
  }, [fetchPendingReviews]);

  useEffect(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => {
      if (isMountedRef.current) fetchPendingReviews(false);
    }, 10000);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchPendingReviews]);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (!document.hidden && isMountedRef.current) fetchPendingReviews(false);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [fetchPendingReviews]);

  useEffect(() => {
    return () => {
      isMountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  const moderateReview = async (reviewId, status) => {
    try {
      const authToken = getAuthToken();
      if (!authToken) {
        setSnackbar({
          open: true,
          message: "Authentication failed.",
          severity: "error",
        });
        return;
      }
      const response = await fetch(`${API_URL}/reviews/${reviewId}/moderate`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ status, adminReply }),
      });
      if (response.ok) {
        setSnackbar({
          open: true,
          message: `Review ${status === "approved" ? "approved" : "rejected"} successfully!`,
          severity: "success",
        });
        await fetchPendingReviews(false);
        setShowDialog(false);
        setAdminReply("");
        sessionStorage.removeItem("pending_reviews");
        sessionStorage.removeItem("pending_reviews_timestamp");
      } else {
        const errorData = await response.json();
        throw new Error(errorData.message || "Failed to moderate review");
      }
    } catch (error) {
      setSnackbar({
        open: true,
        message: error.message || "Error moderating review",
        severity: "error",
      });
    }
  };

  const handleManualRefresh = () => {
    sessionStorage.removeItem("pending_reviews");
    sessionStorage.removeItem("pending_reviews_timestamp");
    fetchPendingReviews(true);
    setSnackbar({
      open: true,
      message: "Refreshing reviews...",
      severity: "info",
    });
  };

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <span
        key={i}
        className={`ar-star ${i < rating ? "ar-star--filled" : ""}`}
      >
        ★
      </span>
    ));
  };

  if (loading && reviews.length === 0) {
    return (
      <div className="ar-loading">
        <CircularProgress className="ar-spinner" />
      </div>
    );
  }

  return (
    <div className="ar-root">
      {/* Decorative background icons */}
      <div className="ar-bg-icons" aria-hidden="true">
        {"⭐💬🗣️✍️📝💭🌟👍🏆🎖️💯🔖".split("").map((icon, i) => (
          <span key={i} className={`ar-bg-icon ar-bg-icon--${i + 1}`}>
            {icon}
          </span>
        ))}
      </div>

      <div className="ar-container">
        {/* Header */}
        <div className="ar-header-card">
          <div className="ar-header-text">
            <div className="ar-title-row">
              <h1 className="ar-title">⭐ Pending Reviews</h1>
              <span className="ar-count-badge">{reviews.length} pending</span>
            </div>
            <p className="ar-subtitle">Auto-refreshes every 10 seconds</p>
          </div>
          <button
            className="ar-btn-refresh"
            onClick={handleManualRefresh}
            disabled={loading}
          >
            <Refresh fontSize="small" />
            <span>Refresh Now</span>
          </button>
        </div>

        {/* Error alert */}
        {error && (
          <div className="ar-alert ar-alert--error">
            <span>{error}</span>
            <div className="ar-alert-actions">
              {error.includes("Session expired") && (
                <button
                  className="ar-alert-login"
                  onClick={() => {
                    localStorage.removeItem("token");
                    localStorage.removeItem("user");
                    window.location.href = "/admin/login";
                  }}
                >
                  Login Again
                </button>
              )}
              <button className="ar-alert-close" onClick={() => setError("")}>
                ✕
              </button>
            </div>
          </div>
        )}

        {/* Inline refresh indicator */}
        {loading && reviews.length > 0 && (
          <div className="ar-refreshing">
            <CircularProgress size={18} className="ar-spinner-sm" />
            <span>Refreshing...</span>
          </div>
        )}

        {/* Empty state */}
        {!loading && reviews.length === 0 && !error ? (
          <div className="ar-empty">
            <div className="ar-empty-icon">🎉</div>
            <p className="ar-empty-text">No pending reviews!</p>
            <p className="ar-empty-sub">All reviews have been processed.</p>
          </div>
        ) : (
          <div className="ar-grid">
            {reviews.map((review) => (
              <div className="ar-card" key={review._id}>
                <div className="ar-card-top">
                  <div className="ar-card-stars">
                    {renderStars(review.rating)}
                  </div>
                  <span className="ar-card-date">
                    {new Date(review.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <div className="ar-card-product">
                  <span className="ar-card-label">Product</span>
                  <span className="ar-card-product-name">
                    {review.product?.name}
                  </span>
                </div>

                <div className="ar-card-customer">
                  <span className="ar-card-label">Customer</span>
                  <span className="ar-card-customer-name">
                    {review.user?.name}
                  </span>
                  <span className="ar-card-email">{review.user?.email}</span>
                </div>

                <div className="ar-card-review">
                  {review.title && (
                    <p className="ar-card-review-title">"{review.title}"</p>
                  )}
                  <p className="ar-card-review-text">
                    {review.comment?.length > 80
                      ? review.comment.substring(0, 80) + "..."
                      : review.comment}
                  </p>
                </div>

                <div className="ar-card-footer">
                  <button
                    className="ar-btn-view"
                    onClick={() => {
                      setSelectedReview(review);
                      setShowDialog(true);
                    }}
                  >
                    <Visibility fontSize="small" />
                    <span>View & Moderate</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Moderation Dialog */}
      <Dialog
        open={showDialog}
        onClose={() => setShowDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle className="ar-dialog-title">
          🔍 Moderate Customer Review
          <button
            className="ar-dialog-close"
            onClick={() => setShowDialog(false)}
          >
            <Close fontSize="small" />
          </button>
        </DialogTitle>
        <DialogContent className="ar-dialog-content">
          {selectedReview && (
            <div className="ar-dialog-body">
              <div className="ar-dialog-info">
                <div className="ar-dialog-row">
                  <span className="ar-dialog-label">Product</span>
                  <span className="ar-dialog-value ar-dialog-value--bold">
                    {selectedReview.product?.name}
                  </span>
                </div>
                <div className="ar-dialog-row">
                  <span className="ar-dialog-label">Customer</span>
                  <div>
                    <span className="ar-dialog-value ar-dialog-value--bold">
                      {selectedReview.user?.name}
                    </span>
                    <span className="ar-dialog-email">
                      {selectedReview.user?.email}
                    </span>
                  </div>
                </div>
                <div className="ar-dialog-row">
                  <span className="ar-dialog-label">Rating</span>
                  <div className="ar-dialog-stars">
                    {renderStars(selectedReview.rating)}
                  </div>
                </div>
                {selectedReview.title && (
                  <div className="ar-dialog-row">
                    <span className="ar-dialog-label">Title</span>
                    <span className="ar-dialog-value ar-dialog-value--bold">
                      {selectedReview.title}
                    </span>
                  </div>
                )}
                <div className="ar-dialog-row ar-dialog-row--full">
                  <span className="ar-dialog-label">Review</span>
                  <div className="ar-dialog-comment">
                    {selectedReview.comment}
                  </div>
                </div>
              </div>

              <TextField
                fullWidth
                label="Admin Reply (Optional)"
                multiline
                rows={3}
                value={adminReply}
                onChange={(e) => setAdminReply(e.target.value)}
                placeholder="You can reply to the customer's review here..."
                margin="normal"
                className="ar-dialog-field"
              />
            </div>
          )}
        </DialogContent>
        <DialogActions className="ar-dialog-actions">
          <button
            className="ar-btn-reject"
            onClick={() => moderateReview(selectedReview?._id, "rejected")}
          >
            <Close fontSize="small" />
            <span>Reject</span>
          </button>
          <button
            className="ar-btn-approve"
            onClick={() => moderateReview(selectedReview?._id, "approved")}
          >
            <Check fontSize="small" />
            <span>Approve</span>
          </button>
        </DialogActions>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={() => setSnackbar({ ...snackbar, open: false })}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      >
        <div className={`ar-snackbar ar-snackbar--${snackbar.severity}`}>
          <span>{snackbar.message}</span>
          <button
            className="ar-snackbar-close"
            onClick={() => setSnackbar({ ...snackbar, open: false })}
          >
            ✕
          </button>
        </div>
      </Snackbar>
    </div>
  );
};

export default AdminReviews;
