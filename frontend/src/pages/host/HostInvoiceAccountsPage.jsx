import { Navigate, useLocation } from 'react-router-dom';

/**
 * Legacy route `/host/billing/accounts` has been merged into `/host/billing/settings`.
 * Redirects cleanly while preserving query parameters (e.g. `propertyId`) and scrolling
 * directly to the Receiving Accounts section.
 */
export default function HostInvoiceAccountsPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (!params.has('section')) {
    params.set('section', 'accounts');
  }
  const query = params.toString();
  const target = `/host/billing/settings${query ? `?${query}` : ''}#receiving-accounts`;
  return <Navigate to={target} replace />;
}
