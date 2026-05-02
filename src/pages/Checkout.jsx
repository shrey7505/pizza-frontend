import React, { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import RazorpayPayment from "../components/RazorpayPayment";
import PromoCode from "../components/PromoCode";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions,
  IconButton,
  CircularProgress,
  Rating,
} from "@mui/material";
import {
  CheckCircle,
  Close as CloseIcon,
  LocationOn,
  Delete as DeleteIcon,
  Home as HomeIcon,
  Work as WorkIcon,
  Business as OtherIcon,
  MyLocation,
  ArrowBack,
  ArrowForward,
  ShoppingCart,
} from "@mui/icons-material";
import Invoice from "../components/Invoice";
import API_URL from "../config/api";
import "./css/Checkout.css";

const FOOD_ICONS = [
  "🍕", "🥤", "🍔", "🍟", "🍩", "🌮", "🧁", "🍦", "🥪", "🍿",
  "🍫", "🧆", "🥗", "🍜", "🥘", "🍝", "🍛", "🍣", "🥟", "🍱",
  "🍚", "🍢", "🍡", "🍧", "🌯", "🫔", "🥙", "🧇", "🥞", "🫕",
];

const STEPS = ["Delivery", "Review", "Payment"];

// Address Autocomplete Component
const AddressAutocomplete = ({ value, onChange, onSelect, placeholder, error }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const inputRef = useRef(null);
  const suggestionsRef = useRef(null);

  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func(...args), delay);
    };
  };

  const fetchSuggestions = async (query) => {
    if (!query || query.length < 3) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoading(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          query
        )}&limit=5&addressdetails=1&countrycodes=in`
      );
      const data = await response.json();
      
      if (data && data.length > 0) {
        const formattedSuggestions = data.map((item) => ({
          displayName: item.display_name,
          lat: parseFloat(item.lat),
          lon: parseFloat(item.lon),
          address: {
            road: item.address?.road || "",
            city: item.address?.city || item.address?.town || item.address?.village || "",
            state: item.address?.state || "",
            pincode: item.address?.postcode || "",
            country: item.address?.country || "",
          },
        }));
        setSuggestions(formattedSuggestions);
        setShowSuggestions(true);
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    } catch (error) {
      console.error("Error fetching address suggestions:", error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const debouncedFetch = useCallback(debounce(fetchSuggestions, 500), []);

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange({ target: { value: newValue } });
    debouncedFetch(newValue);
  };

  const handleSelectSuggestion = (suggestion) => {
    setSelectedAddress(suggestion);
    onChange({ target: { value: suggestion.displayName } });
    setShowSuggestions(false);
    if (onSelect) {
      onSelect(suggestion);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(event.target) &&
        inputRef.current &&
        !inputRef.current.contains(event.target)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div style={{ position: "relative", width: "100%" }}>
      <input
        ref={inputRef}
        className={`ck-input ${error ? "error" : ""}`}
        value={value}
        onChange={handleInputChange}
        onFocus={() => value && value.length > 2 && setShowSuggestions(suggestions.length > 0)}
        placeholder={placeholder}
        autoComplete="off"
      />
      {isLoading && (
        <div className="ck-suggestion-loading">
          <CircularProgress size={16} />
          <span>Searching...</span>
        </div>
      )}
      {showSuggestions && suggestions.length > 0 && (
        <div ref={suggestionsRef} className="ck-suggestions-dropdown">
          {suggestions.map((suggestion, index) => (
            <div
              key={index}
              className="ck-suggestion-item"
              onClick={() => handleSelectSuggestion(suggestion)}
            >
              <LocationOn className="ck-suggestion-icon" />
              <div className="ck-suggestion-text">
                <div className="ck-suggestion-main">
                  {suggestion.displayName.length > 60
                    ? suggestion.displayName.substring(0, 60) + "..."
                    : suggestion.displayName}
                </div>
                {suggestion.address.pincode && (
                  <div className="ck-suggestion-pincode">📍 PIN: {suggestion.address.pincode}</div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const Checkout = () => {
  const navigate = useNavigate();
  const { cart, totalAmount, clearCart } = useCart();
  const { user } = useAuth();

  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [error, setError] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [currentOrder, setCurrentOrder] = useState(null);
  const [showAllAddresses, setShowAllAddresses] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);

  const [appliedPromo, setAppliedPromo] = useState(null);
  const [discountAmount, setDiscountAmount] = useState(0);

  const [showRazorpay, setShowRazorpay] = useState(false);
  const [razorpayOrderData, setRazorpayOrderData] = useState(null);

  const [shopSettings, setShopSettings] = useState({
    minOrderAmount: 0,
    taxPercentage: 0,
    deliveryTime: "30-45 minutes",
    defaultDeliveryCharge: 50,
  });
  const [deliveryCharge, setDeliveryCharge] = useState(0);
  const [taxAmount, setTaxAmount] = useState(0);
  const [isFetchingCharge, setIsFetchingCharge] = useState(false);
  const [deliveryChargeNote, setDeliveryChargeNote] = useState("");

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);

  const [deliveryDetails, setDeliveryDetails] = useState({
    fullName: user?.name || "",
    phone: user?.phone || "",
    address: "",
    city: "",
    pincode: "",
    landmark: "",
    lat: null,
    lng: null,
  });

  const [deliveryOption, setDeliveryOption] = useState("delivery");
  const [deliveryTime, setDeliveryTime] = useState("asap");
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [errors, setErrors] = useState({});
  const [foodIconPositions, setFoodIconPositions] = useState([]);

  const token = localStorage.getItem("token");

  const subtotalAfterTax = totalAmount + taxAmount;
  const grandTotal = subtotalAfterTax + deliveryCharge - discountAmount;

  // Generate floating food icon positions
  useEffect(() => {
    const positions = FOOD_ICONS.map(() => ({
      top: Math.random() * 90,
      left: Math.random() * 95,
      duration: 14 + Math.random() * 14,
      delay: Math.random() * 10,
      size: 1.3 + Math.random() * 1.5,
    }));
    setFoodIconPositions(positions);
  }, []);

  useEffect(() => {
    const fetchShopSettings = async () => {
      try {
        const response = await fetch(`${API_URL}/shop/settings`);
        const data = await response.json();
        if (data.success) {
          setShopSettings({
            minOrderAmount: data.data.minOrderAmount || 0,
            taxPercentage: data.data.taxPercentage || 0,
            deliveryTime: data.data.deliveryTime || "30-45 minutes",
            defaultDeliveryCharge: data.data.defaultDeliveryCharge || 50,
          });
        }
      } catch (err) {
        console.error("Error fetching shop settings:", err);
      }
    };
    fetchShopSettings();
  }, []);

  const loadAddresses = async () => {
    try {
      const response = await fetch(`${API_URL}/addresses`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      setAddresses(data.data || []);
    } catch (err) {
      console.error("Error loading addresses:", err);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  useEffect(() => {
    const fetchDeliveryCharge = async () => {
      if (deliveryOption !== "delivery" || !deliveryDetails.city) {
        setDeliveryCharge(0);
        setDeliveryChargeNote("");
        return;
      }
      setIsFetchingCharge(true);
      try {
        const response = await fetch(
          `${API_URL}/shop/delivery-charge/${encodeURIComponent(deliveryDetails.city)}`,
        );
        const data = await response.json();
        if (data.success) {
          setDeliveryCharge(data.data.charge);
          if (data.data.isFreeDelivery) {
            setDeliveryChargeNote(
              `✨ Free delivery in ${deliveryDetails.city}!`,
            );
          } else if (data.data.town === "default") {
            setDeliveryChargeNote(
              `📍 Standard delivery charge: ₹${data.data.charge}`,
            );
          } else {
            setDeliveryChargeNote(
              `📍 Delivery charge for ${deliveryDetails.city}: ₹${data.data.charge}`,
            );
          }
        } else {
          setDeliveryCharge(shopSettings.defaultDeliveryCharge);
          setDeliveryChargeNote(
            `📍 Standard delivery charge: ₹${shopSettings.defaultDeliveryCharge}`,
          );
        }
      } catch (err) {
        setDeliveryCharge(shopSettings.defaultDeliveryCharge);
        setDeliveryChargeNote(
          `📍 Standard delivery charge: ₹${shopSettings.defaultDeliveryCharge}`,
        );
      } finally {
        setIsFetchingCharge(false);
      }
    };
    const t = setTimeout(fetchDeliveryCharge, 500);
    return () => clearTimeout(t);
  }, [
    deliveryDetails.city,
    deliveryOption,
    shopSettings.defaultDeliveryCharge,
  ]);

  useEffect(() => {
    setTaxAmount((totalAmount * (shopSettings.taxPercentage || 0)) / 100);
  }, [totalAmount, shopSettings.taxPercentage]);

  useEffect(() => {
    setAppliedPromo(null);
    setDiscountAmount(0);
  }, [cart.items]);

  const handlePromoApply = (promoData) => {
    if (promoData) {
      setAppliedPromo(promoData);
      setDiscountAmount(promoData.discountAmount);
      setError("");
    } else {
      setAppliedPromo(null);
      setDiscountAmount(0);
    }
  };

  const handlePromoRemove = () => {
    setAppliedPromo(null);
    setDiscountAmount(0);
  };

  const validateMinOrder = () => {
    const minAmount = shopSettings.minOrderAmount || 0;
    if (minAmount > 0 && totalAmount < minAmount) {
      setError(
        `Minimum order amount is ₹${minAmount}. Current subtotal: ₹${totalAmount}`,
      );
      return false;
    }
    return true;
  };

  const getCurrentLocation = () => {
    setGettingLocation(true);
    setError("");
    if (!navigator.geolocation) {
      setError("Geolocation is not supported by your browser");
      setGettingLocation(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const { latitude, longitude } = position.coords;
        try {
          const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&addressdetails=1`,
          );
          const data = await response.json();
          if (data?.address) {
            const addr = data.address;
            setDeliveryDetails({
              ...deliveryDetails,
              address:
                `${addr.house_number || ""} ${addr.road || ""} ${addr.suburb || ""}`.trim() ||
                data.display_name.split(",")[0],
              city: addr.city || addr.town || addr.village || "",
              pincode: addr.postcode || "",
              lat: latitude,
              lng: longitude,
            });
            alert("📍 Location detected! Address filled automatically.");
          } else {
            setDeliveryDetails({
              ...deliveryDetails,
              lat: latitude,
              lng: longitude,
              address: `${latitude}, ${longitude}`,
            });
            alert("📍 Location detected! Please enter your address manually.");
          }
        } catch {
          setDeliveryDetails({
            ...deliveryDetails,
            lat: latitude,
            lng: longitude,
            address: `${latitude}, ${longitude}`,
          });
          alert("📍 Location detected! Please enter your address manually.");
        }
        setGettingLocation(false);
        setSelectedAddressId(null);
      },
      (err) => {
        const msgs = {
          [err.PERMISSION_DENIED]:
            "Please allow location access in your browser.",
          [err.POSITION_UNAVAILABLE]: "Location information is unavailable.",
          [err.TIMEOUT]: "Location request timed out.",
        };
        setError(
          "Unable to get your location. " +
            (msgs[err.code] || "Please check your location settings."),
        );
        setGettingLocation(false);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const saveAddressToDatabase = async () => {
    if (deliveryOption !== "delivery") return false;
    if (
      !deliveryDetails.fullName ||
      !deliveryDetails.phone ||
      !deliveryDetails.address ||
      !deliveryDetails.city ||
      !deliveryDetails.pincode
    )
      return false;
    const exists = addresses.some(
      (a) =>
        a.address === deliveryDetails.address &&
        a.city === deliveryDetails.city &&
        a.pincode === deliveryDetails.pincode,
    );
    if (exists) return true;
    try {
      const response = await fetch(`${API_URL}/addresses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          fullName: deliveryDetails.fullName,
          phone: deliveryDetails.phone,
          address: deliveryDetails.address,
          city: deliveryDetails.city,
          pincode: deliveryDetails.pincode,
          landmark: deliveryDetails.landmark || "",
          addressType: "home",
          isDefault: addresses.length === 0,
        }),
      });
      const data = await response.json();
      if (data.success) {
        await loadAddresses();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const deleteAddress = async (id) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      await fetch(`${API_URL}/addresses/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      loadAddresses();
      if (selectedAddressId === id) setSelectedAddressId(null);
    } catch (err) {
      console.error(err);
    }
  };

  const selectAddress = (address) => {
    setSelectedAddressId(address._id);
    setDeliveryDetails({
      ...deliveryDetails,
      fullName: address.fullName,
      phone: address.phone,
      address: address.address,
      city: address.city,
      pincode: address.pincode,
      landmark: address.landmark || "",
    });
    setErrors({});
  };

  // Handle address selection from autocomplete
  const handleAddressSelect = (suggestion) => {
    if (suggestion.address.city) {
      setDeliveryDetails(prev => ({
        ...prev,
        city: suggestion.address.city,
        pincode: suggestion.address.pincode || prev.pincode,
      }));
    }
  };

  const getAddressIcon = (type) => {
    if (type === "home") return <HomeIcon className="ck-addr-icon" />;
    if (type === "work") return <WorkIcon className="ck-addr-icon" />;
    return <OtherIcon className="ck-addr-icon" />;
  };

  const getAddressPreview = (address) => {
    const s =
      address.address.length > 25
        ? address.address.substring(0, 25) + "…"
        : address.address;
    return `${s}, ${address.city}`;
  };

  const validateDeliveryForm = () => {
    const e = {};
    if (!deliveryDetails.fullName) e.fullName = "Full name is required";
    if (!deliveryDetails.phone) e.phone = "Phone number is required";
    if (deliveryOption === "delivery") {
      if (!deliveryDetails.address) e.address = "Address is required";
      if (!deliveryDetails.city) e.city = "City is required";
      if (!deliveryDetails.pincode) e.pincode = "Pincode is required";
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleNext = () => {
    if (activeStep === 0 && !validateDeliveryForm()) return;
    if (activeStep < STEPS.length - 1) setActiveStep((s) => s + 1);
  };

  const handleBack = () => {
    if (activeStep > 0) setActiveStep((s) => s - 1);
  };

  const prepareOrderData = () => {
    const finalTotal =
      totalAmount + taxAmount + deliveryCharge - discountAmount;

    const processedItems = cart.items.map((item) => {
      const cartToppings = item.selectedToppings || [];

      const formattedToppings = cartToppings.map((topping) => ({
        toppingId: topping.toppingId || topping._id,
        name: topping.name,
        price: topping.price,
      }));

      const hasSize =
        item.size && item.size !== "none" && item.size !== "regular";
      const hasCrust = item.crust && item.crust !== "none";
      const hasToppings = formattedToppings.length > 0;

      return {
        productId: item.product?._id || item.product,
        name: item.name,
        basePrice: item.price,
        quantity: item.quantity,
        hasSizes: hasSize,
        selectedSize: hasSize
          ? {
              name: item.size,
              price: item.price,
            }
          : null,
        hasCrusts: hasCrust,
        selectedCrust: hasCrust
          ? {
              name: item.crust,
              price: 0,
            }
          : null,
        hasToppings: hasToppings,
        selectedToppings: formattedToppings,
        totalPrice: item.totalPrice,
        price: item.price,
        size: item.size || null,
        crust: item.crust || null,
      };
    });

    return {
      items: processedItems,
      subtotal: totalAmount,
      deliveryFee: deliveryCharge,
      appliedPromoCode: appliedPromo?.code || null,
      discountAmount: discountAmount,
      taxAmount: taxAmount,
      gstAmount: taxAmount,
      totalAmount: finalTotal,
      deliveryDetails: {
        fullName: deliveryDetails.fullName,
        phone: deliveryDetails.phone,
        address: deliveryOption === "delivery" ? deliveryDetails.address : null,
        city: deliveryOption === "delivery" ? deliveryDetails.city : null,
        pincode: deliveryOption === "delivery" ? deliveryDetails.pincode : null,
        landmark: deliveryOption === "delivery" ? deliveryDetails.landmark : null,
        lat: deliveryDetails.lat || null,
        lng: deliveryDetails.lng || null,
        deliveryOption,
        deliveryTime,
      },
      paymentMethod: paymentMethod === "razorpay" ? "razorpay" : "cod",
      specialInstructions,
    };
  };

  const placeOrderCOD = async () => {
    if (!validateMinOrder()) return;
    setLoading(true);
    setError("");
    try {
      await saveAddressToDatabase();
      const orderData = prepareOrderData();

      const response = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(orderData),
      });
      const data = await response.json();
      if (data.success) {
        setCurrentOrder(data.data);
        setOrderPlaced(true);
        setActiveStep(3);
        setAppliedPromo(null);
        setDiscountAmount(0);
        setTimeout(() => clearCart(), 2000);
      } else {
        setError(data.message || "Failed to place order");
      }
    } catch (err) {
      console.error("COD order error:", err);
      setError("Failed to place order. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpayPayment = async () => {
    if (!validateMinOrder()) return;
    setLoading(true);
    setError("");
    try {
      await saveAddressToDatabase();
      const orderData = prepareOrderData();
      const now = new Date();
      const pad = (n) => String(n).padStart(2, "0");
      const orderId = `ORD${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;

      setRazorpayOrderData({
        ...orderData,
        orderId,
        customerEmail: user?.email,
      });
      setShowRazorpay(true);
    } catch (err) {
      console.error("Razorpay preparation error:", err);
      setError("Failed to prepare payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleRazorpaySuccess = async (result) => {
    setShowRazorpay(false);
    try {
      const response = await fetch(`${API_URL}/orders/${result.orderId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await response.json();
      if (data.success) {
        setCurrentOrder(data.data);
        setOrderPlaced(true);
        setActiveStep(3);
        setAppliedPromo(null);
        setDiscountAmount(0);
        setTimeout(() => clearCart(), 2000);
      }
    } catch (err) {
      console.error("Razorpay success error:", err);
      setError("Payment successful but order fetch failed");
    }
  };

  const handleRazorpayFailure = (err) => {
    setError(err || "Payment failed. Please try again.");
    setShowRazorpay(false);
  };

  const handlePlaceOrder = () => {
    if (paymentMethod === "razorpay") handleRazorpayPayment();
    else placeOrderCOD();
  };

  // ── Empty cart ──
  if (cart.items?.length === 0 && !orderPlaced) {
    return (
      <div className="ck-root">
        <FloatingFood positions={foodIconPositions} />
        <div className="ck-blob ck-blob-1" />
        <div className="ck-blob ck-blob-2" />
        <div className="ck-empty-wrap">
          <div className="ck-empty-icon">
            <ShoppingCart />
          </div>
          <h2>Your cart is empty</h2>
          <p>Add some delicious items before checking out!</p>
          <button className="ck-btn-primary" onClick={() => navigate("/menu")}>
            Browse Menu
          </button>
        </div>
      </div>
    );
  }

  // ── Order placed success ──
  if (orderPlaced && currentOrder) {
    return (
      <div className="ck-root">
        <FloatingFood positions={foodIconPositions} />
        <div className="ck-blob ck-blob-1" />
        <div className="ck-blob ck-blob-2" />
        <div className="ck-success-wrap">
          <div className="ck-success-card">
            <div className="ck-success-icon">
              <CheckCircle />
            </div>
            <h2>Order Placed! 🎉</h2>
            <p>Thank you! Your food is being prepared.</p>
            <div className="ck-success-id">
              Order ID: <strong>{currentOrder.orderId}</strong>
            </div>
            <div className="ck-success-btns">
              <button
                className="ck-btn-primary"
                onClick={() => setShowInvoice(true)}
              >
                View Invoice
              </button>
              <button className="ck-btn-ghost" onClick={() => navigate("/")}>
                Back to Home
              </button>
            </div>
            <button className="ck-btn-text" onClick={() => navigate("/menu")}>
              Continue Shopping
            </button>
          </div>
        </div>

        <Dialog
          open={showInvoice}
          onClose={() => setShowInvoice(false)}
          maxWidth="md"
          fullWidth
          PaperProps={{ className: "ck-dialog-paper" }}
        >
          <DialogTitle className="ck-dialog-title">
            Invoice
            <IconButton
              onClick={() => setShowInvoice(false)}
              className="ck-dialog-close"
            >
              <CloseIcon />
            </IconButton>
          </DialogTitle>
          <DialogContent>
            <Invoice
              order={currentOrder}
              onClose={() => setShowInvoice(false)}
            />
          </DialogContent>
          <DialogActions>
            <button
              className="ck-btn-ghost"
              onClick={() => setShowInvoice(false)}
            >
              Close
            </button>
          </DialogActions>
        </Dialog>
      </div>
    );
  }

  // ── Main checkout ──
  return (
    <div className="ck-root">
      <FloatingFood positions={foodIconPositions} />
      <div className="ck-blob ck-blob-1" aria-hidden="true" />
      <div className="ck-blob ck-blob-2" aria-hidden="true" />

      <div className="ck-wrapper">
        {/* Header */}
        <div className="ck-header">
          <h1 className="ck-title">Checkout</h1>
          {/* Stepper */}
          <div className="ck-stepper">
            {STEPS.map((label, i) => (
              <React.Fragment key={label}>
                <div
                  className={`ck-step ${i === activeStep ? "active" : ""} ${i < activeStep ? "done" : ""}`}
                >
                  <div className="ck-step-dot">
                    {i < activeStep ? "✓" : i + 1}
                  </div>
                  <span className="ck-step-label">{label}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div
                    className={`ck-step-line ${i < activeStep ? "done" : ""}`}
                  />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Error banner */}
        {error && (
          <div className="ck-error">
            <span>{error}</span>
            <button onClick={() => setError("")}>
              <CloseIcon fontSize="small" />
            </button>
          </div>
        )}

        <div className="ck-layout">
          {/* ── LEFT PANEL ── */}
          <div className="ck-left">
            <div className="ck-panel">
              {/* STEP 0 – Delivery Details */}
              {activeStep === 0 && (
                <div className="ck-step-content">
                  <h2 className="ck-section-title">Delivery Details</h2>

                  {/* Delivery option toggle */}
                  <div className="ck-toggle-group">
                    {["delivery", "pickup"].map((opt) => (
                      <button
                        key={opt}
                        className={`ck-toggle-btn ${deliveryOption === opt ? "active" : ""}`}
                        onClick={() => setDeliveryOption(opt)}
                      >
                        {opt === "delivery" ? "🛵 Home Delivery" : "🏪 Pickup"}
                      </button>
                    ))}
                  </div>

                  {/* Delivery charge note */}
                  {deliveryOption === "delivery" && deliveryChargeNote && (
                    <div className="ck-info-banner">{deliveryChargeNote}</div>
                  )}

                  {/* Saved addresses */}
                  {deliveryOption === "delivery" && addresses.length > 0 && (
                    <div className="ck-saved-addresses">
                      <div className="ck-saved-header">
                        <span>
                          <LocationOn className="ck-icon-sm" /> Saved Addresses
                          ({addresses.length})
                        </span>
                        {addresses.length > 3 && (
                          <button
                            className="ck-link-btn"
                            onClick={() => setShowAllAddresses(true)}
                          >
                            View All
                          </button>
                        )}
                      </div>
                      <div className="ck-addr-grid">
                        {addresses.slice(0, 3).map((addr) => (
                          <div
                            key={addr._id}
                            className={`ck-addr-card ${selectedAddressId === addr._id ? "selected" : ""}`}
                            onClick={() => selectAddress(addr)}
                          >
                            <div className="ck-addr-top">
                              <div className="ck-addr-name">
                                {getAddressIcon(addr.addressType)}
                                <strong>{addr.fullName}</strong>
                              </div>
                              <div className="ck-addr-actions">
                                {addr.isDefault && (
                                  <span className="ck-badge-default">
                                    Default
                                  </span>
                                )}
                                <button
                                  className="ck-icon-btn"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    deleteAddress(addr._id);
                                  }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </button>
                              </div>
                            </div>
                            <div className="ck-addr-phone">📞 {addr.phone}</div>
                            <div className="ck-addr-text">
                              {getAddressPreview(addr)}
                            </div>
                            <div className="ck-addr-pin">📍 {addr.pincode}</div>
                            <button
                              className="ck-deliver-here-btn"
                              onClick={(e) => {
                                e.stopPropagation();
                                selectAddress(addr);
                              }}
                            >
                              Deliver Here
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="ck-form-divider">
                    {addresses.length > 0
                      ? "Or enter a new address:"
                      : "Enter your delivery details:"}
                  </div>

                  {/* Form fields */}
                  <div className="ck-form-row">
                    <div className="ck-field">
                      <label className="ck-label">Full Name *</label>
                      <input
                        className={`ck-input ${errors.fullName ? "error" : ""}`}
                        value={deliveryDetails.fullName}
                        onChange={(e) => {
                          setDeliveryDetails({
                            ...deliveryDetails,
                            fullName: e.target.value,
                          });
                          setSelectedAddressId(null);
                        }}
                        placeholder="Your full name"
                      />
                      {errors.fullName && (
                        <span className="ck-field-error">
                          {errors.fullName}
                        </span>
                      )}
                    </div>
                    <div className="ck-field">
                      <label className="ck-label">Phone Number *</label>
                      <input
                        className={`ck-input ${errors.phone ? "error" : ""}`}
                        value={deliveryDetails.phone}
                        onChange={(e) => {
                          setDeliveryDetails({
                            ...deliveryDetails,
                            phone: e.target.value,
                          });
                          setSelectedAddressId(null);
                        }}
                        placeholder="10-digit mobile number"
                      />
                      {errors.phone && (
                        <span className="ck-field-error">{errors.phone}</span>
                      )}
                    </div>
                  </div>

                  {deliveryOption === "delivery" && (
                    <>
                      <button
                        className="ck-location-btn"
                        onClick={getCurrentLocation}
                        disabled={gettingLocation}
                      >
                        <MyLocation fontSize="small" />
                        {gettingLocation
                          ? "Detecting location…"
                          : "Use My Current Location"}
                      </button>

                      <div className="ck-field">
                        <label className="ck-label">City *</label>
                        <input
                          className={`ck-input ${errors.city ? "error" : ""}`}
                          value={deliveryDetails.city}
                          onChange={(e) => {
                            setDeliveryDetails({
                              ...deliveryDetails,
                              city: e.target.value,
                            });
                            setSelectedAddressId(null);
                          }}
                          placeholder="Your city"
                        />
                        {errors.city && (
                          <span className="ck-field-error">{errors.city}</span>
                        )}
                      </div>

                      {/* Address field with autocomplete */}
                      <div className="ck-field">
                        <label className="ck-label">Address *</label>
                        <AddressAutocomplete
                          value={deliveryDetails.address}
                          onChange={(e) => {
                            setDeliveryDetails({
                              ...deliveryDetails,
                              address: e.target.value,
                            });
                            setSelectedAddressId(null);
                          }}
                          onSelect={handleAddressSelect}
                          placeholder="House No, Street, Area (Start typing for suggestions)"
                          error={errors.address}
                        />
                        {errors.address && (
                          <span className="ck-field-error">{errors.address}</span>
                        )}
                        <small className="ck-field-hint">
                          💡 Start typing your address for suggestions (e.g., "Mumbai Central", "Andheri East")
                        </small>
                      </div>

                      <div className="ck-form-row">
                        <div className="ck-field">
                          <label className="ck-label">Pincode *</label>
                          <input
                            className={`ck-input ${errors.pincode ? "error" : ""}`}
                            value={deliveryDetails.pincode}
                            onChange={(e) => {
                              setDeliveryDetails({
                                ...deliveryDetails,
                                pincode: e.target.value,
                              });
                              setSelectedAddressId(null);
                            }}
                            placeholder="6-digit pincode"
                          />
                          {errors.pincode && (
                            <span className="ck-field-error">
                              {errors.pincode}
                            </span>
                          )}
                        </div>
                        <div className="ck-field">
                          <label className="ck-label">Landmark</label>
                          <input
                            className="ck-input"
                            value={deliveryDetails.landmark}
                            onChange={(e) => {
                              setDeliveryDetails({
                                ...deliveryDetails,
                                landmark: e.target.value,
                              });
                              setSelectedAddressId(null);
                            }}
                            placeholder="Near landmark (optional)"
                          />
                        </div>
                      </div>
                    </>
                  )}

                  <div className="ck-field">
                    <label className="ck-label">Special Instructions</label>
                    <textarea
                      className="ck-textarea"
                      value={specialInstructions}
                      onChange={(e) => setSpecialInstructions(e.target.value)}
                      placeholder="Any special requests for your order?"
                      rows={2}
                    />
                  </div>
                </div>
              )}

              {/* STEP 1 – Review Order */}
              {activeStep === 1 && (
                <div className="ck-step-content">
                  <h2 className="ck-section-title">Review Your Order</h2>
                  <div className="ck-info-banner">
                    Please review before proceeding to payment.
                  </div>

                  <div className="ck-items-list">
                    {cart.items.map((item) => (
                      <div key={item._id} className="ck-review-item">
                        <div className="ck-review-item-info">
                          <span className="ck-review-item-name">
                            {item.name} × {item.quantity}
                          </span>
                          <div className="ck-review-item-meta">
                            {item.size &&
                              item.size !== "none" &&
                              item.size !== "regular" && (
                                <span>Size: {item.size}</span>
                              )}
                            {item.crust && item.crust !== "none" && (
                              <span>Crust: {item.crust}</span>
                            )}
                          </div>
                        </div>
                        <span className="ck-review-item-price">
                          ₹{item.totalPrice}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="ck-review-section">
                    <h3 className="ck-sub-title">Delivery Details</h3>
                    <div className="ck-review-details">
                      <div className="ck-review-row">
                        <span>Name</span>
                        <span>{deliveryDetails.fullName}</span>
                      </div>
                      <div className="ck-review-row">
                        <span>Phone</span>
                        <span>{deliveryDetails.phone}</span>
                      </div>
                      {deliveryOption === "delivery" ? (
                        <>
                          <div className="ck-review-row">
                            <span>City</span>
                            <span>{deliveryDetails.city}</span>
                          </div>
                          <div className="ck-review-row">
                            <span>Address</span>
                            <span>{deliveryDetails.address}</span>
                          </div>
                          <div className="ck-review-row">
                            <span>Pincode</span>
                            <span>{deliveryDetails.pincode}</span>
                          </div>
                          <div className="ck-review-row">
                            <span>Delivery Fee</span>
                            <span
                              className={deliveryCharge === 0 ? "ck-free" : ""}
                            >
                              {deliveryCharge === 0
                                ? "FREE"
                                : `₹${deliveryCharge}`}
                            </span>
                          </div>
                        </>
                      ) : (
                        <div className="ck-review-row">
                          <span>Option</span>
                          <span>Pickup from store</span>
                        </div>
                      )}
                      <div className="ck-review-row">
                        <span>Time</span>
                        <span>
                          {deliveryTime === "asap" ? "ASAP" : "Scheduled"}
                        </span>
                      </div>
                      {specialInstructions && (
                        <div className="ck-review-row">
                          <span>Instructions</span>
                          <span>{specialInstructions}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 2 – Payment */}
              {activeStep === 2 && (
                <div className="ck-step-content">
                  <h2 className="ck-section-title">Payment Method</h2>

                  <div className="ck-payment-options">
                    {[
                      {
                        value: "razorpay",
                        icon: "💳",
                        title: "Card / UPI / NetBanking",
                        sub: "Pay securely via Razorpay",
                      },
                      {
                        value: "cod",
                        icon: "💵",
                        title: "Cash on Delivery",
                        sub: "Pay when your order arrives",
                      },
                    ].map((opt) => (
                      <div
                        key={opt.value}
                        className={`ck-payment-card ${paymentMethod === opt.value ? "selected" : ""}`}
                        onClick={() => setPaymentMethod(opt.value)}
                      >
                        <div className="ck-payment-radio">
                          <div
                            className={`ck-radio-dot ${paymentMethod === opt.value ? "active" : ""}`}
                          />
                        </div>
                        <div className="ck-payment-emoji">{opt.icon}</div>
                        <div className="ck-payment-info">
                          <strong>{opt.title}</strong>
                          <span>{opt.sub}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="ck-payment-note">
                    {paymentMethod === "razorpay"
                      ? "🔒 You'll be redirected to a secure payment gateway."
                      : "🚗 Pay in cash when your order arrives at your door."}
                  </div>
                </div>
              )}
            </div>

            {/* Navigation buttons */}
            <div className="ck-nav-btns">
              <button
                className="ck-btn-ghost"
                onClick={
                  activeStep === 0 ? () => navigate("/cart") : handleBack
                }
              >
                <ArrowBack fontSize="small" />
                {activeStep === 0 ? "Back to Cart" : "Back"}
              </button>
              {activeStep < STEPS.length - 1 && (
                <button className="ck-btn-primary" onClick={handleNext}>
                  Next <ArrowForward fontSize="small" />
                </button>
              )}
            </div>
          </div>

          {/* ── RIGHT PANEL – Order Summary ── */}
          <div className="ck-right">
            <div className="ck-summary-card">
              <h2 className="ck-summary-title">Order Summary</h2>

              <div className="ck-summary-rows">
                <div className="ck-summary-row">
                  <span>
                    Subtotal ({cart.items.length} item
                    {cart.items.length !== 1 ? "s" : ""})
                  </span>
                  <span>₹{totalAmount}</span>
                </div>
                {deliveryOption === "delivery" && (
                  <div className="ck-summary-row">
                    <span>Delivery Fee</span>
                    <span className={deliveryCharge === 0 ? "ck-free" : ""}>
                      {isFetchingCharge
                        ? "…"
                        : deliveryCharge === 0
                          ? "FREE"
                          : `₹${deliveryCharge}`}
                    </span>
                  </div>
                )}
                {taxAmount > 0 && (
                  <div className="ck-summary-row">
                    <span>GST ({shopSettings.taxPercentage}%)</span>
                    <span>₹{taxAmount.toFixed(2)}</span>
                  </div>
                )}
              </div>

              {/* Promo code */}
              <div className="ck-promo-wrap">
                <PromoCode
                  subtotal={totalAmount}
                  onApply={handlePromoApply}
                  onRemove={handlePromoRemove}
                  token={token}
                  userId={user?._id}
                />
              </div>

              {discountAmount > 0 && (
                <div className="ck-discount-row">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span>− ₹{discountAmount}</span>
                </div>
              )}

              <div className="ck-summary-divider" />

              <div className="ck-total-row">
                <span>Total</span>
                <span>₹{grandTotal.toFixed(2)}</span>
              </div>

              {/* Min order warning */}
              {shopSettings.minOrderAmount > 0 &&
                totalAmount < shopSettings.minOrderAmount && (
                  <div className="ck-warning-banner">
                    ⚠️ Minimum order is ₹{shopSettings.minOrderAmount}
                  </div>
                )}

              {/* Estimated time */}
              {shopSettings.deliveryTime && (
                <div className="ck-eta">
                  ⏱ Est. delivery: {shopSettings.deliveryTime}
                </div>
              )}

              {/* Place order button (only on payment step) */}
              {activeStep === 2 && (
                <button
                  className="ck-place-order-btn"
                  onClick={handlePlaceOrder}
                  disabled={
                    loading ||
                    (shopSettings.minOrderAmount > 0 &&
                      totalAmount < shopSettings.minOrderAmount)
                  }
                >
                  {loading ? (
                    <CircularProgress size={20} className="ck-spinner" />
                  ) : paymentMethod === "razorpay" ? (
                    `Pay ₹${grandTotal.toFixed(2)} via Razorpay`
                  ) : (
                    `Place Order • ₹${grandTotal.toFixed(2)}`
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* View All Addresses Dialog */}
      <Dialog
        open={showAllAddresses}
        onClose={() => setShowAllAddresses(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ className: "ck-dialog-paper" }}
      >
        <DialogTitle className="ck-dialog-title">
          All Saved Addresses
          <IconButton
            onClick={() => setShowAllAddresses(false)}
            className="ck-dialog-close"
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent>
          <div className="ck-addr-grid ck-addr-grid-full">
            {addresses.map((addr) => (
              <div
                key={addr._id}
                className={`ck-addr-card ${selectedAddressId === addr._id ? "selected" : ""}`}
                onClick={() => {
                  selectAddress(addr);
                  setShowAllAddresses(false);
                }}
              >
                <div className="ck-addr-top">
                  <div className="ck-addr-name">
                    {getAddressIcon(addr.addressType)}
                    <strong>{addr.fullName}</strong>
                  </div>
                  <button
                    className="ck-icon-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteAddress(addr._id);
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </button>
                </div>
                <div className="ck-addr-phone">📞 {addr.phone}</div>
                <div className="ck-addr-text">{getAddressPreview(addr)}</div>
                <div className="ck-addr-pin">📍 {addr.pincode}</div>
                <button
                  className="ck-deliver-here-btn"
                  onClick={(e) => {
                    e.stopPropagation();
                    selectAddress(addr);
                    setShowAllAddresses(false);
                  }}
                >
                  Deliver Here
                </button>
              </div>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Razorpay */}
      {razorpayOrderData && (
        <RazorpayPayment
          open={showRazorpay}
          onClose={() => {
            setShowRazorpay(false);
            setLoading(false);
          }}
          amount={grandTotal}
          orderData={razorpayOrderData}
          onSuccess={handleRazorpaySuccess}
          onFailure={handleRazorpayFailure}
        />
      )}
    </div>
  );
};

// Floating food icons helper component
const FloatingFood = ({ positions }) => (
  <div className="ck-floats" aria-hidden="true">
    {positions.map((pos, i) => (
      <span
        key={i}
        className="ck-float-icon"
        style={{
          top: `${pos.top}%`,
          left: `${pos.left}%`,
          animationDuration: `${pos.duration}s`,
          animationDelay: `-${pos.delay}s`,
          fontSize: `${pos.size}rem`,
        }}
      >
        {FOOD_ICONS[i % FOOD_ICONS.length]}
      </span>
    ))}
  </div>
);

export default Checkout;