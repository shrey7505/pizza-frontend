import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Rating,
  TextField,
  Typography,
  Box,
  Alert,
  CircularProgress,
} from "@mui/material";
import { Star } from "@mui/icons-material";
import API_URL from "../config/api";

const ReviewModal = ({ open, onClose, product, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [canReview, setCanReview] = useState(false);
  const [checking, setChecking] = useState(true);

  

  useEffect(() => {
    if (open && product) {
      checkEligibility();
    }
  }, [open, product]);

  const checkEligibility = async () => {
    setChecking(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/reviews/product/${product._id}/can-review`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await response.json();
      setCanReview(data.data.canReview);
      if (!data.data.canReview && !data.data.hasOrdered) {
        setError("You can only review products you have purchased and received.");
      } else if (!data.data.canReview && data.data.hasReviewed) {
        setError("You have already reviewed this product.");
      }
    } catch (error) {
      setError("Error checking eligibility");
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }
    if (!title.trim()) {
      setError("Please enter a review title");
      return;
    }
    if (!comment.trim()) {
      setError("Please enter your review comment");
      return;
    }

    setLoading(true);
    setError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/reviews/product/${product._id}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          rating,
          title,
          comment,
        }),
      });

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
        resetForm();
      } else {
        setError(data.message || "Failed to submit review");
      }
    } catch (error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRating(0);
    setTitle("");
    setComment("");
    setError("");
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        Write a Review for {product?.name}
      </DialogTitle>
      <DialogContent>
        {checking ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : canReview ? (
          <Box sx={{ mt: 2 }}>
            <Box sx={{ mb: 3 }}>
              <Typography gutterBottom>Your Rating</Typography>
              <Rating
                value={rating}
                onChange={(e, v) => setRating(v)}
                size="large"
                icon={<Star style={{ color: "#fbbf24" }} />}
              />
            </Box>

            <TextField
              fullWidth
              label="Review Title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Great pizza!"
              margin="normal"
              required
            />

            <TextField
              fullWidth
              label="Your Review"
              multiline
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience with this product..."
              margin="normal"
              required
            />

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>
            {error || "You cannot review this product at this time."}
          </Alert>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        {canReview && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{ bgcolor: "#ef4444", "&:hover": { bgcolor: "#dc2626" } }}
          >
            {loading ? <CircularProgress size={24} /> : "Submit Review"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default ReviewModal;