import React, { useState, useEffect } from "react";
import API_URL from "../config/api";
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
  Chip,
  Alert,
  CircularProgress,
} from "@mui/material";
import {
  Star,
  StarBorder,
  SentimentSatisfied,
  SentimentVerySatisfied,
  SentimentDissatisfied,
} from "@mui/icons-material";
import API_URL from "../config/api";

const ratingTags = [
  "On Time",
  "Friendly",
  "Professional",
  "Careful",
  "Fast",
  "Good Communication",
];

const DeliveryRating = ({ open, onClose, orderId, deliveryBoy, onSuccess }) => {
  const [rating, setRating] = useState(0);
  const [review, setReview] = useState("");
  const [selectedTags, setSelectedTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [canRate, setCanRate] = useState(false);
  const [checking, setChecking] = useState(true);

 

  useEffect(() => {
    if (open && orderId) {
      checkEligibility();
    }
  }, [open, orderId]);

  const checkEligibility = async () => {
    setChecking(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/delivery-ratings/order/${orderId}/can-rate`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json();
      if (data.success) {
        setCanRate(data.data.canRate);
        if (!data.data.canRate && data.data.reason) {
          setError(data.data.reason);
        }
      }
    } catch (error) {
      setError("Error checking eligibility");
    } finally {
      setChecking(false);
    }
  };

  const handleTagToggle = (tag) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      setError("Please select a rating");
      return;
    }

    setLoading(true);
    setError("");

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
            rating,
            review,
            tags: selectedTags,
          }),
        },
      );

      const data = await response.json();

      if (data.success) {
        onSuccess();
        onClose();
        resetForm();
      } else {
        setError(data.message || "Failed to submit rating");
      }
    } catch (error) {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setRating(0);
    setReview("");
    setSelectedTags([]);
    setError("");
  };

  const getRatingMessage = () => {
    if (rating === 5) return "Excellent! 🎉";
    if (rating === 4) return "Good! 👍";
    if (rating === 3) return "Average 😐";
    if (rating === 2) return "Could be better 🙁";
    if (rating === 1) return "Poor 😞";
    return "Rate your delivery experience";
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ textAlign: "center", pb: 1 }}>
        Rate Your Delivery Experience
      </DialogTitle>

      <DialogContent>
        {checking ? (
          <Box sx={{ display: "flex", justifyContent: "center", py: 4 }}>
            <CircularProgress />
          </Box>
        ) : canRate ? (
          <Box sx={{ mt: 2 }}>
            {deliveryBoy && (
              <Box sx={{ textAlign: "center", mb: 3 }}>
                <Typography variant="body2" color="text.secondary">
                  Delivery by
                </Typography>
                <Typography variant="h6">{deliveryBoy.name}</Typography>
              </Box>
            )}

            <Box sx={{ textAlign: "center", mb: 3 }}>
              <Typography gutterBottom>{getRatingMessage()}</Typography>
              <Rating
                value={rating}
                onChange={(e, v) => setRating(v)}
                size="large"
                icon={<Star sx={{ color: "#fbbf24", fontSize: 40 }} />}
                emptyIcon={<StarBorder sx={{ fontSize: 40 }} />}
              />
            </Box>

            <Box sx={{ mb: 3 }}>
              <Typography variant="subtitle2" gutterBottom>
                What went well? (Optional)
              </Typography>
              <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                {ratingTags.map((tag) => (
                  <Chip
                    key={tag}
                    label={tag}
                    onClick={() => handleTagToggle(tag)}
                    color={selectedTags.includes(tag) ? "primary" : "default"}
                    sx={{
                      bgcolor: selectedTags.includes(tag)
                        ? "#ef4444"
                        : "transparent",
                      color: selectedTags.includes(tag) ? "white" : "inherit",
                      borderColor: "#ef4444",
                    }}
                  />
                ))}
              </Box>
            </Box>

            <TextField
              fullWidth
              label="Write a review (Optional)"
              multiline
              rows={3}
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Share your delivery experience..."
              margin="normal"
            />

            {error && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {error}
              </Alert>
            )}
          </Box>
        ) : (
          <Alert severity="info" sx={{ mt: 2 }}>
            {error || "You cannot rate this delivery at this time."}
          </Alert>
        )}
      </DialogContent>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        {canRate && (
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={loading}
            sx={{ bgcolor: "#ef4444", "&:hover": { bgcolor: "#dc2626" } }}
          >
            {loading ? <CircularProgress size={24} /> : "Submit Rating"}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default DeliveryRating;
