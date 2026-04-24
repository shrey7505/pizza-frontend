import React, { useState, useEffect } from "react";
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Drawer,
  Button,
  Slider,
  Typography,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Badge,
  CircularProgress,
  Autocomplete,
  Rating,
  Radio,
  RadioGroup,
  FormControlLabel,
  FormLabel,
} from "@mui/material";
import {
  Search,
  FilterList,
  Close,
  ExpandMore,
  ClearAll,
  Star,
} from "@mui/icons-material";
import "./css/SearchFilter.css";

const SearchFilter = ({
  open,
  onClose,
  onApply,
  filters,
  setFilters,
  categories,
  priceRange,
}) => {
  const [localFilters, setLocalFilters] = useState(filters);
  const [priceValue, setPriceValue] = useState([
    priceRange.min,
    priceRange.max,
  ]);

  useEffect(() => {
    setLocalFilters(filters);
    setPriceValue([
      filters.minPrice || priceRange.min,
      filters.maxPrice || priceRange.max,
    ]);
  }, [filters, priceRange, open]);

  const handlePriceChange = (event, newValue) => {
    setPriceValue(newValue);
    setLocalFilters({
      ...localFilters,
      minPrice: newValue[0],
      maxPrice: newValue[1],
    });
  };

  const handleCategoryChange = (categoryId) => {
    setLocalFilters({
      ...localFilters,
      category: localFilters.category === categoryId ? "" : categoryId,
    });
  };

  const handleSortChange = (event) => {
    const [sortBy, sortOrder] = event.target.value.split("-");
    setLocalFilters({
      ...localFilters,
      sortBy,
      sortOrder: sortOrder || "asc",
    });
  };

  const handleRatingChange = (event) => {
    const value = event.target.value;
    setLocalFilters({
      ...localFilters,
      minRating: value === "any" ? null : parseInt(value),
    });
  };

  const handleClearAll = () => {
    setLocalFilters({
      search: "",
      category: "",
      minPrice: priceRange.min,
      maxPrice: priceRange.max,
      sortBy: "createdAt",
      sortOrder: "desc",
      minRating: null,
    });
    setPriceValue([priceRange.min, priceRange.max]);
  };

  const handleApply = () => {
    onApply(localFilters);
    onClose();
  };

  const activeFiltersCount = () => {
    let count = 0;
    if (localFilters.category) count++;
    if (
      localFilters.minPrice > priceRange.min ||
      localFilters.maxPrice < priceRange.max
    )
      count++;
    if (localFilters.sortBy !== "createdAt") count++;
    if (localFilters.minRating) count++;
    return count;
  };

  const getRatingDisplay = (rating) => {
    if (rating === 4) return "4★ & above";
    if (rating === 3) return "3★ & above";
    if (rating === 2) return "2★ & above";
    return `${rating}★ & above`;
  };

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      className="searchfilter-drawer"
      PaperProps={{ className: "searchfilter-paper" }}
    >
      <div className="searchfilter-container">
        <div className="searchfilter-header">
          <div className="searchfilter-title">
            Filters
            {activeFiltersCount() > 0 && (
              <span className="searchfilter-badge">
                {activeFiltersCount()}
              </span>
            )}
          </div>
          <button className="searchfilter-close" onClick={onClose}>
            <Close />
          </button>
        </div>

        {/* Sort By */}
        <div className="searchfilter-section">
          <div className="searchfilter-section-header">
            <ExpandMore className="searchfilter-expand-icon" />
            <span className="searchfilter-section-title">Sort By</span>
          </div>
          <div className="searchfilter-section-content">
            <select
              className="searchfilter-select"
              value={`${localFilters.sortBy}-${localFilters.sortOrder}`}
              onChange={handleSortChange}
            >
              <option value="createdAt-desc">Newest First</option>
              <option value="createdAt-asc">Oldest First</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name-asc">Name: A to Z</option>
              <option value="name-desc">Name: Z to A</option>
              <option value="rating-desc">Rating: High to Low</option>
              <option value="popularity-desc">Popularity</option>
            </select>
          </div>
        </div>

        {/* Categories */}
        <div className="searchfilter-section">
          <div className="searchfilter-section-header">
            <ExpandMore className="searchfilter-expand-icon" />
            <span className="searchfilter-section-title">Categories</span>
          </div>
          <div className="searchfilter-section-content">
            <div className="searchfilter-categories">
              {categories.map((cat) => (
                <button
                  key={cat._id}
                  className={`searchfilter-category-chip ${
                    localFilters.category === cat._id
                      ? "searchfilter-category-active"
                      : "searchfilter-category-inactive"
                  }`}
                  onClick={() => handleCategoryChange(cat._id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Price Range */}
        <div className="searchfilter-section">
          <div className="searchfilter-section-header">
            <ExpandMore className="searchfilter-expand-icon" />
            <span className="searchfilter-section-title">Price Range</span>
          </div>
          <div className="searchfilter-section-content">
            <div className="searchfilter-price-slider">
              <input
                type="range"
                className="searchfilter-range"
                min={priceRange.min}
                max={priceRange.max}
                value={priceValue[0]}
                onChange={(e) => handlePriceChange(null, [parseInt(e.target.value), priceValue[1]])}
              />
              <input
                type="range"
                className="searchfilter-range"
                min={priceRange.min}
                max={priceRange.max}
                value={priceValue[1]}
                onChange={(e) => handlePriceChange(null, [priceValue[0], parseInt(e.target.value)])}
              />
            </div>
            <div className="searchfilter-price-labels">
              <span>₹{priceValue[0]}</span>
              <span>₹{priceValue[1]}</span>
            </div>
          </div>
        </div>

        {/* Rating Filter */}
        <div className="searchfilter-section">
          <div className="searchfilter-section-header">
            <ExpandMore className="searchfilter-expand-icon" />
            <Star className="searchfilter-star-icon" />
            <span className="searchfilter-section-title">Customer Rating</span>
          </div>
          <div className="searchfilter-section-content">
            <div className="searchfilter-rating-group">
              <label className="searchfilter-radio-label">
                <input
                  type="radio"
                  name="rating"
                  value="any"
                  checked={!localFilters.minRating}
                  onChange={handleRatingChange}
                />
                <span>Any Rating</span>
              </label>
              <label className="searchfilter-radio-label">
                <input
                  type="radio"
                  name="rating"
                  value="4"
                  checked={localFilters.minRating === 4}
                  onChange={handleRatingChange}
                />
                <Rating value={4} readOnly size="small" />
                <span>& above</span>
              </label>
              <label className="searchfilter-radio-label">
                <input
                  type="radio"
                  name="rating"
                  value="3"
                  checked={localFilters.minRating === 3}
                  onChange={handleRatingChange}
                />
                <Rating value={3} readOnly size="small" />
                <span>& above</span>
              </label>
              <label className="searchfilter-radio-label">
                <input
                  type="radio"
                  name="rating"
                  value="2"
                  checked={localFilters.minRating === 2}
                  onChange={handleRatingChange}
                />
                <Rating value={2} readOnly size="small" />
                <span>& above</span>
              </label>
              <label className="searchfilter-radio-label">
                <input
                  type="radio"
                  name="rating"
                  value="1"
                  checked={localFilters.minRating === 1}
                  onChange={handleRatingChange}
                />
                <Rating value={1} readOnly size="small" />
                <span>& above</span>
              </label>
            </div>

            {localFilters.minRating && (
              <div className="searchfilter-selected-rating">
                <span className="searchfilter-rating-chip">
                  <Star className="searchfilter-chip-star" />
                  {getRatingDisplay(localFilters.minRating)}
                  <button
                    className="searchfilter-chip-remove"
                    onClick={() =>
                      setLocalFilters({ ...localFilters, minRating: null })
                    }
                  >
                    ×
                  </button>
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="searchfilter-actions">
          <button className="searchfilter-clear-btn" onClick={handleClearAll}>
            <ClearAll />
            Clear All
          </button>
          <button className="searchfilter-apply-btn" onClick={handleApply}>
            Apply Filters
          </button>
        </div>
      </div>
    </Drawer>
  );
};

export default SearchFilter;