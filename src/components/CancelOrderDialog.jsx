import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Typography,
  Box,
  Alert,
  CircularProgress,
  LinearProgress,
} from "@mui/material";
import { Cancel, Warning, AccessTime } from "@mui/icons-material";
import API_URL from "../config/api";
import "./css/CancelOrderDialog.css";

const CancelOrderDialog = ({ open, onClose, orderId, onCancelSuccess }) => {
  const [reason, setReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [eligibility, setEligibility] = useState(null);
  const [checkingEligibility, setCheckingEligibility] = useState(false);

  useEffect(() => {
    if (open && orderId) {
      checkEligibility();
    }
  }, [open, orderId]);

  const checkEligibility = async () => {
    setCheckingEligibility(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/orders/${orderId}/cancel-eligibility`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      const data = await response.json();
      if (data.success) {
        setEligibility(data.data);
      } else {
        setError(data.message || "Cannot cancel this order");
      }
    } catch (error) {
      setError("Error checking cancellation eligibility");
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleCancel = async () => {
    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/orders/${orderId}/cancel`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          cancellationReason: reason || "Customer requested cancellation",
        }),
      });

      const data = await response.json();

      if (data.success) {
        onCancelSuccess(data.data);
        onClose();
      } else {
        setError(data.message || "Failed to cancel order");
      }
    } catch (error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins} min ${secs} sec`;
  };

  return (
    <Dialog 
      open={open} 
      onClose={onClose} 
      maxWidth="sm" 
      fullWidth
      className="cancel-order-dialog"
      PaperProps={{ className: "cancel-order-paper" }}
    >
      <div className="cancel-order-header">
        <Cancel className="cancel-order-icon" />
        <h2>Cancel Order</h2>
      </div>

      <div className="cancel-order-content">
        {checkingEligibility ? (
          <div className="cancel-order-loading">
            <CircularProgress />
            <p>Checking cancellation eligibility...</p>
          </div>
        ) : eligibility && !eligibility.canCancel ? (
          <div className="cancel-order-alert error">
            <Warning />
            <div>
              <p className="cancel-order-alert-title">This order cannot be cancelled.</p>
              <p className="cancel-order-alert-text">
                Order status: <strong>{eligibility.orderStatus?.toUpperCase()}</strong>
              </p>
              {eligibility.orderStatus !== "pending" &&
                eligibility.orderStatus !== "confirmed" && (
                  <p className="cancel-order-alert-text">
                    Orders can only be cancelled while in "Pending" or "Confirmed" status.
                  </p>
                )}
            </div>
          </div>
        ) : (
          eligibility && (
            <>
              <div className="cancel-order-alert warning">
                <Warning />
                <div>
                  <p className="cancel-order-alert-title">Are you sure you want to cancel this order?</p>
                  <p className="cancel-order-alert-text">
                    This action cannot be undone. Once cancelled, your order will be removed from processing.
                  </p>
                </div>
              </div>

              {eligibility.timeRemaining > 0 && (
                <div className="cancel-order-timer">
                  <AccessTime />
                  <div className="cancel-order-timer-content">
                    <p>
                      You have <strong>{formatTime(eligibility.timeRemaining)}</strong> left to cancel this order.
                    </p>
                    <div className="cancel-order-progress">
                      <div 
                        className="cancel-order-progress-fill"
                        style={{ width: `${(eligibility.timeRemaining / 300) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )
        )}

        {eligibility?.canCancel && (
          <textarea
            className="cancel-order-textarea"
            placeholder="Reason for cancellation (Optional)"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
          />
        )}

        {error && (
          <div className="cancel-order-error">
            {error}
          </div>
        )}
      </div>

      <div className="cancel-order-footer">
        <button 
          className="cancel-order-keep-btn" 
          onClick={onClose} 
          disabled={loading}
        >
          Keep Order
        </button>
        {eligibility?.canCancel && (
          <button
            className="cancel-order-cancel-btn"
            onClick={handleCancel}
            disabled={loading}
          >
            {loading ? <CircularProgress size={20} /> : "Yes, Cancel Order"}
          </button>
        )}
      </div>
    </Dialog>
  );
};

export default CancelOrderDialog;