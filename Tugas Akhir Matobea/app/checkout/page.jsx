'use client'

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/src/components/Navbar/Navbar';
import Footer from '@/src/components/Footer/Footer';
import { useCart } from '@/src/contexts/CartContext';
import { useAuth } from '@/src/contexts/AuthContext';
import { orderService } from '@/src/services/api';
import './checkout.css';

const CheckoutPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  const { cart, getSubtotal, getShippingCost, getTotal, promoCode, discount, clearCart, validateCart } = useCart();
  
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [validationError, setValidationError] = useState('');
  
  const [formData, setFormData] = useState({
    // Shipping Info
    fullName: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    address: '',
    city: '',
    province: '',
    postalCode: '',
    
    // Payment Info
    paymentMethod: 'cod', // ✅ DEFAULT COD
    cardNumber: '',
    cardName: '',
    expiryDate: '',
    cvv: '',
    
    // Shipping Method
    shippingMethod: 'regular',
    notes: ''
  });

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
      return;
    }
  }, [user, router]);

  // Redirect if cart is empty
  useEffect(() => {
    if (cart.length === 0) {
      router.push('/cart');
    }
  }, [cart, router]);

  // Validate cart on mount
  useEffect(() => {
    const checkCart = async () => {
      const result = await validateCart();
      if (!result.valid) {
        setValidationError(result.errors.join(', '));
      }
    };
    checkCart();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setError('');
  };

  const nextStep = () => {
    setStep(prev => Math.min(prev + 1, 3));
  };

  const prevStep = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  // ✅ FUNGSI UNTUK CONVERT PAYMENT METHOD
  const convertPaymentMethod = (method) => {
    const mapping = {
      'credit-card': 'bank_transfer',
      'bank-transfer': 'bank_transfer',
      'e-wallet': 'e_wallet',
      'cod': 'cod'
    };
    return mapping[method] || 'cod';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (step < 3) {
      nextStep();
      return;
    }

    // Final step - submit order
    setLoading(true);
    setError('');

    try {
      // Validate cart one more time
      const validation = await validateCart();
      if (!validation.valid) {
        setError(validation.errors.join(', '));
        setLoading(false);
        return;
      }

      // ✅ PREPARE ORDER DATA DENGAN FORMAT YANG BENAR
      const orderData = {
        items: cart.map(item => ({
          product_id: item.id,
          quantity: item.quantity,
        })),
        shipping_name: formData.fullName,
        shipping_email: formData.email,
        shipping_phone: formData.phone,
        shipping_address: formData.address,
        shipping_city: formData.city,
        shipping_province: formData.province,
        shipping_postal_code: formData.postalCode,
        shipping_method: formData.shippingMethod, // regular atau express
        payment_method: convertPaymentMethod(formData.paymentMethod), // ✅ CONVERT DI SINI
        promo_code: promoCode || null,
        notes: formData.notes || null,
      };

      console.log('📤 Sending order data:', orderData); // ✅ DEBUG

      const response = await orderService.create(orderData);

       console.log('✅ Order response:', response);

      if (response.success) {
      const orderNumber = 
        response.order_number || 
        response.order?.order_number || 
        response.data?.order_number;
      
      console.log('🎉 Order created successfully!');
      console.log('📦 Order number:', orderNumber);
       
        
        
        // Redirect to success page
       if (orderNumber) {
        console.log('🔄 Redirecting to:', `/order-success/${orderNumber}`);
        window.location.href = `/order-success/${orderNumber}`;
      } else {
        console.error('❌ Order number not found in response');
        setError('Order created but order number missing');
      }
    } else {
      console.error('❌ Order creation failed:', response);
      setError(response.message || 'Failed to create order');
    }
  } catch (err) {
    console.error('❌ Order error:', err);
    console.error('Error details:', err.response?.data);
    setError(err.response?.data?.message || 'Failed to create order. Please try again.');
  } finally {
    setLoading(false);
  }
};



  const subtotal = getSubtotal();
  const shippingCost = getShippingCost(formData.shippingMethod);
  const total = getTotal(formData.shippingMethod);

  // ✅ FUNGSI UNTUK MENAMPILKAN NAMA PAYMENT METHOD
  const getPaymentMethodLabel = (method) => {
    const labels = {
      'credit-card': 'Credit Card',
      'bank-transfer': 'Bank Transfer',
      'e-wallet': 'E-Wallet',
      'cod': 'Cash on Delivery'
    };
    return labels[method] || method;
  };

  return (
    <div className="checkout-page">
      <Navbar />

      <div className="checkout-hero">
        <div className="container">
          <h1>Checkout</h1>
          <div className="checkout-steps">
            <div className={`step ${step >= 1 ? 'active' : ''}`}>
              <span className="step-number">1</span>
              <span className="step-label">Shipping</span>
            </div>
            <div className="step-line"></div>
            <div className={`step ${step >= 2 ? 'active' : ''}`}>
              <span className="step-number">2</span>
              <span className="step-label">Payment</span>
            </div>
            <div className="step-line"></div>
            <div className={`step ${step >= 3 ? 'active' : ''}`}>
              <span className="step-number">3</span>
              <span className="step-label">Review</span>
            </div>
          </div>
        </div>
      </div>

      <div className="checkout-wrapper">
        <div className="container">
          <div className="checkout-container">
            
            {/* Left Side - Form */}
            <div className="checkout-form">
              {validationError && (
                <div className="error-banner">
                  <strong>Cart Validation Error:</strong> {validationError}
                </div>
              )}

              {error && (
                <div className="error-banner">
                  <strong>Error:</strong> {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                
                {/* Step 1: Shipping Information */}
                {step === 1 && (
                  <motion.div
                    className="form-section"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h2>Shipping Information</h2>
                    
                    <div className="form-grid">
                      <div className="form-group full">
                        <label>Full Name *</label>
                        <input
                          type="text"
                          name="fullName"
                          value={formData.fullName}
                          onChange={handleChange}
                          placeholder="John Doe"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Email *</label>
                        <input
                          type="email"
                          name="email"
                          value={formData.email}
                          onChange={handleChange}
                          placeholder="your@email.com"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Phone Number *</label>
                        <input
                          type="tel"
                          name="phone"
                          value={formData.phone}
                          onChange={handleChange}
                          placeholder="+62 812 3456 7890"
                          required
                        />
                      </div>

                      <div className="form-group full">
                        <label>Address *</label>
                        <textarea
                          name="address"
                          value={formData.address}
                          onChange={handleChange}
                          placeholder="Street address, apartment, suite, etc."
                          rows="3"
                          required
                        ></textarea>
                      </div>

                      <div className="form-group">
                        <label>City *</label>
                        <input
                          type="text"
                          name="city"
                          value={formData.city}
                          onChange={handleChange}
                          placeholder="Jakarta"
                          required
                        />
                      </div>

                      <div className="form-group">
                        <label>Province *</label>
                        <select
                          name="province"
                          value={formData.province}
                          onChange={handleChange}
                          required
                        >
                          <option value="">Select Province</option>
                          <option value="DKI Jakarta">DKI Jakarta</option>
                          <option value="West Java">West Java</option>
                          <option value="East Java">East Java</option>
                          <option value="Bali">Bali</option>
                        </select>
                      </div>

                      <div className="form-group full">
                        <label>Postal Code *</label>
                        <input
                          type="text"
                          name="postalCode"
                          value={formData.postalCode}
                          onChange={handleChange}
                          placeholder="12345"
                          required
                        />
                      </div>
                    </div>

                    <h3>Shipping Method</h3>
                    <div className="shipping-options">
                      <label className="radio-card">
                        <input
                          type="radio"
                          name="shippingMethod"
                          value="regular"
                          checked={formData.shippingMethod === 'regular'}
                          onChange={handleChange}
                        />
                        <div className="radio-content">
                          <span className="radio-title">Regular Shipping</span>
                          <span className="radio-subtitle">5-7 business days</span>
                          <span className="radio-price">Rp 15.000</span>
                        </div>
                      </label>

                      <label className="radio-card">
                        <input
                          type="radio"
                          name="shippingMethod"
                          value="express"
                          checked={formData.shippingMethod === 'express'}
                          onChange={handleChange}
                        />
                        <div className="radio-content">
                          <span className="radio-title">Express Shipping</span>
                          <span className="radio-subtitle">2-3 business days</span>
                          <span className="radio-price">Rp 25.000</span>
                        </div>
                      </label>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Payment Information */}
                {step === 2 && (
                  <motion.div
                    className="form-section"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h2>Payment Information</h2>
                    
                    <div className="payment-methods-select">
                      <label className="payment-method-card">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="credit-card"
                          checked={formData.paymentMethod === 'credit-card'}
                          onChange={handleChange}
                        />
                        <div className="payment-icon">💳</div>
                        <span>Credit Card</span>
                      </label>

                      <label className="payment-method-card">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="bank-transfer"
                          checked={formData.paymentMethod === 'bank-transfer'}
                          onChange={handleChange}
                        />
                        <div className="payment-icon">🏦</div>
                        <span>Bank Transfer</span>
                      </label>

                      <label className="payment-method-card">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="e-wallet"
                          checked={formData.paymentMethod === 'e-wallet'}
                          onChange={handleChange}
                        />
                        <div className="payment-icon">📱</div>
                        <span>E-Wallet</span>
                      </label>

                      <label className="payment-method-card">
                        <input
                          type="radio"
                          name="paymentMethod"
                          value="cod"
                          checked={formData.paymentMethod === 'cod'}
                          onChange={handleChange}
                        />
                        <div className="payment-icon">💰</div>
                        <span>Cash on Delivery</span>
                      </label>
                    </div>

                    {formData.paymentMethod === 'credit-card' && (
                      <div className="form-grid">
                        <div className="form-group full">
                          <label>Card Number *</label>
                          <input
                            type="text"
                            name="cardNumber"
                            value={formData.cardNumber}
                            onChange={handleChange}
                            placeholder="1234 5678 9012 3456"
                          />
                        </div>

                        <div className="form-group full">
                          <label>Cardholder Name *</label>
                          <input
                            type="text"
                            name="cardName"
                            value={formData.cardName}
                            onChange={handleChange}
                            placeholder="Name on card"
                          />
                        </div>

                        <div className="form-group">
                          <label>Expiry Date *</label>
                          <input
                            type="text"
                            name="expiryDate"
                            value={formData.expiryDate}
                            onChange={handleChange}
                            placeholder="MM/YY"
                          />
                        </div>

                        <div className="form-group">
                          <label>CVV *</label>
                          <input
                            type="text"
                            name="cvv"
                            value={formData.cvv}
                            onChange={handleChange}
                            placeholder="123"
                            maxLength="3"
                          />
                        </div>
                      </div>
                    )}

                    <div className="form-group full">
                      <label>Order Notes (Optional)</label>
                      <textarea
                        name="notes"
                        value={formData.notes}
                        onChange={handleChange}
                        placeholder="Any special instructions for your order?"
                        rows="3"
                      ></textarea>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Review Order */}
                {step === 3 && (
                  <motion.div
                    className="form-section"
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <h2>Review Your Order</h2>
                    
                    <div className="review-section">
                      <h3>Shipping Details</h3>
                      <p><strong>Name:</strong> {formData.fullName}</p>
                      <p><strong>Email:</strong> {formData.email}</p>
                      <p><strong>Phone:</strong> {formData.phone}</p>
                      <p><strong>Address:</strong> {formData.address}, {formData.city}, {formData.province} {formData.postalCode}</p>
                      <p><strong>Shipping:</strong> {formData.shippingMethod === 'express' ? 'Express' : 'Regular'} Shipping</p>
                    </div>

                    <div className="review-section">
                      <h3>Payment Method</h3>
                      <p><strong>{getPaymentMethodLabel(formData.paymentMethod)}</strong></p>
                    </div>

                    {formData.notes && (
                      <div className="review-section">
                        <h3>Order Notes</h3>
                        <p>{formData.notes}</p>
                      </div>
                    )}
                  </motion.div>
                )}

                {/* Form Navigation */}
                <div className="form-navigation">
                  {step > 1 && (
                    <button type="button" className="btn-back" onClick={prevStep}>
                      ← Back
                    </button>
                  )}
                  
                  <button type="submit" className="btn-next" disabled={loading}>
                    {loading ? 'Processing...' : (step === 3 ? 'Place Order' : 'Continue →')}
                  </button>
                </div>
              </form>
            </div>

            {/* Right Side - Order Summary */}
            <div className="order-summary">
              <h2>Order Summary</h2>
              
              <div className="summary-items">
                {cart.map(item => {
                  const itemPrice = item.discount_price || item.price;
                  return (
                    <div key={item.id} className="summary-item">
                      <img src={item.image} alt={item.name} />
                      <div className="item-info">
                        <h4>{item.name}</h4>
                        <p>Qty: {item.quantity}</p>
                      </div>
                      <span className="item-price">
                        Rp {(itemPrice * item.quantity).toLocaleString()}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="summary-totals">
                <div className="summary-row">
                  <span>Subtotal</span>
                  <span>Rp {subtotal.toLocaleString()}</span>
                </div>
                
                {discount > 0 && (
                  <div className="summary-row discount">
                    <span>Discount ({promoCode})</span>
                    <span>- Rp {discount.toLocaleString()}</span>
                  </div>
                )}
                
                <div className="summary-row">
                  <span>Shipping</span>
                  <span>
                    {shippingCost === 0 ? (
                      <span className="free-shipping">FREE</span>
                    ) : (
                      `Rp ${shippingCost.toLocaleString()}`
                    )}
                  </span>
                </div>
                <div className="summary-divider"></div>
                <div className="summary-total">
                  <span>Total</span>
                  <span>Rp {total.toLocaleString()}</span>
                </div>
              </div>

              <div className="secure-checkout">
                <span>🔒</span>
                <p>Secure Checkout - Your information is safe</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CheckoutPage;