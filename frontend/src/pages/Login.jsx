import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LogIn, Key, Mail, AlertCircle, Shield, Building, Heart } from 'lucide-react';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const fromState = location.state?.from;
  const from =
    typeof fromState === 'string'
      ? fromState
      : fromState?.pathname
      ? `${fromState.pathname}${fromState.search || ''}`
      : null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      if (from) {
        navigate(from, { replace: true });
      } else if (result.user.role === 'shelter') {
        navigate('/shelter/dashboard');
      } else if (result.user.role === 'admin') {
        navigate('/admin/dashboard');
      } else {
        navigate('/pets');
      }
    } else {
      setErrorMessage(result.error);
    }
  };

  // Quick fill demo helper
  const fillCredentials = (demoEmail, demoRole) => {
    setEmail(demoEmail);
    setPassword('password123');
    setErrorMessage('');
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="auth-header text-center">
          <div className="auth-icon-bubble">
            <LogIn size={28} />
          </div>
          <h2>Welcome Back</h2>
          <p>Sign in to your PawHome account to manage adoptions or listings</p>
        </div>

        {errorMessage && (
          <div className="form-alert alert-error">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <div className="input-with-icon">
              <Mail size={18} className="field-icon" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="form-control"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <div className="input-with-icon">
              <Key size={18} className="field-icon" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="form-control"
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-large btn-full"
            disabled={loading}
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Credentials Autofill Buttons for Evaluators */}
        <div className="demo-credentials-box">
          <span className="demo-box-title">⚡ Quick Demo Login (Click to Autofill):</span>
          <div className="demo-btn-group">
            <button
              type="button"
              className="btn btn-demo btn-sm"
              onClick={() => fillCredentials('adopter@pawhome.com', 'adopter')}
            >
              <Heart size={14} className="text-danger" /> Adopter
            </button>
            <button
              type="button"
              className="btn btn-demo btn-sm"
              onClick={() => fillCredentials('shelter@pawhome.com', 'shelter')}
            >
              <Building size={14} className="text-primary" /> Shelter
            </button>
            <button
              type="button"
              className="btn btn-demo btn-sm"
              onClick={() => fillCredentials('admin@pawhome.com', 'admin')}
            >
              <Shield size={14} className="text-warning" /> Admin
            </button>
          </div>
        </div>

        <div className="auth-footer text-center">
          <p>
            Don't have an account yet?{' '}
            <Link to="/register" className="auth-switch-link">
              Create an account
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
