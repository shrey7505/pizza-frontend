import React, { useState, useEffect } from "react";
import API_URL from "../../config/api";
import "./css/AdminCategories.css";

const AdminCategories = () => {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  // Custom Dialog State
  const [customDialog, setCustomDialog] = useState({
    open: false,
    type: "confirm", // 'confirm', 'success', 'error', 'warning'
    title: "",
    message: "",
    submessage: "",
    onConfirm: null,
    confirmText: "Yes",
    cancelText: "No",
    deleteId: null,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/categories`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setCategories(data.data);
      }
    } catch (err) {
      setError("Error fetching categories");
    } finally {
      setLoading(false);
    }
  };

  const getFilteredCategories = () => {
    if (!searchQuery.trim()) return categories;
    const query = searchQuery.toLowerCase().trim();
    return categories.filter((cat) => cat.name?.toLowerCase().includes(query));
  };

  const handleClearSearch = () => setSearchQuery("");

  // Show Custom Dialog
  const showDialog = (
    type,
    title,
    message,
    submessage = "",
    onConfirm = null,
    confirmText = "Yes",
    cancelText = "No",
    deleteId = null,
  ) => {
    setCustomDialog({
      open: true,
      type,
      title,
      message,
      submessage,
      onConfirm,
      confirmText,
      cancelText,
      deleteId,
    });
  };

  const hideDialog = () => {
    setCustomDialog({
      open: false,
      type: "confirm",
      title: "",
      message: "",
      submessage: "",
      onConfirm: null,
      confirmText: "Yes",
      cancelText: "No",
      deleteId: null,
    });
  };

  const handleDialogConfirm = () => {
    if (customDialog.onConfirm) {
      customDialog.onConfirm();
    }
    hideDialog();
  };

  const handleSave = async () => {
    if (!categoryName.trim()) {
      showDialog(
        "error",
        "Validation Error",
        "Category name is required",
        "Please enter a valid category name",
        null,
        "OK",
        "OK",
      );
      return;
    }
    try {
      const url = editingCategory
        ? `${API_URL}/admin/categories/${editingCategory._id}`
        : `${API_URL}/admin/categories`;
      const method = editingCategory ? "PUT" : "POST";

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: categoryName.trim() }),
      });
      const data = await response.json();

      if (response.ok && data.success) {
        fetchCategories();
        setOpenDialog(false);
        setCategoryName("");
        setEditingCategory(null);
        setError("");
        showDialog(
          "success",
          editingCategory ? "Category Updated" : "Category Created",
          editingCategory
            ? `Category "${categoryName.trim()}" has been updated successfully!`
            : `Category "${categoryName.trim()}" has been created successfully!`,
          "",
          null,
          "OK",
          "OK",
        );
      } else {
        showDialog(
          "error",
          "Save Failed",
          data.message || "Error saving category",
          "Please try again",
          null,
          "OK",
          "OK",
        );
      }
    } catch (err) {
      showDialog(
        "error",
        "Network Error",
        "Error saving category",
        "Please check your internet connection",
        null,
        "OK",
        "OK",
      );
    }
  };

  const handleDelete = async (id, categoryName) => {
    showDialog(
      "confirm",
      "Delete Category",
      `Are you sure you want to delete "${categoryName}"?`,
      "Products in this category will lose category assignment. This action cannot be undone.",
      async () => {
        try {
          const response = await fetch(`${API_URL}/admin/categories/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json();
          if (response.ok && data.success) {
            fetchCategories();
            showDialog(
              "success",
              "Category Deleted",
              `Category "${categoryName}" has been deleted successfully!`,
              "",
              null,
              "OK",
              "OK",
            );
          } else {
            showDialog(
              "error",
              "Delete Failed",
              data.message || "Error deleting category",
              "Please try again",
              null,
              "OK",
              "OK",
            );
          }
        } catch (err) {
          showDialog(
            "error",
            "Network Error",
            "Error deleting category",
            "Please check your internet connection",
            null,
            "OK",
            "OK",
          );
        }
      },
      "Yes, Delete",
      "Cancel",
    );
  };

  const filteredCategories = getFilteredCategories();

  if (loading) {
    return (
      <div className="ac-loading">
        <div className="ac-spinner"></div>
        <p>Loading categories...</p>
      </div>
    );
  }

  return (
    <div className="ac-wrapper">
      <div className="ac-container">
        {/* Header */}
        <div className="ac-header">
          <div className="ac-header-text">
            <h1 className="ac-title">
              <span className="ac-title-icon">🍽️</span>
              Category Management
            </h1>
            <p className="ac-subtitle">
              Manage your product categories (e.g., Pizza, Sides, Beverages)
            </p>
          </div>
          <button
            className="ac-btn-add"
            onClick={() => {
              setEditingCategory(null);
              setCategoryName("");
              setOpenDialog(true);
              setError("");
            }}
          >
            <span className="ac-btn-icon">+</span>
            Add Category
          </button>
        </div>

        {/* Search Bar */}
        <div className="ac-search-wrap">
          <div className="ac-search-box">
            <span className="ac-search-icon">🔍</span>
            <input
              className="ac-search-input"
              type="text"
              placeholder="Search categories by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button className="ac-search-clear" onClick={handleClearSearch}>
                ✕
              </button>
            )}
          </div>
          {searchQuery && (
            <p className="ac-search-info">
              Found <strong>{filteredCategories.length}</strong> category
              {filteredCategories.length === 1 ? "" : "ies"} matching "
              {searchQuery}"
              {filteredCategories.length !== categories.length &&
                ` (out of ${categories.length} total)`}
            </p>
          )}
        </div>

        {/* Error Alert */}
        {error && (
          <div className="ac-alert ac-alert-error">
            <span>⚠️ {error}</span>
            <button className="ac-alert-close" onClick={() => setError("")}>
              ✕
            </button>
          </div>
        )}

        {/* Empty State */}
        {filteredCategories.length === 0 ? (
          <div className="ac-empty">
            <div className="ac-empty-icon">🗂️</div>
            <p>
              {searchQuery
                ? `No categories found matching "${searchQuery}".`
                : "No categories yet. Click 'Add Category' to get started."}
            </p>
          </div>
        ) : (
          /* Card Grid */
          <div className="ac-grid">
            {filteredCategories.map((cat, idx) => (
              <div className="ac-card" key={cat._id}>
                <div className="ac-card-icon">{getCategoryIcon(cat.name)}</div>
                <div className="ac-card-body">
                  <span className="ac-card-num">#{idx + 1}</span>
                  <h3 className="ac-card-name">{cat.name}</h3>
                  <p className="ac-card-date">
                    📅 {new Date(cat.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className="ac-card-actions">
                  <button
                    className="ac-btn-edit"
                    onClick={() => {
                      setEditingCategory(cat);
                      setCategoryName(cat.name);
                      setOpenDialog(true);
                      setError("");
                    }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="ac-btn-delete"
                    onClick={() => handleDelete(cat._id, cat.name)}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Footer Chip */}
        <div className="ac-footer">
          <span className="ac-count-chip">
            Showing {filteredCategories.length} of {categories.length}{" "}
            categories
          </span>
          {searchQuery && filteredCategories.length > 0 && (
            <button className="ac-clear-btn" onClick={handleClearSearch}>
              Clear Search
            </button>
          )}
        </div>
      </div>

      {/* Add/Edit Dialog */}
      {openDialog && (
        <div className="ac-overlay" onClick={() => setOpenDialog(false)}>
          <div className="ac-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="ac-dialog-header">
              <h2>
                {editingCategory ? "✏️ Edit Category" : "➕ Add New Category"}
              </h2>
              <button
                className="ac-dialog-close"
                onClick={() => setOpenDialog(false)}
              >
                ✕
              </button>
            </div>
            <div className="ac-dialog-body">
              <label className="ac-label">Category Name</label>
              <input
                className="ac-input"
                type="text"
                autoFocus
                placeholder="e.g., Pizza, Sides, Beverages, Desserts"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleSave()}
              />
              <p className="ac-helper">Category name must be unique</p>
            </div>
            <div className="ac-dialog-actions">
              <button
                className="ac-btn-cancel"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </button>
              <button
                className="ac-btn-save"
                onClick={handleSave}
                disabled={!categoryName.trim()}
              >
                {editingCategory ? "Update" : "Create"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation/Alert Dialog */}
      {customDialog.open && (
        <div
          className="ac-overlay"
          onClick={customDialog.type === "confirm" ? undefined : hideDialog}
        >
          <div
            className={`ac-custom-dialog ac-custom-dialog-${customDialog.type}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="ac-custom-dialog-header">
              <div
                className={`ac-custom-dialog-icon ac-custom-dialog-icon-${customDialog.type}`}
              >
                {customDialog.type === "success" && "✓"}
                {customDialog.type === "error" && "✗"}
                {customDialog.type === "warning" && "⚠"}
                {customDialog.type === "confirm" && "?"}
              </div>
              <h3 className="ac-custom-dialog-title">{customDialog.title}</h3>
              {customDialog.type !== "confirm" && (
                <button className="ac-custom-dialog-close" onClick={hideDialog}>
                  ✕
                </button>
              )}
            </div>

            <div className="ac-custom-dialog-body">
              <p className="ac-custom-dialog-message">{customDialog.message}</p>
              {customDialog.submessage && (
                <p className="ac-custom-dialog-submessage">
                  {customDialog.submessage}
                </p>
              )}
            </div>

            <div className="ac-custom-dialog-footer">
              {customDialog.type === "confirm" && (
                <button
                  className="ac-custom-dialog-btn ac-custom-dialog-btn-secondary"
                  onClick={hideDialog}
                >
                  {customDialog.cancelText}
                </button>
              )}
              <button
                className={`ac-custom-dialog-btn ${
                  customDialog.type === "error"
                    ? "ac-custom-dialog-btn-danger"
                    : customDialog.type === "confirm"
                      ? "ac-custom-dialog-btn-warning"
                      : "ac-custom-dialog-btn-primary"
                }`}
                onClick={handleDialogConfirm}
              >
                {customDialog.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper: pick a food emoji icon based on category name keywords
function getCategoryIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("pizza")) return "🍕";
  if (n.includes("burger") || n.includes("burger")) return "🍔";
  if (n.includes("drink") || n.includes("beverage") || n.includes("juice"))
    return "🥤";
  if (n.includes("coffee") || n.includes("tea")) return "☕";
  if (n.includes("dessert") || n.includes("sweet") || n.includes("cake"))
    return "🍰";
  if (n.includes("pasta") || n.includes("noodle")) return "🍝";
  if (n.includes("rice") || n.includes("biryani")) return "🍚";
  if (n.includes("salad") || n.includes("veg")) return "🥗";
  if (n.includes("side") || n.includes("snack") || n.includes("fries"))
    return "🍟";
  if (n.includes("chicken") || n.includes("wings")) return "🍗";
  if (n.includes("sushi") || n.includes("seafood") || n.includes("fish"))
    return "🍱";
  if (n.includes("sandwich") || n.includes("wrap") || n.includes("sub"))
    return "🥪";
  if (n.includes("soup") || n.includes("broth")) return "🍜";
  if (n.includes("ice cream") || n.includes("gelato")) return "🍦";
  if (n.includes("bread") || n.includes("bakery")) return "🥖";
  return "🍽️";
}

export default AdminCategories;
