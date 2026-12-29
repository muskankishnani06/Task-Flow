import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      try {
        const response = await authService.getMe();

        if (isActive) {
          setUser(response?.data?.user ?? null);
        }
      } catch {
        if (isActive) {
          setUser(null);
        }
      } finally {
        if (isActive) {
          setIsInitializing(false);
        }
      }
    };

    restoreSession();

    return () => {
      isActive = false;
    };
  }, []);

  useEffect(() => {
    const handleUnauthorized = () => setUser(null);

    window.addEventListener(
      'taskflow:unauthorized',
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        'taskflow:unauthorized',
        handleUnauthorized
      );
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);

    const loggedInUser = response?.data?.user;

    if (!loggedInUser) {
      throw new Error('Login response does not contain a user.');
    }

    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authService.register(payload);

    const newUser = response?.data?.user;

    if (!newUser) {
      throw new Error('Registration response does not contain a user.');
    }

    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    await authService.logout();
    setUser(null);
  }, []);

  const updateUser = useCallback((updatedUser) => {
    setUser(updatedUser);
  }, []);

  const value = useMemo(
    () => ({
      user,
      isAuthenticated: Boolean(user),
      isInitializing,
      login,
      register,
      logout,
      updateUser,
    }),
    [user, isInitializing, login, register, logout, updateUser]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}
