import React, { createContext, useContext, useState, useCallback } from 'react';
import { authApi } from './api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => localStorage.getItem('token'));
  const [email, setEmail] = useState(() => localStorage.getItem('userEmail'));

  const login = useCallback(async (emailInput, password) => {
    const data = await authApi.login(emailInput, password);
    localStorage.setItem('token', data.token);
    localStorage.setItem('userEmail', data.email);
    setToken(data.token);
    setEmail(data.email);
  }, []);

  const register = useCallback(async (emailInput, password) => {
    const data = await authApi.register(emailInput, password);
    localStorage.setItem('token', data.token);
    localStorage.setItem('userEmail', data.email);
    setToken(data.token);
    setEmail(data.email);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('token');
    localStorage.removeItem('userEmail');
    setToken(null);
    setEmail(null);
  }, []);

  return (
    <AuthContext.Provider value={{ token, email, isLoggedIn: !!token, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
