import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { Rating, CircularProgress, Snackbar, Alert } from "@mui/material";
import {
  AddShoppingCart,
  ArrowBack,
  Remove,
  Add,
  LocalShipping,
  Security,
  AccessTime,
  LocalPizza,
} from "@mui/icons-material";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import ReviewsSection from "../components/ReviewsSection";
import API_URL from "../config/api";
import "./css/ProductDetail.css";

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("medium");
  const [crust, setCrust] = useState("thick");
  const [addingToCart, setAddingToCart] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [showDescription, setShowDescription] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const { addToCart } = useCart();
  const { user } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (params.get("review") === "true") {
      setTimeout(() => {
        setShowReviewModal(true);
      }, 500);
    }
  }, [location]);

  const hasSizeOptions = (product) => {
    return (
      product?.sizes && Array.isArray(product.sizes) && product.sizes.length > 0
    );
  };

  const hasCrustOptions = (product) => {
    return (
      product?.crusts &&
      Array.isArray(product.crusts) &&
      product.crusts.length > 0
    );
  };

  const getCalculatedPrice = (product, selectedSize, selectedQuantity) => {
    let basePrice = product?.price || 0;

    if (hasSizeOptions(product)) {
      const sizeOption = product.sizes.find((s) => s.name === selectedSize);
      if (sizeOption) {
        basePrice = sizeOption.price;
      }
    }

    return basePrice * selectedQuantity;
  };

  const getDescriptionPreview = (description) => {
    if (!description) return "";
    const words = description.split(" ");
    if (words.length <= 10) return description;
    return words.slice(0, 10).join(" ") + "...";
  };

  useEffect(() => {
    fetchProduct();
    window.scrollTo(0, 0);
  }, [id]);

  const fetchProduct = async () => {
    setLoading(true);
    setImageError(false);
    try {
      const response = await fetch(`${API_URL}/products/${id}`);
      const data = await response.json();
      if (data.success) {
        setProduct(data.data);
        if (hasSizeOptions(data.data) && data.data.sizes.length > 0) {
          setSize(data.data.sizes[0].name);
        }
        if (hasCrustOptions(data.data) && data.data.crusts.length > 0) {
          setCrust(data.data.crusts[0]);
        }
        setQuantity(1);
      } else {
        setError("Product not found");
      }
    } catch (error) {
      setError("Error fetching product");
    } finally {
      setLoading(false);
    }
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const handleAddToCart = async () => {
    if (!user) {
      navigate("/login");
      return;
    }

    setAddingToCart(true);

    let finalSize = null;
    let finalCrust = null;

    if (hasSizeOptions(product)) {
      finalSize = size;
    }

    if (hasCrustOptions(product)) {
      finalCrust = crust;
    }

    const result = await addToCart(
      product._id,
      quantity,
      finalSize || "regular",
      finalCrust || "none",
    );

    if (result.success) {
      setSnackbar({
        open: true,
        message: `${product.name} added to cart successfully!`,
        severity: "success",
      });
    } else {
      setSnackbar({
        open: true,
        message: result.message || "Error adding to cart",
        severity: "error",
      });
    }
    setAddingToCart(false);
  };

  const handleReviewSubmitted = () => {
    fetchProduct();
    setRefreshKey((prev) => prev + 1);
  };

  if (loading) {
    return (
      <div className="product-detail-loading">
        <CircularProgress />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-error">
        <div className="product-detail-error-alert">
          {error || "Product not found"}
        </div>
        
      </div>
    );
  }

  return (
    <div className="product-detail-container">
      <div className="product-detail-bg-circle-1"></div>
      <div className="product-detail-bg-circle-2"></div>

      <div className="product-detail-main">
       

        <div className="product-detail-card">
          <div className="product-detail-row">
            {/* Left Column - Image */}
            <div className="product-detail-left-col">
              <div className="product-detail-image-section">
                <div className="product-detail-image-frame">
                  {product.image && !imageError ? (
                    <div className="product-detail-image-wrapper">
                      <img
                        src={product.image}
                        alt={product.name}
                        onError={() => setImageError(true)}
                        className="product-detail-image"
                      />
                    </div>
                  ) : (
                    <div className="product-detail-placeholder">
                      <LocalPizza className="product-detail-placeholder-icon" />
                      <span className="product-detail-placeholder-text">
                        {product.name}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Content with Badge on Right Side */}
            <div className="product-detail-content">
              {/* Category Badge - Right aligned above title */}
              <div className="product-detail-category-badge-wrapper">
                <div className="product-detail-category-badge">
                  <span className="product-detail-category-badge-text">
                    {product.category?.name || "Pizza"}
                  </span>
                </div>
              </div>

              <h1 className="product-detail-title">{product.name}</h1>

              <div className="product-detail-rating">
                <Rating
                  value={product.averageRating || 0}
                  precision={0.5}
                  readOnly
                  className="product-detail-stars"
                />
                <span className="product-detail-review-count">
                  ({product.totalReviews || 0}{" "}
                  {product.totalReviews === 1 ? "review" : "reviews"})
                </span>
              </div>

              <div className="product-detail-price">
                ₹{getCalculatedPrice(product, size, quantity)}
              </div>

              <div className="product-detail-description">
                <p className="product-detail-description-text">
                  {showDescription
                    ? product.description ||
                      "Delicious pizza made with fresh ingredients"
                    : getDescriptionPreview(
                        product.description ||
                          "Delicious pizza made with fresh ingredients",
                      )}
                </p>
                {product.description &&
                  product.description.split(" ").length > 10 && (
                    <button
                      className="product-detail-read-more"
                      onClick={() => setShowDescription(!showDescription)}
                    >
                      {showDescription ? "Show Less" : "Show More"}
                    </button>
                  )}
              </div>

              <div className="product-detail-divider"></div>

              <div className="product-detail-quantity">
                <span className="product-detail-label">Quantity</span>
                <div className="product-detail-quantity-controls">
                  <button
                    className="product-detail-qty-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Remove />
                  </button>
                  <span className="product-detail-qty-value">{quantity}</span>
                  <button
                    className="product-detail-qty-btn"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Add />
                  </button>
                </div>
              </div>

              {hasSizeOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Select Size</span>
                  <div className="product-detail-option-buttons">
                    {product.sizes.map((sizeOption) => (
                      <button
                        key={sizeOption.name}
                        className={`product-detail-option-btn ${
                          size === sizeOption.name ? "active" : ""
                        }`}
                        onClick={() => setSize(sizeOption.name)}
                      >
                        {sizeOption.name.charAt(0).toUpperCase() +
                          sizeOption.name.slice(1)}
                        <span className="product-detail-option-price">
                          ₹{sizeOption.price}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {hasCrustOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Select Crust</span>
                  <div className="product-detail-option-buttons">
                    {product.crusts.map((crustOption) => (
                      <button
                        key={crustOption}
                        className={`product-detail-option-btn ${
                          crust === crustOption ? "active" : ""
                        }`}
                        onClick={() => setCrust(crustOption)}
                      >
                        {crustOption.charAt(0).toUpperCase() +
                          crustOption.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="product-detail-actions">
                <button
                  className="product-detail-add-btn"
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                >
                  <AddShoppingCart />
                  {addingToCart
                    ? "Adding..."
                    : `Add to Cart • ₹${getCalculatedPrice(
                        product,
                        size,
                        quantity,
                      )}`}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Features Section - Small & Compact */}
        <div className="product-detail-features-section">
          <div className="product-detail-features-grid">
            <div className="product-detail-feature-card">
              <div className="product-detail-feature-icon-wrapper">
                <LocalShipping className="product-detail-feature-icon-large" />
              </div>
              <div className="product-detail-feature-info">
                <h4 className="product-detail-feature-title">Free Delivery</h4>
                <p className="product-detail-feature-desc">
                  On orders over ₹499
                </p>
              </div>
            </div>

            <div className="product-detail-feature-card">
              <div className="product-detail-feature-icon-wrapper">
                <Security className="product-detail-feature-icon-large" />
              </div>
              <div className="product-detail-feature-info">
                <h4 className="product-detail-feature-title">Secure Payment</h4>
                <p className="product-detail-feature-desc">
                  100% secure transactions
                </p>
              </div>
            </div>

            <div className="product-detail-feature-card">
              <div className="product-detail-feature-icon-wrapper">
                <AccessTime className="product-detail-feature-icon-large" />
              </div>
              <div className="product-detail-feature-info">
                <h4 className="product-detail-feature-title">Fast Delivery</h4>
                <p className="product-detail-feature-desc">
                  30-45 min delivery
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="product-detail-reviews">
          <ReviewsSection
            key={refreshKey}
            productId={product._id}
            product={product}
            onReviewSubmit={handleReviewSubmitted}
            openReviewModal={showReviewModal}
            onCloseReviewModal={() => setShowReviewModal(false)}
          />
        </div>

        {/* Sticky Bottom Bar for Mobile */}
        <div className="product-detail-sticky-bottom">
          <div className="product-detail-sticky-content">
            <div className="product-detail-sticky-price">
              <span className="product-detail-sticky-price-label">
                Total Price
              </span>
              <span className="product-detail-sticky-price-value">
                ₹{getCalculatedPrice(product, size, quantity)}
              </span>
            </div>
            <button
              className="product-detail-sticky-btn"
              onClick={handleAddToCart}
              disabled={addingToCart}
            >
              <AddShoppingCart />
              {addingToCart ? "Adding..." : "Add to Cart"}
            </button>
          </div>
        </div>
      </div>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={4000}
        onClose={handleCloseSnackbar}
        anchorOrigin={{ vertical: "top", horizontal: "center" }}
      >
        <Alert
          onClose={handleCloseSnackbar}
          severity={snackbar.severity}
          variant="filled"
          sx={{ width: "100%" }}
        >
          {snackbar.message}
        </Alert>
      </Snackbar>
    </div>
  );
};

export default ProductDetails;
