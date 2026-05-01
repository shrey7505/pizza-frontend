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
  FavoriteBorder,
  Favorite,
  CheckCircle,
} from "@mui/icons-material";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";
import SearchFilter from "../components/SearchFilter";
import API_URL from "../config/api";

/* ── Category icon map ──────────────────────────────────────── */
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

/* ── Category badge color per category ─────────────────────── */
const CATEGORY_BADGE_COLORS = {
  pizza: {
    bg: "linear-gradient(135deg,#e03d15,#f97316)",
    shadow: "rgba(224,61,21,0.4)",
  },
  burger: {
    bg: "linear-gradient(135deg,#92400e,#d97706)",
    shadow: "rgba(146,64,14,0.4)",
  },
  biryani: {
    bg: "linear-gradient(135deg,#065f46,#059669)",
    shadow: "rgba(6,95,70,0.4)",
  },
  pasta: {
    bg: "linear-gradient(135deg,#7c3aed,#a855f7)",
    shadow: "rgba(124,58,237,0.4)",
  },
  salad: {
    bg: "linear-gradient(135deg,#15803d,#22c55e)",
    shadow: "rgba(21,128,61,0.4)",
  },
  dessert: {
    bg: "linear-gradient(135deg,#be185d,#ec4899)",
    shadow: "rgba(190,24,93,0.4)",
  },
  drinks: {
    bg: "linear-gradient(135deg,#0369a1,#38bdf8)",
    shadow: "rgba(3,105,161,0.4)",
  },
  default: {
    bg: "linear-gradient(135deg,#7c3aed,#a855f7)",
    shadow: "rgba(124,58,237,0.4)",
  },
};
function getCategoryBadgeStyle(name = "") {
  const lower = name.toLowerCase();
  for (const key of Object.keys(CATEGORY_BADGE_COLORS)) {
    if (lower.includes(key)) return CATEGORY_BADGE_COLORS[key];
  }
  return CATEGORY_BADGE_COLORS.default;
}

/* ── Trust badge config ─────────────────────────────────────── */
const TRUST_BADGES = {
  pizza: [
    { icon: "🧀", label: "Extra Cheesy" },
    { icon: "🌿", label: "100% Fresh" },
    { icon: "🔥", label: "Oven Baked" },
  ],
  burger: [
    { icon: "🥩", label: "Juicy Patty" },
    { icon: "🌿", label: "Farm Fresh" },
    { icon: "⚡", label: "Quick Made" },
  ],
  biryani: [
    { icon: "🌶️", label: "Spiced Right" },
    { icon: "🍚", label: "Aged Basmati" },
    { icon: "👨‍🍳", label: "Chef Special" },
  ],
  default: [
    { icon: "🌿", label: "Fresh Made" },
    { icon: "⭐", label: "Top Rated" },
    { icon: "🚀", label: "Fast Served" },
  ],
};
function getTrustBadges(categoryName = "") {
  const lower = categoryName.toLowerCase();
  for (const key of Object.keys(TRUST_BADGES)) {
    if (lower.includes(key)) return TRUST_BADGES[key];
  }
  return TRUST_BADGES.default;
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

/* ── Taglines ──────────────────────────────────────────────── */
function getTagline(item) {
  const cat = (item.category?.name || "").toLowerCase();
  if (cat.includes("pizza")) return "Loaded with Freshness";
  if (cat.includes("burger")) return "Grilled to Perfection";
  if (cat.includes("biryani")) return "Aromatic & Flavorful";
  if (cat.includes("pasta")) return "Al Dente Every Time";
  if (cat.includes("dessert")) return "Sweetness Overload";
  if (cat.includes("drinks")) return "Refreshingly Cold";
  return "Made with Love";
}

/* ─────────────────────────────────────────────────────────── */
function Menu() {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterOpen, setFilterOpen] = useState(false);
  const [wishlist, setWishlist] = useState({});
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
  const [selectedToppings, setSelectedToppings] = useState([]);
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
  const hasSizeOptions = (p) => p.hasSizes && p.sizes && p.sizes.length > 0;
  const hasCrustOptions = (p) => p.hasCrusts && p.crusts && p.crusts.length > 0;
  const hasToppingOptions = (p) =>
    p.hasToppings && p.availableToppings && p.availableToppings.length > 0;

  const getCalculatedPrice = (
    product,
    selectedSize,
    selectedCrust,
    toppings,
    qty,
  ) => {
    let base = product.price || 0;

    // Add size price
    if (hasSizeOptions(product) && selectedSize) {
      const sizeObj = product.sizes.find((x) => x.name === selectedSize);
      if (sizeObj) base = sizeObj.price;
    }

    // Add crust extra price
    let crustPrice = 0;
    if (hasCrustOptions(product) && selectedCrust) {
      const crustObj = product.crusts.find((c) => c.name === selectedCrust);
      if (crustObj && crustObj.price) crustPrice = crustObj.price;
    }

    // Add toppings prices
    let toppingsPrice = 0;
    if (hasToppingOptions(product) && toppings.length > 0) {
      toppings.forEach((topping) => {
        toppingsPrice += topping.price;
      });
    }

    return (base + crustPrice + toppingsPrice) * qty;
  };

  const toggleWishlist = (e, id) => {
    e.stopPropagation();
    setWishlist((prev) => ({ ...prev, [id]: !prev[id] }));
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

  const openModal = (e, item) => {
    e.stopPropagation();
    setSelectedProduct(item);
    setQuantity(1);
    if (hasSizeOptions(item) && item.sizes.length > 0)
      setSize(item.sizes[0].name);
    if (hasCrustOptions(item) && item.crusts.length > 0)
      setCrust(item.crusts[0].name);
    setSelectedToppings([]);
  };

  const handleToppingToggle = (topping) => {
    const maxToppings = selectedProduct?.maxToppings || 5;
    if (selectedToppings.find((t) => t._id === topping._id)) {
      setSelectedToppings(
        selectedToppings.filter((t) => t._id !== topping._id),
      );
    } else {
      if (selectedToppings.length < maxToppings) {
        setSelectedToppings([...selectedToppings, topping]);
      } else {
        setSnackbar({
          open: true,
          message: `Maximum ${maxToppings} toppings allowed`,
          severity: "warning",
        });
      }
    }
  };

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

    // Format toppings
    const toppingsToSend = selectedToppings.map((topping) => ({
      _id: topping._id,
      name: topping.displayName || topping.name,
      price: topping.price,
    }));

    const result = await addToCart(
      selectedProduct._id,
      quantity,
      finalSize,
      finalCrust,
      toppingsToSend, // 5th parameter
    );

    if (result.success) {
      setSnackbar({
        open: true,
        message: `${selectedProduct.name} added to cart!`,
        severity: "success",
      });
      setSelectedProduct(null);
      setQuantity(1);
      setSelectedToppings([]);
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
            {filteredProducts.map((item, index) => {
              const isBestSeller = getReviewCount(item) > 50;
              const isVeg =
                item.isVeg ||
                item.category?.name?.toLowerCase().includes("veg") ||
                item.category?.name?.toLowerCase().includes("salad");
              const trustBadges = getTrustBadges(item.category?.name || "");
              const tagline = getTagline(item);
              const sizeLabel =
                hasSizeOptions(item) && item.sizes[0]
                  ? item.sizes[0]?.name
                  : "Medium";
              const categoryName = item.category?.name || "";
              const badgeStyle = getCategoryBadgeStyle(categoryName);

              return (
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
                  {/* ── Best Seller Ribbon (top-left) ── */}
                  {isBestSeller && (
                    <div className="menu-card-ribbon">
                      <span className="menu-ribbon-text">
                        BEST
                        <br />
                        SELLER
                      </span>
                      <span className="menu-ribbon-star">★</span>
                    </div>
                  )}

                  {/* ── Category Badge (top-left, below ribbon) ── */}
                  {categoryName && (
                    <div
                      className="menu-card-category-badge"
                      style={{
                        background: badgeStyle.bg,
                        boxShadow: `0 2px 8px ${badgeStyle.shadow}`,
                        top: isBestSeller ? "72px" : "10px",
                      }}
                    >
                      {getCategoryIcon(categoryName)} {categoryName}
                    </div>
                  )}

                  {/* ── Wishlist Heart ── */}
                  <button
                    className="menu-card-wishlist"
                    onClick={(e) => toggleWishlist(e, item._id)}
                    aria-label="Add to wishlist"
                  >
                    {wishlist[item._id] ? (
                      <Favorite style={{ fontSize: 16, color: "#e03d15" }} />
                    ) : (
                      <FavoriteBorder
                        style={{ fontSize: 16, color: "#9ca3af" }}
                      />
                    )}
                  </button>

                  {/* ── Left side: Image + blob + price tag ── */}
                  <div className="menu-card-left">
                    {/* Decorative leaves */}
                    <span className="menu-card-leaf menu-card-leaf-1">🌿</span>
                    <span className="menu-card-leaf menu-card-leaf-2">🍃</span>

                    <div className="menu-card-image-wrap">
                      <div className="menu-card-image-blob" />
                      <img
                        className="menu-card-image"
                        src={
                          item.image ||
                          "https://via.placeholder.com/300x300?text=Food"
                        }
                        alt={item.name}
                        loading="lazy"
                      />
                    </div>

                    {/* Price tag */}
                    <div className="menu-card-price-tag">
                      <span className="menu-price-tag-only">ONLY</span>
                      <span className="menu-price-tag-amount">
                        ₹{item.price}
                      </span>
                      <span className="menu-price-tag-size">/ {sizeLabel}</span>
                    </div>
                  </div>

                  {/* ── Right side: Details ── */}
                  <div className="menu-card-right">
                    {/* Veg tag + rating */}
                    <div className="menu-card-top-row">
                      {isVeg && (
                        <span className="menu-card-veg-tag">
                          <span className="menu-veg-dot" />
                          VEG
                        </span>
                      )}
                      <div className="menu-card-rating-row">
                        <Rating
                          value={getProductRating(item)}
                          precision={0.5}
                          size="small"
                          readOnly
                          className="menu-rating-stars"
                        />
                        <span className="menu-rating-score">
                          {getProductRating(item).toFixed(1)}
                        </span>
                        <span className="menu-rating-count">
                          ({getReviewCount(item)})
                        </span>
                      </div>
                    </div>

                    {/* Name */}
                    <h2 className="menu-card-name">{item.name}</h2>

                    {/* Tagline */}
                    <p className="menu-card-tagline">{tagline}</p>

                    {/* Description */}
                    <p className="menu-card-desc">
                      {item.description ||
                        "Delicious item freshly prepared with the finest ingredients."}
                    </p>

                    {/* Trust badges */}
                    <div className="menu-card-trust-badges">
                      {trustBadges.map((badge, bi) => (
                        <div className="menu-trust-badge" key={bi}>
                          <div className="menu-trust-icon">{badge.icon}</div>
                          <span className="menu-trust-label">
                            {badge.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Actions */}
                    <div className="menu-card-actions">
                      <button
                        className="menu-card-add-btn"
                        onClick={(e) => openModal(e, item)}
                      >
                        <AddShoppingCart style={{ fontSize: 15 }} />
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ── Customization Modal with Toppings ── */}
      {selectedProduct && (
        <div
          className="menu-modal menu-modal-open"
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

              <div className="menu-modal-prices">
                <div className="menu-modal-base-price">
                  <span className="menu-price-label">Total Price</span>
                  <span className="menu-price-amount">
                    ₹
                    {getCalculatedPrice(
                      selectedProduct,
                      size,
                      crust,
                      selectedToppings,
                      quantity,
                    )}
                  </span>
                </div>
              </div>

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

              {hasCrustOptions(selectedProduct) && (
                <div className="menu-modal-option">
                  <span className="menu-option-label">Select Crust</span>
                  <div className="menu-option-buttons">
                    {selectedProduct.crusts.map((c) => (
                      <button
                        key={c.name}
                        className={`menu-option-btn ${crust === c.name ? "active" : ""}`}
                        onClick={() => setCrust(c.name)}
                      >
                        {c.name.charAt(0).toUpperCase() + c.name.slice(1)}
                        {c.price > 0 && (
                          <span className="menu-option-price">+₹{c.price}</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Toppings Selection */}
              {hasToppingOptions(selectedProduct) && (
                <div className="menu-modal-option">
                  <div className="menu-toppings-header">
                    <span className="menu-option-label">
                      Add Toppings (Max {selectedProduct.maxToppings || 5})
                    </span>
                    <span className="menu-toppings-hint">
                      {selectedToppings.length}/
                      {selectedProduct.maxToppings || 5} selected
                    </span>
                  </div>
                  <div className="menu-toppings-grid">
                    {selectedProduct.availableToppings.map((topping) => (
                      <button
                        key={topping._id}
                        className={`menu-topping-btn ${selectedToppings.find((t) => t._id === topping._id) ? "active" : ""}`}
                        onClick={() => handleToppingToggle(topping)}
                      >
                        <div className="menu-topping-info">
                          <span className="menu-topping-name">
                            {topping.displayName || topping.name}
                          </span>
                          <span className="menu-topping-price">
                            +₹{topping.price}
                          </span>
                        </div>
                        {selectedToppings.find(
                          (t) => t._id === topping._id,
                        ) && <CheckCircle className="menu-topping-check" />}
                      </button>
                    ))}
                  </div>
                  {selectedToppings.length > 0 && (
                    <div className="menu-selected-toppings">
                      <span className="menu-selected-label">Selected:</span>
                      <div className="menu-selected-toppings-list">
                        {selectedToppings.map((t) => (
                          <span key={t._id} className="menu-selected-topping">
                            {t.displayName || t.name} (+₹{t.price})
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!hasSizeOptions(selectedProduct) &&
                !hasCrustOptions(selectedProduct) &&
                !hasToppingOptions(selectedProduct) && (
                  <div className="menu-modal-simple-message">
                    ✨ Add this delicious item to your cart ✨
                  </div>
                )}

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
                    : `Add • ₹${getCalculatedPrice(selectedProduct, size, crust, selectedToppings, quantity)}`}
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
