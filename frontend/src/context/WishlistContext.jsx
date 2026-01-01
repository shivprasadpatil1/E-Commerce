import React, { createContext, useContext, useEffect, useState } from 'react';
import API from '../services/api';
import { useAuth } from './AuthContext';

const WishlistContext = createContext();

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
};

export const WishlistProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const { user } = useAuth();

  // Load wishlist from backend when user logs in
  useEffect(() => {
    const loadWishlist = async () => {
      if (user) {
        try {
          const response = await API.get('/users/wishlist');
          setWishlist(response.data.wishlist || []);
        } catch (error) {
          console.error('Failed to load wishlist:', error);
          setWishlist([]);
        }
      } else {
        // For guest users, use localStorage
        const localWishlist = localStorage.getItem('wishlist');
        setWishlist(localWishlist ? JSON.parse(localWishlist) : []);
      }
    };

    loadWishlist();
  }, [user]);

  // Save wishlist to backend or localStorage
  const saveWishlist = async (newWishlist) => {
    setWishlist(newWishlist);
    
    if (user) {
      try {
        // We need to sync with backend - this is simplified
        // In real app, you'd have proper sync logic
        const currentWishlist = await API.get('/users/wishlist');
        const currentIds = currentWishlist.data.wishlist.map(item => item._id);
        
        // Add new items
        for (const product of newWishlist) {
          if (!currentIds.includes(product._id)) {
            await API.post('/users/wishlist', { productId: product._id });
          }
        }
        
        // Remove items
        for (const currentItem of currentWishlist.data.wishlist) {
          if (!newWishlist.find(item => item._id === currentItem._id)) {
            await API.delete(`/users/wishlist/${currentItem._id}`);
          }
        }
      } catch (error) {
        console.error('Failed to sync wishlist with server:', error);
      }
    } else {
      // Save to localStorage for guest users
      localStorage.setItem('wishlist', JSON.stringify(newWishlist));
    }
  };

  // Add to wishlist
  const addToWishlist = async (product) => {
    if (wishlist.find(item => item._id === product._id)) {
      return; // Already in wishlist
    }

    const newWishlist = [...wishlist, product];
    await saveWishlist(newWishlist);
  };

  // Remove from wishlist
  const removeFromWishlist = async (productId) => {
    const newWishlist = wishlist.filter(item => item._id !== productId);
    await saveWishlist(newWishlist);
  };

  // Check if product is in wishlist
  const isInWishlist = (productId) => {
    return wishlist.some(item => item._id === productId);
  };

  // Clear wishlist
  const clearWishlist = async () => {
    if (user) {
      try {
        await API.delete('/users/wishlist');
      } catch (error) {
        console.error('Failed to clear wishlist on server:', error);
      }
    }
    setWishlist([]);
    localStorage.removeItem('wishlist');
  };

  const value = {
    wishlist,
    addToWishlist,
    removeFromWishlist,
    isInWishlist,
    clearWishlist
  };

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};