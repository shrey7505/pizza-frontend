import React, { useState, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Box,
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel,
  Chip,
} from "@mui/material";
import { Add, Edit, Delete } from "@mui/icons-material";
import API_URL  from "../../config/api";
import "./css/AdminDeliveryCharge.css";

const AdminDeliveryCharge = () => {
  const [deliveryCharges, setDeliveryCharges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCharge, setEditingCharge] = useState(null);
  const [formData, setFormData] = useState({
    town: "",
    charge: "",
    isFreeDelivery: false,
  });

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchDeliveryCharges();
  }, []);

  const fetchDeliveryCharges = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/delivery-charges`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setDeliveryCharges(data.data?.towns || []);
      }
    } catch (error) {
      console.error("Error fetching delivery charges:", error);
      setError("Error fetching delivery charges");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!formData.town.trim()) {
      setError("Town name is required");
      return;
    }

    try {
      let url = `${API_URL}/admin/delivery-charges`;
      let method = "POST";

      if (editingCharge) {
        url = `${API_URL}/admin/delivery-charges/${editingCharge._id}`;
        method = "PUT";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          town: formData.town,
          charge: formData.isFreeDelivery ? 0 : parseFloat(formData.charge),
          isFreeDelivery: formData.isFreeDelivery,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        fetchDeliveryCharges();
        setOpenDialog(false);
        resetForm();
        setError("");
      } else {
        setError(data.message || "Error saving delivery charge");
      }
    } catch (error) {
      console.error("Save error:", error);
      setError("Error saving delivery charge");
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this delivery charge?")) {
      try {
        const response = await fetch(`${API_URL}/admin/delivery-charges/${id}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await response.json();
        if (response.ok && data.success) {
          fetchDeliveryCharges();
        } else {
          setError(data.message || "Error deleting delivery charge");
        }
      } catch (error) {
        console.error("Delete error:", error);
        setError("Error deleting delivery charge");
      }
    }
  };

  const resetForm = () => {
    setFormData({ town: "", charge: "", isFreeDelivery: false });
    setEditingCharge(null);
  };

  if (loading) {
    return (
      <div className="adc-loading">
        <CircularProgress className="adc-spinner" />
      </div>
    );
  }

  return (
    <div className="adc-root">
      {/* Decorative food icon background */}
      <div className="adc-bg-icons" aria-hidden="true">
        {"🍕","🍔","🍜","🍣","🌮","🍛","🥗","🍱","🍦","🥘","🍝","🥪".split("").map((icon, i) => (
          <span key={i} className={`adc-bg-icon adc-bg-icon--${i + 1}`}>
            {icon}
          </span>
        ))}
      </div>

      <div className="adc-container">
        {/* Header card */}
        <div className="adc-header-card">
          <div className="adc-header-text">
            <h1 className="adc-title">🚚 Delivery Charges</h1>
            <p className="adc-subtitle">Set delivery charges for different towns & cities</p>
          </div>
          <button
            className="adc-btn-add"
            onClick={() => {
              resetForm();
              setOpenDialog(true);
              setError("");
            }}
          >
            <Add fontSize="small" />
            <span>Add Town</span>
          </button>
        </div>

        {/* Error alert */}
        {error && (
          <div className="adc-alert adc-alert--error">
            <span>{error}</span>
            <button className="adc-alert-close" onClick={() => setError("")}>✕</button>
          </div>
        )}

        {/* Empty state */}
        {deliveryCharges.length === 0 ? (
          <div className="adc-empty">
            <div className="adc-empty-icon">🗺️</div>
            <p className="adc-empty-text">No delivery zones configured yet.</p>
            <p className="adc-empty-sub">Click "Add Town" to get started.</p>
          </div>
        ) : (
          <>
            {/* Card grid */}
            <div className="adc-grid">
              {deliveryCharges.map((charge, index) => (
                <div className="adc-card" key={charge._id || index}>
                  <div className="adc-card-top">
                    <div className="adc-card-index">#{index + 1}</div>
                    <div className="adc-card-actions">
                      <button
                        className="adc-icon-btn adc-icon-btn--edit"
                        onClick={() => {
                          setEditingCharge(charge);
                          setFormData({
                            town: charge.town,
                            charge: charge.charge,
                            isFreeDelivery: charge.isFreeDelivery || false,
                          });
                          setOpenDialog(true);
                          setError("");
                        }}
                        title="Edit"
                      >
                        <Edit fontSize="small" />
                      </button>
                      <button
                        className="adc-icon-btn adc-icon-btn--delete"
                        onClick={() => handleDelete(charge._id)}
                        title="Delete"
                      >
                        <Delete fontSize="small" />
                      </button>
                    </div>
                  </div>

                  <div className="adc-card-body">
                    <div className="adc-card-icon">📍</div>
                    <h3 className="adc-card-town">{charge.town}</h3>
                  </div>

                  <div className="adc-card-footer">
                    <div className="adc-card-charge">
                      {charge.isFreeDelivery ? (
                        <span className="adc-badge adc-badge--free">FREE Delivery</span>
                      ) : (
                        <span className="adc-charge-amount">₹{charge.charge}</span>
                      )}
                    </div>
                    <span className={`adc-badge ${charge.isFreeDelivery ? "adc-badge--free" : "adc-badge--paid"}`}>
                      {charge.isFreeDelivery ? "Free" : "Paid"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Total count */}
            <div className="adc-total">
              <span className="adc-total-badge">Total Towns: {deliveryCharges.length}</span>
            </div>
          </>
        )}
      </div>

      {/* Add / Edit Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle className="adc-dialog-title">
          {editingCharge ? "✏️ Edit Delivery Charge" : "➕ Add Delivery Charge"}
        </DialogTitle>
        <DialogContent className="adc-dialog-content">
          <TextField
            fullWidth
            autoFocus
            label="Town / City Name"
            value={formData.town}
            onChange={(e) => setFormData({ ...formData, town: e.target.value })}
            placeholder="e.g., Andheri, Bandra, Vashi"
            helperText="Enter the name of the town or city"
            className="adc-dialog-field"
          />
          <TextField
            fullWidth
            type="number"
            label="Delivery Charge (₹)"
            value={formData.charge}
            onChange={(e) => setFormData({ ...formData, charge: e.target.value })}
            disabled={formData.isFreeDelivery}
            helperText={formData.isFreeDelivery ? "Free delivery enabled" : "Enter delivery amount"}
            className="adc-dialog-field"
          />
          <FormControlLabel
            control={
              <Switch
                checked={formData.isFreeDelivery}
                onChange={(e) =>
                  setFormData({ ...formData, isFreeDelivery: e.target.checked })
                }
              />
            }
            label="Free Delivery"
            className="adc-dialog-switch"
          />
        </DialogContent>
        <DialogActions className="adc-dialog-actions">
          <Button onClick={() => setOpenDialog(false)} className="adc-btn-cancel">
            Cancel
          </Button>
          <button
            className="adc-btn-save"
            onClick={handleSave}
            disabled={!formData.town.trim() || (!formData.isFreeDelivery && !formData.charge)}
          >
            {editingCharge ? "Update" : "Save"}
          </button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default AdminDeliveryCharge;