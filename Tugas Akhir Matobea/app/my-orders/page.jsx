'use client'

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/src/components/Navbar/Navbar';
import Footer from '@/src/components/Footer/Footer';
import { useAuth } from '@/src/contexts/AuthContext';
import { orderService } from '@/src/services/api';
import './my-orders.css';

const MyOrdersPage = () => {
  const router = useRouter();
  const { user } = useAuth();
  
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Redirect if not logged in
  useEffect(() => {
    if (!user) {
      router.push('/login');
    }
  }, [user, router]);

  // Fetch orders
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        console.log('📦 Fetching user orders...');
        
        const response = await orderService.getMyOrders();
        console.log('✅ Orders received:', response);
        
        if (response.success && response.orders) {
          setOrders(response.orders);
          setFilteredOrders(response.orders);
        } else if (Array.isArray(response)) {
          setOrders(response);
          setFilteredOrders(response);
        }
      } catch (err) {
        console.error('❌ Error fetching orders:', err);
        setError(err.response?.data?.message || 'Failed to load orders');
      } finally {
        setLoading(false);
      }
    };

    if (user) {
      fetchOrders();
    }
  }, [user]);

  // Filter orders by status and search
  useEffect(() => {
    let filtered = orders;

    // Filter by status
    if (selectedStatus !== 'all') {
      filtered = filtered.filter(order => 
        order.status.toLowerCase() === selectedStatus.toLowerCase()
      );
    }

    // Filter by search query
    if (searchQuery.trim()) {
      filtered = filtered.filter(order =>
        order.order_number.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    setFilteredOrders(filtered);
  }, [selectedStatus, searchQuery, orders]);

  // Get status badge class
  const getStatusClass = (status) => {
    const statusMap = {
      pending: 'status-pending',
      processing: 'status-processing',
      shipped: 'status-shipped',
      delivered: 'status-delivered',
      completed: 'status-completed',
      cancelled: 'status-cancelled'
    };
    return statusMap[status?.toLowerCase()] || 'status-pending';
  };

  // Get payment status badge class
  const getPaymentStatusClass = (status) => {
    const statusMap = {
      paid: 'payment-paid',
      unpaid: 'payment-unpaid',
      pending: 'payment-pending',
      failed: 'payment-failed'
    };
    return statusMap[status?.toLowerCase()] || 'payment-pending';
  };

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('id-ID', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Count orders by status
  const getOrderCounts = () => {
    return {
      all: orders.length,
      pending: orders.filter(o => o.status === 'pending').length,
      processing: orders.filter(o => o.status === 'processing').length,
      shipped: orders.filter(o => o.status === 'shipped').length,
      completed: orders.filter(o => o.status === 'completed').length,
    };
  };

  const counts = getOrderCounts();

  if (loading) {
    return (
      <div className="my-orders-page">
        <Navbar />
        <div className="loading-container">
          <div className="spinner"></div>
          <p>Loading your orders...</p>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="my-orders-page">
      <Navbar />

      <div className="orders-hero">
        <div className="container">
          <h1>My Orders</h1>
          <p>Track and manage all your orders</p>
        </div>
      </div>

      <div className="orders-wrapper">
        <div className="container">
          
          {/* Filters & Search */}
          <div className="orders-controls">
            <div className="status-filters">
              <button
                className={`filter-btn ${selectedStatus === 'all' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('all')}
              >
                All Orders
                {counts.all > 0 && <span className="count">{counts.all}</span>}
              </button>
              <button
                className={`filter-btn ${selectedStatus === 'pending' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('pending')}
              >
                Pending
                {counts.pending > 0 && <span className="count">{counts.pending}</span>}
              </button>
              <button
                className={`filter-btn ${selectedStatus === 'processing' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('processing')}
              >
                Processing
                {counts.processing > 0 && <span className="count">{counts.processing}</span>}
              </button>
              <button
                className={`filter-btn ${selectedStatus === 'shipped' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('shipped')}
              >
                Shipped
                {counts.shipped > 0 && <span className="count">{counts.shipped}</span>}
              </button>
              <button
                className={`filter-btn ${selectedStatus === 'completed' ? 'active' : ''}`}
                onClick={() => setSelectedStatus('completed')}
              >
                Completed
                {counts.completed > 0 && <span className="count">{counts.completed}</span>}
              </button>
            </div>

            <div className="search-box">
              <input
                type="text"
                placeholder="Search by order number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <span className="search-icon">🔍</span>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="error-banner">
              <strong>Error:</strong> {error}
            </div>
          )}

          {/* Orders List */}
          {filteredOrders.length === 0 ? (
            <motion.div
              className="empty-state"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <div className="empty-icon">📦</div>
              <h2>No Orders Found</h2>
              <p>
                {searchQuery
                  ? `No orders matching "${searchQuery}"`
                  : selectedStatus !== 'all'
                  ? `You don't have any ${selectedStatus} orders`
                  : "You haven't placed any orders yet"}
              </p>
              <Link href="/products">
                <button className="btn-primary">Start Shopping</button>
              </Link>
            </motion.div>
          ) : (
            <div className="orders-list">
              <AnimatePresence>
                {filteredOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    className="order-card"
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    {/* Order Header */}
                    <div className="order-header">
                      <div className="order-info">
                        <h3 className="order-number">
                          Order #{order.order_number}
                        </h3>
                        <p className="order-date">
                          {formatDate(order.created_at)}
                        </p>
                      </div>
                      <div className="order-badges">
                        <span className={`status-badge ${getStatusClass(order.status)}`}>
                          {order.status?.toUpperCase()}
                        </span>
                        <span className={`payment-badge ${getPaymentStatusClass(order.payment_status)}`}>
                          {order.payment_status?.toUpperCase()}
                        </span>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="order-items">
                      {order.items && order.items.slice(0, 3).map((item) => (
                        <div key={item.id} className="order-item-mini">
                          {item.product?.image && (
                            <div className="item-image-mini">
                              <img
                                src={item.product.image}
                                alt={item.product_name}
                                onError={(e) => {
                                  e.target.src = '/placeholder-product.jpg';
                                }}
                              />
                            </div>
                          )}
                          <div className="item-info-mini">
                            <h4>{item.product_name}</h4>
                            <p>Qty: {item.quantity} × Rp {Number(item.price).toLocaleString()}</p>
                          </div>
                        </div>
                      ))}
                      {order.items && order.items.length > 3 && (
                        <p className="more-items">
                          +{order.items.length - 3} more item{order.items.length - 3 > 1 ? 's' : ''}
                        </p>
                      )}
                    </div>

                    {/* Order Footer */}
                    <div className="order-footer">
                      <div className="order-total">
                        <span className="total-label">Total Amount:</span>
                        <span className="total-amount">
                          Rp {Number(order.total).toLocaleString()}
                        </span>
                      </div>
                      <div className="order-actions">
                        <Link href={`/order-success/${order.order_number}`}>
                          <button className="btn-view-detail">
                            View Details
                          </button>
                        </Link>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default MyOrdersPage;