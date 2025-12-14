'use client'

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { useAuth } from '@/src/contexts/AuthContext';
import './register.css';

const RegisterPage = () => {
  const router = useRouter();
  const { register } = useAuth();
  
  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    agreeTerms: false
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // Clear error when user types
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
    setApiError('');
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.fullName.trim()) {
      newErrors.fullName = 'Full name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = 'Passwords do not match';
    }

    if (!formData.agreeTerms) {
      newErrors.agreeTerms = 'You must agree to the terms';
    }

    return newErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = validateForm();
    
    if (Object.keys(newErrors).length === 0) {
      setLoading(true);
      setApiError('');

      // Prepare data for API
      const registerData = {
        name: formData.fullName,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        password_confirmation: formData.confirmPassword,
      };

      const result = await register(registerData);
      
      if (result.success) {
        localStorage.setItem('auth_token', result.token);
        router.push('/');
      } else {
        setApiError(result.error);
      }
      
      setLoading(false);
    } else {
      setErrors(newErrors);
    }
  };

  return (
    <div className="register-wrapper">
      <div className="register-container">
        {/* Left Side - Branding */}
        <motion.div 
          className="register-left"
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="register-brand">
            <h1>MatoBea</h1>
            <p className="brand-tagline">Join Our Natural Journey</p>
          </div>
          
          <div className="register-benefits">
            <h3>Why Join MatoBea?</h3>
            <div className="benefit-item">
              <span className="benefit-icon">🎁</span>
              <div>
                <h4>Exclusive Offers</h4>
                <p>Get special discounts and early access to new products</p>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">📦</span>
              <div>
                <h4>Fast Delivery</h4>
                <p>Quick and reliable shipping to your doorstep</p>
              </div>
            </div>
            <div className="benefit-item">
              <span className="benefit-icon">💚</span>
              <div>
                <h4>Support Sustainability</h4>
                <p>Help us promote eco-friendly practices</p>
              </div>
            </div>
          </div>

          <div className="register-decoration">
            <img src="/hero/hr2.png" alt="MatoBea" />
            <img src="/hero/hr3.png" alt="MatoBea" />
          </div>
        </motion.div>

        {/* Right Side - Register Form */}
        <motion.div 
          className="register-right"
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
        >
          <div className="register-form-container">
            <h2 className="form-title">Create Account</h2>
            <p className="form-subtitle">Sign up to get started</p>

            {apiError && (
              <div className="error-message">
                {apiError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="register-form">
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input
                  type="text"
                  id="fullName"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  placeholder="John Doe"
                  className={errors.fullName ? 'error' : ''}
                />
                {errors.fullName && <span className="error-text">{errors.fullName}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="your@email.com"
                  className={errors.email ? 'error' : ''}
                />
                {errors.email && <span className="error-text">{errors.email}</span>}
              </div>

              <div className="form-group">
                <label htmlFor="phone">Phone Number</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+62 812 3456 7890"
                  className={errors.phone ? 'error' : ''}
                />
                {errors.phone && <span className="error-text">{errors.phone}</span>}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="password">Password</label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Min. 6 characters"
                    className={errors.password ? 'error' : ''}
                  />
                  {errors.password && <span className="error-text">{errors.password}</span>}
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword">Confirm Password</label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Repeat password"
                    className={errors.confirmPassword ? 'error' : ''}
                  />
                  {errors.confirmPassword && <span className="error-text">{errors.confirmPassword}</span>}
                </div>
              </div>

              <label className="checkbox-container">
                <input
                  type="checkbox"
                  name="agreeTerms"
                  checked={formData.agreeTerms}
                  onChange={handleChange}
                />
                <span>
                  I agree to the{' '}
                  <Link href="/terms">Terms & Conditions</Link> and{' '}
                  <Link href="/privacy">Privacy Policy</Link>
                </span>
              </label>
              {errors.agreeTerms && <span className="error-text">{errors.agreeTerms}</span>}

              <motion.button
                type="submit"
                className="register-button"
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                disabled={loading}
              >
                {loading ? 'Creating Account...' : 'Create Account'}
              </motion.button>

              <div className="divider">
                <span>or sign up with</span>
              </div>

              <div className="social-register">
                <button type="button" className="social-btn google">
                  
                  Google
                </button>
                <button type="button" className="social-btn facebook">
                  
                  Facebook
                </button>
              </div>

              <p className="login-link">
                Already have an account?{' '}
                <Link href="/login">Sign in</Link>
              </p>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default RegisterPage;