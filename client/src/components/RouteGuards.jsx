import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FullPageLoader from './FullPageLoader';
import InlineLoader from './InlineLoader';

/** Account-only pages. Signed-out users go to Login and come back afterwards. */
export function RequireAuth() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <InlineLoader label="Checking your account" />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/**
 * Login / Sign Up: signed-in users are sent on. This also runs the moment a login succeeds,
 * so it must honour `state.from` (where the user was before signing in), not just /discover.
 */
export function PublicOnly() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();
  if (status === 'loading') return <FullPageLoader />;
  if (isAuthenticated) {
    const from = typeof location.state?.from === 'string' ? location.state.from : '/discover';
    return <Navigate to={from} replace />;
  }
  return <Outlet />;
}
