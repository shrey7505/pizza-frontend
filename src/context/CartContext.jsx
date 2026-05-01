import React, { createContext, useContext, useReducer, useEffect } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext";
import API_URL from "../config/api";

const CartContext = createContext();

const cartReducer = (state, action) => {
  switch (action.type) {
    case "SET_CART":
      return {
        ...state,
        cart: action.payload,
        itemCount: action.payload.items?.length || 0,
        totalAmount: action.payload.totalAmount || 0,
      };
    case "UPDATE_CART":
      return {
        ...state,
        cart: action.payload,
        itemCount: action.payload.items?.length || 0,
        totalAmount: action.payload.totalAmount || 0,
      };
    case "CLEAR_CART":
      return {
        ...state,
        cart: { items: [], totalAmount: 0 },
        itemCount: 0,
        totalAmount: 0,
      };
    default:
      return state;
  }
};

export const CartProvider = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, {
    cart: { items: [], totalAmount: 0 },
    itemCount: 0,
    totalAmount: 0,
  });
  const { user, token } = useAuth();

  // Set default axios header for all requests
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common["Authorization"];
    }
  }, [token]);

  useEffect(() => {
    if (user && token) {
      console.log("User logged in, fetching cart...");
      fetchCart();
    } else {
      console.log("No user, clearing cart");
      dispatch({ type: "CLEAR_CART" });
    }
  }, [user, token]);

  const fetchCart = async () => {
    try {
      console.log("Fetching cart from server...");
      const response = await axios.get(`${API_URL}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      console.log("Cart fetched:", response.data);
      dispatch({ type: "SET_CART", payload: response.data.data });
    } catch (error) {
      console.error("Error fetching cart:", error);
    }
  };

  // ✅ FIXED: Add selectedToppings parameter (5th parameter)
  const addToCart = async (
    productId,
    quantity = 1,
    size = "medium",
    crust = "thick",
    selectedToppings = []  // ✅ ADD THIS PARAMETER
  ) => {
    try {
      console.log("=== ADDING TO CART FROM CONTEXT ===");
      console.log("Product ID:", productId);
      console.log("Quantity:", quantity);
      console.log("Size:", size);
      console.log("Crust:", crust);
      console.log("Selected Toppings:", JSON.stringify(selectedToppings, null, 2));

      const response = await axios.post(
        `${API_URL}/cart`,
        {
          productId,
          quantity,
          size,
          crust,
          selectedToppings,  // ✅ SEND TOPPINGS TO BACKEND
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      console.log("Add to cart response:", response.data);
      dispatch({ type: "UPDATE_CART", payload: response.data.data });
      return { success: true, message: response.data.message };
    } catch (error) {
      console.error("Error adding to cart:", error);
      console.error("Error response:", error.response?.data);
      return {
        success: false,
        message: error.response?.data?.message || "Error adding to cart",
      };
    }
  };

  const updateCartItem = async (itemId, quantity) => {
    try {
      const response = await axios.put(
        `${API_URL}/cart/${itemId}`,
        { quantity },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      dispatch({ type: "UPDATE_CART", payload: response.data.data });
      return { success: true };
    } catch (error) {
      console.error("Error updating cart:", error);
      return { success: false };
    }
  };

  const removeCartItem = async (itemId) => {
    try {
      const response = await axios.delete(`${API_URL}/cart/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      dispatch({ type: "UPDATE_CART", payload: response.data.data });
      return { success: true };
    } catch (error) {
      console.error("Error removing item:", error);
      return { success: false };
    }
  };

  const clearCart = async () => {
    try {
      await axios.delete(`${API_URL}/cart`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      dispatch({ type: "CLEAR_CART" });
      return { success: true };
    } catch (error) {
      console.error("Error clearing cart:", error);
      return { success: false };
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart: state.cart,
        itemCount: state.itemCount,
        totalAmount: state.totalAmount,
        addToCart,
        updateCartItem,
        removeCartItem,
        clearCart,
        fetchCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
};