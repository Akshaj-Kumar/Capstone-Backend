import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { petsApi, favouritesApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import PetCard from '../components/PetCard';
import PetFilter from '../components/PetFilter';
import Pagination from '../components/Pagination';
import { PawPrint, Frown } from 'lucide-react';

const PetsList = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { isAuthenticated, isAdopter } = useAuth();

  const [pets, setPets] = useState([]);
  const [totalPets, setTotalPets] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userFavIds, setUserFavIds] = useState(new Set());

  // Derive filter state from URL search params
  const filters = {
    search: searchParams.get('search') || '',
    species: searchParams.get('species') || 'all',
    breed: searchParams.get('breed') || '',
    minAge: searchParams.get('minAge') || '',
    maxAge: searchParams.get('maxAge') || '',
    vaccinationStatus: searchParams.get('vaccinationStatus') || 'all',
    size: searchParams.get('size') || 'all',
    sortBy: searchParams.get('sortBy') || 'newest',
    page: parseInt(searchParams.get('page') || '1', 10)
  };

  // Update URL params when filters change
  const handleFilterChange = (newFilters) => {
    const params = new URLSearchParams();
    Object.entries(newFilters).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '' && val !== 'all') {
        params.set(key, val);
      }
    });
    if (newFilters.page && newFilters.page > 1) {
      params.set('page', newFilters.page);
    }
    setSearchParams(params);
  };

  const handleResetFilters = () => {
    setSearchParams(new URLSearchParams());
  };

  // Fetch user favourites if logged in as adopter
  useEffect(() => {
    if (isAuthenticated && isAdopter) {
      favouritesApi
        .getFavourites()
        .then((res) => {
          const ids = new Set((res.data.favourites || []).map((f) => f.pet?._id || f.pet));
          setUserFavIds(ids);
        })
        .catch((err) => console.error('Could not load user favourites:', err));
    }
  }, [isAuthenticated, isAdopter]);

  // Fetch pets matching current filters
  const fetchPets = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await petsApi.getAll({
        search: filters.search,
        species: filters.species !== 'all' ? filters.species : undefined,
        breed: filters.breed || undefined,
        minAge: filters.minAge || undefined,
        maxAge: filters.maxAge || undefined,
        vaccinationStatus: filters.vaccinationStatus !== 'all' ? filters.vaccinationStatus : undefined,
        size: filters.size !== 'all' ? filters.size : undefined,
        sortBy: filters.sortBy,
        page: filters.page,
        limit: 9,
        status: 'available'
      });

      setPets(res.data.pets || []);
      setTotalPets(res.total || 0);
      setTotalPages(res.totalPages || 1);
    } catch (err) {
      console.error('Error fetching pets:', err);
      setError('Unable to load pets. Please check your network connection.');
    } finally {
      setLoading(false);
    }
  }, [searchParams]);

  useEffect(() => {
    fetchPets();
  }, [fetchPets]);

  const handlePageChange = (newPage) => {
    handleFilterChange({ ...filters, page: newPage });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="pets-page">
      <div className="container">
        {/* Page Banner Header */}
        <div className="page-header">
          <div className="page-title-badge">
            <PawPrint size={16} /> Available Companions
          </div>
          <h1 className="page-title">Adopt a Pet</h1>
          <p className="page-description">
            Discover loving dogs, cats, rabbits, and birds searching for their forever home.
            Filter by species, breed, and age to meet your dream pet.
          </p>
        </div>

        {/* Filter Controls Component */}
        <PetFilter
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Results Header */}
        <div className="results-status-bar">
          <span className="results-count">
            Showing <strong>{pets.length}</strong> of <strong>{totalPets}</strong> available {totalPets === 1 ? 'pet' : 'pets'}
          </span>
          {filters.species !== 'all' && (
            <span className="active-tag">
              Species: <strong className="capitalize">{filters.species}</strong>
            </span>
          )}
          {filters.breed && (
            <span className="active-tag">
              Breed: <strong>{filters.breed}</strong>
            </span>
          )}
          {(filters.minAge || filters.maxAge) && (
            <span className="active-tag">
              Age: <strong>{filters.minAge || 0} - {filters.maxAge || '+'} yrs</strong>
            </span>
          )}
        </div>

        {/* Pet Grid or Loading / Empty state */}
        {loading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Searching adoption listings...</p>
          </div>
        ) : error ? (
          <div className="error-state">
            <p>{error}</p>
            <button onClick={fetchPets} className="btn btn-outline btn-sm">
              Try Again
            </button>
          </div>
        ) : pets.length > 0 ? (
          <>
            <div className="pets-grid">
              {pets.map((pet) => (
                <PetCard
                  key={pet._id}
                  pet={pet}
                  isInitiallyFavourited={userFavIds.has(pet._id)}
                />
              ))}
            </div>

            {/* Pagination Controls */}
            <Pagination
              currentPage={filters.page}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        ) : (
          <div className="empty-state-card">
            <Frown size={48} className="empty-icon text-muted" />
            <h3>No Pets Found Matching Your Criteria</h3>
            <p>
              Try widening your age filter, searching for a different breed, or clearing some filters.
            </p>
            <button onClick={handleResetFilters} className="btn btn-primary" style={{ marginTop: '1rem' }}>
              Clear All Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PetsList;
