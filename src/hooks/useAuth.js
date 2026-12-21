import { useContext } from 'react';
import { AuthContext } from '../context/AuthContext.jsx';

/** Convenient access to the auth state with a clear error if misused. */
export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside an AuthProvider.');
  }

  return context;
}
