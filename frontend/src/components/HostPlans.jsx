/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «FeatureUpgradeGate.jsx», «HostPlanCheckout.jsx», «PlanPaymentModal.jsx», «SubscriptionInfoNotice.jsx», «SubscriptionPlanCard.jsx», «SubscriptionSkeleton.jsx», «UpgradeConsultationCard.jsx».
 * Được tham chiếu từ «HostPlanCard.jsx», «MultiFloorRoomSetup.jsx», «RoomDepositTools.jsx», «RoomTypeCreateModal.jsx», «SepaySettings.jsx», «AssignPlanDrawer.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «catalog», «overview», «mine», «list», «save», «hosts», «status».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPlans.jsx · F00193 · docs/modules/M07.md. Mở qua /host/plan. ROOM_HOST, ADMIN. Các thao tác có thể đi qua A00148.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AlertCircle, ArrowRight, CheckCircle2, Layers, RefreshCw, Sparkles, X } from 'lucide-react';
import { request } from '../services/auth.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useViewingUpdates } from '../hooks/useViewingUpdates.js';
import useRealtime from '../hooks/useRealtime.js';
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
  /* Đường dẫn gửi yêu cầu gồm «GET /api/host/plans → HostPlanController.catalog». H00605 · A00148. */
  catalog: () => request('/plans', { basePath: '/api/host' }),
  /* Đường dẫn gửi yêu cầu gồm «GET /api/admin/host-plans/overview → HostPlanController.overview». H00606 được tham chiếu từ AdminHostPlansPage · A00150. */
  overview: () => request('/host-plans/overview', { basePath: '/api/admin' }),
  /* Đường dẫn gửi yêu cầu gồm «GET /api/host/plan → HostPlanController.mine». H00607 được tham chiếu từ HostPlanProvider · A00149. */
  mine: () => request('/plan', { basePath: '/api/host' }),
  /* Đường dẫn gửi yêu cầu gồm «GET /api/admin/host-plans → HostPlanController.list». H00608 được tham chiếu từ AdminHostPlansPage · A00151. */
  list: () => request('/host-plans', { basePath: '/api/admin' }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «id».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * Điểm gọi chính gồm «request».
   * H00609 được tham chiếu từ handleSavePlan, handleConfirmToggle.
   */
  save: (id, body) =>
    request('/host-plans' + (id ? `/${id}` : ''), {
      basePath: '/api/admin',
      method: id ? 'PUT' : 'POST',
      body,
    }),
  /*
   * Điểm gọi chính gồm «request», «encodeURIComponent».
   * Nhận «q» từ bên gọi.
   */
  hosts: q => request('/host-plan-hosts?q=' + encodeURIComponent(q), { basePath: '/api/admin' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/admin/hosts/{id}/plan → HostPlanController.status».
   * Nhận «id» · định danh từ bên gọi.
   * H00611 · A00155.
   */
  status: id => request(`/hosts/${id}/plan`, { basePath: '/api/admin' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/admin/hosts/{id}/plan → HostPlanController.grant».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H00612 được tham chiếu từ handleConfirmGrant.
   */
  grant: (id, body) =>
    request(`/hosts/${id}/plan`, { basePath: '/api/admin', method: 'POST', body }),
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/admin/hosts/{id}/plan → HostPlanController.revoke».
   * Nhận «id» · định danh từ bên gọi.
   * H00613 được tham chiếu từ handleConfirmRevoke · A00157.
   */
  revoke: id => request(`/hosts/${id}/plan`, { basePath: '/api/admin', method: 'DELETE' }),
};

const Context = createContext(null);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «version === requestVersion.current».
 * Nhận «{ children }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useEffect [load]».
 * Điểm gọi chính gồm «useAuth», «useState», «useRef», «planApi.mine», «load», «window.addEventListener».
 * Các lời gọi cập nhật gồm «setState».
 * Xử lý lỗi qua «e».
 * Trả về cây giao diện cho React render.
 */
export function HostPlanProvider({ children }) {
  const { user } = useAuth();
  /* Trạng thái «state» được cập nhật qua «setState» trong «HostPlanProvider». */
  const [state, setState] = useState({ loading: true, access: null, error: '' });
  /* Giữ «requestVersion» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestVersion = useRef(0);
  /* Giữ tham chiếu hàm «load» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «version === requestVersion.current».
   * Điểm gọi chính gồm «planApi.mine».
   * Các lời gọi cập nhật gồm «setState».
   * Xử lý lỗi qua «e».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «HostPlanProvider».
   * K00458 · Đường gọi có thể tới A00149.
   */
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
  /* Hiệu ứng liên quan đến «load», «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «load». Hàm trả về phụ trách dọn dẹp. K00459 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    load();
    window.addEventListener('focus', load);
    return () => {
      ++requestVersion.current;
      window.removeEventListener('focus', load);
    };
  }, [load]);
  useViewingUpdates(user?.userId, load,['host.plan.*']);
  useRealtime(load,{types:['host.plan.catalog.changed'],scopes:['public'],enabled:user?.role==='ROOM_HOST',foreground:false});
  return (
    <Context.Provider
      value={{
        ...state,
        reload: load,
        /*
         * Điểm gọi chính gồm «remainingHostQuota».
         * Nhận «resource» từ bên gọi.
         */
        remaining: resource => remainingHostQuota(state.access, resource),
        /*
         * Điểm gọi chính gồm «hasHostPlanFeature».
         * Nhận «feature» từ bên gọi.
         */
        has: feature => hasHostPlanFeature(state.access, feature),
      }}
    >
      {children}
    </Context.Provider>
  );
}

/*
 * Điểm gọi chính gồm «useContext».
 * Điểm gọi trong mã gồm «HostFeatureGate», «HostPlanPage».
 * H00618 được tham chiếu từ HostFeatureGate, HostPlanPage.
 */
export const useHostPlan = () => useContext(Context);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!plan», «plan.loading», «plan.error».
 * Nhận «{ feature, path = '', children }» từ bên gọi.
 * Điểm gọi chính gồm «useHostPlan», «plan.has», «resolveFeatureGateConfig».
 * Trả về cây giao diện cho React render.
 */
export function HostFeatureGate({ feature, path = '', children }) {
  const plan = useHostPlan();
  if (!plan) return null;
  if (plan.loading) return <FeatureGateSkeleton />;
  if (plan.error) return <FeatureGateError error={plan.error} /* onRetry của FeatureGateError chuyển tới plan.reload. E00371. */ onRetry={plan.reload} />;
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «feature».
 * Nhận «{ path, children }» từ bên gọi.
 * Điểm gọi chính gồm «hostFeatureForPath».
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Object.hasOwn(SUBSCRIPTION_FEATURE_META, rawUnlock)», «biểu thức tại chỗ», «unlockFeature».
 * Hook và phụ thuộc trực tiếp gồm «useCallback [setSearchParams]», «useCallback []», «useEffect [loadCatalog]».
 * Điểm gọi chính gồm «useHostPlan», «useAuth», «useSearchParams», «useState», «useRef», «searchParams.get».
 * Các lời gọi cập nhật gồm «setSearchParams», «setCatalog», «setError», «setCatalogLoaded», «setRefreshing».
 * Trả về cây giao diện cho React render.
 */
export function HostPlanPage() {
  const plan = useHostPlan();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  /* Trạng thái «catalog» được cập nhật qua «setCatalog» trong «HostPlanPage». */
  const [catalog, setCatalog] = useState([]);
  /* Trạng thái «catalogLoaded» được cập nhật qua «setCatalogLoaded» trong «HostPlanPage». */
  const [catalogLoaded, setCatalogLoaded] = useState(false);
  /* Trạng thái «error» được cập nhật qua «setError» trong «HostPlanPage». */
  const [error, setError] = useState('');
  /* Trạng thái «refreshing» được cập nhật qua «setRefreshing» trong «HostPlanPage». K00470 · Ban đầu false. true là đang làm mới, false là đã ra khỏi lượt làm mới. */
  const [refreshing, setRefreshing] = useState(false);
  /* Giữ «inFlightRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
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

  /* Giữ tham chiếu hàm «dismissUnlockContext» khi phụ thuộc thay đổi, gồm «setSearchParams». */
  /*
   * Điểm gọi chính gồm «next.delete».
   * Các lời gọi cập nhật gồm «setSearchParams».
   */
  const dismissUnlockContext = useCallback(() => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous);
      next.delete('unlock');
      next.delete('from');
      return next;
    }, { replace: true });
  }, [setSearchParams]);

  /* Giữ tham chiếu hàm «loadCatalog» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rows)».
   * Điểm gọi chính gồm «catch», «then», «planApi.catalog».
   * Các lời gọi cập nhật gồm «setCatalog», «setError», «setCatalogLoaded».
   * Điểm gọi trong mã gồm «HostPlanPage», «onFocus», «handleRefresh».
   */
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

  /* Hiệu ứng liên quan đến «loadCatalog», «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «loadCatalog». Hàm trả về phụ trách dọn dẹp. K00475 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    loadCatalog();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!inFlightRef.current».
     * Điểm gọi chính gồm «loadCatalog».
     */
    const onFocus = () => {
      if (!inFlightRef.current) loadCatalog();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('focus', onFocus);
    };
  }, [loadCatalog]);
  useRealtime(()=>{if(!inFlightRef.current)loadCatalog();},{types:['host.plan.catalog.changed']});

  /* Giữ tham chiếu hàm «handleRefresh» khi phụ thuộc thay đổi, gồm «loadCatalog», «plan». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «inFlightRef.current».
   * Điểm gọi chính gồm «Promise.allSettled», «loadCatalog», «plan.reload».
   * Các lời gọi cập nhật gồm «setRefreshing».
   */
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
            /* khóa khi refreshing · hiển thị phụ thuộc error || plan?.error · xét inFlightRef.current · có thể gọi GET /api/host/plans · cập nhật qua setRefreshing. E00372 → H00625. Đích có thể có A00148. */ onClick={handleRefresh}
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
            /* hiển thị phụ thuộc nhánh của initialLoading. E00373. */ onResume={() => {
              const matched = catalog.find(item => checkout.isPlanPending(item)) || null;
              checkout.resumePending(matched);
            }}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00374. */ onDismiss={checkout.dismiss}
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
                  <Link /* Đích theo to · hiển thị phụ thuộc biểu thức tại chỗ. E00375. */ to={unlockScreenConfig.returnPath} className="hs-btn hs-btn-primary hs-btn-sm">
                    <span>Mở {unlockFeatureLabel}</span>
                    <ArrowRight size={14} aria-hidden="true" />
                  </Link>
                )}
                {!unlockAlreadyActive && catalogLoaded && supportingPlans.length === 0 && (
                  <Link /* Đích «/host/support» · hiển thị phụ thuộc !unlockAlreadyActive && catalogLoaded && supportingPlans.length === 0. E00376. */ to="/host/support" className="hs-btn hs-btn-secondary hs-btn-sm">
                    <span>Liên hệ hỗ trợ</span>
                  </Link>
                )}
                <button
                  type="button"
                  className="hs-pending-close"
                  aria-label="Đóng gợi ý mở khóa tính năng"
                  title="Đóng"
                  /* «Đóng gợi ý mở khóa tính năng» · hiển thị phụ thuộc unlockFeature && unlockFeatureLabel · cập nhật qua setSearchParams. E00377 → H00622. */ onClick={dismissUnlockContext}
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
                    /* hiển thị phụ thuộc nhánh của visiblePlans.length > 0. E00378. */ onBuy={checkout.enabled ? checkout.openForPlan : undefined}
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
                    /* khóa khi refreshing · hiển thị phụ thuộc nhánh của !error · xét inFlightRef.current · có thể gọi GET /api/host/plans · cập nhật qua setRefreshing. E00379 → H00625. Đích có thể có A00148. */ onClick={handleRefresh}
                    disabled={refreshing}
                  >
                    <RefreshCw size={15} aria-hidden="true" />
                    <span>Tải lại danh mục</span>
                  </button>
                  <Link /* «Liên hệ hỗ trợ» · Đích «/host/support» · hiển thị phụ thuộc nhánh của !error. E00380. */ to="/host/support" className="hs-btn hs-btn-primary">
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
            networkWarning={checkout.networkWarning}
            error={checkout.error}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00381. */ onConfirmPay={checkout.confirmAndPay}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00382. */ onResumePendingOther={() => {
              const matched = catalog.find(item => checkout.isPlanPending(item)) || null;
              checkout.resumePending(matched);
            }}
            onVerifyExpiry={checkout.verifyStatusOnce}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00384. */ onRetryNewOrder={checkout.retryNewOrder}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00385. */ onFinishSuccess={checkout.finishSuccess}
            /* hiển thị phụ thuộc nhánh của initialLoading. E00386. */ onClose={checkout.closeModal}
          />
        </>
      )}
    </div>
  );
}
