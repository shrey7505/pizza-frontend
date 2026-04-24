import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import {
  Rating,
  CircularProgress,
} from "@mui/material";
import {
  AddShoppingCart,
  ArrowBack,
  Remove,
  Add,
  LocalShipping,
  Security,
  SupportAgent,
  LocalPizza,
  FavoriteBorder,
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
      alert(`${product.name} added to cart!`);
    } else {
      alert(result.message || "Error adding to cart");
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
        <button
          className="product-detail-back-btn"
          onClick={() => navigate("/menu")}
        >
          Back to Menu
        </button>
      </div>
    );
  }

  return (
    <div className="product-detail-container">
      <div className="product-detail-bg-circle-1"></div>
      <div className="product-detail-bg-circle-2"></div>

      <div className="product-detail-main">
        {/* Back Button */}
        <button
          className="product-detail-back-button"
          onClick={() => navigate("/menu")}
        >
          <ArrowBack />
          Back to Menu
        </button>

        {/* Unified Product Card */}
        <div className="product-detail-card">
          <div className="product-detail-row">
            {/* Product Image Section - Left Side */}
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

            {/* Product Info Section - Right Side */}
            <div className="product-detail-content">
              <h1 className="product-detail-title">{product.name}</h1>

              {/* Rating */}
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

              <p className="product-detail-description">
                {product.description ||
                  "Delicious pizza made with fresh ingredients"}
              </p>

              <div className="product-detail-price">
                ₹{getCalculatedPrice(product, size, quantity)}
              </div>

              <div className="product-detail-divider"></div>

              {/* Quantity Selector */}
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

              {/* Size Selection */}
              {hasSizeOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Select Size</span>
                  <div className="product-detail-option-buttons">
                    {product.sizes.map((sizeOption) => (
                      <button
                        key={sizeOption.name}
                        className={`product-detail-option-btn ${size === sizeOption.name ? "active" : ""}`}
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

              {/* Fixed Size Indicator */}
              {!hasSizeOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Size</span>
                  <div className="product-detail-option-buttons">
                    <div className="product-detail-fixed-chip">Standard Size</div>
                  </div>
                </div>
              )}

              {/* Crust Selection */}
              {hasCrustOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Select Crust</span>
                  <div className="product-detail-option-buttons">
                    {product.crusts.map((crustOption) => (
                      <button
                        key={crustOption}
                        className={`product-detail-option-btn ${crust === crustOption ? "active" : ""}`}
                        onClick={() => setCrust(crustOption)}
                      >
                        {crustOption.charAt(0).toUpperCase() +
                          crustOption.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Fixed Crust Indicator */}
              {!hasCrustOptions(product) && (
                <div className="product-detail-option">
                  <span className="product-detail-label">Crust</span>
                  <div className="product-detail-option-buttons">
                    <div className="product-detail-fixed-chip">Regular Crust</div>
                  </div>
                </div>
              )}

              {/* Simple Item Message */}
              {!hasSizeOptions(product) && !hasCrustOptions(product) && (
                <div className="product-detail-simple-message">
                  <p>Add this item to your cart</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="product-detail-actions">
                <button
                  className="product-detail-add-btn"
                  onClick={handleAddToCart}
                  disabled={addingToCart}
                >
                  <AddShoppingCart />
                  {addingToCart
                    ? "Adding..."
                    : `Add to Cart • ₹${getCalculatedPrice(product, size, quantity)}`}
                </button>
                
              </div>

              {/* Features */}
              <div className="product-detail-features">
                <div className="product-detail-feature">
                  <LocalShipping className="product-detail-feature-icon" />
                  <span>Free Delivery</span>
                </div>
                <div className="product-detail-feature">
                  <Security className="product-detail-feature-icon" />
                  <span>Secure Payment</span>
                </div>
                <div className="product-detail-feature">
                  <SupportAgent className="product-detail-feature-icon" />
                  <span>24/7 Support</span>
                </div>
              </div>
            </div>
          </div>

          {/* Product Details Bottom Section */}
          <div className="product-detail-details-section">
            <h3 className="product-detail-details-title">Product Details</h3>
            <div className="product-detail-details-grid">
              <div className="product-detail-detail-item">
                <span className="product-detail-detail-label">Product Name</span>
                <span className="product-detail-detail-value">{product.name}</span>
              </div>
              <div className="product-detail-detail-item">
                <span className="product-detail-detail-label">Category</span>
                <span className="product-detail-detail-value">
                  {product.category?.name || "Pizza"}
                </span>
              </div>
              <div className="product-detail-detail-item">
                <span className="product-detail-detail-label">Price</span>
                <span className="product-detail-detail-value">₹{product.price}</span>
              </div>
              <div className="product-detail-detail-item">
                <span className="product-detail-detail-label">Delivery Time</span>
                <span className="product-detail-detail-value">30-45 min</span>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section */}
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
      </div>
    </div>
  );
};

export default ProductDetails;