import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { UserPlus, User, Building2, Mail, Lock, Phone, MapPin, AlertCircle } from 'lucide-react';

const Register = () => {
  const [role, setRole] = useState('adopter');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    address: '',
    shelterName: '',
    shelterBio: ''
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');

    if (formData.password !== formData.confirmPassword) {
      setErrorMessage('Passwords do not match');
      return;
    }

    if (formData.password.length < 6) {
      setErrorMessage('Password must be at least 6 characters long');
      return;
    }

    setLoading(true);

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role,
      phone: formData.phone,
      address: formData.address,
      ...(role === 'shelter' && {
        shelterName: formData.shelterName || `${formData.name}'s Shelter`,
        shelterBio: formData.shelterBio
      })
    };

    const result = await register(payload);
    setLoading(false);

    if (result.success) {
      if (role === 'shelter') {
        navigate('/shelter/dashboard');
      } else {
        navigate('/pets');
      }
    } else {
      setErrorMessage(result.error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card register-card">
        <div className="auth-header text-center">
          <div className="auth-icon-bubble">
            <UserPlus size={28} />
          </div>
          <h2>Join PawHome</h2>
          <p>Create an account to adopt pets or manage your rescue shelter listings</p>
        </div>

        {/* Role Selection Tabs */}
        <div className="role-selector-wrap">
          <button
            type="button"
            className={`role-select-btn ${role === 'adopter' ? 'active' : ''}`}
            onClick={() => setRole('adopter')}
          >
            <User size={18} />
            <div>
              <strong>Adopter</strong>
              <span>I want to adopt a pet</span>
            </div>
          </button>

          <button
            type="button"
            className={`role-select-btn ${role === 'shelter' ? 'active' : ''}`}
            onClick={() => setRole('shelter')}
          >
            <Building2 size={18} />
            <div>
              <strong>Rescue Shelter</strong>
              <span>I list pets for adoption</span>
            </div>
          </button>
        </div>

        {errorMessage && (
          <div className="form-alert alert-error">
            <AlertCircle size={18} />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-form">
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">{role === 'shelter' ? 'Representative Name *' : 'Full Name *'}</label>
              <div className="input-with-icon">
                <User size={18} className="field-icon" />
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Sarah Jenkins"
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email Address *</label>
              <div className="input-with-icon">
                <Mail size={18} className="field-icon" />
                <input
                  type="email"
                  required
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="name@example.com"
                  className="form-control"
                />
              </div>
            </div>
          </div>

          {/* Shelter Specific Fields */}
          {role === 'shelter' && (
            <div className="shelter-fields-box">
              <div className="form-group">
                <label className="form-label">Shelter / Organization Name *</label>
                <div className="input-with-icon">
                  <Building2 size={18} className="field-icon" />
                  <input
                    type="text"
                    required
                    name="shelterName"
                    value={formData.shelterName}
                    onChange={handleChange}
                    placeholder="e.g. Cascade Pet Haven & Sanctuary"
                    className="form-control"
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Shelter Mission & Bio</label>
                <textarea
                  name="shelterBio"
                  rows="2"
                  value={formData.shelterBio}
                  onChange={handleChange}
                  placeholder="Briefly describe your animal rescue or shelter history..."
                  className="form-control"
                />
              </div>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-with-icon">
                <Phone size={18} className="field-icon" />
                <input
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">City, State / Address</label>
              <div className="input-with-icon">
                <MapPin size={18} className="field-icon" />
                <input
                  type="text"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="Seattle, WA"
                  className="form-control"
                />
              </div>
            </div>
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Password *</label>
              <div className="input-with-icon">
                <Lock size={18} className="field-icon" />
                <input
                  type="password"
                  required
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Minimum 6 characters"
                  className="form-control"
                  minLength="6"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password *</label>
              <div className="input-with-icon">
                <Lock size={18} className="field-icon" />
                <input
                  type="password"
                  required
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Re-enter password"
                  className="form-control"
                  minLength="6"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary btn-large btn-full"
            disabled={loading}
          >
            {loading ? 'Creating Account...' : `Register as ${role === 'shelter' ? 'Shelter' : 'Adopter'}`}
          </button>
        </form>

        <div className="auth-footer text-center">
          <p>
            Already have an account?{' '}
            <Link to="/login" className="auth-switch-link">
              Sign In
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
