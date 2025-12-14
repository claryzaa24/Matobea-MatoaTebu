// src/services/api.js

import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    // ✅ CEK APAKAH DI BROWSER
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('auth_token');
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// ============================================
// AUTH SERVICES
// ============================================
export const authService = {
  register: async (data) => {
    const response = await api.post('/register', data);
    if (response.data.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  login: async (email, password) => {
    const response = await api.post('/login', { email, password });
    if (response.data.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('auth_token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
      }
    }
    return response.data;
  },

  logout: async () => {
    try {
      await api.post('/logout');
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('auth_token');
        localStorage.removeItem('user');
      }
    }
  },

  getUser: async () => {
    const response = await api.get('/user');
    return response.data;
  },

  updateProfile: async (data) => {
    const response = await api.put('/user/profile', data);
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(response.data.user));
    }
    return response.data;
  },
};

// ============================================
// PRODUCT SERVICES
// ============================================
export const productService = {
  getAll: async (params = {}) => {
    const response = await api.get('/products', { params });
    return response.data;
  },

  getBySlug: async (slug) => {
    const response = await api.get(`/products/${slug}`);
    return response.data;
  },

  getFeatured: async () => {
    const response = await api.get('/products/featured');
    return response.data;
  },

  getRelated: async (slug) => {
    const response = await api.get(`/products/${slug}/related`);
    return response.data;
  },
};

// ============================================
// CATEGORY SERVICES
// ============================================
export const categoryService = {
  getAll: async () => {
    const response = await api.get('/categories');
    return response.data;
  },

  getBySlug: async (slug) => {
    const response = await api.get(`/categories/${slug}`);
    return response.data;
  },
};

// ============================================
// CART SERVICES
// ============================================
export const cartService = {
  get: async () => {
    const response = await api.get('/cart');
    return response.data;
  },

  add: async (productId, quantity = 1) => {
    const response = await api.post('/cart', {
      product_id: productId,
      quantity: quantity,
    });
    return response.data;
  },

  update: async (cartItemId, quantity) => {
    const response = await api.put(`/cart/${cartItemId}`, {
      quantity: quantity,
    });
    return response.data;
  },

  remove: async (cartItemId) => {
    const response = await api.delete(`/cart/${cartItemId}`);
    return response.data;
  },

  validateItems: async (items) => {
    const response = await api.post('/cart/validate', { items });
    return response.data;
  },
};

// ============================================
// ORDER SERVICES
// ============================================
export const orderService = {
  create: async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
  },

  getByOrderNumber: async (orderNumber) => {
    const response = await api.get(`/orders/${orderNumber}`);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await api.get('/my-orders');
    return response.data;
  },
};

// ============================================
// PROMO CODE SERVICES
// ============================================
export const promoService = {
  validate: async (code, subtotal) => {
    const response = await api.post('/promo-codes/validate', { code, subtotal });
    return response.data;
  },
};

// ============================================
// REVIEW SERVICES
// ============================================
export const reviewService = {
  create: async (productId, data) => {
    const response = await api.post(`/products/${productId}/reviews`, data);
    return response.data;
  },

  update: async (reviewId, data) => {
    const response = await api.put(`/reviews/${reviewId}`, data);
    return response.data;
  },

  delete: async (reviewId) => {
    const response = await api.delete(`/reviews/${reviewId}`);
    return response.data;
  },
};

export default api;