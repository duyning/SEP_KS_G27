import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import { StateView } from '../../components/PortalUI.jsx';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import HostSetupRequired from '../../components/HostSetupRequired.jsx';
import RoomBillingPage from '../../components/RoomBillingPage.jsx';
import { getHostWorkspaceMemory, updateHostWorkspaceMemory } from '../../services/host-management.js';
import '../../styles/room-billing.css';

export default function HostBillingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const urlPropertyId = params.get('propertyId');
  const [state, setState] = useState({ loading: true, properties: [], pendingCount: 0, error: '' });
  const [reloadTick, setReloadTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState(prev => ({ ...prev, loading: true, error: '' }));
    hostApi
      .rooms(controller.signal, urlPropertyId || undefined)
      .then(data => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            properties: data?.properties || [],
            pendingCount: data?.pendingRegistrationCount || 0,
            error: '',
          });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setState({
            loading: false,
            properties: [],
            pendingCount: 0,
            error: err.message || 'Không tải được danh sách nhà trọ.',
          });
        }
      });
    return () => controller.abort();
  }, [user?.userId, urlPropertyId, reloadTick]);

  const activeProperty = useMemo(() => {
    const list = state.properties;
    if (!list.length) return null;
    const savedId = getHostWorkspaceMemory(user?.userId).selectedPropertyId;
    return (
      list.find(p => String(p.propertyId) === String(urlPropertyId)) ||
      list.find(p => String(p.propertyId) === String(savedId)) ||
      list[0]
    );
  }, [state.properties, urlPropertyId, user?.userId]);

  useEffect(() => {
    if (activeProperty?.propertyId) {
      updateHostWorkspaceMemory(user?.userId, { selectedPropertyId: String(activeProperty.propertyId) });
    }
  }, [activeProperty?.propertyId, user?.userId]);

  if (state.loading) {
    return (
      <div className="hb-standalone-wrap">
        <div className="hb-kpi-grid" aria-hidden="true">
          {[1, 2, 3].map(idx => (
            <div key={idx} className="hb-skeleton-kpi" />
          ))}
        </div>
        <div className="hb-skeleton-list" aria-hidden="true">
          {[1, 2, 3].map(idx => (
            <div key={idx} className="hb-skeleton-row" />
          ))}
        </div>
      </div>
    );
  }

  if (state.error) {
    return (
      <div className="hb-standalone-wrap">
        <StateView kind="error" message={state.error}>
          <MotionButton className="hm-btn hm-btn-primary" onClick={() => setReloadTick(t => t + 1)}>
            Thử lại
          </MotionButton>
        </StateView>
      </div>
    );
  }

  if (!activeProperty) {
    return (
      <div className="hb-standalone-wrap">
        <HostSetupRequired
          kind="rooms"
          pendingCount={state.pendingCount}
          onRefresh={() => navigate(0)}
        />
      </div>
    );
  }

  return (
    <div className="hb-standalone-wrap">
      <RoomBillingPage
        key={activeProperty.propertyId}
        property={activeProperty}
        properties={state.properties}
        standalone
      />
    </div>
  );
}
