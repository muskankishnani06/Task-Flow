import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../../hooks/useAuth.js';
import LoadingSpinner from '../ui/LoadingSpinner.jsx';
import { getRedirectTarget } from '../../utils/redirect.js';

/**
 * Keeps signed-in users away from Login and Register. While the initial
 * session check is running, a small spinner avoids flashing the form.
 */
export default function PublicOnlyRoute() {
  const { user, isInitializing } = useAuth();
  const location = useLocation();

  if (isInitializing) {
    return <LoadingSpinner fullPage label="Checking your session..." />;
  }

  if (user) {
    // Redirecting here covers both "already signed in" visits and the re-render
    // right after login, so it must keep query parameters from the blocked page.
    const redirectTo = getRedirectTarget(location.state?.from);
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
