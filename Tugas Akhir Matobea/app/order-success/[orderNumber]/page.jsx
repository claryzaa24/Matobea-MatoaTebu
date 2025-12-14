'use client'

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import Navbar from '@/src/components/Navbar/Navbar';
import Footer from '@/src/components/Footer/Footer';
import { orderService } from '@/src/services/api';
import './orde-succes.css';

const OrderSuccessPage = () => {
  const params = useParams();
  const orderNumber = params.orderNumber;
  
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setLoading(true);
        console.log('📦 Fetching order:', orderNumber);
        
        const response = await orderService.getByOrderNumber(orderNumber);
        console.log('✅ Order response:', response);
        
        // ✅ HANDLE RESPONSE STRUCTURE
        if (response.success) {
          setOrder(response);
        } else if (response.order) {
          setOrder(response.order);
        } else {
          setOrder(response);
        }
      } catch (err) {
        console.error('❌ Error fetching order:', err);
        setError(err.response?.data?.message || 'Failed to load order details');
      } finally {
        setLoading(false);
      }
    };

    if (orderNumber) {
      fetchOrder();
    }
  }, [orderNumber]);

  if (loading) {
    return (
      <div className="order-success-page">
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading order details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="order-success-page">
        <Navbar />
        <div className="error-container">
          <h2>😕 Order Not Found</h2>
          <p>{error || 'We couldn\'t find your order.'}</p>
          <Link href="/">
            <button className="home-btn">Back to Home</button>
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="order-success-page">
      <Navbar />

      <div className="success-wrapper">
        <div className="container">
          <motion.div
            className="success-container"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
          >
            {/* Success Icon */}
            <motion.div
              className="success-icon"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            >
              ✓
            </motion.div>

            {/* Success Message */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              Order Placed Successfully!
            </motion.h1>

            <motion.p
              className="success-subtitle"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              Thank you for your purchase. We&apos;ve received your order and will process it shortly.
            </motion.p>

            {/* Order Number */}
            <motion.div
              className="order-number-box"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <span className="label">Order Number</span>
              <span className="order-number">{order.order_number}</span>
            </motion.div>

            {/* Order Details */}
            <motion.div
              className="order-details"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
            >
              <h2>Order Details</h2>

              {/* Shipping Info */}
              <div className="detail-section">
                <h3>Shipping Information</h3>
                <div className="detail-grid">
                  <div className="detail-item">
                    <span className="detail-label">Name:</span>
                    <span>{order.shipping_name}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Email:</span>
                    <span>{order.shipping_email}</span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Phone:</span>
                    <span>{order.shipping_phone}</span>
                  </div>
                  <div className="detail-item full">
                    <span className="detail-label">Address:</span>
                    <span>
                      {order.shipping_address}, {order.shipping_city}, 
                      {order.shipping_province} {order.shipping_postal_code}
                    </span>
                  </div>
                  <div className="detail-item">
                    <span className="detail-label">Shipping Method:</span>
                    <span className="capitalize">{order.shipping_method}</span>
                  </div>
                </div>
              </div>

              {/* Order Items */}
              <div className="detail-section">
                <h3>Items Ordered</h3>
                <div className="order-items-list">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item) => (
                      <div key={item.id} className="order-item-card">
                        {/* Product Image */}
                        {item.product?.image && (
                          <div className="item-image">
                            <img 
                              src={item.product.image} 
                              alt={item.product_name}
                              onError={(e) => {
                                e.target.src = '/placeholder-product.jpg';
                              }}
                            />
                          </div>
                        )}
                        
                        <div className="item-details">
                          <div className="item-info">
                            <h4>{item.product_name}</h4>
                            <p className="item-price">
                              Rp {Number(item.price).toLocaleString()} × {item.quantity}
                            </p>
                          </div>
                          <div className="item-total">
                            <span className="total-label">Subtotal</span>
                            <span className="total-price">
                              Rp {Number(item.subtotal).toLocaleString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))
                  ) : (
                    <p className="no-items">No items found</p>
                  )}
                </div>
              </div>

              {/* Order Summary */}
              <div className="detail-section">
                <h3>Payment Summary</h3>
                <div className="summary-rows">
                  <div className="summary-row">
                    <span>Subtotal</span>
                    <span>Rp {Number(order.subtotal).toLocaleString()}</span>
                  </div>
                  {order.discount > 0 && (
                    <div className="summary-row discount">
                      <span>Discount {order.promo_code ? `(${order.promo_code})` : ''}</span>
                      <span>- Rp {Number(order.discount).toLocaleString()}</span>
                    </div>
                  )}
                  <div className="summary-row">
                    <span>Shipping</span>
                    <span>
                      {Number(order.shipping_cost) === 0 ? (
                        <span className="free-badge">FREE</span>
                      ) : (
                        `Rp ${Number(order.shipping_cost).toLocaleString()}`
                      )}
                    </span>
                  </div>
                  <div className="summary-divider"></div>
                  <div className="summary-total">
                    <span>Total</span>
                    <span>Rp {Number(order.total).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              {/* Payment Info */}
              <div className="detail-section">
                <h3>Payment Information</h3>
                <div className="payment-info">
                  <div className={`payment-status ${order.payment_status}`}>
                    <span className="status-dot"></span>
                    Status: {order.payment_status?.toUpperCase() || 'PENDING'}
                  </div>
                  <p className="payment-method">
                    Method: <strong className="capitalize">
                      {order.payment_method?.replace('_', ' ').replace('-', ' ') || 'COD'}
                    </strong>
                  </p>
                  {order.payment_status === 'unpaid' && order.payment_method !== 'cod' && (
                    <div className="payment-note">
                      <span className="note-icon">ℹ️</span>
                      Please complete your payment to process the order.
                    </div>
                  )}
                  {order.payment_method === 'cod' && (
                    <div className="payment-note cod">
                      <span className="note-icon">💰</span>
                      You will pay when the order is delivered.
                    </div>
                  )}
                </div>
              </div>
            </motion.div>

            {/* Action Buttons */}
            <motion.div
              className="action-buttons"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
            >
              <Link href="/">
                <button className="btn-secondary">Continue Shopping</button>
              </Link>
              <Link href="/my-orders">
                <button className="btn-primary">View My Orders</button>
              </Link>
            </motion.div>

            {/* What's Next */}
            <motion.div
              className="next-steps"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
            >
              <h3>What&apos;s Next?</h3>
              <div className="steps-grid">
                <div className="step-card">
                  <span className="step-icon">📧</span>
                  <h4>Check Your Email</h4>
                  <p>We&apos;ve sent order confirmation to {order.shipping_email}</p>
                </div>
                <div className="step-card">
                  <span className="step-icon">📦</span>
                  <h4>Order Processing</h4>
                  <p>We&apos;ll prepare your order and ship it soon</p>
                </div>
                <div className="step-card">
                  <span className="step-icon">🚚</span>
                  <h4>Track Your Order</h4>
                  <p>You&apos;ll receive tracking info once shipped</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default OrderSuccessPage;