import React, { useState, useEffect } from 'react';
import { adminApi } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  ShieldAlert,
  TrendingUp,
  Search,
  Trash2,
  CheckCircle,
  AlertCircle,
  PieChart,
  Calendar
} from 'lucide-react';

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'
];

const AdminDashboard = () => {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [notice, setNotice] = useState('');
  const [error, setError] = useState(null);

  const fetchAdminData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [usersRes, statsRes] = await Promise.all([
        adminApi.getUsers({ search, role: roleFilter !== 'all' ? roleFilter : '' }),
        adminApi.getStats()
      ]);
      setUsers(usersRes.data.users || []);
      setStats(statsRes.data);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      setError('Failed to fetch admin management records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAdminData();
  }, [roleFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchAdminData();
  };

  const handleRoleChange = async (userId, targetRole) => {
    try {
      await adminApi.updateUserRole(userId, targetRole);
      setNotice(`User role updated to ${targetRole}`);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Error updating user role');
    }
  };

  const handleDeleteUser = async (userId, userName) => {
    if (!window.confirm(`Permanently delete user "${userName}"? This cannot be undone.`)) {
      return;
    }
    try {
      await adminApi.deleteUser(userId);
      setNotice(`User "${userName}" was removed.`);
      fetchAdminData();
    } catch (err) {
      alert(err.message || 'Error deleting user');
    }
  };

  return (
    <div className="dashboard-page">
      <div className="container">
        <div className="dashboard-header">
          <div>
            <div className="admin-badge">
              <ShieldAlert size={16} /> Super Admin Control
            </div>
            <h1 className="dashboard-title">Platform Administration</h1>
            <p className="dashboard-subtitle">
              Manage system users, oversee shelters and adopters, and monitor platform-wide adoption metrics.
            </p>
          </div>
        </div>

        {notice && (
          <div className="form-alert alert-success">
            <CheckCircle size={18} />
            <span>{notice}</span>
            <button className="alert-close-btn" onClick={() => setNotice('')}>×</button>
          </div>
        )}

        {error && (
          <div className="form-alert alert-error">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {/* Global Platform KPIs */}
        {stats?.summary && (
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Total Users</span>
              <strong className="kpi-number">{stats.summary.totalUsers}</strong>
              <span className="kpi-subtext">
                {stats.summary.adoptersCount} adopters • {stats.summary.sheltersCount} shelters
              </span>
            </div>
            <div className="kpi-card kpi-primary">
              <span className="kpi-label">Total Animals</span>
              <strong className="kpi-number">{stats.summary.totalPets}</strong>
              <span className="kpi-subtext">{stats.summary.availablePets} available right now</span>
            </div>
            <div className="kpi-card kpi-success">
              <span className="kpi-label">Total Adoptions</span>
              <strong className="kpi-number">{stats.summary.approvedApplications}</strong>
              <span className="kpi-subtext">Completed adoptions platform-wide</span>
            </div>
            <div className="kpi-card kpi-warning">
              <span className="kpi-label">Active Applications</span>
              <strong className="kpi-number">{stats.summary.pendingApplications}</strong>
              <span className="kpi-subtext">Pending shelter review</span>
            </div>
          </div>
        )}

        {/* Platform-Wide Aggregation Analytics */}
        {stats && (
          <div className="analytics-grid" style={{ marginBottom: '2rem' }}>
            <div className="analytics-card">
              <div className="analytics-card-header">
                <div className="analytics-icon-wrap bg-primary-light">
                  <TrendingUp size={20} className="text-primary" />
                </div>
                <div>
                  <h3>Platform Adoptions Per Month</h3>
                  <p className="text-muted">Aggregated approved adoptions across all shelters</p>
                </div>
              </div>
              <div className="chart-container">
                {stats.monthlyAdoptions && stats.monthlyAdoptions.length > 0 ? (
                  <div className="month-bar-chart">
                    {stats.monthlyAdoptions.map((item, idx) => {
                      const monthLabel = `${MONTH_NAMES[item.month - 1]} '${String(item.year).slice(2)}`;
                      const maxVal = Math.max(...stats.monthlyAdoptions.map((m) => m.adoptions), 5);
                      const heightPct = Math.max(15, Math.min(100, (item.adoptions / maxVal) * 100));
                      return (
                        <div key={idx} className="chart-bar-column">
                          <span className="bar-count-tag">{item.adoptions}</span>
                          <div className="chart-bar-wrap">
                            <div className="chart-bar-fill" style={{ height: `${heightPct}%` }}></div>
                          </div>
                          <span className="bar-month-label">{monthLabel}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="chart-empty-state">
                    <Calendar size={32} className="text-muted" />
                    <p>No finalized adoptions recorded platform-wide yet.</p>
                  </div>
                )}
              </div>
            </div>

            <div className="analytics-card">
              <div className="analytics-card-header">
                <div className="analytics-icon-wrap bg-success-light">
                  <PieChart size={20} className="text-success" />
                </div>
                <div>
                  <h3>Platform Pets by Species</h3>
                  <p className="text-muted">Aggregated distribution of all listed pets by species</p>
                </div>
              </div>
              <div className="species-breakdown-wrap">
                {stats.speciesDistribution && stats.speciesDistribution.length > 0 ? (
                  <div className="species-bars-list">
                    {stats.speciesDistribution.map((item) => {
                      const total = stats.summary?.totalPets || 1;
                      const pct = Math.round((item.count / total) * 100);
                      return (
                        <div key={item.species} className="species-progress-row">
                          <div className="species-row-top">
                            <span className="species-row-name capitalize">{item.species}</span>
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
                  <p className="text-muted">No pets listed on the platform yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* User Management Section */}
        <div className="admin-section-box">
          <div className="table-controls-bar">
            <h3>Registered Users & Shelters</h3>

            <div className="search-and-filter-row">
              <form onSubmit={handleSearchSubmit} className="mini-search-form">
                <input
                  type="text"
                  placeholder="Search name, email, or shelter..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="filter-input"
                />
                <button type="submit" className="btn btn-outline btn-sm">
                  <Search size={14} /> Search
                </button>
              </form>

              <select
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="filter-select select-sm"
              >
                <option value="all">All Roles</option>
                <option value="adopter">Adopter</option>
                <option value="shelter">Shelter</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div className="loading-state">
              <div className="spinner"></div>
              <p>Loading user directory...</p>
            </div>
          ) : users.length > 0 ? (
            <div className="table-responsive">
              <table className="custom-table">
                <thead>
                  <tr>
                    <th>User</th>
                    <th>Email</th>
                    <th>Current Role</th>
                    <th>Change Role (RBAC)</th>
                    <th>Joined</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td>
                        <strong>{u.name}</strong>
                        {u.role === 'shelter' && u.shelterName && (
                          <div className="text-muted text-xs">{u.shelterName}</div>
                        )}
                      </td>
                      <td>{u.email}</td>
                      <td>
                        <span className={`role-badge role-${u.role}`}>{u.role}</span>
                      </td>
                      <td>
                        <select
                          value={u.role}
                          onChange={(e) => handleRoleChange(u._id, e.target.value)}
                          className="role-change-select"
                          disabled={u._id === (user?._id || user?.id)}
                        >
                          <option value="adopter">Adopter</option>
                          <option value="shelter">Shelter</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>{new Date(u.createdAt).toLocaleDateString()}</td>
                      <td>
                        {u._id !== (user?._id || user?.id) && (
                          <button
                            onClick={() => handleDeleteUser(u._id, u.name)}
                            className="btn-icon-action text-danger"
                            title="Delete User"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="empty-state-card">
              <p>No users found matching query.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
