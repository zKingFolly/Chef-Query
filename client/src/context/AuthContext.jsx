import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authService from '../services/authService';
import { useTheme } from './ThemeContext';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading'); // 'loading' | 'ready'

  useEffect(() => {
    let active = true;
    authService
      .getCurrentUser()
      .then((current) => active && setUser(current))
      .catch(() => active && setUser(null))
      .finally(() => active && setStatus('ready'));
    return () => {
      active = false;
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const result = await authService.login(credentials);
    setUser(result.user);
    return result.user;
  }, []);

  const signup = useCallback(async (details) => {
    const result = await authService.signup(details);
    setUser(result.user);
    return result.user;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (patch) => {
    const result = await authService.updateProfile(patch);
    setUser(result.user);
    return result.user;
  }, []);

  // A theme saved to the account (Settings) follows the user to any device on sign-in.
  const { setTheme } = useTheme();
  const accountTheme = user?.themePreference;
  useEffect(() => {
    if (accountTheme) setTheme(accountTheme);
  }, [accountTheme, setTheme]);

  const value = useMemo(
    () => ({ user, status, isAuthenticated: Boolean(user), login, signup, logout, updateProfile }),
    [user, status, login, signup, logout, updateProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used inside AuthProvider');
  return context;
}
