import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Heart, PlusCircle, LayoutDashboard, LogOut, User, Menu, X, ShieldAlert } from 'lucide-react';

const Navbar = () => {
  const { user, isAuthenticated, logout, isAdopter, isShelter, isAdmin } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMobileMenuOpen(false);
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container nav-container">
        {/* Brand Logo */}
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <div className="logo-icon-wrap">
            <svg className="paw-logo-svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-5-9c.83 0 1.5-.67 1.5-1.5S7.83 8 7 8s-1.5.67-1.5 1.5S6.17 11 7 11zm10 0c.83 0 1.5-.67 1.5-1.5S17.83 8 17 8s-1.5.67-1.5 1.5.67 1.5 1.5 1.5zm-5-2c.83 0 1.5-.67 1.5-1.5S12.83 6 12 6s-1.5.67-1.5 1.5.67 1.5 1.5 1.5zm-2.5 7c.45.9 1.45 1.5 2.5 1.5s2.05-.6 2.5-1.5c.2-.4-.05-.9-.5-.9h-4c-.45 0-.7.5-.5.9z"/>
            </svg>
          </div>
          <span className="brand-name">Paw<span>Home</span></span>
        </Link>

        {/* Desktop Nav Links */}
        <nav className="nav-menu">
          <NavLink to="/" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Home
          </NavLink>
          <NavLink to="/pets" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
            Adopt a Pet
          </NavLink>

          {isAuthenticated && isAdopter && (
            <>
              <NavLink to="/adopter/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                My Applications
              </NavLink>
              <NavLink to="/adopter/dashboard?tab=favourites" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <span className="nav-icon-flex"><Heart size={16} /> Favourites</span>
              </NavLink>
            </>
          )}

          {isAuthenticated && isShelter && (
            <>
              <NavLink to="/shelter/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <span className="nav-icon-flex"><LayoutDashboard size={16} /> Shelter Hub</span>
              </NavLink>
              <NavLink to="/shelter/pets/new" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                <span className="nav-icon-flex"><PlusCircle size={16} /> Post Pet</span>
              </NavLink>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <NavLink to="/admin/dashboard" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
              <span className="nav-icon-flex"><ShieldAlert size={16} /> Admin Panel</span>
            </NavLink>
          )}
        </nav>

        {/* Auth CTA Actions */}
        <div className="nav-actions">
          {isAuthenticated ? (
            <div className="user-nav-dropdown">
              <div className="user-pill">
                <div className="user-avatar-mini">
                  <User size={16} />
                </div>
                <div className="user-details-mini">
                  <span className="user-name-text">{user?.name}</span>
                  <span className={`role-badge role-${user?.role}`}>{user?.role}</span>
                </div>
              </div>
              <button onClick={handleLogout} className="btn-logout" title="Sign Out">
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="guest-actions">
              <Link to="/login" className="btn btn-outline-nav">
                Sign In
              </Link>
              <Link to="/register" className="btn btn-primary-nav">
                Get Started
              </Link>
            </div>
          )}

          {/* Mobile hamburger button */}
          <button
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {mobileMenuOpen && (
        <div className="mobile-drawer">
          <NavLink to="/" onClick={closeMenu} className="mobile-link">Home</NavLink>
          <NavLink to="/pets" onClick={closeMenu} className="mobile-link">Adopt a Pet</NavLink>

          {isAuthenticated && isAdopter && (
            <>
              <NavLink to="/adopter/dashboard" onClick={closeMenu} className="mobile-link">My Applications</NavLink>
              <NavLink to="/adopter/dashboard?tab=favourites" onClick={closeMenu} className="mobile-link">Favourites</NavLink>
            </>
          )}

          {isAuthenticated && isShelter && (
            <>
              <NavLink to="/shelter/dashboard" onClick={closeMenu} className="mobile-link">Shelter Hub</NavLink>
              <NavLink to="/shelter/pets/new" onClick={closeMenu} className="mobile-link">Post Pet</NavLink>
            </>
          )}

          {isAuthenticated && isAdmin && (
            <NavLink to="/admin/dashboard" onClick={closeMenu} className="mobile-link">Admin Panel</NavLink>
          )}

          <div className="mobile-auth-section">
            {isAuthenticated ? (
              <button onClick={handleLogout} className="btn btn-outline-nav btn-full">
                <LogOut size={16} /> Sign Out ({user?.name})
              </button>
            ) : (
              <div className="mobile-btn-stack">
                <Link to="/login" onClick={closeMenu} className="btn btn-outline-nav btn-full">Sign In</Link>
                <Link to="/register" onClick={closeMenu} className="btn btn-primary-nav btn-full">Register Account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
