import React, { useState, useEffect } from "react";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";
import { X, Plus, Minus, ShoppingBag, Trash2 } from "lucide-react";
import "./css/Cart.css";

const DRAWER_ICONS = ["🍕", "🥤", "🍔", "🍟", "🍩", "🌮", "🧁", "🍦"];

const Cart = ({ isOpen, onClose }) => {
  const navigate = useNavigate();
  const { cart, updateCartItem, removeCartItem, totalAmount, clearCart } =
    useCart();
  const { user } = useAuth();
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
      document.body.style.position = "fixed";
      document.body.style.width = "100%";
    } else {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    }
    return () => {
      document.body.style.overflow = "";
      document.body.style.position = "";
      document.body.style.width = "";
    };
  }, [isOpen]);

  const handleQuantityChange = async (itemId, currentQuantity, change) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;
    setUpdating(true);
    await updateCartItem(itemId, newQuantity);
    setUpdating(false);
  };

  const handleRemoveItem = async (itemId) => {
    setUpdating(true);
    await removeCartItem(itemId);
    setUpdating(false);
  };

  const handleClearCart = async () => {
    if (window.confirm("Are you sure you want to clear your entire cart?")) {
      await clearCart();
    }
  };

  const handleCheckout = () => {
    onClose();
    navigate("/checkout");
  };

  // Helper to display toppings
  const getToppingsDisplay = (item) => {
    if (!item.selectedToppings || item.selectedToppings.length === 0)
      return null;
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

  if (!isOpen) return null;

  return (
    <div className="cart-overlay">
      <div className="cart-backdrop" onClick={onClose}></div>

      <div className="cart-drawer">
        <div className="drawer-food-icons" aria-hidden="true">
          {DRAWER_ICONS.map((icon, i) => (
            <span key={i} className="drawer-food-icon">
              {icon}
            </span>
          ))}
        </div>

        <div className="cart-header">
          <h2 className="cart-title">
            <ShoppingBag className="cart-title-icon" />
            Your Cart
            {cart.items?.length > 0 && (
              <span className="cart-item-count">
                ({cart.items.length} items)
              </span>
            )}
          </h2>
          <button onClick={onClose} className="cart-close-btn">
            <X className="cart-close-icon" />
          </button>
        </div>

        <div className="cart-items-container">
          {!user ? (
            <div className="cart-login-state">
              <p className="cart-login-message">
                Please login to view your cart
              </p>
              <Link to="/login" onClick={onClose} className="cart-login-link">
                Login
              </Link>
            </div>
          ) : cart.items?.length === 0 ? (
            <div className="cart-empty-state">
              <div className="cart-empty-emoji">🛒</div>
              <p className="cart-empty-message">Your cart is empty</p>
              <Link to="/menu" onClick={onClose} className="cart-continue-link">
                Continue Shopping →
              </Link>
            </div>
          ) : (
            <div className="cart-items-list">
              {cart.items.map((item) => (
                <div key={item._id} className="cart-item">
                  <div className="cart-item-image">🍕</div>

                  <div className="cart-item-details">
                    <div className="cart-item-header">
                      <div>
                        <h3 className="cart-item-name">{item.name}</h3>
                        <p className="cart-item-variant">
                          {item.size} • {item.crust} crust
                        </p>
                        {getToppingsDisplay(item)}
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item._id)}
                        disabled={updating}
                        className="cart-item-remove"
                      >
                        <X className="cart-item-remove-icon" />
                      </button>
                    </div>

                    <div className="cart-item-footer">
                      <div className="cart-quantity-controls">
                        <button
                          onClick={() =>
                            handleQuantityChange(item._id, item.quantity, -1)
                          }
                          disabled={updating}
                          className="cart-qty-btn"
                        >
                          <Minus className="cart-qty-icon" />
                        </button>
                        <span className="cart-qty-value">{item.quantity}</span>
                        <button
                          onClick={() =>
                            handleQuantityChange(item._id, item.quantity, 1)
                          }
                          disabled={updating}
                          className="cart-qty-btn"
                        >
                          <Plus className="cart-qty-icon" />
                        </button>
                      </div>
                      <span className="cart-item-price">
                        ₹{item.totalPrice}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {user && cart.items?.length > 0 && (
          <div className="cart-footer">
            <div className="cart-footer-row">
              <button onClick={handleClearCart} className="cart-clear-btn">
                <Trash2 className="cart-clear-icon" />
                Clear Cart
              </button>
              <div className="cart-total">
                <p className="cart-total-label">Total Amount</p>
                <p className="cart-total-amount">₹{totalAmount}</p>
              </div>
            </div>
            <button onClick={handleCheckout} className="cart-checkout-btn">
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
