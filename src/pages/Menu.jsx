import { useEffect, useState } from "react";
import axios from "axios";
import "./css/Menu.css";
import {
  Container,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  CardMedia,
  Box,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  RadioGroup,
  FormControlLabel,
  Radio,
  FormControl,
  FormLabel,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Snackbar,
  Paper,
  Rating,
} from "@mui/material";
import {
  AddShoppingCart,
  Close,
  Remove,
  Add,
  Visibility,
  FilterList,
} from "@mui/icons-material";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import SearchFilter from "../components/SearchFilter";
import API_URL from "../config/api"; // Import API_URL from config

function Menu() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    category: "",
    minPrice: 0,
    maxPrice: 1000,
    sortBy: "createdAt",
    sortOrder: "desc",
    minRating: null,
  });
  const [priceRange, setPriceRange] = useState({ min: 0, max: 1000 });

  // Cart modal state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [size, setSize] = useState("medium");
  const [crust, setCrust] = useState("thick");
  const [addingToCart, setAddingToCart] = useState(false);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();

  // Helper function to get rating
  const getProductRating = (product) => {
    return product.averageRating && product.averageRating > 0
      ? product.averageRating
      : 0;
  };

  // Helper function to get review count
  const getReviewCount = (product) => {
    return product.totalReviews && product.totalReviews > 0
      ? product.totalReviews
      : 0;
  };

  // fetch categories
  useEffect(() => {
    axios
      .get(`${API_URL}/categories`)
      .then((res) => setCategories(res.data))
      .catch((err) => console.error("Error fetching categories:", err));
  }, []);

  // fetch products
  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_URL}/products`)
      .then((res) => {
        const productsData = res.data.data || res.data;

        console.log(
          "Products loaded:",
          productsData.map((p) => ({
            name: p.name,
            rating: p.averageRating,
            reviews: p.totalReviews,
          })),
        );

        setProducts(productsData);
        setFilteredProducts(productsData);

        if (productsData.length > 0) {
          const prices = productsData.map((p) => p.price);
          const min = Math.min(...prices);
          const max = Math.max(...prices);
          setPriceRange({ min, max });
          setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max }));
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching products:", err);
        setLoading(false);
      });
  }, []);

  // Apply filters and search
  useEffect(() => {
    let result = [...products];

    // Filter by search term
    if (filters.search) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          p.description?.toLowerCase().includes(filters.search.toLowerCase()),
      );
    }

    // Filter by category
    if (filters.category) {
      result = result.filter((p) => p.category?._id === filters.category);
    }

    // Filter by price range
    result = result.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice,
    );

    // Filter by rating
    if (filters.minRating) {
      result = result.filter((p) => getProductRating(p) >= filters.minRating);
    }

    // Sort products
    result.sort((a, b) => {
      let aVal, bVal;
      switch (filters.sortBy) {
        case "price":
          aVal = a.price;
          bVal = b.price;
          break;
        case "name":
          aVal = a.name;
          bVal = b.name;
          break;
        case "rating":
          aVal = getProductRating(a);
          bVal = getProductRating(b);
          break;
        default:
          aVal = new Date(a.createdAt);
          bVal = new Date(b.createdAt);
      }
      if (filters.sortOrder === "asc") {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });

    setFilteredProducts(result);
  }, [filters, products]);

  const handleSearch = (term) => {
    setFilters((prev) => ({ ...prev, search: term }));
  };

  const handleSuggestionClick = (product) => {
    navigate(`/product/${product._id}`);
  };

  const handleApplyFilters = (newFilters) => {
    setFilters(newFilters);
  };

  const hasSizeOptions = (product) => {
    return (
      product.sizes && Array.isArray(product.sizes) && product.sizes.length > 0
    );
  };

  const hasCrustOptions = (product) => {
    return (
      product.crusts &&
      Array.isArray(product.crusts) &&
      product.crusts.length > 0
    );
  };

  const getCalculatedPrice = (product, selectedSize, selectedQuantity) => {
    let basePrice = product.price;
    if (hasSizeOptions(product)) {
      const sizeOption = product.sizes.find((s) => s.name === selectedSize);
      if (sizeOption) {
        basePrice = sizeOption.price;
      }
    }
    return basePrice * selectedQuantity;
  };

  const handleAddToCart = async () => {
    if (!user) {
      setSnackbar({
        open: true,
        message: "Please login to add items to cart",
        severity: "warning",
      });
      setTimeout(() => navigate("/login"), 1500);
      return;
    }

    setAddingToCart(true);

    let finalSize = null;
    let finalCrust = null;

    if (hasSizeOptions(selectedProduct)) {
      finalSize = size;
    }
    if (hasCrustOptions(selectedProduct)) {
      finalCrust = crust;
    }

    const result = await addToCart(
      selectedProduct._id,
      quantity,
      finalSize || "regular",
      finalCrust || "none",
    );

    if (result.success) {
      setSnackbar({
        open: true,
        message: `${selectedProduct.name} added to cart!`,
        severity: "success",
      });
      setSelectedProduct(null);
      setQuantity(1);
      setSize("medium");
      setCrust("thick");
    } else {
      setSnackbar({
        open: true,
        message: result.message || "Error adding to cart",
        severity: "error",
      });
    }
    setAddingToCart(false);
  };

  const handleViewDetails = (product) => {
    navigate(`/product/${product._id}`);
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.category) count++;
    if (filters.minPrice > priceRange.min || filters.maxPrice < priceRange.max)
      count++;
    if (filters.sortBy !== "createdAt") count++;
    if (filters.minRating) count++;
    return count;
  };

  if (loading) {
    return (
      <div className="menu-loading-container">
        <CircularProgress />
        <div className="menu-loading-text">Loading delicious items...</div>
      </div>
    );
  }

  return (
    <div className="menu-container">
      {/* Animated Background Circles */}
      <div className="menu-bg-circle-1"></div>
      <div className="menu-bg-circle-2"></div>

      <div className="menu-main-container">
        {/* Search and Filter Bar */}
        <div className="menu-search-paper">
          <div className="menu-search-wrapper">
            <SearchBar
              onSearch={handleSearch}
              onSuggestionClick={handleSuggestionClick}
            />
          </div>
          <button
            className="menu-filter-button"
            onClick={() => setFilterOpen(true)}
          >
            <FilterList className="menu-filter-icon" />
            Filters
            {getActiveFilterCount() > 0 && (
              <span className="menu-filter-badge">
                {getActiveFilterCount()}
              </span>
            )}
          </button>
        </div>

        {/* Category Filter Chips */}
        <div className="menu-category-container">
          <button
            className={`menu-category-chip ${!filters.category ? "menu-category-chip-active" : "menu-category-chip-inactive"}`}
            onClick={() => setFilters({ ...filters, category: "" })}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              className={`menu-category-chip ${filters.category === cat._id ? "menu-category-chip-active" : "menu-category-chip-inactive"}`}
              onClick={() => setFilters({ ...filters, category: cat._id })}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Results Count */}
        <div className="menu-results-count">
          Showing {filteredProducts.length} of {products.length} items
        </div>

        {/* PRODUCTS GRID with Rating Display */}
        {filteredProducts.length === 0 ? (
  <div className="menu-empty-state">
    <h6>No products found</h6>
    <p>Try adjusting your search or filter criteria</p>
  </div>
) : (
  <div className="menu-products-grid">
    {filteredProducts.map((item, index) => (
      <div className="menu-product-card" key={item._id} style={{ animationDelay: `${index * 0.05}s` }}>
        {/* Popular Badge */}
        {getReviewCount(item) > 50 && (
          <span className="menu-popular-badge">🔥 Popular</span>
        )}

        {/* Image Container with Overlay and Price Pill */}
        <div className="menu-product-image-container">
          <img
            className="menu-product-image"
            src={
              item.image ||
              "https://via.placeholder.com/300x200?text=Pizza"
            }
            alt={item.name}
          />
          <div className="menu-product-image-overlay"></div>
          <div className="menu-product-price-pill">
            ₹{item.price}
          </div>
        </div>

        <div className="menu-product-content">
          {/* Category Label - Add this */}
          <div className="menu-product-category">
            {item.category?.name || "Popular Item"}
          </div>
          
          <h6 className="menu-product-name">{item.name}</h6>

          {/* RATING DISPLAY */}
          <div className="menu-rating-container">
            <Rating
              value={getProductRating(item)}
              precision={0.5}
              size="small"
              readOnly
              className="menu-rating-stars"
            />
            <span className="menu-rating-count">
              ({getReviewCount(item)}{" "}
              {getReviewCount(item) === 1 ? "review" : "reviews"})
            </span>
          </div>

          <p className="menu-product-description">
            {item.description || "Delicious item from our menu"}
          </p>

          {/* Remove the old price display since price is now on image */}
          {/* <div className="menu-product-price">₹{item.price}</div> */}

          <div className="menu-product-actions">
            <button
              className="menu-view-button"
              onClick={() => handleViewDetails(item)}
            >
              <Visibility className="menu-button-icon" />
              View
            </button>
            <button
              className="menu-add-button"
              onClick={() => {
                setSelectedProduct(item);
                setQuantity(1);
                if (hasSizeOptions(item) && item.sizes.length > 0) {
                  setSize(item.sizes[0].name);
                }
                if (hasCrustOptions(item) && item.crusts.length > 0) {
                  setCrust(item.crusts[0]);
                }
              }}
            >
              <AddShoppingCart className="menu-button-icon" />
              Add
            </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Customization Modal */}
      {/* Customization Modal */}
<div
  className={`menu-modal ${!!selectedProduct ? "menu-modal-open" : "menu-modal-closed"}`}
>
  {selectedProduct && (
    <div className="menu-modal-wrapper">
      {/* Close Button */}
      <button
        className="menu-modal-close-btn"
        onClick={() => setSelectedProduct(null)}
      >
        <Close />
      </button>

      {/* Modal Content - Single Column */}
      <div className="menu-modal-content-single">
        <h2 className="menu-modal-product-name">{selectedProduct.name}</h2>
        
        {/* Price Section */}
        <div className="menu-modal-prices">
          <div className="menu-modal-base-price">
            <span className="menu-price-label">Base price:</span>
            <span className="menu-price-amount">₹{selectedProduct.price}</span>
          </div>
          <div className="menu-modal-total-price">
            Total: ₹{getCalculatedPrice(selectedProduct, size, quantity)}
          </div>
        </div>

        {/* Quantity Section */}
        <div className="menu-modal-quantity">
          <span className="menu-quantity-text">Quantity</span>
          <div className="menu-quantity-selector">
            <button
              className="menu-qty-btn"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
            >
              <Remove />
            </button>
            <span className="menu-qty-value">{quantity}</span>
            <button
              className="menu-qty-btn"
              onClick={() => setQuantity(quantity + 1)}
            >
              <Add />
            </button>
          </div>
        </div>

        {/* Size Options */}
        {hasSizeOptions(selectedProduct) && (
          <div className="menu-modal-option">
            <span className="menu-option-label">Select Size</span>
            <div className="menu-option-buttons">
              {selectedProduct.sizes.map((sizeOption) => (
                <button
                  key={sizeOption.name}
                  className={`menu-option-btn ${size === sizeOption.name ? "active" : ""}`}
                  onClick={() => setSize(sizeOption.name)}
                >
                  {sizeOption.name}
                  <span className="menu-option-price">₹{sizeOption.price}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Crust Options */}
        {hasCrustOptions(selectedProduct) && (
          <div className="menu-modal-option">
            <span className="menu-option-label">Select Crust</span>
            <div className="menu-option-buttons">
              {selectedProduct.crusts.map((crustOption) => (
                <button
                  key={crustOption}
                  className={`menu-option-btn ${crust === crustOption ? "active" : ""}`}
                  onClick={() => setCrust(crustOption)}
                >
                  {crustOption.charAt(0).toUpperCase() + crustOption.slice(1)}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Simple Item Message */}
        {!hasSizeOptions(selectedProduct) && !hasCrustOptions(selectedProduct) && (
          <div className="menu-modal-simple-message">
            <p>✨ Add this delicious item to your cart ✨</p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="menu-modal-actions">
          <button
            className="menu-modal-cancel"
            onClick={() => setSelectedProduct(null)}
          >
            Cancel
          </button>
          <button
            className="menu-modal-add"
            onClick={handleAddToCart}
            disabled={addingToCart}
          >
            {addingToCart ? "Adding..." : `Add to Cart • ₹${getCalculatedPrice(selectedProduct, size, quantity)}`}
          </button>
        </div>
      </div>
    </div>
  )}
</div>

      {/* SearchFilter Drawer */}
      <SearchFilter
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={handleApplyFilters}
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        priceRange={priceRange}
      />

      {/* Snackbar */}
      <div
        className={`menu-snackbar ${snackbar.open ? "menu-snackbar-open" : ""}`}
      >
        <div
          className={`menu-snackbar-content menu-snackbar-${snackbar.severity}`}
        >
          {snackbar.message}
          <button className="menu-snackbar-close" onClick={handleCloseSnackbar}>
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export default Menu;
