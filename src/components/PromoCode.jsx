import React, { useState } from "react";
import {
  Box,
  TextField,
  Button,
  Alert,
  CircularProgress,
  Typography,
} from "@mui/material";
import { LocalOffer, CheckCircle } from "@mui/icons-material";
import API_URL from "../config/api";
import "./css/PromoCode.css";

const PromoCode = ({ subtotal, onApply, onRemove, token, userId }) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [appliedPromo, setAppliedPromo] = useState(null);

  const handleApply = async () => {
    setError("");

    if (!code.trim()) {
      setError("Please enter a promo code");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/promo/validate`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          code: code.trim().toUpperCase(),
          subtotal,
          userId,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        setAppliedPromo(null);
        onApply(null);
        setError(data.message || "Invalid promo code");
        setCode("");
        return;
      }

      const promo = data.data;

      setAppliedPromo(promo);
      onApply(promo);
      setError("");
      setCode("");
    } catch (err) {
      console.error("Promo validation error:", err);
      setError("Failed to validate promo code. Please try again.");
      setAppliedPromo(null);
      onApply(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRemove = () => {
    setAppliedPromo(null);
    onRemove();
    setCode("");
    setError("");
  };

  if (appliedPromo) {
    return (
      <Box className="promo-applied-container">
        <Box className="promo-applied-header">
          <Box className="promo-applied-title">
            <CheckCircle className="promo-check-icon" />
            <Typography variant="body2" className="promo-applied-text">
              Promo code applied!
            </Typography>
          </Box>

          <Button
            size="small"
            onClick={handleRemove}
            className="promo-remove-btn"
          >
            Remove
          </Button>
        </Box>

        <Typography variant="body2" className="promo-discount-text">
          {appliedPromo.discountType === "percentage"
            ? `${appliedPromo.discountValue}% OFF`
            : `₹${appliedPromo.discountValue} OFF`}
          {appliedPromo.description && ` - ${appliedPromo.description}`}
        </Typography>

        <Typography variant="caption" className="promo-saved-text">
          You saved ₹{appliedPromo.discountAmount}!
        </Typography>
      </Box>
    );
  }

  return (
    <Box className="promo-input-container">
      <Typography variant="subtitle2" gutterBottom className="promo-label">
        <LocalOffer className="promo-icon" /> Apply Promo Code
      </Typography>

      <Box className="promo-input-wrapper">
        <TextField
          fullWidth
          size="small"
          placeholder="Enter promo code"
          value={code}
          onChange={(e) => setCode(e.target.value.toUpperCase())}
          disabled={loading}
          className="promo-textfield"
        />

        <Button
          variant="outlined"
          onClick={handleApply}
          disabled={loading || !code.trim()}
          className="promo-apply-btn"
        >
          {loading ? (
            <CircularProgress size={20} className="promo-loader" />
          ) : (
            "Apply"
          )}
        </Button>
      </Box>

      {error && (
        <Alert
          severity="error"
          className="promo-error-alert"
          onClose={() => setError("")}
        >
          {error}
        </Alert>
      )}
    </Box>
  );
};

export default PromoCode;
