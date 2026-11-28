import React from 'react';
import { Navigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert } from 'lucide-react';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="page-loading-spinner">
        <div className="spinner"></div>
        <p>Verifying authentication...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <div className="container error-page-wrap">
        <div className="error-card">
          <ShieldAlert size={48} className="text-warning" />
          <h2>Access Restricted</h2>
          <p>
            Your current role (<strong>{user.role}</strong>) does not have permission to view this page.
          </p>
          <p className="text-muted">
            Required role(s): {allowedRoles.join(' or ')}.
          </p>
          <Link to="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  return children;
};

export default ProtectedRoute;
