const API_BASE = import.meta.env.VITE_API_URL || '/api';

// Helper to get stored access and refresh tokens
export const getTokens = () => {
  return {
    accessToken: localStorage.getItem('pawhome_access_token'),
    refreshToken: localStorage.getItem('pawhome_refresh_token')
  };
};

export const setTokens = (accessToken, refreshToken) => {
  if (accessToken) localStorage.setItem('pawhome_access_token', accessToken);
  if (refreshToken) localStorage.setItem('pawhome_refresh_token', refreshToken);
};

export const clearTokens = () => {
  localStorage.removeItem('pawhome_access_token');
  localStorage.removeItem('pawhome_refresh_token');
  localStorage.removeItem('pawhome_user');
};

// Core Fetch API wrapper with automatic token refresh logic
export const apiRequest = async (endpoint, options = {}) => {
  const { accessToken, refreshToken } = getTokens();

  const headers = {
    'Content-Type': 'application/json',
    ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
    ...options.headers
  };

  const config = {
    ...options,
    headers
  };

  if (options.body && typeof options.body === 'object') {
    config.body = JSON.stringify(options.body);
  }

  let response = await fetch(`${API_BASE}${endpoint}`, config);

  // If token expired (401), attempt to silently refresh using refreshToken
  if (response.status === 401 && refreshToken) {
    try {
      const refreshRes = await fetch(`${API_BASE}/auth/refresh`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ refreshToken })
      });

      if (refreshRes.ok) {
        const refreshData = await refreshRes.json();
        const newAccessToken = refreshData.data.accessToken;
        const newRefreshToken = refreshData.data.refreshToken;

        setTokens(newAccessToken, newRefreshToken);

        // Retry original request with fresh access token
        config.headers.Authorization = `Bearer ${newAccessToken}`;
        response = await fetch(`${API_BASE}${endpoint}`, config);
      } else {
        clearTokens();
      }
    } catch (err) {
      clearTokens();
    }
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `HTTP Error ${response.status}`);
    error.status = response.status;
    error.data = data;
    throw error;
  }

  return data;
};

// --- AUTH API ---
export const authApi = {
  register: (userData) => apiRequest('/auth/register', { method: 'POST', body: userData }),
  login: (credentials) => apiRequest('/auth/login', { method: 'POST', body: credentials }),
  logout: () => apiRequest('/auth/logout', { method: 'POST' }),
  getMe: () => apiRequest('/auth/me'),
  updateProfile: (profileData) => apiRequest('/auth/profile', { method: 'PUT', body: profileData })
};

// --- PETS API ---
export const petsApi = {
  getAll: (params = {}) => {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, val]) => {
      if (val !== undefined && val !== null && val !== '') {
        searchParams.append(key, val);
      }
    });
    const queryString = searchParams.toString() ? `?${searchParams.toString()}` : '';
    return apiRequest(`/pets${queryString}`);
  },
  getById: (id) => apiRequest(`/pets/${id}`),
  create: (petData) => apiRequest('/pets', { method: 'POST', body: petData }),
  update: (id, petData) => apiRequest(`/pets/${id}`, { method: 'PUT', body: petData }),
  delete: (id) => apiRequest(`/pets/${id}`, { method: 'DELETE' }),
  getMyPets: () => apiRequest('/pets/shelter/mine'),
  getBreeds: (species) => {
    const q = species ? `?species=${encodeURIComponent(species)}` : '';
    return apiRequest(`/pets/meta/breeds${q}`);
  }
};

// --- APPLICATIONS API ---
export const applicationsApi = {
  submit: (applicationData) => apiRequest('/applications', { method: 'POST', body: applicationData }),
  getMyApplications: () => apiRequest('/applications/my-applications'),
  getShelterApplications: (status) => {
    const q = status && status !== 'all' ? `?status=${encodeURIComponent(status)}` : '';
    return apiRequest(`/applications/shelter-applications${q}`);
  },
  getById: (id) => apiRequest(`/applications/${id}`),
  updateStatus: (id, status, notesByShelter) =>
    apiRequest(`/applications/${id}/status`, {
      method: 'PUT',
      body: { status, notesByShelter }
    })
};

// --- FAVOURITES API ---
export const favouritesApi = {
  getFavourites: () => apiRequest('/favourites'),
  checkFavourite: (petId) => apiRequest(`/favourites/check/${petId}`),
  addFavourite: (petId) => apiRequest(`/favourites/${petId}`, { method: 'POST' }),
  removeFavourite: (petId) => apiRequest(`/favourites/${petId}`, { method: 'DELETE' })
};

// --- SHELTER DASHBOARD API (Aggregations) ---
export const shelterApi = {
  getDashboardStats: () => apiRequest('/shelter/dashboard/stats')
};

// --- ADMIN API ---
export const adminApi = {
  getUsers: (params = {}) => {
    const searchParams = new URLSearchParams(params).toString();
    return apiRequest(`/admin/users?${searchParams}`);
  },
  updateUserRole: (id, role) => apiRequest(`/admin/users/${id}/role`, { method: 'PUT', body: { role } }),
  deleteUser: (id) => apiRequest(`/admin/users/${id}`, { method: 'DELETE' }),
  getStats: () => apiRequest('/admin/stats')
};
