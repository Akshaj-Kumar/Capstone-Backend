import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import { petsApi, favouritesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import ApplicationModal from '../components/ApplicationModal';
import {
  Heart,
  Calendar,
  Syringe,
  MapPin,
  Mail,
  Phone,
  ArrowLeft,
  CheckCircle,
  Clock,
  ShieldCheck,
  Building2,
  Info
} from 'lucide-react';

const PetDetails = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { isAuthenticated, isAdopter, user } = useAuth();
  const navigate = useNavigate();

  const [pet, setPet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavourited, setIsFavourited] = useState(false);
  const [existingApplication, setExistingApplication] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fetchPetData = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await petsApi.getById(id);
      setPet(res.data.pet);
      setIsFavourited(res.data.isFavourited || false);
      setExistingApplication(res.data.existingApplication || null);

      // Auto-open application modal if ?action=apply is in URL
      if (
        searchParams.get('action') === 'apply' &&
        isAdopter &&
        res.data.pet?.status === 'available' &&
        !res.data.existingApplication
      ) {
        setIsModalOpen(true);
      }
    } catch (err) {
      console.error('Error fetching pet details:', err);
      setError('Pet listing not found or has been removed.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPetData();
  }, [id, isAuthenticated]);

  const handleToggleFavourite = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    if (!isAdopter) {
      alert('Only adopter accounts can save favourites.');
      return;
    }
    try {
      if (isFavourited) {
        await favouritesApi.removeFavourite(pet._id);
        setIsFavourited(false);
      } else {
        await favouritesApi.addFavourite(pet._id);
        setIsFavourited(true);
      }
    } catch (err) {
      console.error('Error toggling favourite:', err);
    }
  };

  const handleApplyClick = () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/pets/${id}?action=apply` } });
      return;
    }
    if (!isAdopter) {
      alert('Adoption applications can only be submitted by Adopter accounts.');
      return;
    }
    setIsModalOpen(true);
  };

  if (loading) {
    return (
      <div className="container page-loading-spinner">
        <div className="spinner"></div>
        <p>Loading pet profile...</p>
      </div>
    );
  }

  if (error || !pet) {
    return (
      <div className="container error-page-wrap">
        <div className="error-card">
          <h2>Pet Listing Not Found</h2>
          <p>{error || 'This animal might have already found their forever home!'}</p>
          <Link to="/pets" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            <ArrowLeft size={16} /> Browse Other Pets
          </Link>
        </div>
      </div>
    );
  }

  const shelter = pet.shelter || {};
  const shelterName = shelter.shelterName || shelter.name || 'Rescue Shelter';

  return (
    <div className="pet-details-page">
      <div className="container">
        {/* Back Link */}
        <Link to="/pets" className="back-nav-link">
          <ArrowLeft size={16} /> Back to All Pets
        </Link>

        {/* Existing Application Banner */}
        {existingApplication && (
          <div className={`application-alert-banner alert-${existingApplication.status}`}>
            <Clock size={20} />
            <div>
              <strong>
                You applied to adopt {pet.name} on{' '}
                {new Date(existingApplication.createdAt).toLocaleDateString()}
              </strong>
              <p>
                Application Status:{' '}
                <strong className="capitalize">{existingApplication.status}</strong>.
                {existingApplication.notesByShelter && ` Shelter Note: "${existingApplication.notesByShelter}"`}
              </p>
            </div>
            <Link to="/adopter/dashboard" className="btn btn-sm btn-outline">
              View Application
            </Link>
          </div>
        )}

        <div className="pet-details-grid">
          {/* Left Column: Pet Image & Quick Stats */}
          <div className="pet-media-column">
            <div className="pet-main-image-wrap">
              <img
                src={pet.photoUrl}
                alt={pet.name}
                className="pet-main-image"
                onError={(e) => {
                  e.target.src =
                    'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80';
                }}
              />
              <div className="details-status-badge">
                <StatusBadge status={pet.status} />
              </div>
            </div>

            {/* Quick action bar */}
            <div className="pet-details-actions">
              {pet.status === 'available' ? (
                existingApplication ? (
                  <button className="btn btn-secondary btn-full" disabled>
                    <CheckCircle size={18} /> Application Already Submitted
                  </button>
                ) : (
                  <button
                    onClick={handleApplyClick}
                    className="btn btn-primary btn-large btn-full"
                  >
                    Apply to Adopt {pet.name}
                  </button>
                )
              ) : (
                <button className="btn btn-secondary btn-full" disabled>
                  Pet Status: <span className="capitalize">{pet.status}</span>
                </button>
              )}

              <button
                onClick={handleToggleFavourite}
                className={`btn btn-outline btn-large btn-full ${
                  isFavourited ? 'btn-fav-active' : ''
                }`}
              >
                <Heart
                  size={18}
                  fill={isFavourited ? '#ef4444' : 'none'}
                  color={isFavourited ? '#ef4444' : 'currentColor'}
                />
                {isFavourited ? 'Saved in Favourites' : 'Add to Favourites'}
              </button>
            </div>
          </div>

          {/* Right Column: Information & Details */}
          <div className="pet-info-column">
            <div className="pet-title-row">
              <div>
                <span className="details-species-badge">{pet.species}</span>
                <h1 className="pet-details-name">{pet.name}</h1>
                <p className="pet-details-breed">{pet.breed}</p>
              </div>
            </div>

            {/* Key Attributes Grid */}
            <div className="attributes-spec-grid">
              <div className="spec-item">
                <span className="spec-label">Age</span>
                <strong className="spec-value">
                  {pet.age === 1 ? '1 year' : `${pet.age} years`}
                </strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Gender</span>
                <strong className="spec-value capitalize">{pet.gender}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Size</span>
                <strong className="spec-value capitalize">{pet.size}</strong>
              </div>
              <div className="spec-item">
                <span className="spec-label">Vaccination</span>
                <strong className="spec-value capitalize">{pet.vaccinationStatus}</strong>
              </div>
            </div>

            {/* About / Description */}
            <div className="details-section">
              <h2 className="details-subheading">About {pet.name}</h2>
              <p className="details-text">{pet.description}</p>
            </div>

            {/* Health & Medical Notes */}
            <div className="details-section">
              <h2 className="details-subheading">Health & Medical Notes</h2>
              <div className="health-card">
                <ShieldCheck size={20} className="text-success" />
                <p>{pet.healthNotes || 'Health check conducted by verified shelter veterinarian.'}</p>
              </div>
            </div>

            {/* Shelter Information Card */}
            <div className="shelter-info-card">
              <div className="shelter-header">
                <div className="shelter-avatar">
                  <Building2 size={24} />
                </div>
                <div>
                  <h3 className="shelter-card-title">{shelterName}</h3>
                  <span className="shelter-verified-pill">Verified Shelter Partner</span>
                </div>
              </div>

              {shelter.shelterBio && (
                <p className="shelter-bio-text">{shelter.shelterBio}</p>
              )}

              <div className="shelter-contacts-list">
                {shelter.address && (
                  <div className="shelter-contact-row">
                    <MapPin size={16} />
                    <span>{shelter.address}</span>
                  </div>
                )}
                {shelter.phone && (
                  <div className="shelter-contact-row">
                    <Phone size={16} />
                    <span>{shelter.phone}</span>
                  </div>
                )}
                {shelter.email && (
                  <div className="shelter-contact-row">
                    <Mail size={16} />
                    <span>{shelter.email}</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Application Form Modal */}
      <ApplicationModal
        pet={pet}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={() => {
          fetchPetData();
        }}
      />
    </div>
  );
};

export default PetDetails;
