import React, { useState, useEffect } from "react";
import {
  Box,
  Typography,
  Paper,
  Grid,
  Divider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  CircularProgress,
  Chip,
} from "@mui/material";
import {
  Download,
  Print,
  Store,
  Phone,
  Email,
  AccessTime,
  LocationOn,
  Receipt,
  Payment,
  LocalShipping,
} from "@mui/icons-material";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";
import API_URL from "../config/api";
import "./css/Invoice.css";

const Invoice = ({ order, onClose }) => {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState(false);

  useEffect(() => {
    fetchShopSettings();
  }, []);

  const fetchShopSettings = async () => {
    try {
      console.log("Fetching shop settings from:", `${API_URL}/shop-settings`);
      
      let response = await fetch(`${API_URL}/shop-settings`);
      
      if (!response.ok) {
        console.log("Trying admin endpoint...");
        const token = localStorage.getItem("token");
        response = await fetch(`${API_URL}/admin/settings`, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      
      const data = await response.json();
      console.log("Shop settings response:", data);
      
      if (data.success && data.data) {
        setSettings(data.data);
        console.log("Settings loaded:", data.data);
      } else {
        console.log("No settings found, using defaults");
        setFetchError(true);
        setSettings(getDefaultSettings());
      }
    } catch (error) {
      console.error("Error fetching settings:", error);
      setFetchError(true);
      setSettings(getDefaultSettings());
    } finally {
      setLoading(false);
    }
  };

  const getDefaultSettings = () => ({
    shopName: "🍕 Pizza Shop",
    tagline: "Delicious Pizza Since 2024",
    shopAddress: "📍 123 Food Street, Downtown, Mumbai - 400001",
    shopPhone: "+91 98765 43210",
    shopEmail: "contact@pizzashop.com",
    openingTime: "11:00 AM",
    closingTime: "11:00 PM",
    gstNumber: "27AAACA1234A1Z",
    taxPercentage: 5,
    showGSTOnInvoice: true,
    showDeliveryChargeOnInvoice: true,
    showTaxOnInvoice: true,
    invoiceFooter: "Thank you for ordering with us!",
  });

  const downloadPDF = async () => {
    const invoiceElement = document.getElementById("invoice-content");
    const canvas = await html2canvas(invoiceElement, {
      scale: 2,
      backgroundColor: "#ffffff",
      logging: false,
    });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const imgWidth = 210;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;
    pdf.addImage(imgData, "PNG", 0, 0, imgWidth, imgHeight);
    pdf.save(`Invoice_${order.orderId}.pdf`);
  };

  const printInvoice = () => {
    const printContent = document.getElementById("invoice-content");
    const originalContents = document.body.innerHTML;
    document.body.innerHTML = printContent.innerHTML;
    window.print();
    document.body.innerHTML = originalContents;
    window.location.reload();
  };

  const calculateGST = () => {
    const taxPercentage = parseFloat(settings?.taxPercentage) || 0;
    const gstAmount = (order.subtotal * taxPercentage) / 100;
    return Math.round(gstAmount);
  };

  // Helper function to get toppings display
  const getToppingsDisplay = (item) => {
    // Check for selectedToppings in the new structure
    if (item.selectedToppings && item.selectedToppings.length > 0) {
      return item.selectedToppings.map(topping => (
        <span key={topping._id || topping.name} className="invoice-topping-badge">
          {topping.name} (+₹{topping.price})
        </span>
      ));
    }
    return null;
  };

  // Get item details including size, crust, and toppings
  const getItemDetails = (item) => {
    const details = [];
    
    // Check for size in new structure
    if (item.selectedSize?.name) {
      details.push(`Size: ${item.selectedSize.name}`);
    } else if (item.size && item.size !== "none" && item.size !== "regular") {
      details.push(`Size: ${item.size}`);
    }
    
    // Check for crust in new structure
    if (item.selectedCrust?.name) {
      details.push(`Crust: ${item.selectedCrust.name}`);
    } else if (item.crust && item.crust !== "none") {
      details.push(`Crust: ${item.crust}`);
    }
    
    return details;
  };

  if (loading) {
    return (
      <div className="invoice-loading">
        <CircularProgress />
      </div>
    );
  }

  const shop = settings || getDefaultSettings();
  const taxPercentage = parseFloat(shop.taxPercentage) || 5;
  const gstAmount = calculateGST();

  return (
    <div className="invoice-container">
      {/* Action Buttons */}
      <div className="invoice-actions">
        <button className="invoice-btn download" onClick={downloadPDF}>
          <Download />
          Download PDF
        </button>
        <button className="invoice-btn print" onClick={printInvoice}>
          <Print />
          Print
        </button>
      </div>

      {/* Invoice Content */}
      <div id="invoice-content" className="invoice-content">
        {/* Header Section */}
        <div className="invoice-header">
          <div className="invoice-logo">
            <Store className="invoice-store-icon" />
            <h1 className="invoice-shop-name">{shop.shopName || "🍕 Pizza Shop"}</h1>
          </div>
          
          {shop.tagline && (
            <p className="invoice-tagline">{shop.tagline}</p>
          )}

          <div className="invoice-contact">
            <p><LocationOn /> {shop.shopAddress || "📍 123 Food Street, Downtown, Mumbai - 400001"}</p>
            <p><Phone /> {shop.shopPhone || "+91 98765 43210"}</p>
            {shop.shopEmail && <p><Email /> {shop.shopEmail}</p>}
            <p><AccessTime /> Open Daily: {shop.openingTime || "11:00 AM"} - {shop.closingTime || "11:00 PM"}</p>
          </div>
        </div>

        <div className="invoice-divider"></div>

        {/* Invoice Title */}
        <div className="invoice-title-section">
          <h2 className="invoice-title">TAX INVOICE</h2>
          <div className="invoice-badges">
            {shop.showGSTOnInvoice && shop.gstNumber && (
              <span className="invoice-badge">GST No: {shop.gstNumber}</span>
            )}
            {shop.fssaiLicense && (
              <span className="invoice-badge">FSSAI: {shop.fssaiLicense}</span>
            )}
          </div>
        </div>

        {/* Order & Customer Details */}
        <div className="invoice-details-grid">
          <div className="invoice-detail-card">
            <h4>ORDER DETAILS</h4>
            <p className="invoice-order-id">{order.orderId}</p>
            <p className="invoice-date">Placed on: {new Date(order.createdAt).toLocaleString()}</p>
          </div>
          <div className="invoice-detail-card">
            <h4>DELIVERY METHOD</h4>
            <span className={`invoice-delivery-badge ${order.deliveryDetails?.deliveryOption === "pickup" ? "pickup" : "delivery"}`}>
              {order.deliveryDetails?.deliveryOption === "pickup" ? "📦 Self Pickup" : "🚚 Home Delivery"}
            </span>
            {order.deliveryDetails?.deliveryOption === "delivery" && order.deliveryFee > 0 && (
              <p className="invoice-delivery-fee">Delivery Charge: ₹{order.deliveryFee}</p>
            )}
          </div>
        </div>

        {/* Customer Information */}
        <div className="invoice-customer-card">
          <h4>CUSTOMER INFORMATION</h4>
          <div className="invoice-customer-grid">
            <div>
              <p><strong>Name:</strong> {order.deliveryDetails.fullName}</p>
              <p><strong>Phone:</strong> {order.deliveryDetails.phone}</p>
            </div>
            {order.deliveryDetails.deliveryOption === "delivery" && (
              <div className="invoice-address">
                <p><strong>Delivery Address:</strong> {order.deliveryDetails.address}, {order.deliveryDetails.city}
                {order.deliveryDetails.pincode && ` - ${order.deliveryDetails.pincode}`}
                {order.deliveryDetails.landmark && `, Landmark: ${order.deliveryDetails.landmark}`}</p>
              </div>
            )}
            {order.deliveryDetails.deliveryOption === "pickup" && (
              <div>
                <p><strong>Pickup Location:</strong> {shop.shopAddress || "Store Address"}</p>
              </div>
            )}
          </div>
        </div>

        {/* Order Items Table */}
        <div className="invoice-table-wrapper">
          <table className="invoice-items-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Item Description</th>
                <th>Qty</th>
                <th>Unit Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, index) => {
                const itemDetails = getItemDetails(item);
                const toppings = getToppingsDisplay(item);
                
                return (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td className="invoice-item-cell">
                      <strong>{item.name}</strong>
                      {itemDetails.length > 0 && (
                        <div className="invoice-item-details">
                          {itemDetails.map((detail, i) => (
                            <span key={i} className="invoice-item-detail">
                              {detail}
                            </span>
                          ))}
                        </div>
                      )}
                      {toppings && (
                        <div className="invoice-item-toppings">
                          <span className="invoice-toppings-label">Toppings:</span>
                          <div className="invoice-toppings-list">
                            {toppings}
                          </div>
                        </div>
                      )}
                    </td>
                    <td className="invoice-text-center">{item.quantity}</td>
                    <td className="invoice-text-right">₹{item.price || item.basePrice}</td>
                    <td className="invoice-text-right invoice-bold">₹{item.totalPrice}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Payment Summary */}
        <div className="invoice-summary">
          <div className="invoice-payment-info">
            <h4>PAYMENT INFORMATION</h4>
            <p><strong>Method:</strong> {order.paymentMethod === "cod" ? "Cash on Delivery" : order.paymentMethod === "razorpay" ? "Online Payment (Razorpay)" : order.paymentMethod}</p>
            <p><strong>Status:</strong> <span className={`invoice-payment-status ${order.paymentStatus === "paid" ? "paid" : "pending"}`}>{order.paymentStatus === "paid" ? "Paid" : "Pending"}</span></p>
          </div>
          <div className="invoice-totals">
            <p><strong>Subtotal:</strong> ₹{order.subtotal}</p>
            {shop.showDeliveryChargeOnInvoice && order.deliveryFee > 0 && (
              <p><strong>Delivery Fee:</strong> ₹{order.deliveryFee}</p>
            )}
            {shop.showTaxOnInvoice && taxPercentage > 0 && (
              <p><strong>GST ({taxPercentage}%):</strong> ₹{gstAmount}</p>
            )}
            {order.discountAmount > 0 && (
              <p className="invoice-discount"><strong>Discount ({order.appliedPromoCode}):</strong> -₹{order.discountAmount}</p>
            )}
            <div className="invoice-divider-light"></div>
            <p className="invoice-grand-total">Grand Total: ₹{order.totalAmount}</p>
          </div>
        </div>

        {/* Footer */}
        <div className="invoice-footer">
          <p>{shop.invoiceFooter || "Thank you for ordering with us!"}</p>
          <p className="invoice-footer-contact">For queries, contact: {shop.shopPhone || "support@pizzashop.com"} | {shop.shopEmail || "contact@pizzashop.com"}</p>
          <p className="invoice-footer-note">** This is a computer generated invoice. No signature required. **</p>
        </div>
      </div>

      {/* Close Button */}
      <div className="invoice-close">
        <button className="invoice-close-btn" onClick={onClose}>
          Close
        </button>
      </div>
    </div>
  );
};

export default Invoice;