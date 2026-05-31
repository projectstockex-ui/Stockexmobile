import React, { createContext, useState, useEffect } from 'react';
import * as SecureStore from 'expo-secure-store';
import {
  loginWithEmailPassword,
  registerClientUser,
  persistUserSession,
} from '../utils/userAuthApi';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStoredAuth();
  }, []);

  const loadStoredAuth = async () => {
    try {
      const storedToken = await SecureStore.getItemAsync('token');
      const storedUser = await SecureStore.getItemAsync('user');

      if (storedToken && storedUser) {
        setToken(storedToken);
        setUser(JSON.parse(storedUser));
      }
    } catch (error) {
      console.error('Error loading auth:', error);
    }
    setLoading(false);
  };

  const login = async (email, password) => {
    try {
      const data = await loginWithEmailPassword(email, password);
      setToken(data.token);
      setUser(data);
      return { success: true };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: error.message || 'Network error' };
    }
  };

  const signup = async (formData, phoneVerified = false) => {
    try {
      const data = await registerClientUser(formData, phoneVerified);
      setToken(data.token);
      setUser(data);
      return { success: true };
    } catch (error) {
      console.error('Signup error:', error);
      return { success: false, message: error.message || 'Network error' };
    }
  };

  const logout = async () => {
    try {
      await SecureStore.deleteItemAsync('token');
      await SecureStore.deleteItemAsync('user');
      setToken(null);
      setUser(null);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const updateUser = async (updatedUser) => {
    try {
      await persistUserSession(updatedUser);
      setUser(updatedUser);
      if (updatedUser.token) {
        setToken(updatedUser.token);
      }
    } catch (error) {
      console.error('Update user error:', error);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        login,
        signup,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
