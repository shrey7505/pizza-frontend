import React, { useState, useEffect } from "react";
import API_URL from "../../config/api";
import "./css/AdminSettings.css";

const DEFAULT_SETTINGS = {
  shopName: "",
  tagline: "",
  shopEmail: "",
  shopPhone: "",
  alternatePhone: "",
  shopAddress: "",
  city: "",
  pincode: "",
  state: "",
  country: "",
  openingTime: "",
  closingTime: "",
  openDays: "",
  gstNumber: "",
  panNumber: "",
  fssaiLicense: "",
  taxPercentage: 0,
  deliveryCharge: 0,
  freeDeliveryThreshold: 0,
  estimatedDeliveryTime: "",
  minOrderAmount: 0,
  cancellationTimeMinutes: 5,
  reviewReminderDelayMinutes: 120,
  invoiceFooter: "",
  showGSTOnInvoice: true,
  showDeliveryChargeOnInvoice: true,
  showTaxOnInvoice: true,
  ownerName: "",
  ownerEmail: "",
  ownerPhone: "",
  facebook: "",
  instagram: "",
  twitter: "",
  upiId: "",
};

const AdminSettings = () => {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  const token = localStorage.getItem("token");

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch(`${API_URL}/shop-settings`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (data.success) {
        setSettings({
          ...data.data,
          taxPercentage: data.data.taxPercentage || 0,
          deliveryCharge: data.data.deliveryCharge || 0,
          freeDeliveryThreshold: data.data.freeDeliveryThreshold || 0,
          minOrderAmount: data.data.minOrderAmount || 0,
          cancellationTimeMinutes: data.data.cancellationTimeMinutes || 5,
          reviewReminderDelayMinutes:
            data.data.reviewReminderDelayMinutes || 120,
        });
      }
    } catch {
      setError("Error fetching settings");
    } finally {
      setLoading(false);
    }
  };

  const toNum = (value, def = 0) => {
    if (value === "" || value === null || value === undefined) return def;
    const n = Number(value);
    return isNaN(n) ? def : n;
  };

  const handleSave = async () => {
    setSaving(true);
    setError("");
    setSuccess("");
    const body = {
      ...settings,
      taxPercentage: toNum(settings.taxPercentage, 0),
      deliveryCharge: toNum(settings.deliveryCharge, 0),
      freeDeliveryThreshold: toNum(settings.freeDeliveryThreshold, 0),
      minOrderAmount: toNum(settings.minOrderAmount, 0),
      cancellationTimeMinutes: toNum(settings.cancellationTimeMinutes, 5),
      reviewReminderDelayMinutes: toNum(
        settings.reviewReminderDelayMinutes,
        120,
      ),
    };
    try {
      const res = await fetch(`${API_URL}/shop-settings`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (data.success) {
        setSuccess("Settings saved successfully!");
        fetchSettings();
        setTimeout(() => setSuccess(""), 3000);
      } else {
        setError(data.message || "Error saving settings");
      }
    } catch {
      setError("Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  const set = (key, val) => setSettings((s) => ({ ...s, [key]: val }));
  const setNum = (key, val) => {
    const n = val === "" ? 0 : Number(val);
    set(key, isNaN(n) ? 0 : n);
  };

  if (loading) {
    return (
      <div className="as-loading">
        <div className="as-spinner" />
        <p>Loading settings…</p>
      </div>
    );
  }

  return (
    <div className="as-wrapper">
      <div className="as-container">
        {/* Header */}
        <div className="as-page-header">
          <h1 className="as-page-title">⚙️ Shop Settings</h1>
          <p className="as-page-subtitle">
            Manage your shop information, GST, delivery charges, and invoice
            settings
          </p>
        </div>

        {/* Alerts */}
        {error && (
          <div className="as-alert as-alert-error">
            ⚠️ {error}
            <button onClick={() => setError("")}>✕</button>
          </div>
        )}
        {success && (
          <div className="as-alert as-alert-success">
            ✅ {success}
            <button onClick={() => setSuccess("")}>✕</button>
          </div>
        )}

        {/* ── Shop Information ── */}
        <div className="as-section">
          <p className="as-section-title">🏪 Shop Information</p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">Shop Name</label>
              <input
                className="as-input"
                value={settings.shopName}
                onChange={(e) => set("shopName", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Tagline</label>
              <input
                className="as-input"
                value={settings.tagline}
                onChange={(e) => set("tagline", e.target.value)}
                placeholder="Delicious Pizza Since 2024"
              />
            </div>
            <div className="as-field">
              <label className="as-label">📧 Email</label>
              <input
                className="as-input"
                type="email"
                value={settings.shopEmail}
                onChange={(e) => set("shopEmail", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">📞 Phone</label>
              <input
                className="as-input"
                type="tel"
                value={settings.shopPhone}
                onChange={(e) => set("shopPhone", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Alternate Phone</label>
              <input
                className="as-input"
                type="tel"
                value={settings.alternatePhone}
                onChange={(e) => set("alternatePhone", e.target.value)}
              />
            </div>
            <div className="as-field as-field-full">
              <label className="as-label">📍 Address</label>
              <textarea
                className="as-input as-textarea"
                rows={2}
                value={settings.shopAddress}
                onChange={(e) => set("shopAddress", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">City</label>
              <input
                className="as-input"
                value={settings.city}
                onChange={(e) => set("city", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">State</label>
              <input
                className="as-input"
                value={settings.state}
                onChange={(e) => set("state", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Pincode</label>
              <input
                className="as-input"
                value={settings.pincode}
                onChange={(e) => set("pincode", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ── Business Hours ── */}
        <div className="as-section">
          <p className="as-section-title">🕐 Business Hours</p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">Opening Time</label>
              <input
                className="as-input"
                value={settings.openingTime}
                onChange={(e) => set("openingTime", e.target.value)}
                placeholder="11:00 AM"
              />
            </div>
            <div className="as-field">
              <label className="as-label">Closing Time</label>
              <input
                className="as-input"
                value={settings.closingTime}
                onChange={(e) => set("closingTime", e.target.value)}
                placeholder="11:00 PM"
              />
            </div>
            <div className="as-field as-field-full">
              <label className="as-label">Open Days</label>
              <input
                className="as-input"
                value={settings.openDays}
                onChange={(e) => set("openDays", e.target.value)}
                placeholder="Monday - Sunday"
              />
            </div>
          </div>
        </div>

        {/* ── GST & Tax ── */}
        <div className="as-section">
          <p className="as-section-title">🏷️ GST & Tax Information</p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">GST Number</label>
              <input
                className="as-input"
                value={settings.gstNumber}
                onChange={(e) => set("gstNumber", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">PAN Number</label>
              <input
                className="as-input"
                value={settings.panNumber}
                onChange={(e) => set("panNumber", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">FSSAI License</label>
              <input
                className="as-input"
                value={settings.fssaiLicense}
                onChange={(e) => set("fssaiLicense", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Tax Percentage (GST %)</label>
              <div className="as-input-suffix-wrap">
                <input
                  className="as-input as-input-suffix"
                  type="number"
                  value={settings.taxPercentage}
                  onChange={(e) => setNum("taxPercentage", e.target.value)}
                />
                <span className="as-suffix">%</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Delivery Settings ── */}
        <div className="as-section">
          <p className="as-section-title">🚚 Delivery Settings</p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">Delivery Charge (₹)</label>
              <input
                className="as-input"
                type="number"
                value={settings.deliveryCharge}
                onChange={(e) => setNum("deliveryCharge", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Free Delivery Threshold (₹)</label>
              <input
                className="as-input"
                type="number"
                value={settings.freeDeliveryThreshold}
                onChange={(e) =>
                  setNum("freeDeliveryThreshold", e.target.value)
                }
              />
              <p className="as-helper">
                Orders above this amount get free delivery
              </p>
            </div>
            <div className="as-field">
              <label className="as-label">Estimated Delivery Time</label>
              <input
                className="as-input"
                value={settings.estimatedDeliveryTime}
                onChange={(e) => set("estimatedDeliveryTime", e.target.value)}
                placeholder="30-45 minutes"
              />
            </div>
            <div className="as-field">
              <label className="as-label">Minimum Order Amount (₹)</label>
              <input
                className="as-input"
                type="number"
                value={settings.minOrderAmount}
                onChange={(e) => setNum("minOrderAmount", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ── Order & Cancellation ── */}
        <div className="as-section">
          <p className="as-section-title">⏱️ Order & Cancellation Settings</p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">Cancellation Time</label>
              <div className="as-input-suffix-wrap">
                <input
                  className="as-input as-input-suffix"
                  type="number"
                  value={settings.cancellationTimeMinutes}
                  onChange={(e) =>
                    setNum("cancellationTimeMinutes", e.target.value)
                  }
                />
                <span className="as-suffix">min</span>
              </div>
              <p className="as-helper">
                Time within which customers can cancel their order
              </p>
            </div>
            <div className="as-field">
              <label className="as-label">Review Reminder Delay</label>
              <div className="as-input-suffix-wrap">
                <input
                  className="as-input as-input-suffix"
                  type="number"
                  value={settings.reviewReminderDelayMinutes}
                  onChange={(e) =>
                    setNum("reviewReminderDelayMinutes", e.target.value)
                  }
                />
                <span className="as-suffix">min</span>
              </div>
              <p className="as-helper">
                Time after delivery to send review reminder email
              </p>
            </div>
          </div>
        </div>

        {/* ── Invoice Settings ── */}
        <div className="as-section">
          <p className="as-section-title">🧾 Invoice Settings</p>
          <div className="as-field" style={{ marginBottom: "1rem" }}>
            <label className="as-label">Invoice Footer Message</label>
            <textarea
              className="as-input as-textarea"
              rows={2}
              value={settings.invoiceFooter}
              onChange={(e) => set("invoiceFooter", e.target.value)}
              placeholder="Thank you for ordering with us!"
            />
          </div>
          <div className="as-toggles-row">
            <label className="as-toggle-label">
              <span className="as-switch">
                <input
                  type="checkbox"
                  checked={settings.showGSTOnInvoice}
                  onChange={(e) => set("showGSTOnInvoice", e.target.checked)}
                />
                <span className="as-switch-thumb" />
              </span>
              Show GST on Invoice
            </label>
            <label className="as-toggle-label">
              <span className="as-switch">
                <input
                  type="checkbox"
                  checked={settings.showDeliveryChargeOnInvoice}
                  onChange={(e) =>
                    set("showDeliveryChargeOnInvoice", e.target.checked)
                  }
                />
                <span className="as-switch-thumb" />
              </span>
              Show Delivery Charge on Invoice
            </label>
            <label className="as-toggle-label">
              <span className="as-switch">
                <input
                  type="checkbox"
                  checked={settings.showTaxOnInvoice}
                  onChange={(e) => set("showTaxOnInvoice", e.target.checked)}
                />
                <span className="as-switch-thumb" />
              </span>
              Show Tax on Invoice
            </label>
          </div>
        </div>

        {/* ── Owner Information ── */}
        <div className="as-section">
          <p className="as-section-title">👤 Owner Information</p>
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">Owner Name</label>
              <input
                className="as-input"
                value={settings.ownerName}
                onChange={(e) => set("ownerName", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Owner Email</label>
              <input
                className="as-input"
                type="email"
                value={settings.ownerEmail}
                onChange={(e) => set("ownerEmail", e.target.value)}
              />
            </div>
            <div className="as-field">
              <label className="as-label">Owner Phone</label>
              <input
                className="as-input"
                type="tel"
                value={settings.ownerPhone}
                onChange={(e) => set("ownerPhone", e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* ── Social Media ── */}
        <div className="as-section">
          <p className="as-section-title">📣 Social Media</p>
          <div className="as-grid-3">
            <div className="as-field">
              <label className="as-label">
                <span className="as-social-icon as-fb">f</span> Facebook URL
              </label>
              <input
                className="as-input"
                value={settings.facebook}
                onChange={(e) => set("facebook", e.target.value)}
                placeholder="https://facebook.com/yourpage"
              />
            </div>
            <div className="as-field">
              <label className="as-label">
                <span className="as-social-icon as-ig">✦</span> Instagram URL
              </label>
              <input
                className="as-input"
                value={settings.instagram}
                onChange={(e) => set("instagram", e.target.value)}
                placeholder="https://instagram.com/yourpage"
              />
            </div>
            <div className="as-field">
              <label className="as-label">
                <span className="as-social-icon as-tw">𝕏</span> Twitter / X URL
              </label>
              <input
                className="as-input"
                value={settings.twitter}
                onChange={(e) => set("twitter", e.target.value)}
                placeholder="https://twitter.com/yourpage"
              />
            </div>
          </div>
        </div>

        {/* ── Payment Settings ── */}
        <div className="as-section">
          <p className="as-section-title">
            💳 Payment Settings (UPI for Refunds)
          </p>
          <div className="as-grid-2">
            <div className="as-field">
              <label className="as-label">UPI ID</label>
              <input
                className="as-input"
                value={settings.upiId}
                onChange={(e) => set("upiId", e.target.value)}
                placeholder="shop@okhdfcbank"
              />
            </div>
          </div>
        </div>

        {/* Save Button */}
        <div className="as-save-row">
          <button
            className="as-btn-save"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="as-btn-spinner" /> Saving…
              </>
            ) : (
              "💾 Save All Settings"
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;
