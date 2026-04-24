import React, { useState, useEffect } from "react";
import {
  TextField,
  InputAdornment,
  IconButton,
  Paper,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Avatar,
  Box,
  CircularProgress,
  Popper,
  Fade,
} from "@mui/material";
import { Search as SearchIcon, Close } from "@mui/icons-material";
import API_URL from "../config/api";
import "./css/SearchBar.css";

const SearchBar = ({ onSearch, onSuggestionClick }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [anchorEl, setAnchorEl] = useState(null);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (searchTerm.length < 2) {
        setSuggestions([]);
        setOpen(false);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `${API_URL}/products/suggestions?search=${encodeURIComponent(searchTerm)}`,
        );
        const data = await response.json();
        setSuggestions(data.data || []);
        setOpen(data.data && data.data.length > 0);
      } catch (error) {
        console.error("Error fetching suggestions:", error);
      } finally {
        setLoading(false);
      }
    };

    const debounce = setTimeout(fetchSuggestions, 300);
    return () => clearTimeout(debounce);
  }, [searchTerm]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchTerm.trim()) {
      onSearch(searchTerm);
      setOpen(false);
    }
  };

  const handleSuggestionClick = (product) => {
    onSuggestionClick(product);
    setSearchTerm("");
    setOpen(false);
  };

  const handleClear = () => {
    setSearchTerm("");
    onSearch("");
    setOpen(false);
  };

  return (
    <div className="searchbar-container" ref={setAnchorEl}>
      <form className="searchbar-form" onSubmit={handleSearch}>
        <div className="searchbar-input-wrapper">
          <span className="searchbar-icon">
            <SearchIcon />
          </span>
          <input
            type="text"
            className="searchbar-input"
            placeholder="Search for pizzas, drinks, sides..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onFocus={() => searchTerm.length >= 2 && setOpen(true)}
          />
          {searchTerm && (
            <button
              className="searchbar-clear"
              onClick={handleClear}
              type="button"
            >
              <Close />
            </button>
          )}
        </div>
      </form>

      <Popper
        open={open}
        anchorEl={anchorEl}
        placement="bottom-start"
        transition
        style={{ width: anchorEl?.clientWidth, zIndex: 1300 }}
      >
        {({ TransitionProps }) => (
          <Fade {...TransitionProps} timeout={350}>
            <Paper className="searchbar-popper">
              {loading ? (
                <div className="searchbar-loading">
                  <CircularProgress size={24} />
                </div>
              ) : (
                <ul className="searchbar-list">
                  {suggestions.map((product) => (
                    <li
                      key={product._id}
                      className="searchbar-list-item"
                      onClick={() => handleSuggestionClick(product)}
                    >
                      <div className="searchbar-avatar">
                        <img
                          src={product.image}
                          alt={product.name}
                          className="searchbar-avatar-img"
                          onError={(e) => {
                            e.target.src =
                              "https://via.placeholder.com/40x40?text=🍕";
                          }}
                        />
                      </div>
                      <div className="searchbar-item-content">
                        <div className="searchbar-item-name">
                          {product.name}
                        </div>
                        <div className="searchbar-item-price">
                          ₹{product.price}
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Paper>
          </Fade>
        )}
      </Popper>
    </div>
  );
};

export default SearchBar;
