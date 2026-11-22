import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi, setTokens, clearTokens, getTokens } from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('pawhome_user');
    return savedUser ? JSON.parse(savedUser) : null;
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      const { accessToken } = getTokens();
      if (accessToken) {
        try {
          const res = await authApi.getMe();
          setUser(res.data.user);
          localStorage.setItem('pawhome_user', JSON.stringify(res.data.user));
        } catch (err) {
          console.error('Failed to restore session:', err);
          setUser(null);
          clearTokens();
        }
      }
      setLoading(false);
    };

    initAuth();
  }, []);

  const login = async (email, password) => {
    setError(null);
    try {
      const res = await authApi.login({ email, password });
      const { user: loggedInUser, accessToken, refreshToken } = res.data;
      setTokens(accessToken, refreshToken);
      setUser(loggedInUser);
      localStorage.setItem('pawhome_user', JSON.stringify(loggedInUser));
      return { success: true, user: loggedInUser };
    } catch (err) {
      setError(err.message || 'Login failed');
      return { success: false, error: err.message || 'Login failed' };
    }
  };

  const register = async (userData) => {
    setError(null);
    try {
      const res = await authApi.register(userData);
      const { user: registeredUser, accessToken, refreshToken } = res.data;
      setTokens(accessToken, refreshToken);
      setUser(registeredUser);
      localStorage.setItem('pawhome_user', JSON.stringify(registeredUser));
      return { success: true, user: registeredUser };
    } catch (err) {
      setError(err.message || 'Registration failed');
      return { success: false, error: err.message || 'Registration failed' };
    }
  };

  const logout = async () => {
    try {
      await authApi.logout();
    } catch (err) {
      // Ignore logout network errors
    } finally {
      clearTokens();
      setUser(null);
    }
  };

  const updateUser = (updatedUser) => {
    setUser(updatedUser);
    localStorage.setItem('pawhome_user', JSON.stringify(updatedUser));
  };

  const value = {
    user,
    loading,
    error,
    isAuthenticated: !!user,
    isAdopter: user?.role === 'adopter',
    isShelter: user?.role === 'shelter',
    isAdmin: user?.role === 'admin',
    login,
    register,
    logout,
    updateUser
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
