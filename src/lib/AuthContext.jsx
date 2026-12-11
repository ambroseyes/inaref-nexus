import React, { createContext, useState, useContext, useEffect } from 'react';
import * as authApi from '@/lib/authApi';

const AuthContext = createContext(undefined);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(false);
  const [isLoadingPublicSettings] = useState(false);
  const [authError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings] = useState(null);

  useEffect(() => {
    checkUserAuth();
  }, []);

  const checkAppState = () => checkUserAuth();

  // Le cookie httpOnly (posé au login) est envoyé automatiquement : /me suffit à savoir
  // si quelqu'un est connecté, pas besoin de lire un token côté client.
  const checkUserAuth = async () => {
    setIsLoadingAuth(true);
    try {
      const { user: current } = await authApi.me();
      setUser(current);
      setIsAuthenticated(true);
    } catch {
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoadingAuth(false);
      setAuthChecked(true);
    }
  };

  const logout = async (shouldRedirect = true) => {
    try {
      await authApi.logout();
    } catch {
      // Même si l'appel échoue, on efface l'état local — le cookie expirera de toute façon.
    }
    setUser(null);
    setIsAuthenticated(false);
    if (shouldRedirect) {
      window.location.href = '/admin/login';
    }
  };

  const navigateToLogin = () => {
    window.location.href = '/admin/login';
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
      checkAppState
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
