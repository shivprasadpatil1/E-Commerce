import React, { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const { user } = useAuth();

  // Load cart from backend when user logs in
  useEffect(() => {
    const loadCart = async () => {
      if (user) {
        try {
          const response = await API.get('/users/cart');
          setCart(response.data.cart || []);
        } catch (error) {
          console.error('Failed to load cart:', error);
          setCart([]);
        }
      } else {
        // For guest users, use localStorage
        const localCart = localStorage.getItem('cart');
        setCart(localCart ? JSON.parse(localCart) : []);
      }
    };

    loadCart();
  }, [user]);

  // Save cart to backend or localStorage
  const saveCart = async (newCart) => {
    setCart(newCart);
    
    if (user) {
      try {
        // For logged in users, sync with backend
        // First, clear the cart on server
        await API.delete('/users/cart');
        
        // Then add all items
        for (const item of newCart) {
          await API.post('/users/cart', {
            productId: item.product._id || item.product,
            quantity: item.quantity
          });
        }
      } catch (error) {
        console.error('Failed to sync cart with server:', error);
      }
    } else {
      // Save to localStorage for guest users
      localStorage.setItem('cart', JSON.stringify(newCart));
    }
  };

  // Add to cart
  const addToCart = async (product, quantity = 1) => {
    const productId = product._id || product.id;
    const existingItem = cart.find(item => {
      const itemProductId = item.product._id || item.product;
      return itemProductId === productId;
    });

    let newCart;
    
    if (existingItem) {
      newCart = cart.map(item => {
        const itemProductId = item.product._id || item.product;
        return itemProductId === productId
          ? { ...item, quantity: item.quantity + quantity }
          : item;
      });
    } else {
      newCart = [...cart, { 
        product: product, 
        quantity 
      }];
    }

    await saveCart(newCart);
  };

  // Remove from cart
  const removeFromCart = async (productId) => {
    const newCart = cart.filter(item => {
      const itemProductId = item.product._id || item.product;
      return itemProductId !== productId;
    });
    await saveCart(newCart);
  };

  // Update quantity - YEH FUNCTION ADD KARNA HAI
  const updateQuantity = async (productId, quantity) => {
    if (quantity < 1) {
      await removeFromCart(productId);
      return;
    }

    const newCart = cart.map(item => {
      const itemProductId = item.product._id || item.product;
      return itemProductId === productId
        ? { ...item, quantity: parseInt(quantity) }
        : item;
    });

    await saveCart(newCart);
  };

  // Clear cart
  const clearCart = async () => {
    if (user) {
      try {
        await API.delete('/users/cart');
      } catch (error) {
        console.error('Failed to clear cart on server:', error);
      }
    }
    setCart([]);
    localStorage.removeItem('cart');
  };

  // Get cart total
  const getCartTotal = () => {
    return cart.reduce((total, item) => {
      const price = item.product.price || 0;
      return total + (price * item.quantity);
    }, 0);
  };

  // Get cart items count
  const getCartItemsCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const value = {
    cart,
    addToCart,
    removeFromCart,
    updateQuantity, // YEH HAI CORRECT FUNCTION NAME
    clearCart,
    getCartTotal,
    getCartItemsCount
  };

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  );
};