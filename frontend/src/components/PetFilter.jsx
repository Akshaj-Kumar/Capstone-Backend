import React from 'react';
import { Search, RotateCcw, Filter } from 'lucide-react';

const PetFilter = ({ filters, onChange, onReset, speciesList, breedsList }) => {
  const handleInputChange = (field, value) => {
    onChange({ ...filters, [field]: value, page: 1 });
  };

  const speciesOptions = [
    { label: 'All Pets', value: 'all' },
    { label: '🐶 Dogs', value: 'dog' },
    { label: '🐱 Cats', value: 'cat' },
    { label: '🐰 Rabbits', value: 'rabbit' },
    { label: '🦜 Birds', value: 'bird' },
    { label: '🐾 Other', value: 'other' }
  ];

  return (
    <div className="pet-filter-panel">
      {/* Top Search bar */}
      <div className="search-bar-row">
        <div className="search-input-group">
          <Search size={18} className="search-icon" />
          <input
            type="text"
            placeholder="Search by pet name, breed, or personality..."
            value={filters.search || ''}
            onChange={(e) => handleInputChange('search', e.target.value)}
            className="filter-search-input"
          />
          {filters.search && (
            <button
              onClick={() => handleInputChange('search', '')}
              className="clear-search-btn"
              type="button"
            >
              ×
            </button>
          )}
        </div>

        <div className="sort-select-wrap">
          <select
            value={filters.sortBy || 'newest'}
            onChange={(e) => handleInputChange('sortBy', e.target.value)}
            className="filter-select"
          >
            <option value="newest">Sort: Newly Listed</option>
            <option value="oldest">Sort: Oldest Listed</option>
            <option value="ageAsc">Age: Youngest First</option>
            <option value="ageDesc">Age: Senior First</option>
            <option value="nameAsc">Name: A to Z</option>
          </select>
        </div>
      </div>

      {/* Species Quick Selector Buttons */}
      <div className="species-tabs-row">
        {speciesOptions.map((item) => (
          <button
            key={item.value}
            type="button"
            className={`species-tab-btn ${
              (filters.species || 'all') === item.value ? 'active' : ''
            }`}
            onClick={() => handleInputChange('species', item.value)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* Advanced Filter Inputs: Breed, Age Range, Vaccination, Status */}
      <div className="filter-inputs-grid">
        {/* Breed Filter */}
        <div className="filter-group">
          <label className="filter-label">Breed</label>
          <input
            type="text"
            placeholder="e.g. Retriever, Siamese..."
            value={filters.breed || ''}
            onChange={(e) => handleInputChange('breed', e.target.value)}
            className="filter-input"
          />
        </div>

        {/* Age Range Filter */}
        <div className="filter-group">
          <label className="filter-label">Age Range (Years)</label>
          <div className="age-range-inputs">
            <input
              type="number"
              placeholder="Min"
              min="0"
              max="25"
              step="0.5"
              value={filters.minAge ?? ''}
              onChange={(e) => handleInputChange('minAge', e.target.value)}
              className="filter-input input-half"
            />
            <span className="range-separator">-</span>
            <input
              type="number"
              placeholder="Max"
              min="0"
              max="25"
              step="0.5"
              value={filters.maxAge ?? ''}
              onChange={(e) => handleInputChange('maxAge', e.target.value)}
              className="filter-input input-half"
            />
          </div>
        </div>

        {/* Vaccination Filter */}
        <div className="filter-group">
          <label className="filter-label">Vaccination Status</label>
          <select
            value={filters.vaccinationStatus || 'all'}
            onChange={(e) => handleInputChange('vaccinationStatus', e.target.value)}
            className="filter-select"
          >
            <option value="all">Any Status</option>
            <option value="fully vaccinated">Fully Vaccinated</option>
            <option value="partially vaccinated">Partially Vaccinated</option>
            <option value="not vaccinated">Not Vaccinated</option>
          </select>
        </div>

        {/* Pet Size Filter */}
        <div className="filter-group">
          <label className="filter-label">Pet Size</label>
          <select
            value={filters.size || 'all'}
            onChange={(e) => handleInputChange('size', e.target.value)}
            className="filter-select"
          >
            <option value="all">All Sizes</option>
            <option value="small">Small</option>
            <option value="medium">Medium</option>
            <option value="large">Large</option>
            <option value="extra-large">Extra Large</option>
          </select>
        </div>

        {/* Reset Filter Button */}
        <div className="filter-group reset-group">
          <button
            type="button"
            onClick={onReset}
            className="btn btn-outline btn-reset"
            title="Clear all filters"
          >
            <RotateCcw size={15} /> Reset Filters
          </button>
        </div>
      </div>
    </div>
  );
};

export default PetFilter;
