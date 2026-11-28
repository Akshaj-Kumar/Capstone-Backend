import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, MapPin, Syringe, Calendar } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { useAuth } from '../context/AuthContext';
import { favouritesApi } from '../services/api';

const PetCard = ({ pet, isInitiallyFavourited = false, onFavouriteToggle }) => {
  const { isAuthenticated, isAdopter } = useAuth();
  const [favourited, setFavourited] = useState(isInitiallyFavourited);
  const [favLoading, setFavLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    setFavourited(isInitiallyFavourited);
  }, [isInitiallyFavourited]);

  const handleToggleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    if (!isAdopter) {
      alert('Only adopter accounts can add pets to favourites.');
      return;
    }

    setFavLoading(true);
    try {
      if (favourited) {
        await favouritesApi.removeFavourite(pet._id);
        setFavourited(false);
        if (onFavouriteToggle) onFavouriteToggle(pet._id, false);
      } else {
        await favouritesApi.addFavourite(pet._id);
        setFavourited(true);
        if (onFavouriteToggle) onFavouriteToggle(pet._id, true);
      }
    } catch (err) {
      console.error('Error toggling favourite:', err);
    } finally {
      setFavLoading(false);
    }
  };

  const shelterDisplayName = pet.shelter?.shelterName || pet.shelter?.name || 'Verified Shelter';
  const ageDisplay = pet.age === 1 ? '1 year' : `${pet.age} years`;

  return (
    <div className="pet-card">
      <div className="pet-card-image-wrap">
        <img
          src={pet.photoUrl}
          alt={pet.name}
          className="pet-card-image"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="pet-card-status-pill">
          <StatusBadge status={pet.status} />
        </div>

        {/* Favorite heart button */}
        <button
          className={`pet-card-fav-btn ${favourited ? 'favourited' : ''}`}
          onClick={handleToggleFav}
          disabled={favLoading}
          aria-label={favourited ? 'Remove from favourites' : 'Add to favourites'}
          title={favourited ? 'In your favourites' : 'Save to favourites'}
        >
          <Heart size={20} fill={favourited ? '#ef4444' : 'none'} color={favourited ? '#ef4444' : '#ffffff'} />
        </button>

        <span className="pet-card-species-tag">{pet.species}</span>
      </div>

      <div className="pet-card-body">
        <div className="pet-card-header">
          <h3 className="pet-card-title">{pet.name}</h3>
          <span className="pet-card-breed">{pet.breed}</span>
        </div>

        <div className="pet-card-attributes">
          <span className="attr-pill">
            <Calendar size={14} /> {ageDisplay}
          </span>
          <span className="attr-pill capitalize">
            {pet.gender} • {pet.size}
          </span>
          <span className="attr-pill vax-pill" title={pet.vaccinationStatus}>
            <Syringe size={14} /> {pet.vaccinationStatus === 'fully vaccinated' ? 'Vaccinated' : pet.vaccinationStatus}
          </span>
        </div>

        <p className="pet-card-desc">
          {pet.description?.length > 95
            ? `${pet.description.substring(0, 95)}...`
            : pet.description}
        </p>

        <div className="pet-card-shelter-info">
          <MapPin size={14} className="text-muted" />
          <span className="shelter-name-text" title={shelterDisplayName}>
            {shelterDisplayName}
          </span>
        </div>

        <div className="pet-card-actions">
          <Link to={`/pets/${pet._id}`} className="btn btn-outline btn-sm btn-full">
            View Details
          </Link>
          {pet.status === 'available' && (
            <Link to={`/pets/${pet._id}?action=apply`} className="btn btn-primary btn-sm btn-full">
              Adopt Me
            </Link>
          )}
        </div>
      </div>
    </div>
  );
};

export default PetCard;
