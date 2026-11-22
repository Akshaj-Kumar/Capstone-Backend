import React, { useState } from 'react';
import { X, CheckCircle, AlertCircle, Send } from 'lucide-react';
import { applicationsApi } from '../services/api';

const ApplicationModal = ({ pet, isOpen, onClose, onSuccess }) => {
  const [formData, setFormData] = useState({
    homeType: 'house',
    hasYard: false,
    hasOtherPets: false,
    otherPetsDetails: '',
    experienceWithPets: '',
    reasonForAdoption: '',
    contactPhone: ''
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !pet) return null;

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await applicationsApi.submit({
        petId: pet._id,
        ...formData
      });
      setSubmitted(true);
      if (onSuccess) onSuccess();
    } catch (err) {
      setError(err.message || 'Failed to submit application. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Adopt {pet.name}</h3>
            <p className="modal-subtitle">
              {pet.breed} • {pet.age === 1 ? '1 year' : `${pet.age} years old`}
            </p>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        {submitted ? (
          <div className="modal-body success-state">
            <div className="success-icon-wrap">
              <CheckCircle size={48} className="text-success" />
            </div>
            <h4>Application Submitted!</h4>
            <p>
              Your adoption application for <strong>{pet.name}</strong> has been sent to{' '}
              <strong>{pet.shelter?.shelterName || 'the rescue shelter'}</strong>.
            </p>
            <p className="text-muted">
              The shelter team will review your application and update its status. You can monitor progress under your Adopter Dashboard.
            </p>
            <button className="btn btn-primary" onClick={onClose} style={{ marginTop: '1.5rem' }}>
              Got It
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="modal-body">
            {error && (
              <div className="form-alert alert-error">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-grid">
              {/* Home Type */}
              <div className="form-group">
                <label className="form-label">Residence Type *</label>
                <select
                  name="homeType"
                  value={formData.homeType}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="house">Single Family House</option>
                  <option value="apartment">Apartment</option>
                  <option value="condo">Condominium / Townhouse</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Contact Phone */}
              <div className="form-group">
                <label className="form-label">Contact Phone Number *</label>
                <input
                  type="tel"
                  name="contactPhone"
                  value={formData.contactPhone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                  className="form-control"
                  required
                />
              </div>
            </div>

            {/* Checkboxes: Yard and other pets */}
            <div className="checkbox-row">
              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="hasYard"
                  checked={formData.hasYard}
                  onChange={handleChange}
                />
                <span>I have a secure, fenced yard</span>
              </label>

              <label className="checkbox-label">
                <input
                  type="checkbox"
                  name="hasOtherPets"
                  checked={formData.hasOtherPets}
                  onChange={handleChange}
                />
                <span>I currently have other pets at home</span>
              </label>
            </div>

            {formData.hasOtherPets && (
              <div className="form-group">
                <label className="form-label">Details of current pets at home</label>
                <input
                  type="text"
                  name="otherPetsDetails"
                  value={formData.otherPetsDetails}
                  onChange={handleChange}
                  placeholder="e.g. 1 senior cat, neutered and calm"
                  className="form-control"
                />
              </div>
            )}

            {/* Experience */}
            <div className="form-group">
              <label className="form-label">Your experience with pets</label>
              <textarea
                name="experienceWithPets"
                rows="2"
                value={formData.experienceWithPets}
                onChange={handleChange}
                placeholder="Briefly describe any past experience raising or caring for pets..."
                className="form-control"
              />
            </div>

            {/* Reason for adoption */}
            <div className="form-group">
              <label className="form-label">Why do you want to adopt {pet.name}? *</label>
              <textarea
                name="reasonForAdoption"
                rows="3"
                value={formData.reasonForAdoption}
                onChange={handleChange}
                placeholder="Tell the shelter about your lifestyle, routine, and why you feel you are a great match for this pet..."
                className="form-control"
                required
                minLength="10"
              />
            </div>

            <div className="modal-footer">
              <button
                type="button"
                className="btn btn-outline"
                onClick={onClose}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={loading}
              >
                {loading ? 'Submitting Application...' : (
                  <>
                    <Send size={16} /> Submit Application
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ApplicationModal;
