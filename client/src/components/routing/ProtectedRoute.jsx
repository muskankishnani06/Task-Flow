import { useEffect, useRef } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';

/**
 * Blocks private pages until the session check finishes. Unauthenticated
 * visitors are sent to /login and the page they wanted is remembered so they
 * can be returned there after signing in.
 */
export default function ProtectedRoute({ children }) {
  const { user, isInitializing } = useAuth();
  const location = useLocation();
  const hadUserRef = useRef(false);

  // Remember whether this private route was already being used by a signed-in
  // user. That distinguishes a guest deep-linking to a page (remember it) from
  // a user who explicitly logged out or whose session expired (don't send
  // them back to the page they just left after their next sign-in).
  useEffect(() => {
    if (user) {
      hadUserRef.current = true;
    }
  }, [user]);

  if (isInitializing) {
    return <LoadingSpinner fullPage label="Checking your session..." />;
  }

  if (!user) {
    const state = hadUserRef.current ? undefined : { from: location };
    return <Navigate to="/login" replace state={state} />;
  }

  return children ?? <Outlet />;
}
