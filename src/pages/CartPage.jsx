import React, { useState } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import {
  Delete as DeleteIcon,
  Add as AddIcon,
  Remove as RemoveIcon,
  ArrowBack as ArrowBackIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import "./css/CartPage.css";

// Food icons that float in the background
const FOOD_ICONS = [
  "🍕", "🥤", "🍔", "🍟", "🍩", "🌮", "🧁", "🍦", "🥪", "🍿", "🍫", "🧆", "🥗", "🍜",
];

const CartPage = () => {
  const { cart, updateCartItem, removeCartItem, totalAmount, clearCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    type: "success",
  });

  const handleQuantityChange = async (itemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;
    await updateCartItem(itemId, newQuantity);
  };

  const handleRemoveItem = async (itemId, itemName) => {
    try {
      await removeCartItem(itemId);
      showSnackbar(`${itemName} removed from cart`, "success");
    } catch (error) {
      showSnackbar("Failed to remove item", "error");
    }
  };

  const handleClearCart = async () => {
    try {
      await clearCart();
      showSnackbar("Cart cleared successfully", "success");
    } catch (error) {
      showSnackbar("Failed to clear cart", "error");
    }
  };

  const showSnackbar = (message, type = "success") => {
    setSnackbar({ open: true, message, type });
    setTimeout(() => {
      setSnackbar((prev) => ({ ...prev, open: false }));
    }, 3000);
  };

  const closeSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  // Helper to display toppings
  const getToppingsDisplay = (item) => {
    if (!item.selectedToppings || item.selectedToppings.length === 0) return null;
    return (
      <div className="cart-item-toppings">
        <span className="cart-toppings-label">Toppings:</span>
        <div className="cart-toppings-list">
          {item.selectedToppings.map((topping, idx) => (
            <span key={idx} className="cart-topping-badge">
              {topping.name} (+₹{topping.price})
            </span>
          ))}
        </div>
      </div>
    );
  };

  // Get total price including crust and toppings
  const getItemTotal = (item) => {
    return item.totalPrice;
  };

  const FoodBackground = () => (
    <>
      <div className="cart-bg-circle-1"></div>
      <div className="cart-bg-circle-2"></div>
      <div className="cart-food-icons" aria-hidden="true">
        {FOOD_ICONS.map((icon, i) => (
          <span key={i} className="cart-food-icon">{icon}</span>
        ))}
      </div>
    </>
  );

  if (!user) {
    return (
      <div className="cart-container">
        <FoodBackground />
        <div className="cart-main">
          <div className="cart-login-alert">
            <div className="cart-login-message">Please login to view your cart</div>
            <button className="cart-login-btn" onClick={() => navigate("/login")}>
              Go to Login
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (cart.items?.length === 0) {
    return (
      <div className="cart-container">
        <FoodBackground />
        <div className="cart-main">
          <div className="cart-empty">
            <div className="cart-empty-icon">🛒</div>
            <h2>Your cart is empty</h2>
            <p>Looks like you haven't added any items yet.</p>
            <button className="cart-browse-btn" onClick={() => navigate("/menu")}>
              Browse Menu
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <FoodBackground />

      <div className="cart-main">
        <div className="cart-header">
          <button className="cart-continue-btn" onClick={() => navigate("/menu")}>
            <ArrowBackIcon fontSize="small" /> Continue Shopping
          </button>
          <h1 className="cart-title">Your Cart</h1>
          <button className="cart-clear-btn" onClick={handleClearCart}>
            Clear Cart
          </button>
        </div>

        <div className="cart-grid">
          <div className="cart-items-section">
            {/* DESKTOP TABLE */}
            <div className="cart-table-wrapper">
              <table className="cart-table">
                <colgroup>
                  <col style={{ width: "35%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "15%" }} />
                  <col style={{ width: "20%" }} />
                  <col style={{ width: "15%" }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th className="cart-text-center">Quantity</th>
                    <th className="cart-text-right">Unit Price</th>
                    <th className="cart-text-right">Total</th>
                    <th className="cart-text-center">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {cart.items.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <div className="cart-product-info">
                          <div className="cart-product-emoji">🍕</div>
                          <div className="cart-product-details">
                            <div className="cart-product-name">{item.name}</div>
                            <div className="cart-product-variant">
                              Size: {item.size} | Crust: {item.crust}
                            </div>
                            {getToppingsDisplay(item)}
                          </div>
                        </div>
                      </td>
                      <td className="cart-text-center">
                        <div className="cart-quantity-controls">
                          <button
                            className="cart-qty-btn"
                            onClick={() => handleQuantityChange(item._id, item.quantity, -1)}
                          >
                            <RemoveIcon fontSize="small" />
                          </button>
                          <span className="cart-qty-value">{item.quantity}</span>
                          <button
                            className="cart-qty-btn"
                            onClick={() => handleQuantityChange(item._id, item.quantity, 1)}
                          >
                            <AddIcon fontSize="small" />
                          </button>
                        </div>
                      </td>
                      <td className="cart-text-right">₹{item.price}</td>
                      <td className="cart-text-right">
                        <span className="cart-item-total">₹{getItemTotal(item)}</span>
                      </td>
                      <td className="cart-text-center">
                        <button
                          className="cart-delete-btn"
                          onClick={() => handleRemoveItem(item._id, item.name)}
                        >
                          <DeleteIcon fontSize="small" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* MOBILE CARDS */}
            <div className="cart-items-card">
              {cart.items.map((item) => (
                <div key={item._id} className="cart-item-card">
                  <div className="cart-item-header">
                    <div className="cart-item-emoji">🍕</div>
                    <div className="cart-item-name-wrap">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-variant">
                        Size: {item.size} | Crust: {item.crust}
                      </div>
                      {getToppingsDisplay(item)}
                    </div>
                  </div>

                  <div className="cart-item-price-row">
                    <span className="cart-item-unit-price">₹{item.price} each</span>
                    <span className="cart-item-total-mobile">Total: ₹{getItemTotal(item)}</span>
                  </div>

                  <div className="cart-item-actions">
                    <div className="cart-quantity-controls">
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity, -1)}
                      >
                        <RemoveIcon fontSize="small" />
                      </button>
                      <span className="cart-qty-value">{item.quantity}</span>
                      <button
                        className="cart-qty-btn"
                        onClick={() => handleQuantityChange(item._id, item.quantity, 1)}
                      >
                        <AddIcon fontSize="small" />
                      </button>
                    </div>
                    <button
                      className="cart-delete-mobile"
                      onClick={() => handleRemoveItem(item._id, item.name)}
                    >
                      <DeleteIcon fontSize="small" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="cart-summary-section">
            <div className="cart-summary-card">
              <h3>Order Summary</h3>
              <div className="cart-summary-divider"></div>

              <div className="cart-summary-row">
                <span>Subtotal ({cart.items.length} item{cart.items.length !== 1 ? "s" : ""})</span>
                <span>₹{totalAmount}</span>
              </div>
              <div className="cart-summary-row">
                <span className="cart-free-delivery">Delivery Fee</span>
                <span className="cart-free-delivery">FREE</span>
              </div>

              <div className="cart-summary-divider"></div>

              <div className="cart-summary-total">
                <span>Total</span>
                <span className="cart-total-amount">₹{totalAmount}</span>
              </div>

              <button className="cart-checkout-btn" onClick={() => navigate("/checkout")}>
                Proceed to Checkout
              </button>
              <button className="cart-add-more-btn" onClick={() => navigate("/menu")}>
                Add More Items
              </button>
            </div>
          </div>
        </div>
      </div>

      {snackbar.open && (
        <div className={`cart-snackbar cart-snackbar-${snackbar.type}`}>
          <div className="cart-snackbar-content">
            <span className="cart-snackbar-message">{snackbar.message}</span>
            <button className="cart-snackbar-close" onClick={closeSnackbar}>
              <CloseIcon fontSize="small" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;