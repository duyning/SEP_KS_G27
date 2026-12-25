import { createContext, useContext, useEffect, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import { tenantBillingApi } from '../services/room-billing.js';
import { useViewingUpdates } from '../hooks/useViewingUpdates.js';
import { GlobalLoading } from '../components/loading/index.js';

const TenantBillingAccess = createContext(false);
export const useTenantBillingAccess = () => useContext(TenantBillingAccess);

export function TenantBillingProvider({ billsPage, children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [result, setResult] = useState(null);
  const [revision, setRevision] = useState(0);
  const refresh = () => setRevision(value => value + 1);
  const userId = user?.userId;
  const phone = user?.phoneNumber;
  // Recheck on entry before mounting the invoice page, even if the menu was visible.
  const current = result?.userId === userId && result?.phone === phone && result?.billsPage === billsPage
    ? result : null;

  useViewingUpdates(userId, refresh, ['contract.*', 'invoice.*']);
  useEffect(() => {
    if (!userId) return;
    const controller = new AbortController();
    const apply = status => {
      if (!controller.signal.aborted) setResult({ userId, phone, billsPage, status });
    };
    tenantBillingApi.eligibility(controller.signal)
      .then(allowed => apply(allowed === true ? 'allowed' : allowed === false ? 'denied' : 'error'))
      .catch(() => apply('error'));
    window.addEventListener('focus', refresh);
    return () => {
      controller.abort();
      window.removeEventListener('focus', refresh);
    };
  }, [userId, phone, billsPage, revision]);

  if (billsPage) {
    if (!userId || current?.status === 'denied') return <Navigate to="/" replace />;
    if (!current) return <GlobalLoading message="Đang kiểm tra hợp đồng thuê phòng…" />;
    if (current.status === 'error') {
      return <GlobalLoading errorTitle="Chưa kiểm tra được hợp đồng"
        error="Vui lòng kiểm tra kết nối rồi thử lại."
        onRetry={() => { setResult(null); refresh(); }}
        onSecondaryAction={() => navigate('/', { replace: true })} secondaryLabel="Về trang chủ" />;
    }
  }

  return (
    <TenantBillingAccess.Provider value={current?.status === 'allowed'}>
      {children}
    </TenantBillingAccess.Provider>
  );
}
