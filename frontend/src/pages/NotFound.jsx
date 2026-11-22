import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, Home } from 'lucide-react';

const NotFound = () => {
  return (
    <div className="container error-page-wrap">
      <div className="error-card">
        <Compass size={56} className="text-primary" />
        <h1 style={{ fontSize: '3rem', margin: '1rem 0 0.5rem' }}>404</h1>
        <h2>Page Not Found</h2>
        <p className="text-muted">
          Oops! The page you were looking for doesn't exist or might have moved.
        </p>
        <Link to="/" className="btn btn-primary" style={{ marginTop: '1.5rem' }}>
          <Home size={18} /> Return to Homepage
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
