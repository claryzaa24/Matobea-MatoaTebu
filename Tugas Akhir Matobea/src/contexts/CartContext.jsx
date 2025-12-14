'use client'

import React, { createContext, useContext, useState, useEffect } from 'react';
import { cartService, promoService } from '@/src/services/api';

const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [cart, setCart] = useState([]);
  const [promoCode, setPromoCode] = useState(null);
  const [discount, setDiscount] = useState(0);

  // Load cart from localStorage on mount
  useEffect(() => {
    const savedCart = localStorage.getItem('cart');
    if (savedCart) {
      setCart(JSON.parse(savedCart));
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    localStorage.setItem('cart', JSON.stringify(cart));
  }, [cart]);

  const addToCart = (product, quantity = 1) => {
    setCart(prevCart => {
      const existingItem = prevCart.find(item => item.id === product.id);
      
      if (existingItem) {
        return prevCart.map(item =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      
      return [...prevCart, { ...product, quantity }];
    });
  };

  const removeFromCart = (productId) => {
    setCart(prevCart => prevCart.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId, quantity) => {
    if (quantity < 1) return;
    
    setCart(prevCart =>
      prevCart.map(item =>
        item.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setCart([]);
    setPromoCode(null);
    setDiscount(0);
  };

  const applyPromoCode = async (code) => {
    try {
      const subtotal = getSubtotal();
      const result = await promoService.validate(code, subtotal);
      
      if (result.valid) {
        setPromoCode(result.code);
        setDiscount(result.discount);
        return { success: true, message: result.message };
      }
      
      return { success: false, message: result.message };
    } catch (error) {
      return { 
        success: false, 
        message: error.response?.data?.message || 'Invalid promo code' 
      };
    }
  };

  const removePromoCode = () => {
    setPromoCode(null);
    setDiscount(0);
  };

  const getSubtotal = () => {
    return cart.reduce((total, item) => {
      const price = item.discount_price || item.price;
      return total + (price * item.quantity);
    }, 0);
  };

  const getItemCount = () => {
    return cart.reduce((total, item) => total + item.quantity, 0);
  };

  const getShippingCost = (method = 'regular') => {
    const subtotal = getSubtotal();
    if (subtotal >= 100000) return 0; // Free shipping
    return method === 'express' ? 25000 : 15000;
  };

  const getTotal = (shippingMethod = 'regular') => {
    const subtotal = getSubtotal();
    const shipping = getShippingCost(shippingMethod);
    return subtotal - discount + shipping;
  };

  const validateCart = async () => {
    if (cart.length === 0) {
      return { valid: false, errors: ['Cart is empty'] };
    }

    try {
      const items = cart.map(item => ({
        product_id: item.id,
        quantity: item.quantity,
      }));

      const result = await cartService.validateItems(items);
      return result;
    } catch (error) {
      return {
        valid: false,
        errors: [error.response?.data?.message || 'Failed to validate cart'],
      };
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        promoCode,
        discount,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        applyPromoCode,
        removePromoCode,
        getSubtotal,
        getItemCount,
        getShippingCost,
        getTotal,
        validateCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within CartProvider');
  }
  return context;
};