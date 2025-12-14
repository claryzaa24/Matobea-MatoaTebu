'use client'

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import Navbar from '@/src/components/Navbar/Navbar';
import Footer from '@/src/components/Footer/Footer';
import { useCart } from '@/src/contexts/CartContext';
import './cart.css';

const CartPage = () => {
  const {
    cart,
    promoCode,
    discount,
    updateQuantity,
    removeFromCart,
    applyPromoCode,
    removePromoCode,
    getSubtotal,
    getItemCount,
    getShippingCost,
    getTotal,
  } = useCart();

  const [promoInput, setPromoInput] = useState('');
  const [promoLoading, setPromoLoading] = useState(false);
  const [promoMessage, setPromoMessage] = useState('');

  const handleApplyPromo = async () => {
    setPromoLoading(true);
    setPromoMessage('');
    
    const result = await applyPromoCode(promoInput);
    
    if (result.success) {
      setPromoMessage(result.message);
      setPromoInput('');
    } else {
      setPromoMessage(result.message);
    }
    
    setPromoLoading(false);
  };

  const handleRemovePromo = () => {
    removePromoCode();
    setPromoMessage('');
  };

  const subtotal = getSubtotal();
  const shipping = getShippingCost();
  const total = getTotal();

  return (
    <div className="cart-page">
      <Navbar />

      <div className="cart-hero">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Shopping Cart
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            {getItemCount()} {getItemCount() === 1 ? 'item' : 'items'} in your cart
          </motion.p>
        </div>
      </div>

      <div className="cart-wrapper">
        <div className="container">
          {cart.length === 0 ? (
            <motion.div
              className="empty-cart"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5 }}
            >
              <div className="empty-icon">🛒</div>
              <h2>Your cart is empty</h2>
              <p>Add some delicious MatoBea products to get started!</p>
              <Link href="/products">
                <button className="shop-now-btn">Shop Now</button>
              </Link>
            </motion.div>
          ) : (
            <div className="cart-container">
              {/* Cart Items */}
              <div className="cart-items">
                {cart.map((item, index) => {
                  const itemPrice = item.discount_price || item.price;
                  
                  return (
                    <motion.div
                      key={item.id}
                      className="cart-item"
                      initial={{ opacity: 0, x: -50 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, delay: index * 0.1 }}
                    >
                      <div className="item-image">
                        <img src={item.image} alt={item.name} />
                      </div>

                      <div className="item-details">
                        <h3>{item.name}</h3>
                        <p className="item-price">
                          {item.discount_price ? (
                            <>
                              <span className="original-price">Rp {item.price.toLocaleString()}</span>
                              <span className="discount-price">Rp {item.discount_price.toLocaleString()}</span>
                            </>
                          ) : (
                            <span>Rp {item.price.toLocaleString()}</span>
                          )}
                        </p>
                        <p className="item-stock">Stock: {item.stock}</p>
                      </div>

                      <div className="item-quantity">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1}
                        >
                          −
                        </button>
                        <span>{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= item.stock}
                        >
                          +
                        </button>
                      </div>

                      <div className="item-total">
                        <p>Rp {(itemPrice * item.quantity).toLocaleString()}</p>
                      </div>

                      <button
                        className="remove-btn"
                        onClick={() => removeFromCart(item.id)}
                        title="Remove item"
                      >
                        ✕
                      </button>
                    </motion.div>
                  );
                })}

                <div className="promo-section">
                  {promoCode ? (
                    <div className="promo-applied">
                      <span>Promo &quot;{promoCode}&quot; applied!</span>
                      <button onClick={handleRemovePromo}>Remove</button>
                    </div>
                  ) : (
                    <>
                      <input
                        type="text"
                        placeholder="Enter promo code"
                        value={promoInput}
                        onChange={(e) => setPromoInput(e.target.value)}
                        disabled={promoLoading}
                      />
                      <button 
                        onClick={handleApplyPromo}
                        disabled={promoLoading || !promoInput}
                      >
                        {promoLoading ? 'Checking...' : 'Apply'}
                      </button>
                    </>
                  )}
                  {promoMessage && (
                    <p className={`promo-message ${promoCode ? 'success' : 'error'}`}>
                      {promoMessage}
                    </p>
                  )}
                </div>
              </div>

              {/* Cart Summary */}
              <motion.div
                className="cart-summary"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                <h2>Order Summary</h2>

                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString()}</span>
                </div>

                {discount > 0 && (
                  <div className="summary-row discount">
                    <span>Discount</span>
                    <span>- Rp {discount.toLocaleString()}</span>
                  </div>
                )}

                <div className="summary-row">
                  <span>Shipping</span>
                  <span>
                    {shipping === 0 ? (
                      <span className="free-shipping">FREE</span>
                    ) : (
                      `Rp ${shipping.toLocaleString()}`
                    )}
                  </span>
                </div>

                {subtotal < 10000 && shipping > 0 && (
                  <p className="shipping-note">
                    Add Rp {(10000 - subtotal).toLocaleString()} more for free shipping!
                  </p>
                )}

                <div className="summary-divider"></div>

                <div className="summary-total">
                  <span>Total</span>
                  <span>Rp {total.toLocaleString()}</span>
                </div>

                <Link href="/checkout">
                  <button className="checkout-btn">
                    Proceed to Checkout
                  </button>
                </Link>

                <Link href="/products">
                  <button className="continue-shopping-btn">
                    Continue Shopping
                  </button>
                </Link>

                <div className="payment-methods">
                  <p>We Accept:</p>
                  <div className="payment-icons">
                    <span>💳</span>
                    <span>🏦</span>
                    <span>📱</span>
                    <span>💰</span>
                  </div>
                </div>
              </motion.div>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CartPage;