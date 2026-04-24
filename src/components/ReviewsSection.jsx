import React, { useState, useEffect } from "react";
import { Rating, Pagination, CircularProgress, Dialog } from "@mui/material";
import { ThumbUp, Verified, Star } from "@mui/icons-material";
import { useAuth } from "../context/AuthContext";
import API_URL from "../config/api";
import "./css/ReviewsSection.css";

const ReviewsSection = ({
  productId,
  product,
  onReviewSubmit,
  openReviewModal: externalOpenModal,
  onCloseReviewModal,
}) => {
  const { user } = useAuth();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [sort, setSort] = useState("newest");
  const [pagination, setPagination] = useState({});
  const [internalShowModal, setInternalShowModal] = useState(false);
  const [canReview, setCanReview] = useState(false);
  const [checkingEligibility, setCheckingEligibility] = useState(true);
  const [reviewForm, setReviewForm] = useState({
    rating: 0,
    title: "",
    comment: "",
  });
  const [submitting, setSubmitting] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [helpfulLoading, setHelpfulLoading] = useState({}); // Track loading state for each review

  const showReviewModal =
    externalOpenModal !== undefined ? externalOpenModal : internalShowModal;

  const setShowReviewModal = (value) => {
    if (externalOpenModal !== undefined) {
      if (onCloseReviewModal && !value) {
        onCloseReviewModal();
      }
    } else {
      setInternalShowModal(value);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [page, sort, productId]);

  useEffect(() => {
    if (user && productId) {
      checkCanReview();
    } else {
      setCheckingEligibility(false);
    }
  }, [user, productId]);

  const fetchReviews = async () => {
    setLoading(true);
    try {
      const response = await fetch(
        `${API_URL}/reviews/product/${productId}?page=${page}&limit=6&sort=${sort}`,
      );
      const data = await response.json();
      if (data.success) {
        setReviews(data.data);
        setSummary(data.summary);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  const checkCanReview = async () => {
    setCheckingEligibility(true);
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(
        `${API_URL}/reviews/product/${productId}/can-review`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const data = await response.json();
      if (data.success) {
        setCanReview(data.data.canReview);
      }
    } catch (error) {
      console.error("Error checking review eligibility:", error);
    } finally {
      setCheckingEligibility(false);
    }
  };

  const handleSubmitReview = async () => {
    if (reviewForm.rating === 0) {
      setReviewError("Please select a rating");
      return;
    }
    if (!reviewForm.title.trim()) {
      setReviewError("Please enter a title");
      return;
    }
    if (!reviewForm.comment.trim()) {
      setReviewError("Please enter your review");
      return;
    }

    setSubmitting(true);
    setReviewError("");

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/reviews/product/${productId}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(reviewForm),
      });

      const data = await response.json();
      if (data.success) {
        setShowReviewModal(false);
        setReviewForm({ rating: 0, title: "", comment: "" });
        fetchReviews();

        if (onReviewSubmit) {
          onReviewSubmit();
        }

        alert("Review submitted! It will appear after admin approval.");
      } else {
        setReviewError(data.message || "Failed to submit review");
      }
    } catch (error) {
      setReviewError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const markHelpful = async (reviewId) => {
    if (!user) {
      alert("Please login to mark reviews as helpful");
      return;
    }

    // Set loading state for this specific review
    setHelpfulLoading((prev) => ({ ...prev, [reviewId]: true }));

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${API_URL}/reviews/${reviewId}/helpful`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (data.success) {
        // Update the review in the local state immediately
        setReviews((prevReviews) =>
          prevReviews.map((review) =>
            review._id === reviewId
              ? { ...review, helpful: review.helpful + 1 }
              : review,
          ),
        );

        // Also update the summary if needed
        // Optional: Add animation or toast notification
      } else {
        console.error("Failed to mark helpful:", data.message);
        alert(data.message || "Failed to mark as helpful");
      }
    } catch (error) {
      console.error("Error marking helpful:", error);
      alert("Network error. Please try again.");
    } finally {
      setHelpfulLoading((prev) => ({ ...prev, [reviewId]: false }));
    }
  };

  const getRatingPercentage = (rating) => {
    if (!summary || summary.totalReviews === 0) return 0;
    return (summary.ratingDistribution[rating] / summary.totalReviews) * 100;
  };

  if (loading) {
    return (
      <div className="reviews-loading">
        <CircularProgress />
      </div>
    );
  }

  return (
    <div className="reviews-container">
      <h3 className="reviews-title">Customer Reviews</h3>

      {/* Rating Summary */}
      {summary && summary.totalReviews > 0 ? (
        <div className="reviews-summary-card">
          <div className="reviews-summary-grid">
            <div className="reviews-summary-left">
              <div className="reviews-average-rating">
                {summary.averageRating}
              </div>
              <Rating
                value={summary.averageRating}
                precision={0.5}
                readOnly
                size="large"
                className="reviews-summary-stars"
              />
              <div className="reviews-total-count">
                Based on {summary.totalReviews} reviews
              </div>
            </div>
            <div className="reviews-summary-right">
              {[5, 4, 3, 2, 1].map((star) => (
                <div key={star} className="reviews-rating-bar">
                  <span className="reviews-star-label">
                    {star} <Star className="reviews-star-icon" />
                  </span>
                  <div className="reviews-progress-bar">
                    <div
                      className="reviews-progress-fill"
                      style={{ width: `${getRatingPercentage(star)}%` }}
                    ></div>
                  </div>
                  <span className="reviews-count">
                    {summary.ratingDistribution[star]}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="reviews-empty-card">
          <p>No reviews yet. Be the first to review this product!</p>
        </div>
      )}

      {user && !checkingEligibility && !canReview && (
        <div className="reviews-info-alert">
          <span className="reviews-info-icon">ℹ️</span>
          <span>
            You can only review products you have purchased and received.
          </span>
        </div>
      )}

      {/* Sort Options */}
      {reviews.length > 0 && (
        <div className="reviews-sort-section">
          <div className="reviews-sort-buttons">
            {["newest", "highest", "lowest", "helpful"].map((option) => (
              <button
                key={option}
                className={`reviews-sort-chip ${sort === option ? "active" : ""}`}
                onClick={() => setSort(option)}
              >
                {option.charAt(0).toUpperCase() + option.slice(1)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Reviews Grid - 3 columns layout */}
      {reviews.length === 0 ? (
        <div className="reviews-empty-list">
          <p>No reviews yet</p>
        </div>
      ) : (
        <div className="reviews-grid">
          {reviews.map((review, index) => (
            <div
              key={review._id}
              className="reviews-review-card"
              style={{ "--review-index": index }}
            >
              <div className="reviews-review-header">
                <div className="reviews-user-info">
                  <div className="reviews-avatar">
                    {review.user?.name?.charAt(0) || "U"}
                  </div>
                  <div className="reviews-user-details">
                    <div className="reviews-user-name">{review.user?.name}</div>
                    <Rating
                      value={review.rating}
                      readOnly
                      size="small"
                      className="reviews-review-stars"
                    />
                  </div>
                </div>
                {review.isVerified && (
                  <span className="reviews-verified-badge">
                    <Verified className="reviews-verified-icon" />
                    Verified Purchase
                  </span>
                )}
              </div>

              <div className="reviews-review-title">{review.title}</div>
              <div className="reviews-review-comment">{review.comment}</div>

              {review.adminReply && (
                <div className="reviews-admin-reply">
                  <div className="reviews-admin-label">Admin Response:</div>
                  <div className="reviews-admin-text">
                    {review.adminReply.text}
                  </div>
                </div>
              )}

              <div className="reviews-review-footer">
                <button
                  className={`reviews-helpful-btn ${helpfulLoading[review._id] ? "loading" : ""}`}
                  onClick={() => markHelpful(review._id)}
                  disabled={helpfulLoading[review._id]}
                >
                  <ThumbUp className="reviews-helpful-icon" />
                  {helpfulLoading[review._id] && (
                    <span className="reviews-helpful-spinner"></span>
                  )}
                </button>
                <span className="reviews-helpful-count">
                  {review.helpful}{" "}
                  {review.helpful === 1 ? "person found" : "people found"} this
                  helpful
                </span>
                <span className="reviews-review-date">
                  {new Date(review.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="reviews-pagination">
          <Pagination
            count={pagination.totalPages}
            page={page}
            onChange={(e, v) => setPage(v)}
            color="primary"
          />
        </div>
      )}

      {/* Review Modal */}
      <Dialog
        open={showReviewModal}
        onClose={() => setShowReviewModal(false)}
        maxWidth="sm"
        fullWidth
        className="reviews-dialog"
        PaperProps={{ className: "reviews-dialog-paper" }}
      >
        <div className="reviews-dialog-header">
          Write a Review for {product?.name}
        </div>
        <div className="reviews-dialog-content">
          <div className="reviews-form-group">
            <div className="reviews-form-label">Your Rating</div>
            <Rating
              value={reviewForm.rating}
              onChange={(e, v) =>
                setReviewForm({ ...reviewForm, rating: v || 0 })
              }
              size="large"
              className="reviews-form-rating"
            />

            <input
              type="text"
              className="reviews-form-input"
              placeholder="Review Title"
              value={reviewForm.title}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, title: e.target.value })
              }
            />

            <textarea
              className="reviews-form-textarea"
              placeholder="Your Review"
              rows={4}
              value={reviewForm.comment}
              onChange={(e) =>
                setReviewForm({ ...reviewForm, comment: e.target.value })
              }
            />

            {reviewError && (
              <div className="reviews-form-error">{reviewError}</div>
            )}
          </div>
        </div>
        <div className="reviews-dialog-footer">
          <button
            className="reviews-cancel-btn"
            onClick={() => setShowReviewModal(false)}
          >
            Cancel
          </button>
          <button
            className="reviews-submit-btn"
            onClick={handleSubmitReview}
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </div>
      </Dialog>
    </div>
  );
};

export default ReviewsSection;
