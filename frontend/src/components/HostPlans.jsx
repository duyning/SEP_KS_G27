import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Layers, RefreshCw, Sparkles, X } from 'lucide-react';
import { request } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewingUpdates } from '../hooks/useViewingUpdates.js';
import SubscriptionPlanCard from './subscription/SubscriptionPlanCard.jsx';
import UpgradeConsultationCard from './subscription/UpgradeConsultationCard.jsx';
import SubscriptionInfoNotice from './subscription/SubscriptionInfoNotice.jsx';
import SubscriptionSkeleton from './subscription/SubscriptionSkeleton.jsx';
import HostPlanCheckout, { useHostPlanCheckout } from './subscription/HostPlanCheckout.jsx';
import PlanPaymentModal from './subscription/PlanPaymentModal.jsx';
import FeatureUpgradeGate, {
  FeatureGateError,
  FeatureGateSkeleton,
} from './subscription/FeatureUpgradeGate.jsx';
import {
  FEATURE_GATE_CONFIGS,
  findPlansSupportingFeature,
  resolveFeatureGateConfig,
} from './subscription/feature-gate-config.js';
import {
  formatVndPrice,
  hasHostPlanFeature,
  hostFeatureForPath,
  isFreePlan,
  isPlanCurrentForAccess,
  remainingHostQuota,
  shouldShowConsultationCard,
  SUBSCRIPTION_FEATURE_META,
} from './subscription/subscription-helpers.js';
import '../styles/host-plans.css';
import '../styles/host-subscription.css';

export const featureNames = {
  SHEET_SYNC: 'Đồng bộ Google Sheets',
  UTILITY_BILLING: 'Quản lý điện nước',
  E_INVOICE: 'Lập và gửi hóa đơn',
  ROOM_DEPOSIT: 'Đặt cọc phòng trực tuyến',
};

export const planApi = {
  catalog: () => request('/plans', { basePath: '/api/host' }),
  overview: () => request('/host-plans/overview', { basePath: '/api/admin' }),
  mine: () => request('/plan', { basePath: '/api/host' }),
  list: () => request('/host-plans', { basePath: '/api/admin' }),
  save: (id, body) =>
    request('/host-plans' + (id ? `/${id}` : ''), {
      basePath: '/api/admin',
      method: id ? 'PUT' : 'POST',
      body,
    }),
  hosts: q => request('/host-plan-hosts?q=' + encodeURIComponent(q), { basePath: '/api/admin' }),
  status: id => request(`/hosts/${id}/plan`, { basePath: '/api/admin' }),
  grant: (id, body) =>
    request(`/hosts/${id}/plan`, { basePath: '/api/admin', method: 'POST', body }),
  revoke: id => request(`/hosts/${id}/plan`, { basePath: '/api/admin', method: 'DELETE' }),
};

const Context = createContext(null);

export function HostPlanProvider({ children }) {
  const { user } = useAuth();
  const [state, setState] = useState({ loading: true, access: null, error: '' });
  const requestVersion = useRef(0);
  const load = useCallback(
    async () => {
      const version = ++requestVersion.current;
      try {
        const access = await planApi.mine();
        if (version === requestVersion.current) setState({ loading: false, access, error: '' });
        return access;
      } catch (e) {
        if (version === requestVersion.current) setState({ loading: false, access: null, error: e.message });
      }
    },
    []
  );
  useEffect(() => {
    load();
    const timer = setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => {
      ++requestVersion.current;
      clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [load]);
  useEffect(() => {
    const delay = Date.parse(state.access?.expiresAt) - Date.now();
    if (delay > 0 && delay < 30000) {
      const timer = setTimeout(load, delay);
      return () => clearTimeout(timer);
    }
  }, [state.access, load]);
  useViewingUpdates(user?.userId, load);
  return (
    <Context.Provider
      value={{
        ...state,
        reload: load,
        remaining: resource => remainingHostQuota(state.access, resource),
        has: feature => hasHostPlanFeature(state.access, feature),
      }}
    >
      {children}
    </Context.Provider>
  );
}

export const useHostPlan = () => useContext(Context);

export function HostFeatureGate({ feature, path = '', children }) {
  const plan = useHostPlan();
  if (!plan) return null;
  if (plan.loading) return <FeatureGateSkeleton />;
  if (plan.error) return <FeatureGateError error={plan.error} onRetry={plan.reload} />;
  if (plan.has(feature)) return children;

  const config = resolveFeatureGateConfig({ path, feature });
  return (
    <FeatureUpgradeGate
      featureKey={config.featureKey || feature}
      screenKey={config.screenKey}
      title={config.title}
      description={config.description}
      iconName={config.iconName}
      benefits={config.benefits}
      currentAccess={plan.access}
    />
  );
}

export function HostPlanRouteGate({ path, children }) {
  const feature = hostFeatureForPath(path);
  return feature ? (
    <HostFeatureGate feature={feature} path={path}>
      {children}
    </HostFeatureGate>
  ) : (
    children
  );
}

export function HostPlanPage() {
  const plan = useHostPlan();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [catalog, setCatalog] = useState([]);
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const inFlightRef = useRef(false);

  const rawUnlock = searchParams.get('unlock') || '';
  const unlockFeature = Object.hasOwn(SUBSCRIPTION_FEATURE_META, rawUnlock) ? rawUnlock : null;
  const rawFrom = searchParams.get('from') || '';
  const unlockScreenConfig =
    unlockFeature && Object.hasOwn(FEATURE_GATE_CONFIGS, rawFrom) && FEATURE_GATE_CONFIGS[rawFrom].featureKey === unlockFeature
      ? FEATURE_GATE_CONFIGS[rawFrom]
      : unlockFeature
      ? resolveFeatureGateConfig({ feature: unlockFeature })
      : null;

  const dismissUnlockContext = useCallback(() => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete('unlock');
      next.delete('from');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  const loadCatalog = useCallback(() => {
    return planApi
      .catalog()
      .then(rows => {
        setCatalog(Array.isArray(rows) ? rows : []);
        setError('');
        setCatalogLoaded(true);
      })
      .catch(e => {
        setError(e.message || 'Không tải được danh mục gói sử dụng.');
        setCatalogLoaded(true);
      });
  }, []);

  const checkout = useHostPlanCheckout(
    user?.role === 'ROOM_HOST',
    plan?.reload,
    user?.userId,
    loadCatalog
  );

  useEffect(() => {
    loadCatalog();
    const timer = setInterval(() => {
      if (!inFlightRef.current) loadCatalog();
    }, 15000);
    const onFocus = () => {
      if (!inFlightRef.current) loadCatalog();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadCatalog]);

  const handleRefresh = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setRefreshing(true);
    try {
      await Promise.allSettled([loadCatalog(), plan?.reload?.()]);
    } finally {
      inFlightRef.current = false;
      setRefreshing(false);
    }
  }, [loadCatalog, plan]);

  const visiblePlans = catalog.filter(
    item => item.active || (plan?.access?.planId != null && item.id === plan.access.planId)
  );
  const supportingPlans = unlockFeature ? findPlansSupportingFeature(visiblePlans, unlockFeature) : [];
  const supportingPlanIds = new Set(supportingPlans.map(item => item.id));
  const unlockAlreadyActive = Boolean(unlockFeature && plan?.has?.(unlockFeature));
  const lowestSupportingPrice = supportingPlans.length
    ? Math.min(...supportingPlans.map(item => Number(item.price)).filter(Number.isFinite))
    : null;
  const unlockFeatureLabel =
    unlockScreenConfig?.menuLabel || (unlockFeature ? SUBSCRIPTION_FEATURE_META[unlockFeature]?.label : null);
  const canResumeFromPlanCard = checkout.enabled && visiblePlans.some(
    item => item.active && !isFreePlan(item) && checkout.isPlanPending(item)
  );
  const showConsultation = shouldShowConsultationCard(visiblePlans);
  const initialLoading = !catalogLoaded && (!plan || plan.loading);

  const gridVariant = showConsultation
    ? 'consult'
    : visiblePlans.length >= 3
    ? 'multi'
    : visiblePlans.length === 2
    ? 'pair'
    : 'single';

  return (
    <div className="hs-page">
      {(error || plan?.error) && (
        <div className="hs-alert" role="alert">
          <div className="hs-alert-content">
            <AlertCircle size={18} aria-hidden="true" />
            <div>
              <strong>Không thể cập nhật đầy đủ thông tin gói</strong>
              {error && <p>{error}</p>}
              {plan?.error && <p>{plan.error}</p>}
            </div>
          </div>
          <button
            type="button"
            className="hs-btn hs-btn-secondary"
            onClick={handleRefresh}
            disabled={refreshing}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        </div>
      )}

      {initialLoading ? (
        <SubscriptionSkeleton />
      ) : (
        <>
          <HostPlanCheckout
            order={checkout.order}
            checking={checkout.checking}
            modalOpen={checkout.modalOpen}
            canResumeFromPlanCard={canResumeFromPlanCard}
            onResume={() => {
              const matched = catalog.find(item => checkout.isPlanPending(item)) || null;
              checkout.resumePending(matched);
            }}
            onDismiss={checkout.dismiss}
          />

          {unlockFeature && unlockFeatureLabel && (
            <section
              className={`hs-unlock-banner ${unlockAlreadyActive ? 'is-unlocked' : catalogLoaded && supportingPlans.length === 0 ? 'is-empty' : ''}`}
              role="status"
              aria-label="Thông tin mở khóa tính năng"
            >
              <div className="hs-unlock-banner-main">
                <span className="hs-unlock-banner-icon" aria-hidden="true">
                  {unlockAlreadyActive ? <CheckCircle2 size={18} /> : <Sparkles size={18} />}
                </span>
                <div className="hs-unlock-banner-copy">
                  <strong>
                    {unlockAlreadyActive
                      ? `Tính năng ${unlockFeatureLabel} đã sẵn sàng sử dụng`
                      : catalogLoaded && supportingPlans.length === 0
                      ? `Chưa có gói đang cung cấp nào hỗ trợ ${unlockFeatureLabel}`
                      : `Chọn gói để mở khóa ${unlockFeatureLabel}`}
                  </strong>
                  <p>
                    {unlockAlreadyActive
                      ? 'Quyền sử dụng hiện tại của bạn đã bao gồm tính năng này. Bạn có thể quay lại làm việc ngay.'
                      : catalogLoaded && supportingPlans.length === 0
                      ? 'Hiện danh mục gói đang cung cấp chưa có gói nào bật tiện ích này. Vui lòng liên hệ hỗ trợ để được tư vấn.'
                      : lowestSupportingPrice != null && lowestSupportingPrice > 0
                      ? `Các gói được đánh dấu nổi bật bên dưới hỗ trợ tính năng này (từ ${formatVndPrice(lowestSupportingPrice)}đ).`
                      : 'Các gói được đánh dấu nổi bật bên dưới hỗ trợ tính năng này.'}
                  </p>
                </div>
              </div>

              <div className="hs-unlock-banner-actions">
                {unlockAlreadyActive && unlockScreenConfig?.returnPath && unlockScreenConfig.returnPath !== '/host/plan' && (
                  <Link to={unlockScreenConfig.returnPath} className="hs-btn hs-btn-primary hs-btn-sm">
                    <span>Mở {unlockFeatureLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
                {!unlockAlreadyActive && catalogLoaded && supportingPlans.length === 0 && (
                  <Link to="/host/support" className="hs-btn hs-btn-secondary hs-btn-sm">
                    <span>Liên hệ hỗ trợ</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="hs-pending-close"
                  aria-label="Đóng gợi ý mở khóa tính năng"
                  title="Đóng"
                  onClick={dismissUnlockContext}
                >
                  <X size={15} aria-hidden="true" />
                </button>
              </div>
            </section>
          )}

          <section className="hs-plans-section" aria-labelledby="hs-plans-heading">
            <h1 id="hs-plans-heading" className="hs-section-title">Các gói dịch vụ</h1>

            {!catalogLoaded ? (
              <SubscriptionSkeleton />
            ) : visiblePlans.length > 0 ? (
              <div className={`hs-plans-grid hs-plans-grid--${gridVariant}`}>
                {visiblePlans.map(item => (
                  <SubscriptionPlanCard
                    key={item.id}
                    plan={item}
                    current={isPlanCurrentForAccess(item, plan?.access)}
                    onBuy={checkout.enabled ? checkout.openForPlan : undefined}
                    loadingPlanId={checkout.loadingPlanId}
                    hasPendingOrder={checkout.isPlanPending(item)}
                    highlightedFeatureLabel={
                      !unlockAlreadyActive && supportingPlanIds.has(item.id)
                        ? unlockFeatureLabel
                        : null
                    }
                  />
                ))}

                {showConsultation && (
                  <UpgradeConsultationCard activeFeatures={plan?.access?.features || []} />
                )}
              </div>
            ) : !error ? (
              <div className="hs-empty-state">
                <div className="hs-empty-icon" aria-hidden="true">
                  <Layers size={24} />
                </div>
                <h2>Chưa có gói dịch vụ nào</h2>
                <p>
                  Hiện hệ thống chưa công bố danh mục gói sử dụng. Bạn có thể làm mới dữ liệu hoặc liên hệ bộ phận hỗ trợ để được tư vấn trực tiếp.
                </p>
                <div className="hs-empty-actions">
                  <button
                    type="button"
                    className="hs-btn hs-btn-secondary"
                    onClick={handleRefresh}
                    disabled={refreshing}
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>Tải lại danh mục</span>
                  </button>
                  <Link to="/host/support" className="hs-btn hs-btn-primary">
                    Liên hệ hỗ trợ
                  </Link>
                </div>
              </div>
            ) : null}
          </section>

          <SubscriptionInfoNotice checkoutEnabled={checkout.enabled} />

          <PlanPaymentModal
            isOpen={checkout.modalOpen}
            selectedPlan={
              checkout.modalOrder
                ? catalog.find(item => item.name === checkout.modalOrder.planName) || checkout.selectedPlan
                : checkout.selectedPlan
            }
            order={checkout.modalOrder}
            pendingOtherOrder={checkout.pendingOtherOrder}
            checking={checkout.checking}
            creating={checkout.creating}
            manualChecking={checkout.manualChecking}
            checkFeedback={checkout.checkFeedback}
            error={checkout.error}
            onConfirmPay={checkout.confirmAndPay}
            onResumePendingOther={() => {
              const matched = catalog.find(item => checkout.isPlanPending(item)) || null;
              checkout.resumePending(matched);
            }}
            onCheckStatus={checkout.checkStatusNow}
            onRetryNewOrder={checkout.retryNewOrder}
            onFinishSuccess={checkout.finishSuccess}
            onClose={checkout.closeModal}
          />
        </>
      )}
    </div>
  );
}
