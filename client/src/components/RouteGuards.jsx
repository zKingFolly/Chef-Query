import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FullPageLoader from './FullPageLoader';

function InlineLoader() {
  return (
    <div className="grid min-h-[50vh] place-items-center" role="status" aria-live="polite">
      <span className="size-8 animate-spin rounded-full border-2 border-line border-t-primary" aria-hidden="true" />
      <span className="sr-only">Checking your account</span>
    </div>
  );
}

/** Account-only pages. Signed-out users go to Login and come back afterwards. */
export function RequireAuth() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();

  if (status === 'loading') return <InlineLoader />;
  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  }
  return <Outlet />;
}

/** Login / Sign Up: signed-in users are sent on to the app. */
export function PublicOnly() {
  const { status, isAuthenticated } = useAuth();
  if (status === 'loading') return <FullPageLoader />;
  if (isAuthenticated) return <Navigate to="/discover" replace />;
  return <Outlet />;
}
