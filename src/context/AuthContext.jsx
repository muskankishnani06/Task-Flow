import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { authService } from '../services/authService.js';

export const AuthContext = createContext(null);

/**
 * Owns the authentication state for the whole app.
 * On first load it asks the API who is signed in (the httpOnly cookie is not
 * readable by JavaScript, so /auth/me is the source of truth).
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    let isActive = true;

    const restoreSession = async () => {
      try {
        const response = await authService.getMe();

        if (isActive) {
          setUser(response.data.user);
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

  // Any private API call that returns 401 means the session is no longer valid.
  useEffect(() => {
    const handleUnauthorized = () => setUser(null);

    window.addEventListener('taskflow:unauthorized', handleUnauthorized);
    return () =>
      window.removeEventListener('taskflow:unauthorized', handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    const loggedInUser = response.data.user;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authService.register(payload);
    const newUser = response.data.user;
    setUser(newUser);
    return newUser;
  }, []);

  const logout = useCallback(async () => {
    // If the request fails, keep the user signed in and let the caller show
    // the error. Only clear local state after the server clears the cookie.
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
    [user, isInitializing, login, register, logout, updateUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
