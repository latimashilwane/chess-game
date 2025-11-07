
import axios from 'axios';
import React, { createContext, useState, useEffect, useCallback } from 'react';
export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [player, setPlayer] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);
  const [token, setToken] = useState(localStorage.getItem('token'));

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

  // Set axios default headers
  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete axios.defaults.headers.common['Authorization'];
    }
  }, [token]);

 const loadUser = useCallback(async () => {
  try {
    const response = await axios.get(`${API_URL}/auth/me`);
    setUser(response.data.user);
    setPlayer(response.data.player);
    setIsAuthenticated(true);
  } catch (error) {
    console.error('Load user error:', error);
    logout();
  } finally {
    setLoading(false);
  }
}, [API_URL]); // ✅ Add dependencies

useEffect(() => {
  if (token) {
    loadUser();
  } else {
    setLoading(false);
  }
}, [token, loadUser]); // ✅ Now include loadUser
  // Register
  const register = async (userData) => {
    try {
      const response = await axios.post(`${API_URL}/auth/register`, userData);
      const { token, user, player } = response.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      setPlayer(player);
      setIsAuthenticated(true);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Registration failed'
      };
    }
  };

  // Login
  const login = async (credentials) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login`, credentials);
      const { token, user, player } = response.data;
      
      localStorage.setItem('token', token);
      setToken(token);
      setUser(user);
      setPlayer(player);
      setIsAuthenticated(true);
      
      return { success: true };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || 'Login failed'
      };
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
    setPlayer(null);
    setIsAuthenticated(false);
  };

  const value = {
    user,
    player,
    isAuthenticated,
    loading,
    register,
    login,
    logout,
    loadUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );

  
};