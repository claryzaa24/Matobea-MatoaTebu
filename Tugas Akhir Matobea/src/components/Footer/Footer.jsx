import React from "react";
import EmailBox from "../EmailBox/EmailBox";
import "./Footer.css";

const Footer = () => {
  return (
    <div className="f-wrapper">
      <div className="footer-card">

        {/* LEFT BRAND + EMAIL */}
        <div className="footer-left">
          <h2 className="footer-brand">MatoBea</h2>
          <p className="footer-sub">Sign up to get updates and insights.</p>

          <div className="footer-emailbox">
            <EmailBox />
          </div>

          <p className="footer-note">
            By subscribing you agree to our Privacy Policy and consent to receive updates.
          </p>
        </div>

        {/* RIGHT MENU GRID */}
        <div className="footer-links">
          <div className="col">
            <h4>Menu</h4>
            <span>Our Creations</span>
            <span>Products</span>
            <span>How Us Work</span>
            <span>Values</span>
            <span>Testimonials</span>
          </div>

          <div className="col">
            <h4>Company</h4>
            <span>Officer</span>
            <span>Investors</span>
          </div>

          <div className="col">
            <h4>Support</h4>
            <span>Contact</span>
            <span>FAQ</span>
          </div>

          <div className="col">
            <h4>Legal</h4>
            <span>Terms & Conditions</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        © 2025 Claryzaa — All Rights Reserved.
      </div>
    </div>
  );
};

export default Footer;
