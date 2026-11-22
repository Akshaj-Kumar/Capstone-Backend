import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { petsApi } from '../services/api';
import { ArrowLeft, Save, AlertCircle, Image as ImageIcon, Sparkles } from 'lucide-react';

const PetForm = () => {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    species: 'dog',
    breed: '',
    age: '',
    gender: 'female',
    size: 'medium',
    vaccinationStatus: 'fully vaccinated',
    photoUrl: '',
    description: '',
    healthNotes: 'Vaccinated and checked by veterinarian.',
    status: 'available'
  });

  const [loading, setLoading] = useState(false);
  const [fetchLoading, setFetchLoading] = useState(isEditing);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isEditing) {
      const fetchPet = async () => {
        try {
          const res = await petsApi.getById(id);
          const p = res.data.pet;
          setFormData({
            name: p.name || '',
            species: p.species || 'dog',
            breed: p.breed || '',
            age: p.age ?? '',
            gender: p.gender || 'female',
            size: p.size || 'medium',
            vaccinationStatus: p.vaccinationStatus || 'fully vaccinated',
            photoUrl: p.photoUrl || '',
            description: p.description || '',
            healthNotes: p.healthNotes || '',
            status: p.status || 'available'
          });
        } catch (err) {
          setError('Failed to load existing pet data');
        } finally {
          setFetchLoading(false);
        }
      };
      fetchPet();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const payload = {
        ...formData,
        age: Number(formData.age)
      };

      if (isEditing) {
        await petsApi.update(id, payload);
      } else {
        await petsApi.create(payload);
      }

      navigate('/shelter/dashboard?tab=pets');
    } catch (err) {
      setError(err.message || 'Error saving pet listing');
    } finally {
      setLoading(false);
    }
  };

  const samplePhotoUrls = [
    { label: 'Golden Retriever', url: 'https://images.unsplash.com/photo-1552053831-71594a27632d?auto=format&fit=crop&w=800&q=80' },
    { label: 'Tabby Cat', url: 'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=800&q=80' },
    { label: 'Fluffy Bunny', url: 'https://images.unsplash.com/photo-1585110396000-c9ffd4e4b308?auto=format&fit=crop&w=800&q=80' }
  ];

  if (fetchLoading) {
    return (
      <div className="container page-loading-spinner">
        <div className="spinner"></div>
        <p>Loading pet information...</p>
      </div>
    );
  }

  return (
    <div className="pet-form-page">
      <div className="container form-page-container">
        <Link to="/shelter/dashboard?tab=pets" className="back-nav-link">
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>

        <div className="form-card">
          <div className="form-card-header">
            <h2>{isEditing ? 'Edit Pet Listing' : 'List a New Pet for Adoption'}</h2>
            <p className="text-muted">
              Provide thorough details regarding the animal's temperament, health, breed, and vaccination history.
            </p>
          </div>

          {error && (
            <div className="form-alert alert-error">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="pet-editor-form">
            <div className="form-grid">
              {/* Pet Name */}
              <div className="form-group">
                <label className="form-label">Pet Name *</label>
                <input
                  type="text"
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Copper"
                  className="form-control"
                />
              </div>

              {/* Species */}
              <div className="form-group">
                <label className="form-label">Species *</label>
                <select
                  name="species"
                  value={formData.species}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="dog">Dog</option>
                  <option value="cat">Cat</option>
                  <option value="rabbit">Rabbit</option>
                  <option value="bird">Bird</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="form-grid">
              {/* Breed */}
              <div className="form-group">
                <label className="form-label">Breed *</label>
                <input
                  type="text"
                  required
                  name="breed"
                  value={formData.breed}
                  onChange={handleChange}
                  placeholder="e.g. Labrador Retriever / Mixed"
                  className="form-control"
                />
              </div>

              {/* Age */}
              <div className="form-group">
                <label className="form-label">Age in Years * (e.g. 0.5 for 6 months, 2 for 2 years)</label>
                <input
                  type="number"
                  required
                  step="0.1"
                  min="0"
                  max="30"
                  name="age"
                  value={formData.age}
                  onChange={handleChange}
                  placeholder="e.g. 2"
                  className="form-control"
                />
              </div>
            </div>

            <div className="form-grid grid-3">
              {/* Gender */}
              <div className="form-group">
                <label className="form-label">Gender</label>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="female">Female</option>
                  <option value="male">Male</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>

              {/* Size */}
              <div className="form-group">
                <label className="form-label">Size Category</label>
                <select
                  name="size"
                  value={formData.size}
                  onChange={handleChange}
                  className="form-control"
                >
                  <option value="small">Small</option>
                  <option value="medium">Medium</option>
                  <option value="large">Large</option>
                  <option value="extra-large">Extra Large</option>
                </select>
              </div>

              {/* Vaccination Status */}
              <div className="form-group">
                <label className="form-label">Vaccination Status *</label>
                <select
                  name="vaccinationStatus"
                  value={formData.vaccinationStatus}
                  onChange={handleChange}
                  className="form-control"
                  required
                >
                  <option value="fully vaccinated">Fully Vaccinated</option>
                  <option value="partially vaccinated">Partially Vaccinated</option>
                  <option value="not vaccinated">Not Vaccinated</option>
                  <option value="unknown">Unknown</option>
                </select>
              </div>
            </div>

            {/* Photo URL & Preview */}
            <div className="form-group">
              <label className="form-label">Photo URL *</label>
              <input
                type="url"
                required
                name="photoUrl"
                value={formData.photoUrl}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
                className="form-control"
              />
              <div className="sample-urls-row">
                <span className="text-xs text-muted">Quick fill sample:</span>
                {samplePhotoUrls.map((s, i) => (
                  <button
                    key={i}
                    type="button"
                    className="btn-tag"
                    onClick={() => setFormData({ ...formData, photoUrl: s.url })}
                  >
                    {s.label}
                  </button>
                ))}
              </div>

              {formData.photoUrl && (
                <div className="image-preview-box">
                  <span className="preview-label">Image Preview:</span>
                  <img
                    src={formData.photoUrl}
                    alt="Preview"
                    className="preview-img"
                    onError={(e) => {
                      e.target.style.display = 'none';
                    }}
                    onLoad={(e) => {
                      e.target.style.display = 'block';
                    }}
                  />
                </div>
              )}
            </div>

            {/* Description */}
            <div className="form-group">
              <label className="form-label">Pet Description & Personality *</label>
              <textarea
                required
                rows="4"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe personality, favorite activities, behavior around children, activity level..."
                className="form-control"
                minLength="10"
              />
            </div>

            {/* Health Notes */}
            <div className="form-group">
              <label className="form-label">Health & Medical Notes</label>
              <textarea
                rows="2"
                name="healthNotes"
                value={formData.healthNotes}
                onChange={handleChange}
                placeholder="Spayed/neutered status, microchip info, allergies or special diet..."
                className="form-control"
              />
            </div>

            {/* Listing Status */}
            <div className="form-group">
              <label className="form-label">Adoption Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-control"
              >
                <option value="available">Available for Adoption</option>
                <option value="pending">Application Pending</option>
                <option value="adopted">Adopted</option>
              </select>
            </div>

            <div className="form-actions-row">
              <Link to="/shelter/dashboard?tab=pets" className="btn btn-outline">
                Cancel
              </Link>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                <Save size={18} /> {loading ? 'Saving Listing...' : isEditing ? 'Update Listing' : 'Publish Listing'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default PetForm;
