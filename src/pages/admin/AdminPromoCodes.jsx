import React, { useState, useEffect } from "react";
import API_URL from "../../config/api";
import "./css/AdminPromoCodes.css";

const DEFAULT_FORM = {
  code: "",
  description: "",
  discountType: "percentage",
  discountValue: "",
  minOrderAmount: "",
  maxDiscountAmount: "",
  startDate: "",
  endDate: "",
  usageLimit: "",
  perUserLimit: 1,
  isActive: true,
};

const AdminPromoCodes = () => {
  const [promoCodes, setPromoCodes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [formData, setFormData] = useState(DEFAULT_FORM);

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
    deleteName: "",
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchPromoCodes();
  }, []);

  const fetchPromoCodes = async () => {
    try {
      const res = await fetch(`${API_URL}/promo`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) setPromoCodes(data.data);
    } catch {
      setError("Error fetching promo codes");
    } finally {
      setLoading(false);
    }
  };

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
    deleteName = "",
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
      deleteName,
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
      deleteName: "",
    });
  };

  const handleDialogConfirm = () => {
    if (customDialog.onConfirm) {
      customDialog.onConfirm();
    }
    hideDialog();
  };

  const handleSave = async () => {
    // Validation
    if (!formData.code) {
      showDialog(
        "error",
        "Validation Error",
        "Promo code is required",
        "Please enter a promo code",
        null,
        "OK",
        "OK",
      );
      return;
    }
    if (!formData.discountValue) {
      showDialog(
        "error",
        "Validation Error",
        "Discount value is required",
        "Please enter a discount value",
        null,
        "OK",
        "OK",
      );
      return;
    }
    if (!formData.endDate) {
      showDialog(
        "error",
        "Validation Error",
        "End date is required",
        "Please select an end date for the promo code",
        null,
        "OK",
        "OK",
      );
      return;
    }

    try {
      const url = editingPromo
        ? `${API_URL}/promo/${editingPromo._id}`
        : `${API_URL}/promo`;
      const method = editingPromo ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        fetchPromoCodes();
        setOpenDialog(false);
        resetForm();
        showDialog(
          "success",
          editingPromo ? "Promo Code Updated" : "Promo Code Created",
          editingPromo
            ? `Promo code "${formData.code}" has been updated successfully!`
            : `Promo code "${formData.code}" has been created successfully!`,
          "",
          null,
          "OK",
          "OK",
        );
      } else {
        showDialog(
          "error",
          "Save Failed",
          data.message || "Error saving promo code",
          "Please try again",
          null,
          "OK",
          "OK",
        );
      }
    } catch {
      showDialog(
        "error",
        "Network Error",
        "Error saving promo code",
        "Please check your internet connection",
        null,
        "OK",
        "OK",
      );
    }
  };

  const handleDelete = async (id, code) => {
    showDialog(
      "confirm",
      "Delete Promo Code",
      `Are you sure you want to delete "${code}"?`,
      "This action cannot be undone. Customers will no longer be able to use this promo code.",
      async () => {
        try {
          const response = await fetch(`${API_URL}/promo/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json();
          if (response.ok && data.success) {
            fetchPromoCodes();
            showDialog(
              "success",
              "Promo Code Deleted",
              `Promo code "${code}" has been deleted successfully!`,
              "",
              null,
              "OK",
              "OK",
            );
          } else {
            showDialog(
              "error",
              "Delete Failed",
              data.message || "Error deleting promo code",
              "Please try again",
              null,
              "OK",
              "OK",
            );
          }
        } catch {
          showDialog(
            "error",
            "Network Error",
            "Error deleting promo code",
            "Please check your internet connection",
            null,
            "OK",
            "OK",
          );
        }
      },
      "Yes, Delete",
      "Cancel",
      id,
      code,
    );
  };

  const handleToggleStatus = async (id, code, currentStatus) => {
    const action = currentStatus ? "disable" : "enable";
    showDialog(
      "confirm",
      `${currentStatus ? "Disable" : "Enable"} Promo Code`,
      `Are you sure you want to ${action} "${code}"?`,
      currentStatus
        ? "Disabled promo codes cannot be used by customers."
        : "Enabled promo codes will be available for customers to use.",
      async () => {
        try {
          const response = await fetch(`${API_URL}/promo/${id}/toggle`, {
            method: "PATCH",
            headers: { Authorization: `Bearer ${token}` },
          });
          const data = await response.json();
          if (response.ok && data.success) {
            fetchPromoCodes();
            showDialog(
              "success",
              currentStatus ? "Promo Code Disabled" : "Promo Code Enabled",
              currentStatus
                ? `Promo code "${code}" has been disabled successfully!`
                : `Promo code "${code}" has been enabled successfully!`,
              "",
              null,
              "OK",
              "OK",
            );
          } else {
            showDialog(
              "error",
              "Action Failed",
              data.message || `Error ${action}ing promo code`,
              "Please try again",
              null,
              "OK",
              "OK",
            );
          }
        } catch {
          showDialog(
            "error",
            "Network Error",
            `Error ${action}ing promo code`,
            "Please check your internet connection",
            null,
            "OK",
            "OK",
          );
        }
      },
      `Yes, ${action}`,
      "Cancel",
    );
  };

  const resetForm = () => {
    setFormData(DEFAULT_FORM);
    setEditingPromo(null);
  };

  const getStatusBadge = (isActive, endDate) => {
    const isExpired = new Date(endDate) < new Date();
    if (!isActive)
      return <span className="apc-badge apc-badge-inactive">Inactive</span>;
    if (isExpired)
      return <span className="apc-badge apc-badge-expired">Expired</span>;
    return <span className="apc-badge apc-badge-active">Active</span>;
  };

  const set = (key, val) => setFormData((f) => ({ ...f, [key]: val }));

  if (loading) {
    return (
      <div className="apc-loading">
        <div className="apc-spinner" />
        <p>Loading promo codes…</p>
      </div>
    );
  }

  return (
    <div className="apc-wrapper">
      <div className="apc-container">
        {/* Header */}
        <div className="apc-header">
          <div>
            <h1 className="apc-title">🎟️ Promo Code Management</h1>
            <p className="apc-subtitle">
              Create and manage discount coupons for your customers
            </p>
          </div>
          <button
            className="apc-btn-add"
            onClick={() => {
              resetForm();
              setOpenDialog(true);
            }}
          >
            <span>+</span> Add Promo Code
          </button>
        </div>

        {/* Error */}
        {error && (
          <div className="apc-alert apc-alert-error">
            ⚠️ {error}
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* Empty */}
        {promoCodes.length === 0 ? (
          <div className="apc-empty">
            <span className="apc-empty-icon">🎟️</span>
            <p>
              No promo codes found. Click "Add Promo Code" to create your first
              discount code.
            </p>
          </div>
        ) : (
          <>
            {/* Card grid for mobile, table-style for desktop */}
            <div className="apc-cards">
              {promoCodes.map((promo) => (
                <div key={promo._id} className="apc-card">
                  <div className="apc-card-top">
                    <span className="apc-code">{promo.code}</span>
                    {getStatusBadge(promo.isActive, promo.endDate)}
                  </div>

                  {promo.description && (
                    <p className="apc-card-desc">{promo.description}</p>
                  )}

                  <div className="apc-card-meta">
                    <div className="apc-meta-item">
                      <span className="apc-meta-icon">💰</span>
                      <span className="apc-meta-label">Discount</span>
                      <span className="apc-discount-chip">
                        {promo.discountType === "percentage"
                          ? `${promo.discountValue}% OFF`
                          : `₹${promo.discountValue} OFF`}
                      </span>
                      {promo.maxDiscountAmount &&
                        promo.discountType === "percentage" && (
                          <span className="apc-meta-sub">
                            Max ₹{promo.maxDiscountAmount}
                          </span>
                        )}
                    </div>

                    <div className="apc-meta-item">
                      <span className="apc-meta-icon">🛒</span>
                      <span className="apc-meta-label">Min Order</span>
                      <span>
                        {promo.minOrderAmount
                          ? `₹${promo.minOrderAmount}`
                          : "No minimum"}
                      </span>
                    </div>

                    <div className="apc-meta-item">
                      <span className="apc-meta-icon">📅</span>
                      <span className="apc-meta-label">Valid Till</span>
                      <span>
                        {new Date(promo.endDate).toLocaleDateString()}
                      </span>
                    </div>

                    <div className="apc-meta-item">
                      <span className="apc-meta-icon">👥</span>
                      <span className="apc-meta-label">Uses</span>
                      <span className="apc-uses-chip">
                        {promo.usedCount || 0}
                        {promo.usageLimit ? `/${promo.usageLimit}` : ""}
                      </span>
                    </div>
                  </div>

                  <div className="apc-card-actions">
                    <button
                      className="apc-action-btn apc-edit-btn"
                      onClick={() => {
                        setEditingPromo(promo);
                        setFormData(promo);
                        setOpenDialog(true);
                      }}
                    >
                      ✏️ Edit
                    </button>
                    <button
                      className={`apc-action-btn ${
                        promo.isActive
                          ? "apc-toggle-off-btn"
                          : "apc-toggle-on-btn"
                      }`}
                      onClick={() =>
                        handleToggleStatus(
                          promo._id,
                          promo.code,
                          promo.isActive,
                        )
                      }
                    >
                      {promo.isActive ? "⏸ Disable" : "▶ Enable"}
                    </button>
                    <button
                      className="apc-action-btn apc-delete-btn"
                      onClick={() => handleDelete(promo._id, promo.code)}
                    >
                      🗑️ Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="apc-footer">
              <span className="apc-count-chip">
                Total Promo Codes: {promoCodes.length}
              </span>
            </div>
          </>
        )}
      </div>

      {/* ══ Add / Edit Dialog ══════════════════════════════════ */}
      {openDialog && (
        <div className="apc-overlay" onClick={() => setOpenDialog(false)}>
          <div className="apc-dialog" onClick={(e) => e.stopPropagation()}>
            <div className="apc-dialog-header">
              <h2>
                {editingPromo
                  ? "✏️ Edit Promo Code"
                  : "➕ Create New Promo Code"}
              </h2>
              <button
                className="apc-dialog-close"
                onClick={() => setOpenDialog(false)}
              >
                ✕
              </button>
            </div>

            <div className="apc-dialog-body">
              {/* Info banner */}
              <div className="apc-info-banner">
                🎟️ Promo codes give discounts to your customers. Create unique
                codes for special offers, festivals, or first-time users.
              </div>

              {/* Basic Information */}
              <p className="apc-section-title">Basic Information</p>

              <div className="apc-form-row">
                <div className="apc-field">
                  <label className="apc-label">Promo Code *</label>
                  <input
                    className="apc-input"
                    value={formData.code}
                    onChange={(e) => set("code", e.target.value.toUpperCase())}
                    placeholder="e.g., SUMMER25, FLAT50"
                  />
                  <p className="apc-helper">
                    Code will be automatically converted to uppercase
                  </p>
                </div>
                <div className="apc-field">
                  <label className="apc-label">Discount Type *</label>
                  <select
                    className="apc-input apc-select"
                    value={formData.discountType}
                    onChange={(e) => set("discountType", e.target.value)}
                  >
                    <option value="percentage">% Percentage</option>
                    <option value="fixed">₹ Fixed Amount</option>
                  </select>
                </div>
              </div>

              <div className="apc-form-row">
                <div className="apc-field">
                  <label className="apc-label">
                    {formData.discountType === "percentage"
                      ? "Discount Percentage (%) *"
                      : "Discount Amount (₹) *"}
                  </label>
                  <input
                    className="apc-input"
                    type="number"
                    value={formData.discountValue}
                    onChange={(e) => set("discountValue", e.target.value)}
                    placeholder={
                      formData.discountType === "percentage"
                        ? "e.g., 25"
                        : "e.g., 50"
                    }
                  />
                </div>
                <div className="apc-field">
                  <label className="apc-label">Description</label>
                  <textarea
                    className="apc-input apc-textarea"
                    rows={2}
                    value={formData.description}
                    onChange={(e) => set("description", e.target.value)}
                    placeholder="Describe this promo code (e.g., Summer Sale 2024)"
                  />
                </div>
              </div>

              {/* Discount Limits */}
              <p className="apc-section-title">Discount Limits</p>

              <div className="apc-form-row">
                <div className="apc-field">
                  <label className="apc-label">Minimum Order Amount (₹)</label>
                  <input
                    className="apc-input"
                    type="number"
                    value={formData.minOrderAmount}
                    onChange={(e) => set("minOrderAmount", e.target.value)}
                    placeholder="Leave empty for no minimum"
                  />
                  <p className="apc-helper">
                    Minimum cart value to apply this coupon
                  </p>
                </div>
                {formData.discountType === "percentage" && (
                  <div className="apc-field">
                    <label className="apc-label">
                      Maximum Discount Amount (₹)
                    </label>
                    <input
                      className="apc-input"
                      type="number"
                      value={formData.maxDiscountAmount}
                      onChange={(e) => set("maxDiscountAmount", e.target.value)}
                      placeholder="Maximum discount limit"
                    />
                    <p className="apc-helper">
                      Maximum discount amount for percentage coupons
                    </p>
                  </div>
                )}
              </div>

              {/* Validity Period */}
              <p className="apc-section-title">Validity Period</p>

              <div className="apc-form-row">
                <div className="apc-field">
                  <label className="apc-label">Start Date</label>
                  <input
                    className="apc-input"
                    type="date"
                    value={formData.startDate?.split("T")[0] || ""}
                    onChange={(e) => set("startDate", e.target.value)}
                  />
                  <p className="apc-helper">
                    When should this promo code become active?
                  </p>
                </div>
                <div className="apc-field">
                  <label className="apc-label">End Date *</label>
                  <input
                    className="apc-input"
                    type="date"
                    value={formData.endDate?.split("T")[0] || ""}
                    onChange={(e) => set("endDate", e.target.value)}
                  />
                  <p className="apc-helper">
                    When should this promo code expire?
                  </p>
                </div>
              </div>

              {/* Usage Limits */}
              <p className="apc-section-title">Usage Limits</p>

              <div className="apc-form-row">
                <div className="apc-field">
                  <label className="apc-label">Total Usage Limit</label>
                  <input
                    className="apc-input"
                    type="number"
                    value={formData.usageLimit}
                    onChange={(e) => set("usageLimit", e.target.value)}
                    placeholder="Leave empty for unlimited"
                  />
                  <p className="apc-helper">
                    Maximum number of times this code can be used
                  </p>
                </div>
                <div className="apc-field">
                  <label className="apc-label">Per User Limit</label>
                  <input
                    className="apc-input"
                    type="number"
                    value={formData.perUserLimit}
                    onChange={(e) => set("perUserLimit", e.target.value)}
                  />
                  <p className="apc-helper">
                    How many times can one customer use this code?
                  </p>
                </div>
              </div>

              {/* Status */}
              <p className="apc-section-title">Status</p>

              <div className="apc-status-card">
                <div className="apc-status-info">
                  <p className="apc-status-title">
                    {formData.isActive ? "Active" : "Inactive"}
                  </p>
                  <p className="apc-status-desc">
                    {formData.isActive
                      ? "This promo code is available for customers to use"
                      : "This promo code is disabled and cannot be used"}
                  </p>
                </div>
                <label className="apc-switch">
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => set("isActive", e.target.checked)}
                  />
                  <span className="apc-switch-thumb" />
                </label>
              </div>
            </div>

            <div className="apc-dialog-footer">
              <button
                className="apc-dlg-cancel"
                onClick={() => setOpenDialog(false)}
              >
                Cancel
              </button>
              <button
                className="apc-dlg-save"
                onClick={handleSave}
                disabled={
                  !formData.code || !formData.discountValue || !formData.endDate
                }
              >
                {editingPromo ? "Update Promo Code" : "Create Promo Code"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Custom Confirmation/Alert Dialog */}
      {customDialog.open && (
        <div
          className="apc-overlay"
          onClick={customDialog.type === "confirm" ? undefined : hideDialog}
        >
          <div
            className={`apc-custom-dialog apc-custom-dialog-${customDialog.type}`}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="apc-custom-dialog-header">
              <div
                className={`apc-custom-dialog-icon apc-custom-dialog-icon-${customDialog.type}`}
              >
                {customDialog.type === "success" && "✓"}
                {customDialog.type === "error" && "✗"}
                {customDialog.type === "warning" && "⚠"}
                {customDialog.type === "confirm" && "?"}
              </div>
              <h3 className="apc-custom-dialog-title">{customDialog.title}</h3>
              {customDialog.type !== "confirm" && (
                <button
                  className="apc-custom-dialog-close"
                  onClick={hideDialog}
                >
                  ✕
                </button>
              )}
            </div>

            <div className="apc-custom-dialog-body">
              <p className="apc-custom-dialog-message">
                {customDialog.message}
              </p>
              {customDialog.submessage && (
                <p className="apc-custom-dialog-submessage">
                  {customDialog.submessage}
                </p>
              )}
            </div>

            <div className="apc-custom-dialog-footer">
              {customDialog.type === "confirm" && (
                <button
                  className="apc-custom-dialog-btn apc-custom-dialog-btn-secondary"
                  onClick={hideDialog}
                >
                  {customDialog.cancelText}
                </button>
              )}
              <button
                className={`apc-custom-dialog-btn ${
                  customDialog.type === "error"
                    ? "apc-custom-dialog-btn-danger"
                    : customDialog.type === "confirm"
                      ? "apc-custom-dialog-btn-warning"
                      : "apc-custom-dialog-btn-primary"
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

export default AdminPromoCodes;
