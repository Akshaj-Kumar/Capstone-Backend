import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { applicationsApi, favouritesApi, authApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import {
  FileText,
  Heart,
  User,
  Clock,
  CheckCircle,
  XCircle,
  Building2,
  Calendar,
  ExternalLink,
  Trash2,
  Phone,
  MapPin,
  Save
} from 'lucide-react';

const AdopterDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, updateUser } = useAuth();

  const currentTab = searchParams.get('tab') || 'applications';

  const [applications, setApplications] = useState([]);
  const [favourites, setFavourites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Profile form state
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || ''
  });
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [appsRes, favsRes] = await Promise.all([
        applicationsApi.getMyApplications(),
        favouritesApi.getFavourites()
      ]);
      setApplications(appsRes.data.applications || []);
      setFavourites(favsRes.data.favourites || []);
    } catch (err) {
      console.error('Error loading adopter data:', err);
      setError('Failed to fetch dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRemoveFavourite = async (petId) => {
    try {
      await favouritesApi.removeFavourite(petId);
      setFavourites((prev) => prev.filter((f) => (f.pet?._id || f.pet) !== petId));
    } catch (err) {
      console.error('Error removing favourite:', err);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    setProfileMessage('');
    try {
      const res = await authApi.updateProfile(profileData);
      updateUser(res.data.user);
      setProfileMessage('Profile details updated successfully!');
    } catch (err) {
      setProfileMessage(err.message || 'Error updating profile');
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Welcome Header */}
        <div className="dashboard-header">
          <div className="user-welcome">
            <h1 className="dashboard-title">Adopter Portal</h1>
            <p className="dashboard-subtitle">
              Welcome back, <strong>{user?.name}</strong>. Track your adoption applications and saved favourites.
            </p>
          </div>

          <div className="dashboard-quick-stats">
            <div className="quick-stat-box">
              <span className="stat-val">{applications.length}</span>
              <span className="stat-desc">Applications</span>
            </div>
            <div className="quick-stat-box">
              <span className="stat-val">{favourites.length}</span>
              <span className="stat-desc">Favourites</span>
            </div>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${currentTab === 'applications' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'applications' })}
          >
            <FileText size={18} />
            <span>My Applications ({applications.length})</span>
          </button>

          <button
            className={`tab-btn ${currentTab === 'favourites' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'favourites' })}
          >
            <Heart size={18} />
            <span>Saved Favourites ({favourites.length})</span>
          </button>

          <button
            className={`tab-btn ${currentTab === 'profile' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'profile' })}
          >
            <User size={18} />
            <span>My Profile</span>
          </button>
        </div>

        {/* Tab 1: Applications */}
        {currentTab === 'applications' && (
          <div className="tab-content">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading your applications...</p>
              </div>
            ) : applications.length > 0 ? (
              <div className="applications-list">
                {applications.map((app) => (
                  <div key={app._id} className="application-card">
                    <div className="app-card-left">
                      <img
                        src={app.pet?.photoUrl}
                        alt={app.pet?.name || 'Pet'}
                        className="app-pet-thumb"
                        onError={(e) => {
                          e.target.src =
                            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                      <div className="app-pet-meta">
                        <h3 className="app-pet-name">
                          {app.pet?.name || 'Adoptable Pet'}{' '}
                          <span className="app-pet-sub">
                            ({app.pet?.species} • {app.pet?.breed})
                          </span>
                        </h3>
                        <div className="app-shelter-info">
                          <Building2 size={15} />
                          <span>
                            {app.shelter?.shelterName || app.shelter?.name || 'Rescue Shelter'}
                          </span>
                        </div>
                        <div className="app-date-info">
                          <Calendar size={15} />
                          <span>
                            Submitted: {new Date(app.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="app-card-right">
                      <div className="app-status-box">
                        <span className="status-label-heading">Review Status:</span>
                        <StatusBadge status={app.status} />
                      </div>

                      {app.status === 'pending' && (
                        <p className="app-status-note text-muted">
                          <Clock size={14} /> Application is currently under review by the shelter team.
                        </p>
                      )}

                      {app.status === 'approved' && (
                        <div className="app-status-banner approved-banner">
                          <CheckCircle size={18} className="text-success" />
                          <div>
                            <strong>Congratulations! Your application is approved!</strong>
                            {app.notesByShelter && <p>"{app.notesByShelter}"</p>}
                            <p className="contact-reminder">
                              Shelter phone: {app.shelter?.phone || 'Contact via email'}
                            </p>
                          </div>
                        </div>
                      )}

                      {app.status === 'rejected' && (
                        <div className="app-status-banner rejected-banner">
                          <XCircle size={18} className="text-danger" />
                          <div>
                            <strong>Application Closed</strong>
                            {app.notesByShelter && <p>"{app.notesByShelter}"</p>}
                          </div>
                        </div>
                      )}

                      {app.pet?._id && (
                        <Link to={`/pets/${app.pet._id}`} className="btn btn-outline btn-sm">
                          View Pet Listing <ExternalLink size={14} />
                        </Link>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-card">
                <FileText size={48} className="text-muted" />
                <h3>No Applications Submitted Yet</h3>
                <p>Browse our list of adoptable pets and submit your first application!</p>
                <Link to="/pets" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Explore Adoptable Pets
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Favourites */}
        {currentTab === 'favourites' && (
          <div className="tab-content">
            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading your favourites...</p>
              </div>
            ) : favourites.length > 0 ? (
              <div className="favourites-grid">
                {favourites.map((fav) => {
                  const pet = fav.pet;
                  if (!pet) return null;
                  return (
                    <div key={fav._id} className="favourite-item-card">
                      <img
                        src={pet.photoUrl}
                        alt={pet.name}
                        className="fav-card-img"
                        onError={(e) => {
                          e.target.src =
                            'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=400&q=80';
                        }}
                      />
                      <div className="fav-card-content">
                        <div className="fav-card-title-row">
                          <h4>{pet.name}</h4>
                          <button
                            onClick={() => handleRemoveFavourite(pet._id)}
                            className="btn-icon-danger"
                            title="Remove from favourites"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <p className="fav-card-breed">
                          {pet.species} • {pet.breed} • {pet.age} yrs
                        </p>
                        <div className="fav-card-status">
                          <StatusBadge status={pet.status} />
                        </div>
                        <div className="fav-card-actions">
                          <Link to={`/pets/${pet._id}`} className="btn btn-outline btn-sm btn-full">
                            View Details
                          </Link>
                          {pet.status === 'available' && (
                            <Link
                              to={`/pets/${pet._id}?action=apply`}
                              className="btn btn-primary btn-sm btn-full"
                            >
                              Apply
                            </Link>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="empty-state-card">
                <Heart size={48} className="text-muted" />
                <h3>Your Favourites List is Empty</h3>
                <p>Click the heart icon on any pet card to save them to your favourites for quick access.</p>
                <Link to="/pets" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Browse Pets
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Profile */}
        {currentTab === 'profile' && (
          <div className="tab-content">
            <div className="profile-card">
              <h3>Adopter Contact Profile</h3>
              <p className="text-muted">
                Keep your contact information up to date so rescue shelters can reach out about your adoption applications.
              </p>

              {profileMessage && (
                <div className="form-alert alert-info">
                  <span>{profileMessage}</span>
                </div>
              )}

              <form onSubmit={handleSaveProfile} className="profile-form">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                    className="form-control"
                    required
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Email Address (Registered)</label>
                  <input
                    type="email"
                    value={user?.email || ''}
                    disabled
                    className="form-control disabled-input"
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <div className="input-with-icon">
                    <Phone size={18} className="field-icon" />
                    <input
                      type="tel"
                      value={profileData.phone}
                      onChange={(e) => setProfileData({ ...profileData, phone: e.target.value })}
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
                      value={profileData.address}
                      onChange={(e) => setProfileData({ ...profileData, address: e.target.value })}
                      placeholder="Seattle, WA"
                      className="form-control"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={profileSaving}
                  style={{ alignSelf: 'flex-start' }}
                >
                  <Save size={16} /> {profileSaving ? 'Saving...' : 'Save Profile Changes'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdopterDashboard;
