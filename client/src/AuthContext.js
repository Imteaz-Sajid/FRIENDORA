import React, { createContext, useState, useEffect } from 'react';
import { authAPI } from './api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      // Add timeout to prevent infinite loading
      const timeoutId = setTimeout(() => {
        console.warn('Auth check timed out, clearing token');
        localStorage.removeItem('token');
        setToken(null);
        setLoading(false);
      }, 10000); // 10 second timeout

      authAPI.getMe()
        .then((response) => {
          clearTimeout(timeoutId);
          setUser(response.data.user);
          setLoading(false);
        })
        .catch((error) => {
          clearTimeout(timeoutId);
          console.error('Auth check failed:', error);
          localStorage.removeItem('token');
          setToken(null);
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, [token]);

  const login = async (email, password) => {
    const response = await authAPI.login({ email, password });
    localStorage.setItem('token', response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const register = async (data) => {
    const response = await authAPI.register(data);
    localStorage.setItem('token', response.data.token);
    setToken(response.data.token);
    setUser(response.data.user);
    return response.data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
