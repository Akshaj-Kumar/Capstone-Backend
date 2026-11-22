import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShieldCheck, Mail, Phone, MapPin } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-col brand-col">
          <div className="footer-brand">
            <span className="brand-name">Paw<span>Home</span></span>
          </div>
          <p className="footer-tagline">
            Connecting rescue shelters, dedicated fosters, and loving families together to give every pet the safe and joyful forever home they deserve.
          </p>
          <div className="footer-badges">
            <span className="trust-badge">
              <ShieldCheck size={16} /> Verified Rescue Shelters
            </span>
            <span className="trust-badge">
              <Heart size={16} /> 100% Non-Profit Mindset
            </span>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">Adopt</h4>
          <ul className="footer-links">
            <li><Link to="/pets?species=dog">Dogs for Adoption</Link></li>
            <li><Link to="/pets?species=cat">Cats for Adoption</Link></li>
            <li><Link to="/pets?species=rabbit">Rabbits & Small Pets</Link></li>
            <li><Link to="/pets?species=bird">Birds & Others</Link></li>
            <li><Link to="/pets">Browse All Animals</Link></li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-heading">For Shelters</h4>
          <ul className="footer-links">
            <li><Link to="/register">Register Your Shelter</Link></li>
            <li><Link to="/login">Shelter Login</Link></li>
            <li><Link to="/shelter/dashboard">Manage Listings & Applications</Link></li>
            <li><Link to="/shelter/dashboard">Adoption Analytics</Link></li>
          </ul>
        </div>

        <div className="footer-col contact-col">
          <h4 className="footer-heading">Contact & Support</h4>
          <p className="contact-item"><MapPin size={16} /> 100 Compassion Way, Suite 400</p>
          <p className="contact-item"><Phone size={16} /> +1 (800) 555-PAWS</p>
          <p className="contact-item"><Mail size={16} /> helpdesk@pawhome.org</p>
          <p className="support-hours">Available Mon-Sat: 8am - 7pm EST</p>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container footer-bottom-inner">
          <p>© {new Date().getFullYear()} PawHome Pet Adoption Portal. MERN Stack Capstone Project.</p>
          <p className="footer-credit">Built with React, Express, MongoDB & Node.js</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
