import { useEffect, useState } from "react";
import axios from "axios";
import "./css/Menu.css";
import { Rating, CircularProgress } from "@mui/material";
import {
  AddShoppingCart,
  Close,
  Remove,
  Add,
  FilterList,
} from "@mui/icons-material";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import SearchFilter from "../components/SearchFilter";
import API_URL from "../config/api";

/* ── Category icon map ─────────────────────────────────────── */
const CATEGORY_ICONS = {
  pizza: "🍕",
  burger: "🍔",
  pasta: "🍝",
  salad: "🥗",
  biryani: "🍛",
  sandwich: "🥪",
  noodles: "🍜",
  dessert: "🍰",
  drinks: "🥤",
  soup: "🍲",
  sushi: "🍣",
  tacos: "🌮",
  chicken: "🍗",
  seafood: "🦐",
  veg: "🥦",
  breakfast: "🍳",
  snacks: "🍟",
  default: "🍽️",
};
function getCategoryIcon(name = "") {
  const lower = name.toLowerCase();
  for (const key of Object.keys(CATEGORY_ICONS)) {
    if (lower.includes(key)) return CATEGORY_ICONS[key];
  }
  return CATEGORY_ICONS.default;
}

/* ── Floating background food icons ───────────────────────── */
const FOOD_ICONS = [
  "🍕",
  "🍔",
  "🍜",
  "🥗",
  "🍛",
  "🥤",
  "🍰",
  "🍟",
  "🌮",
  "🍣",
  "🥪",
  "🍲",
  "🍗",
  "🥦",
  "🍳",
];
const floatingIcons = FOOD_ICONS.map((icon, i) => ({
  icon,
  left: `${(i * 6.5 + 3) % 100}%`,
  animDuration: `${12 + ((i * 3) % 12)}s`,
  animDelay: `${(i * 2.3) % 10}s`,
  size: `${22 + ((i * 7) % 18)}px`,
}));

/* ─────────────────────────────────────────────────────────── */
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

  /* cart modal */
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

  /* helpers */
  const getProductRating = (p) =>
    p.averageRating && p.averageRating > 0 ? p.averageRating : 0;
  const getReviewCount = (p) =>
    p.totalReviews && p.totalReviews > 0 ? p.totalReviews : 0;
  const hasSizeOptions = (p) =>
    p.sizes && Array.isArray(p.sizes) && p.sizes.length > 0;
  const hasCrustOptions = (p) =>
    p.crusts && Array.isArray(p.crusts) && p.crusts.length > 0;

  const getCalculatedPrice = (product, selectedSize, qty) => {
    let base = product.price;
    if (hasSizeOptions(product)) {
      const s = product.sizes.find((x) => x.name === selectedSize);
      if (s) base = s.price;
    }
    return base * qty;
  };

  /* fetch categories */
  useEffect(() => {
    axios
      .get(`${API_URL}/categories`)
      .then((res) => setCategories(res.data))
      .catch((err) => console.error(err));
  }, []);

  /* fetch products */
  useEffect(() => {
    setLoading(true);
    axios
      .get(`${API_URL}/products`)
      .then((res) => {
        const data = res.data.data || res.data;
        setProducts(data);
        setFilteredProducts(data);
        if (data.length > 0) {
          const prices = data.map((p) => p.price);
          const min = Math.min(...prices),
            max = Math.max(...prices);
          setPriceRange({ min, max });
          setFilters((prev) => ({ ...prev, minPrice: min, maxPrice: max }));
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  /* filter / sort */
  useEffect(() => {
    let result = [...products];
    if (filters.search) {
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(filters.search.toLowerCase()) ||
          p.description?.toLowerCase().includes(filters.search.toLowerCase()),
      );
    }
    if (filters.category)
      result = result.filter((p) => p.category?._id === filters.category);
    result = result.filter(
      (p) => p.price >= filters.minPrice && p.price <= filters.maxPrice,
    );
    if (filters.minRating)
      result = result.filter((p) => getProductRating(p) >= filters.minRating);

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
      return filters.sortOrder === "asc"
        ? aVal > bVal
          ? 1
          : -1
        : aVal < bVal
          ? 1
          : -1;
    });
    setFilteredProducts(result);
  }, [filters, products]);

  /* handlers */
  const handleSearch = (term) =>
    setFilters((prev) => ({ ...prev, search: term }));
  const handleSuggestionClick = (product) =>
    navigate(`/product/${product._id}`);
  const handleApplyFilters = (newFilters) => setFilters(newFilters);

  /* open add-to-cart modal */
  const openModal = (e, item) => {
    e.stopPropagation();
    setSelectedProduct(item);
    setQuantity(1);
    if (hasSizeOptions(item)) setSize(item.sizes[0].name);
    if (hasCrustOptions(item)) setCrust(item.crusts[0]);
  };

  /* close modal when clicking backdrop */
  const handleBackdropClick = (e) => {
    if (e.target === e.currentTarget) setSelectedProduct(null);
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
    const finalSize = hasSizeOptions(selectedProduct) ? size : "regular";
    const finalCrust = hasCrustOptions(selectedProduct) ? crust : "none";
    const result = await addToCart(
      selectedProduct._id,
      quantity,
      finalSize,
      finalCrust,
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

  const getActiveFilterCount = () => {
    let count = 0;
    if (filters.category) count++;
    if (filters.minPrice > priceRange.min || filters.maxPrice < priceRange.max)
      count++;
    if (filters.sortBy !== "createdAt") count++;
    if (filters.minRating) count++;
    return count;
  };

  /* ── Loading ── */
  if (loading) {
    return (
      <div className="menu-loading-container">
        <CircularProgress style={{ color: "#a72703" }} />
        <div className="menu-loading-text">Loading delicious items...</div>
      </div>
    );
  }

  /* ── Render ── */
  return (
    <div className="menu-container">
      {/* Floating food icons background */}
      <div className="menu-food-icons-bg" aria-hidden="true">
        {floatingIcons.map((item, i) => (
          <span
            key={i}
            className="menu-food-icon-float"
            style={{
              left: item.left,
              fontSize: item.size,
              animationDuration: item.animDuration,
              animationDelay: item.animDelay,
            }}
          >
            {item.icon}
          </span>
        ))}
      </div>

      <div className="menu-bg-circle-1" aria-hidden="true" />
      <div className="menu-bg-circle-2" aria-hidden="true" />

      <div className="menu-main-container">
        {/* ── Search + Filter ── */}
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

        {/* ── Category Chips ── */}
        <div className="menu-category-container">
          <button
            className={`menu-category-chip ${!filters.category ? "menu-category-chip-active" : "menu-category-chip-inactive"}`}
            onClick={() => setFilters({ ...filters, category: "" })}
          >
            <span className="menu-category-icon">🍽️</span>All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              className={`menu-category-chip ${filters.category === cat._id ? "menu-category-chip-active" : "menu-category-chip-inactive"}`}
              onClick={() => setFilters({ ...filters, category: cat._id })}
            >
              <span className="menu-category-icon">
                {getCategoryIcon(cat.name)}
              </span>
              {cat.name}
            </button>
          ))}
        </div>

        <div className="menu-results-count">
          Showing {filteredProducts.length} of {products.length} items
        </div>

        {/* ── Products Grid ── */}
        {filteredProducts.length === 0 ? (
          <div className="menu-empty-state">
            <h6>No products found</h6>
            <p>Try adjusting your search or filter criteria</p>
          </div>
        ) : (
          <div className="menu-products-grid">
            {filteredProducts.map((item, index) => (
              <div
                className="menu-product-card"
                key={item._id}
                style={{ animationDelay: `${index * 0.05}s` }}
                onClick={() => navigate(`/product/${item._id}`)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) =>
                  e.key === "Enter" && navigate(`/product/${item._id}`)
                }
              >
                {getReviewCount(item) > 50 && (
                  <span className="menu-popular-badge">🔥 Popular</span>
                )}

                {/* Floating circular image */}
                <div className="menu-product-image-container">
                  <img
                    className="menu-product-image"
                    src={
                      item.image ||
                      "https://via.placeholder.com/300x300?text=Food"
                    }
                    alt={item.name}
                    loading="lazy"
                  />
                  <div className="menu-product-image-overlay" />
                  <div className="menu-product-price-pill">₹{item.price}</div>
                </div>

                {/* Card body */}
                <div className="menu-product-content">
                  <div className="menu-product-category">
                    {item.category?.name || "Popular Item"}
                  </div>
                  <h6 className="menu-product-name">{item.name}</h6>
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
                </div>

                {/* Add button */}
                <div className="menu-product-actions">
                  <button
                    className="menu-add-button"
                    onClick={(e) => openModal(e, item)}
                  >
                    <AddShoppingCart className="menu-button-icon" />
                    Add to Cart
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Customization Modal — Centered ── */}
      {selectedProduct && (
        <div
          className={`menu-modal menu-modal-open`}
          onClick={handleBackdropClick}
        >
          <div className="menu-modal-wrapper">
            <button
              className="menu-modal-close-btn"
              onClick={() => setSelectedProduct(null)}
            >
              <Close style={{ fontSize: 18 }} />
            </button>

            <div className="menu-modal-content-single">
              <h2 className="menu-modal-product-name">
                {selectedProduct.name}
              </h2>

              {/* Price row */}
              <div className="menu-modal-prices">
                <div className="menu-modal-base-price">
                  <span className="menu-price-label">Base price</span>
                  <span className="menu-price-amount">
                    ₹{selectedProduct.price}
                  </span>
                </div>
                <div className="menu-modal-total-price">
                  ₹{getCalculatedPrice(selectedProduct, size, quantity)}
                </div>
              </div>

              {/* Quantity */}
              <div className="menu-modal-quantity">
                <span className="menu-quantity-text">Quantity</span>
                <div className="menu-quantity-selector">
                  <button
                    className="menu-qty-btn"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  >
                    <Remove style={{ fontSize: 18 }} />
                  </button>
                  <span className="menu-qty-value">{quantity}</span>
                  <button
                    className="menu-qty-btn"
                    onClick={() => setQuantity(quantity + 1)}
                  >
                    <Add style={{ fontSize: 18 }} />
                  </button>
                </div>
              </div>

              {/* Size */}
              {hasSizeOptions(selectedProduct) && (
                <div className="menu-modal-option">
                  <span className="menu-option-label">Select Size</span>
                  <div className="menu-option-buttons">
                    {selectedProduct.sizes.map((s) => (
                      <button
                        key={s.name}
                        className={`menu-option-btn ${size === s.name ? "active" : ""}`}
                        onClick={() => setSize(s.name)}
                      >
                        {s.name}
                        <span className="menu-option-price">₹{s.price}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Crust */}
              {hasCrustOptions(selectedProduct) && (
                <div className="menu-modal-option">
                  <span className="menu-option-label">Select Crust</span>
                  <div className="menu-option-buttons">
                    {selectedProduct.crusts.map((c) => (
                      <button
                        key={c}
                        className={`menu-option-btn ${crust === c ? "active" : ""}`}
                        onClick={() => setCrust(c)}
                      >
                        {c.charAt(0).toUpperCase() + c.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Simple message */}
              {!hasSizeOptions(selectedProduct) &&
                !hasCrustOptions(selectedProduct) && (
                  <div className="menu-modal-simple-message">
                    ✨ Add this delicious item to your cart ✨
                  </div>
                )}

              {/* Actions */}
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
                  <AddShoppingCart style={{ fontSize: 18 }} />
                  {addingToCart
                    ? "Adding..."
                    : `Add • ₹${getCalculatedPrice(selectedProduct, size, quantity)}`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Filter Drawer ── */}
      <SearchFilter
        open={filterOpen}
        onClose={() => setFilterOpen(false)}
        onApply={handleApplyFilters}
        filters={filters}
        setFilters={setFilters}
        categories={categories}
        priceRange={priceRange}
      />

      {/* ── Snackbar ── */}
      <div
        className={`menu-snackbar ${snackbar.open ? "menu-snackbar-open" : ""}`}
      >
        <div
          className={`menu-snackbar-content menu-snackbar-${snackbar.severity}`}
        >
          {snackbar.message}
          <button
            className="menu-snackbar-close"
            onClick={() => setSnackbar({ ...snackbar, open: false })}
          >
            ×
          </button>
        </div>
      </div>
    </div>
  );
}

export default Menu;
