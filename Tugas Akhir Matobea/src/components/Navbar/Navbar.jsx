"use client";

import React, { useState } from "react";
import "./Navbar.css";
import { BiMenuAltRight } from "react-icons/bi";
import { RxCross2 } from "react-icons/rx";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { Link as ScrollLink } from "react-scroll";
import Link from "next/link";
import { useAuth } from "@/src/contexts/AuthContext";
import { useCart } from "@/src/contexts/CartContext";

const Navbar = () => {
  const [mobileMenuOpened, setMobileMenuOpened] = useState(false);
  const [navStyle, setNavStyle] = useState("");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const { scrollYProgress } = useScroll();
  const { user, logout } = useAuth();
  const { getItemCount } = useCart();

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (latest > 0.2) {
      setNavStyle("sticky");
    } else {
      setNavStyle("");
    }
  });

  const handleLogout = async () => {
    // Konfirmasi logout
    const confirmLogout = window.confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    setIsLoggingOut(true);

    try {
      await logout();
      // Clear all data
      if (typeof window !== "undefined") {
        localStorage.removeItem("cart");
        localStorage.removeItem("has_seen_welcome");
      }
      // Redirect to login
      window.location.href = "/login";
    } catch (error) {
      console.error("Logout error:", error);
      setIsLoggingOut(false);
      alert("Logout failed. Please try again.");
    }
  };

  return (
    <div className={`n-wrapper ${navStyle}`}>
      {/* Desktop Version */}
      <div className="container">
        <div className="n-container">
          {/* Left Side - Logo */}
          <div className="n-logo">
            <Link href="/">
              <span>MatoBea</span>
            </Link>
          </div>

          {/* Right Side - Menu */}
          <div className="n-right">
            <div className="n-menu">
              <Link href="/">
                <span>Home</span>
              </Link>

              <Link href="/products">
                <span>Products</span>
              </Link>

              <Link href="/cart">
                <span>Cart {getItemCount() > 0 && `(${getItemCount()})`}</span>
              </Link>

              {user && (
                <Link href="/my-orders">
                  <span>My Orders</span>
                </Link>
              )}
            </div>

            {user ? (
              <div className="user-menu">
                <span className="user-name">Hi, {user.name}</span>
                <button
                  onClick={handleLogout}
                  className="fund-button"
                  type="button"
                  disabled={isLoggingOut}
                >
                  {isLoggingOut ? "Logging out..." : "Logout"}
                </button>
              </div>
            ) : (
              <Link href="/login">
                <button className="fund-button" type="button">
                  Login
                </button>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Version */}
      <div className="nm-container">
        {/* Logo */}
        <Link href="/">
          <span>MatoBea</span>
        </Link>

        {/* Menu Icon */}
        {!mobileMenuOpened ? (
          <BiMenuAltRight size={30} onClick={() => setMobileMenuOpened(true)} />
        ) : (
          <RxCross2 size={30} onClick={() => setMobileMenuOpened(false)} />
        )}

        {/* Mobile Menu */}
        <div
          className="nm-menu"
          style={{ transform: mobileMenuOpened && "translateX(0%)" }}
        >
          <ScrollLink
            onClick={() => setMobileMenuOpened(false)}
            to="wwd-wrapper"
            spy={true}
            smooth={true}
          >
            <span>Our Creations</span>
          </ScrollLink>

          <Link href="/products" onClick={() => setMobileMenuOpened(false)}>
            <span>Products</span>
          </Link>

          <Link href="/cart" onClick={() => setMobileMenuOpened(false)}>
            <span>Cart {getItemCount() > 0 && `(${getItemCount()})`}</span>
          </Link>

          {user && (
            <Link href="/my-orders" onClick={() => setMobileMenuOpened(false)}>
              <span>My Orders</span>
            </Link>
          )}

          {user ? (
            <div className="mobile-user-section">
              <span className="mobile-user-name">Hi, {user.name}</span>
              <button
                onClick={handleLogout}
                className="m-funded-button"
                type="button"
                disabled={isLoggingOut}
              >
                {isLoggingOut ? "Logging out..." : "Logout"}
              </button>
            </div>
          ) : (
            <Link href="/login" onClick={() => setMobileMenuOpened(false)}>
              <div className="m-funded-button">Login</div>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;