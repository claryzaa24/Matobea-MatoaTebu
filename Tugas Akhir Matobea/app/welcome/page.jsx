'use client'

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import './welcome.css';

const WelcomePage = () => {
  const router = useRouter();

  useEffect(() => {
    const hasSeenWelcome = localStorage.getItem('has_seen_welcome');
    
    if (hasSeenWelcome) {
      const authToken = localStorage.getItem('auth_token');
      router.push(authToken ? '/' : '/login');
    }
  }, [router]);

  const handleGetStarted = () => {
    localStorage.setItem('has_seen_welcome', 'true');
    router.push('/login');
  };

  return (
    <div className="welcome-wrapper">
      <motion.div 
        className="welcome-container"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        <motion.div
          className="welcome-logo"
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ 
            type: "spring",
            stiffness: 200,
            damping: 20,
            delay: 0.3 
          }}
        >
          <img src="/hero/hr1.png" alt="MatoBea" />
        </motion.div>

        <motion.h1
          className="welcome-brand"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.8 }}
        >
          MatoBea
        </motion.h1>

        <motion.p
          className="welcome-tagline"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.8 }}
        >
          Natural Taste from Indonesia
        </motion.p>

        <motion.p
          className="welcome-description"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.2, duration: 0.8 }}
        >
          Discover premium natural products crafted from matoa and sugarcane.
          Experience the authentic flavors of Indonesia.
        </motion.p>

        <motion.div
          className="welcome-features"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.5, duration: 0.8 }}
        >
          <div className="welcome-feature">
            <span className="feature-icon">🌿</span>
            <span>100% Natural</span>
          </div>
          <div className="welcome-feature">
            <span className="feature-icon">🍃</span>
            <span>Sustainable</span>
          </div>
          <div className="welcome-feature">
            <span className="feature-icon">✨</span>
            <span>Premium Quality</span>
          </div>
        </motion.div>

        <motion.button
          className="welcome-btn"
          onClick={handleGetStarted}
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.8 }}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          Get Started
        </motion.button>

        <motion.div
          className="welcome-decoration"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
        >
          <img src="/hero/hr2.png" alt="decoration" className="deco-1" />
          <img src="/hero/hr3.png" alt="decoration" className="deco-2" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export default WelcomePage;