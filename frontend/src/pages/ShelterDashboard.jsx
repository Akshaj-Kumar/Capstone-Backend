import React, { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { shelterApi, petsApi, applicationsApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import {
  BarChart3,
  PawPrint,
  FileCheck2,
  PlusCircle,
  TrendingUp,
  PieChart,
  Calendar,
  CheckCircle,
  XCircle,
  Edit,
  Trash2,
  User,
  Home,
  Phone,
  AlertCircle,
  ExternalLink
} from 'lucide-react';

const ShelterDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const currentTab = searchParams.get('tab') || 'analytics';

  // Analytics State
  const [stats, setStats] = useState(null);
  // Pets List State
  const [pets, setPets] = useState([]);
  // Applications State
  const [applications, setApplications] = useState([]);
  const [appStatusFilter, setAppStatusFilter] = useState('all');

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [error, setError] = useState(null);
  const [successNotice, setSuccessNotice] = useState('');

  // Selected application for status change modal / feedback
  const [selectedApp, setSelectedApp] = useState(null);
  const [newStatus, setNewStatus] = useState('approved');
  const [shelterNotes, setShelterNotes] = useState('');

  const fetchDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, petsRes, appsRes] = await Promise.all([
        shelterApi.getDashboardStats(),
        petsApi.getMyPets(),
        applicationsApi.getShelterApplications(appStatusFilter !== 'all' ? appStatusFilter : '')
      ]);

      setStats(statsRes.data);
      setPets(petsRes.data.pets || []);
      setApplications(appsRes.data.applications || []);
    } catch (err) {
      console.error('Error fetching shelter dashboard data:', err);
      setError('Failed to load dashboard data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [appStatusFilter]);

  const handleDeletePet = async (petId, petName) => {
    if (!window.confirm(`Are you sure you want to delete the listing for "${petName}"?`)) {
      return;
    }
    try {
      await petsApi.delete(petId);
      setPets((prev) => prev.filter((p) => p._id !== petId));
      setSuccessNotice(`Pet "${petName}" removed from listings.`);
      // Refresh stats
      const statsRes = await shelterApi.getDashboardStats();
      setStats(statsRes.data);
    } catch (err) {
      alert(err.message || 'Error deleting pet listing');
    }
  };

  const handleOpenStatusModal = (app, status) => {
    setSelectedApp(app);
    setNewStatus(status);
    setShelterNotes(
      status === 'approved'
        ? 'Application approved! We are excited to schedule the meet-and-greet.'
        : 'Thank you for your application, however the pet has specific requirements.'
    );
  };

  const handleUpdateAppStatus = async (e) => {
    e.preventDefault();
    if (!selectedApp) return;

    setActionLoading(true);
    try {
      await applicationsApi.updateStatus(selectedApp._id, newStatus, shelterNotes);
      setSelectedApp(null);
      setSuccessNotice(`Application has been ${newStatus}!`);
      // Reload applications and stats
      fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to update application status');
    } finally {
      setActionLoading(false);
    }
  };

  const monthNames = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
  ];

  return (
    <div className="dashboard-page">
      <div className="container">
        {/* Header */}
        <div className="dashboard-header">
          <div>
            <div className="shelter-badge">
              <PawPrint size={16} /> Shelter Operations Hub
            </div>
            <h1 className="dashboard-title">
              {user?.shelterName || user?.name}
            </h1>
            <p className="dashboard-subtitle">
              Manage adoptable pet listings, process incoming adoption requests, and view monthly adoption analytics.
            </p>
          </div>

          <div className="dashboard-actions-top">
            <Link to="/shelter/pets/new" className="btn btn-primary">
              <PlusCircle size={18} /> Post New Pet Listing
            </Link>
          </div>
        </div>

        {successNotice && (
          <div className="form-alert alert-success">
            <CheckCircle size={18} />
            <span>{successNotice}</span>
            <button className="alert-close-btn" onClick={() => setSuccessNotice('')}>
              ×
            </button>
          </div>
        )}

        {/* Quick KPI Overview Cards */}
        {stats?.summary && (
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Total Listed Pets</span>
              <strong className="kpi-number">{stats.summary.totalPets}</strong>
              <span className="kpi-subtext">Overall animal profiles</span>
            </div>
            <div className="kpi-card kpi-success">
              <span className="kpi-label">Available for Adoption</span>
              <strong className="kpi-number">{stats.summary.availablePets}</strong>
              <span className="kpi-subtext">Active public listings</span>
            </div>
            <div className="kpi-card kpi-primary">
              <span className="kpi-label">Successfully Adopted</span>
              <strong className="kpi-number">{stats.summary.adoptedPets}</strong>
              <span className="kpi-subtext">Pets in forever homes</span>
            </div>
            <div className="kpi-card kpi-warning">
              <span className="kpi-label">Pending Applications</span>
              <strong className="kpi-number">{stats.summary.pendingApplications}</strong>
              <span className="kpi-subtext">Awaiting your review</span>
            </div>
          </div>
        )}

        {/* Dashboard Tabs */}
        <div className="dashboard-tabs">
          <button
            className={`tab-btn ${currentTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'analytics' })}
          >
            <BarChart3 size={18} />
            <span>Adoption Analytics & Aggregations</span>
          </button>

          <button
            className={`tab-btn ${currentTab === 'pets' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'pets' })}
          >
            <PawPrint size={18} />
            <span>My Pet Listings ({pets.length})</span>
          </button>

          <button
            className={`tab-btn ${currentTab === 'applications' ? 'active' : ''}`}
            onClick={() => setSearchParams({ tab: 'applications' })}
          >
            <FileCheck2 size={18} />
            <span>Adoption Requests ({applications.length})</span>
          </button>
        </div>

        {/* TAB 1: Analytics & Aggregations (Core Mandatory Capstone Requirement) */}
        {currentTab === 'analytics' && (
          <div className="tab-content">
            <div className="analytics-grid">
              {/* Mandatory Aggregation 1: Adoptions Per Month */}
              <div className="analytics-card">
                <div className="analytics-card-header">
                  <div className="analytics-icon-wrap bg-primary-light">
                    <TrendingUp size={20} className="text-primary" />
                  </div>
                  <div>
                    <h3>Adoptions Per Month</h3>
                    <p className="text-muted">MongoDB Aggregation Pipeline query grouping finalized adoptions by month</p>
                  </div>
                </div>

                <div className="chart-container">
                  {stats?.adoptionsPerMonth && stats.adoptionsPerMonth.length > 0 ? (
                    <div className="month-bar-chart">
                      {stats.adoptionsPerMonth.map((item, idx) => {
                        const monthLabel = `${monthNames[item.month - 1]} '${String(item.year).slice(2)}`;
                        const maxVal = Math.max(...stats.adoptionsPerMonth.map((m) => m.adoptions), 5);
                        const heightPct = Math.max(15, Math.min(100, (item.adoptions / maxVal) * 100));

                        return (
                          <div key={idx} className="chart-bar-column">
                            <span className="bar-count-tag">{item.adoptions}</span>
                            <div className="chart-bar-wrap">
                              <div
                                className="chart-bar-fill"
                                style={{ height: `${heightPct}%` }}
                              ></div>
                            </div>
                            <span className="bar-month-label">{monthLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="chart-empty-state">
                      <Calendar size={32} className="text-muted" />
                      <p>No finalized adoptions recorded yet. Once you approve applications, monthly trends appear here!</p>
                    </div>
                  )}
                </div>

                <div className="aggregation-code-badge">
                  <code>db.applications.aggregate([$match: status: 'approved', $group: year, month])</code>
                </div>
              </div>

              {/* Mandatory Aggregation 2: Pets by Species */}
              <div className="analytics-card">
                <div className="analytics-card-header">
                  <div className="analytics-icon-wrap bg-success-light">
                    <PieChart size={20} className="text-success" />
                  </div>
                  <div>
                    <h3>Pets by Species</h3>
                    <p className="text-muted">MongoDB Aggregation Pipeline counting shelter animals categorized by species</p>
                  </div>
                </div>

                <div className="species-breakdown-wrap">
                  {stats?.petsBySpecies && stats.petsBySpecies.length > 0 ? (
                    <div className="species-bars-list">
                      {stats.petsBySpecies.map((item) => {
                        const total = stats.summary.totalPets || 1;
                        const pct = Math.round((item.count / total) * 100);
                        return (
                          <div key={item.species} className="species-progress-row">
                            <div className="species-row-top">
                              <span className="species-row-name capitalize">
                                {item.species === 'dog' && '🐶 Dog'}
                                {item.species === 'cat' && '🐱 Cat'}
                                {item.species === 'rabbit' && '🐰 Rabbit'}
                                {item.species === 'bird' && '🦜 Bird'}
                                {item.species === 'other' && '🐾 Other'}
                              </span>
                              <span className="species-row-count">
                                <strong>{item.count}</strong> ({pct}%)
                              </span>
                            </div>
                            <div className="progress-track">
                              <div
                                className={`progress-bar species-${item.species}`}
                                style={{ width: `${pct}%` }}
                              ></div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-muted">No pets currently listed under this shelter.</p>
                  )}
                </div>

                <div className="aggregation-code-badge">
                  <code>db.pets.aggregate([$match: shelter: id, $group: _id: '$species'])</code>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Pet Listings CRUD */}
        {currentTab === 'pets' && (
          <div className="tab-content">
            <div className="table-controls-bar">
              <h3>Shelter Pet Directory</h3>
              <Link to="/shelter/pets/new" className="btn btn-primary btn-sm">
                <PlusCircle size={16} /> Add New Pet
              </Link>
            </div>

            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading your shelter listings...</p>
              </div>
            ) : pets.length > 0 ? (
              <div className="table-responsive">
                <table className="custom-table">
                  <thead>
                    <tr>
                      <th>Pet</th>
                      <th>Species & Breed</th>
                      <th>Age & Gender</th>
                      <th>Vaccination Status</th>
                      <th>Status</th>
                      <th>Applications</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {pets.map((pet) => (
                      <tr key={pet._id}>
                        <td>
                          <div className="table-pet-cell">
                            <img
                              src={pet.photoUrl}
                              alt={pet.name}
                              className="table-pet-thumb"
                              onError={(e) => {
                                e.target.src =
                                  'https://images.unsplash.com/photo-1543466835-00a7907e9de1?auto=format&fit=crop&w=150&q=80';
                              }}
                            />
                            <div>
                              <strong className="table-pet-name">{pet.name}</strong>
                              <Link to={`/pets/${pet._id}`} className="table-view-link">
                                Public Page <ExternalLink size={12} />
                              </Link>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="capitalize font-semibold">{pet.species}</span>
                          <div className="text-muted text-sm">{pet.breed}</div>
                        </td>
                        <td>
                          {pet.age === 1 ? '1 year' : `${pet.age} yrs`} • <span className="capitalize">{pet.gender}</span>
                        </td>
                        <td>
                          <StatusBadge status={pet.vaccinationStatus} />
                        </td>
                        <td>
                          <StatusBadge status={pet.status} />
                        </td>
                        <td>
                          <span className={`pill-counter ${pet.pendingApplications > 0 ? 'pill-active' : ''}`}>
                            {pet.pendingApplications || 0} pending / {pet.totalApplications || 0} total
                          </span>
                        </td>
                        <td>
                          <div className="table-actions-cell">
                            <Link
                              to={`/shelter/pets/${pet._id}/edit`}
                              className="btn-icon-action"
                              title="Edit Pet"
                            >
                              <Edit size={16} />
                            </Link>
                            <button
                              onClick={() => handleDeletePet(pet._id, pet.name)}
                              className="btn-icon-action text-danger"
                              title="Delete Pet"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="empty-state-card">
                <PawPrint size={48} className="text-muted" />
                <h3>No Pets Listed Yet</h3>
                <p>Add your first adoptable animal listing so families in your community can apply.</p>
                <Link to="/shelter/pets/new" className="btn btn-primary" style={{ marginTop: '1rem' }}>
                  Create Pet Listing
                </Link>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: Applications & Review Workflow */}
        {currentTab === 'applications' && (
          <div className="tab-content">
            <div className="table-controls-bar">
              <div>
                <h3>Incoming Adoption Applications</h3>
                <p className="text-muted">Review adopter details, home environment, and approve or reject applications</p>
              </div>

              {/* Status Filter */}
              <div className="filter-pills-row">
                {['all', 'pending', 'approved', 'rejected'].map((st) => (
                  <button
                    key={st}
                    className={`filter-pill-btn ${appStatusFilter === st ? 'active' : ''}`}
                    onClick={() => setAppStatusFilter(st)}
                  >
                    {st.charAt(0).toUpperCase() + st.slice(1)}
                  </button>
                ))}
              </div>
            </div>

            {loading ? (
              <div className="loading-state">
                <div className="spinner"></div>
                <p>Loading applications...</p>
              </div>
            ) : applications.length > 0 ? (
              <div className="shelter-apps-list">
                {applications.map((app) => (
                  <div key={app._id} className="shelter-app-card">
                    <div className="shelter-app-top">
                      <div className="app-applicant-profile">
                        <div className="applicant-avatar">
                          <User size={20} />
                        </div>
                        <div>
                          <h4>{app.adopter?.name || 'Applicant'}</h4>
                          <span className="text-muted text-sm">{app.adopter?.email}</span>
                          <div className="applicant-phone">
                            <Phone size={13} /> {app.contactPhone || app.adopter?.phone || 'No phone'}
                          </div>
                        </div>
                      </div>

                      <div className="app-pet-target">
                        <span>Pet applied for:</span>
                        <strong>{app.pet?.name}</strong>
                        <span className="text-muted">({app.pet?.species} • {app.pet?.breed})</span>
                      </div>

                      <div className="app-status-box">
                        <StatusBadge status={app.status} />
                        <span className="text-xs text-muted">
                          Applied: {new Date(app.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>

                    <div className="app-details-body">
                      <div className="applicant-answers-grid">
                        <div className="answer-item">
                          <span className="ans-label">Residence:</span>
                          <strong className="capitalize">{app.homeType}</strong>
                        </div>
                        <div className="answer-item">
                          <span className="ans-label">Fenced Yard:</span>
                          <strong>{app.hasYard ? 'Yes, secure yard' : 'No yard'}</strong>
                        </div>
                        <div className="answer-item">
                          <span className="ans-label">Current Pets:</span>
                          <strong>{app.hasOtherPets ? `Yes (${app.otherPetsDetails || 'Pets at home'})` : 'None'}</strong>
                        </div>
                      </div>

                      {app.experienceWithPets && (
                        <div className="ans-block">
                          <span className="ans-label">Past Pet Experience:</span>
                          <p>{app.experienceWithPets}</p>
                        </div>
                      )}

                      <div className="ans-block">
                        <span className="ans-label">Reason for Adoption:</span>
                        <p className="reason-text">{app.reasonForAdoption}</p>
                      </div>

                      {app.notesByShelter && (
                        <div className="shelter-review-note">
                          <strong>Shelter Response Note:</strong>
                          <p>"{app.notesByShelter}"</p>
                        </div>
                      )}
                    </div>

                    {/* Action buttons for pending applications */}
                    <div className="shelter-app-actions">
                      {app.status === 'pending' ? (
                        <>
                          <button
                            onClick={() => handleOpenStatusModal(app, 'approved')}
                            className="btn btn-success btn-sm"
                          >
                            <CheckCircle size={15} /> Approve Application
                          </button>
                          <button
                            onClick={() => handleOpenStatusModal(app, 'rejected')}
                            className="btn btn-danger-outline btn-sm"
                          >
                            <XCircle size={15} /> Reject
                          </button>
                        </>
                      ) : (
                        <div className="resolved-status-notice">
                          <span>Decision finalized on {app.decisionDate ? new Date(app.decisionDate).toLocaleDateString() : 'earlier'}.</span>
                          <button
                            onClick={() => handleOpenStatusModal(app, app.status === 'approved' ? 'rejected' : 'approved')}
                            className="btn-link text-xs"
                          >
                            Change Status
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state-card">
                <FileCheck2 size={48} className="text-muted" />
                <h3>No Applications Found</h3>
                <p>There are no applications matching the selected filter ({appStatusFilter}).</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Status Decision Modal */}
      {selectedApp && (
        <div className="modal-backdrop" onClick={() => setSelectedApp(null)}>
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{newStatus === 'approved' ? 'Approve Adoption' : 'Reject Application'}</h3>
              <button className="modal-close-btn" onClick={() => setSelectedApp(null)}>×</button>
            </div>

            <form onSubmit={handleUpdateAppStatus} className="modal-body">
              <p>
                You are updating the application for <strong>{selectedApp.pet?.name}</strong> from{' '}
                <strong>{selectedApp.adopter?.name}</strong> to{' '}
                <strong className={`capitalize ${newStatus === 'approved' ? 'text-success' : 'text-danger'}`}>
                  {newStatus}
                </strong>.
              </p>

              {newStatus === 'approved' && (
                <div className="form-alert alert-info">
                  <AlertCircle size={16} />
                  <span>Approving will mark <strong>{selectedApp.pet?.name}</strong> as Adopted!</span>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Note to Adopter</label>
                <textarea
                  rows="3"
                  value={shelterNotes}
                  onChange={(e) => setShelterNotes(e.target.value)}
                  className="form-control"
                  placeholder="Provide instructions, meeting time, or feedback..."
                  required
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  onClick={() => setSelectedApp(null)}
                  disabled={actionLoading}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className={`btn ${newStatus === 'approved' ? 'btn-primary' : 'btn-danger'}`}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Updating...' : `Confirm ${newStatus === 'approved' ? 'Approval' : 'Rejection'}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ShelterDashboard;
