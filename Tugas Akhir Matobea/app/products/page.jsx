'use client'

import React, { useState } from 'react';
import Link from "next/link";
import { motion } from 'framer-motion';
import Navbar from '@/src/components/Navbar/Navbar';
import Footer from '@/src/components/Footer/Footer';
import { useCart } from '@/src/contexts/CartContext'; // ✅ IMPORT CART CONTEXT
import './products.css';

const productsData = [
  {
    id: 1,
    name: 'Manisan Matoa',
    category: 'Candy',
    price: 12000,
    image: '/OurDiff/prd1.png',
    description: 'Sweet matoa candy with fresh mango pieces',
    rating: 4.8,
    stock: 50,
    badge: 'Best Seller'
  },
  {
    id: 2,
    name: 'Alpukat Tebu',
    category: 'Drink',
    price: 12000,
    image: '/OurDiff/prod2.png',
    description: 'Creamy avocado with natural sugarcane sweetness',
    rating: 4.7,
    stock: 30,
    badge: 'New'
  },
  {
    id: 3,
    name: 'MatoBea Jelly Cups',
    category: 'Dessert',
    price: 10000,
    image: '/OurDiff/prd3.png',
    description: 'Refreshing jelly with matoa essence',
    rating: 4.9,
    stock: 100,
    badge: 'Popular'
  },
  {
    id: 4,
    name: 'Matoa Juice',
    category: 'Drink',
    price: 10000,
    image: '/OurDiff/prd4.png',
    description: 'Pure matoa juice with no added sugar',
    rating: 4.6,
    stock: 45,
    badge: null
  },
  {
    id: 5,
    name: 'Sugarcane Syrup',
    category: 'Syrup',
    price: 12000,
    image: '/OurDiff/prd5.png',
    description: 'Premium natural sugarcane syrup',
    rating: 4.8,
    stock: 60,
    badge: 'Organic'
  },
  {
    id: 6,
    name: 'Matoa Chips',
    category: 'Snack',
    price: 10000,
    image: '/OurDiff/prd6.png',
    description: 'Crispy matoa chips with natural flavor',
    rating: 4.5,
    stock: 80,
    badge: null
  }
];

const ProductsPage = () => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('default');
  
  // ✅ GUNAKAN CART CONTEXT
  const { cart, addToCart, getItemCount, getSubtotal } = useCart();

  const categories = ['All', 'Candy', 'Drink', 'Dessert', 'Snack', 'Syrup'];

  const filteredProducts = productsData.filter(product => 
    selectedCategory === 'All' || product.category === selectedCategory
  );

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    if (sortBy === 'price-low') return a.price - b.price;
    if (sortBy === 'price-high') return b.price - a.price;
    if (sortBy === 'rating') return b.rating - a.rating;
    return 0;
  });

  // ✅ HANDLER UNTUK ADD TO CART
  const handleAddToCart = (product) => {
    addToCart(product, 1);
    // Optional: Tampilkan notifikasi
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="products-page">
      <Navbar />
      
      <div className="products-hero">
        <div className="container">
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            Our Products
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Discover our premium collection of natural products
          </motion.p>
        </div>
      </div>

      <div className="products-wrapper">
        <div className="container">
          <div className="products-container">
            
            {/* Filters */}
            <div className="products-filters">
              <div className="filter-categories">
                <h3>Categories</h3>
                {categories.map(category => (
                  <button
                    key={category}
                    className={`category-btn ${selectedCategory === category ? 'active' : ''}`}
                    onClick={() => setSelectedCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="filter-sort">
                <h3>Sort By</h3>
                <select value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
                  <option value="default">Default</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Highest Rated</option>
                </select>
              </div>

              {/* ✅ CART SUMMARY SEKARANG MENGGUNAKAN DATA DARI CONTEXT */}
              <div className="cart-summary">
                <h3>Cart ({getItemCount()})</h3>
                <div className="cart-total">
                  <span>Total:</span>
                  <span className="price">
                    Rp {getSubtotal().toLocaleString()}
                  </span>
                </div>
                {cart.length > 0 && (
                  <Link href="/cart">
                    <button className="checkout-btn">
                      View Cart
                    </button>       
                  </Link>
                )}
              </div>
            </div>

            {/* Products Grid */}
            <div className="products-grid">
              {sortedProducts.map((product, index) => (
                <motion.div
                  key={product.id}
                  className="product-card"
                  initial={false}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  {product.badge && (
                    <span className={`product-badge ${product.badge.toLowerCase()}`}>
                      {product.badge}
                    </span>
                  )}
                  
                  <div className="product-image">
                    <img src={product.image} alt={product.name} />
                  </div>

                  <div className="product-info">
                    <span className="product-category">{product.category}</span>
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-description">{product.description}</p>
                    
                    <div className="product-rating">
                      <span className="stars">⭐ {product.rating}</span>
                      <span className="stock">Stock: {product.stock}</span>
                    </div>

                    <div className="product-footer">
                      <span className="product-price">
                        Rp {product.price.toLocaleString()}
                      </span>
                      {/* ✅ TOMBOL ADD TO CART SEKARANG MENGGUNAKAN HANDLER YANG BENAR */}
                      <button 
                        className="add-to-cart-btn"
                        onClick={() => handleAddToCart(product)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProductsPage;