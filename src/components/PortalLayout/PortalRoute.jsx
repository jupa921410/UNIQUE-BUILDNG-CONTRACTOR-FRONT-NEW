import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { usePortalAuth } from '../../context/PortalAuthContext';
import PortalLayout from './PortalLayout';
import { usePortalI18n } from '../../i18n/portalI18n';

/**
 * Wraps every authenticated /portal/* route: redirects to login (preserving
 * the intended destination) while unauthenticated, shows a loading state
 * while the token is being verified, and renders the portal chrome otherwise.
 */
export default function PortalRoute() {
  const { isAuthenticated, loading } = usePortalAuth();
  const location = useLocation();
  const { t } = usePortalI18n();

  if (loading) {
    return (
      <div className="portal-boot-loader" role="status" aria-live="polite">
        <span className="portal-boot-spinner" />
        <p>{t('layout.booting')}</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/portal/login" replace state={{ from: location.pathname + location.search }} />;
  }

  return (
    <PortalLayout>
      <Outlet />
    </PortalLayout>
  );
}
