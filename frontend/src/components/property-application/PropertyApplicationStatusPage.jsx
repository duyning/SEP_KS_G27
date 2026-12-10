import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Clock3,
  FileSearch,
  Info,
  LoaderCircle,
  Plus,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { useHostPlan } from '../HostPlans.jsx';
import { hostApi } from '../../services/host.js';
import {
  extractFeedbackSummary,
  findApplicationById,
  formatApplicationCode,
  getApplicationStatusMeta,
  mergeApplicationRecord,
  normalizeApplicationStatus,
} from '../../services/application-status.js';
import ApplicationStatusBadge from './ApplicationStatusBadge.jsx';
import ApplicationReviewProgress from './ApplicationReviewProgress.jsx';
import ApplicationInformationCard from './ApplicationInformationCard.jsx';
import ApplicationActions from './ApplicationActions.jsx';
import ApplicationNextSteps from './ApplicationNextSteps.jsx';
import ApplicationSupportCard from './ApplicationSupportCard.jsx';
import ApplicationDetailDrawer from './ApplicationDetailDrawer.jsx';
import '../../styles/property-application-status.css';

const HERO_ICONS = {
  clock: Clock3,
  alert: AlertTriangle,
  check: CheckCircle2,
  x: XCircle,
  info: Info,
};

function ApplicationStatusSkeleton() {
  return (
    <div className="pas-root" role="status" aria-label="Đang tải thông tin hồ sơ đăng ký nhà trọ">
      <div className="pas-header-skeleton">
        <div className="pas-skel-line pas-shimmer w-35" />
        <div className="pas-skel-line pas-shimmer h-lg w-50" />
        <div className="pas-skel-line pas-shimmer w-60" />
      </div>
      <div className="pas-grid">
        <div className="pas-col-main">
          <div className="pas-card pas-skel-card">
            <div className="pas-skel-line pas-shimmer h-lg w-55" />
            <div className="pas-skel-line pas-shimmer w-85" />
            <div className="pas-skel-steps">
              <span className="pas-skel-step pas-shimmer" />
              <span className="pas-skel-step pas-shimmer" />
              <span className="pas-skel-step pas-shimmer" />
            </div>
          </div>
          <div className="pas-card pas-skel-card">
            <div className="pas-skel-line pas-shimmer w-35" />
            <div className="pas-skel-line pas-shimmer w-80" />
            <div className="pas-skel-line pas-shimmer w-65" />
          </div>
        </div>
        <div className="pas-col-side">
          <div className="pas-card pas-skel-card">
            <div className="pas-skel-line pas-shimmer w-60" />
            <div className="pas-skel-line pas-shimmer w-90" />
            <div className="pas-skel-line pas-shimmer w-85" />
          </div>
          <div className="pas-card pas-skel-card">
            <div className="pas-skel-line pas-shimmer w-50" />
            <div className="pas-skel-line pas-shimmer w-90" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default function PropertyApplicationStatusPage({
  initialApplication = null,
  requestedRegistrationId = null,
  onSelectApplication = null,
  onRegisterAnother = null,
}) {
  const [recordsState, setRecordsState] = useState({
    loading: !initialApplication,
    refreshing: false,
    records: null,
    error: '',
    unauthorized: false,
  });
  const [selectedId, setSelectedId] = useState(
    () => requestedRegistrationId ?? initialApplication?.registrationId ?? null
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [checkingNew, setCheckingNew] = useState(false);
  const hostPlan = useHostPlan();
  const propertyQuotaReached = hostPlan?.remaining('properties') === 0;
  const [registerAnotherError, setRegisterAnotherError] = useState('');
  const [revision, setRevision] = useState(0);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const nextId = requestedRegistrationId ?? initialApplication?.registrationId ?? null;
    if (nextId != null) setSelectedId(Number(nextId));
  }, [requestedRegistrationId, initialApplication?.registrationId]);

  // Refresh live status whenever the host returns to the tab (no polling interval loop)
  useEffect(() => {
    const onVisible = () => {
      if (document.visibilityState === 'visible') setRevision((v) => v + 1);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setRecordsState((prev) => ({
      ...prev,
      loading: prev.records === null && !initialApplication,
      refreshing: prev.records !== null || Boolean(initialApplication),
      error: '',
      unauthorized: false,
    }));

    hostApi
      .property(controller.signal)
      .then((data) => {
        if (controller.signal.aborted || !mountedRef.current) return;
        setRecordsState({
          loading: false,
          refreshing: false,
          records: Array.isArray(data?.records) ? data.records : [],
          error: '',
          unauthorized: false,
        });
      })
      .catch((err) => {
        if (controller.signal.aborted || !mountedRef.current) return;
        setRecordsState((prev) => ({
          ...prev,
          loading: false,
          refreshing: false,
          error: err.message || 'Không thể tải dữ liệu hồ sơ đăng ký nhà trọ.',
          unauthorized: err.status === 401 || err.status === 403,
        }));
      });

    return () => controller.abort();
  }, [revision, initialApplication]);

  const registrationRecords = useMemo(() => {
    const list = (recordsState.records || []).filter((item) => item?.registrationId != null);
    if (
      initialApplication?.registrationId != null &&
      !list.some((item) => Number(item.registrationId) === Number(initialApplication.registrationId))
    ) {
      return [initialApplication, ...list];
    }
    return list;
  }, [recordsState.records, initialApplication]);

  const activeRecord = useMemo(() => {
    const matchedFromList =
      selectedId != null ? findApplicationById(registrationRecords, selectedId) : null;

    if (selectedId != null) {
      if (matchedFromList) {
        const matchesInitial =
          initialApplication &&
          Number(initialApplication.registrationId) === Number(selectedId);
        return mergeApplicationRecord(matchesInitial ? initialApplication : null, matchedFromList);
      }
      if (
        initialApplication &&
        Number(initialApplication.registrationId) === Number(selectedId)
      ) {
        return initialApplication;
      }
      // Explicitly requested registrationId does not exist in this host's records
      if (recordsState.records !== null) return null;
      return null;
    }

    if (registrationRecords.length) {
      const pendingFirst = registrationRecords.find((item) =>
        ['PENDING', 'IN_REVIEW', 'NEEDS_SUPPLEMENT'].includes(normalizeApplicationStatus(item))
      );
      return pendingFirst || registrationRecords[0];
    }

    return initialApplication || null;
  }, [selectedId, registrationRecords, initialApplication, recordsState.records]);

  const handleSelectRecord = useCallback(
    (registrationId) => {
      setSelectedId(Number(registrationId));
      setRegisterAnotherError('');
      onSelectApplication?.(Number(registrationId));
    },
    [onSelectApplication]
  );

  const handleRegisterAnotherClick = useCallback(async () => {
    if (checkingNew || propertyQuotaReached) return;
    setCheckingNew(true);
    setRegisterAnotherError('');
    try {
      const eligibility = await hostApi.registrationEligibility();
      if (!mountedRef.current) return;
      if (eligibility?.canRegister) {
        onRegisterAnother?.();
      } else {
        setRegisterAnotherError(
          eligibility?.reason === 'PLAN_LIMIT'
            ? 'Đã đạt hạn mức nhà trọ của gói hiện tại.'
            : 'Tài khoản hiện chưa được phép gửi thêm hồ sơ đăng ký nhà trọ mới.'
        );
      }
    } catch (err) {
      if (!mountedRef.current) return;
      setRegisterAnotherError(
        err.message || 'Không thể kiểm tra điều kiện đăng ký nhà trọ mới lúc này. Vui lòng thử lại.'
      );
    } finally {
      if (mountedRef.current) setCheckingNew(false);
    }
  }, [checkingNew, onRegisterAnother, propertyQuotaReached]);

  if (recordsState.loading) {
    return <ApplicationStatusSkeleton />;
  }

  if (recordsState.unauthorized && !activeRecord) {
    return (
      <section className="pas-state-card" role="alert">
        <span className="pas-state-icon is-error" aria-hidden="true">
          <AlertCircle size={28} />
        </span>
        <h2>Không có quyền truy cập hồ sơ</h2>
        <p>Tài khoản của bạn không có quyền xem hồ sơ này hoặc phiên đăng nhập đã hết hạn.</p>
        <div className="pas-state-actions">
          <Link className="pas-btn pas-btn-primary" to="/host/property">
            Về Nhà trọ của tôi
          </Link>
        </div>
      </section>
    );
  }

  if (recordsState.error && !activeRecord) {
    return (
      <section className="pas-state-card" role="alert">
        <span className="pas-state-icon is-error" aria-hidden="true">
          <AlertCircle size={28} />
        </span>
        <h2>Không thể tải thông tin hồ sơ</h2>
        <p>{recordsState.error}</p>
        <div className="pas-state-actions">
          <MotionButton
            type="button"
            className="pas-btn pas-btn-primary"
            onClick={() => setRevision((v) => v + 1)}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </MotionButton>
          <Link className="pas-btn pas-btn-secondary" to="/host/property">
            Về Nhà trọ của tôi
          </Link>
        </div>
      </section>
    );
  }

  if (!activeRecord) {
    const requestedMissing = requestedRegistrationId != null;
    return (
      <section className="pas-state-card" role="status">
        <span className="pas-state-icon is-neutral" aria-hidden="true">
          <FileSearch size={28} />
        </span>
        <h2>
          {requestedMissing
            ? 'Không tìm thấy hồ sơ đăng ký này'
            : 'Bạn chưa có hồ sơ đăng ký nhà trọ nào'}
        </h2>
        <p>
          {requestedMissing
            ? 'Hồ sơ không tồn tại hoặc không thuộc quyền quản lý của tài khoản hiện tại.'
            : 'Hãy bắt đầu đăng ký nhà trọ để đội ngũ NestHub thẩm định và mở hiển thị tới người thuê.'}
        </p>
        <div className="pas-state-actions">
          {onRegisterAnother ? (
            <MotionButton
              type="button"
              className="pas-btn pas-btn-primary"
              onClick={handleRegisterAnotherClick}
              disabled={checkingNew || propertyQuotaReached}
            >
              <Plus size={16} aria-hidden="true" />
              <span>{propertyQuotaReached ? 'Đã đạt hạn mức nhà trọ' : 'Đăng ký nhà trọ'}</span>
            </MotionButton>
          ) : (
            <Link className="pas-btn pas-btn-primary" to="/host/property/new?mode=create">
              <Plus size={16} aria-hidden="true" />
              <span>Đăng ký nhà trọ</span>
            </Link>
          )}
          <Link className="pas-btn pas-btn-secondary" to="/host/property">
            Nhà trọ của tôi
          </Link>
        </div>
      </section>
    );
  }

  const meta = getApplicationStatusMeta(activeRecord);
  const status = normalizeApplicationStatus(activeRecord);
  const HeroIcon = HERO_ICONS[meta.icon] || Clock3;
  const feedback = extractFeedbackSummary(activeRecord);

  return (
    <div className="pas-root" data-status={status}>
      {/* BREADCRUMB */}
      <nav className="pas-breadcrumb" aria-label="Đường dẫn trang">
        <Link to="/host/property">Quản lý nhà trọ</Link>
        <ChevronRight size={14} aria-hidden="true" />
        {onRegisterAnother ? (
          <button
            type="button"
            className="pas-breadcrumb-link"
            onClick={handleRegisterAnotherClick}
            disabled={checkingNew || propertyQuotaReached}
          >
            {propertyQuotaReached ? 'Đã đạt hạn mức nhà trọ' : 'Đăng ký nhà trọ'}
          </button>
        ) : (
          <Link to="/host/property/new?mode=create">Đăng ký nhà trọ</Link>
        )}
        <ChevronRight size={14} aria-hidden="true" />
        <span aria-current="page">Theo dõi hồ sơ</span>
      </nav>

      {/* PAGE HEADER */}
      <header className="pas-page-header">
        <div className="pas-page-header-copy">
          <div className="pas-title-row">
            <h2>Hồ sơ đăng ký nhà trọ</h2>
            <ApplicationStatusBadge record={activeRecord} />
          </div>
          <p className="pas-page-subtitle">
            Theo dõi tiến trình xét duyệt hồ sơ đã gửi của bạn.
          </p>
        </div>

        <MotionButton
          type="button"
          className="pas-refresh-btn"
          disabled={recordsState.refreshing}
          onClick={() => setRevision((v) => v + 1)}
          title="Kiểm tra lại trạng thái mới nhất từ hệ thống"
        >
          <RefreshCw
            size={15}
            className={recordsState.refreshing ? 'spin' : undefined}
            aria-hidden="true"
          />
          <span>{recordsState.refreshing ? 'Đang cập nhật...' : 'Cập nhật trạng thái'}</span>
        </MotionButton>
      </header>

      {/* MULTI-APPLICATION SWITCHER (when host has multiple registrations) */}
      {registrationRecords.length > 1 && (
        <section className="pas-switcher" aria-label="Chọn hồ sơ đăng ký muốn theo dõi">
          <span className="pas-switcher-label">
            Hồ sơ đăng ký của bạn ({registrationRecords.length}):
          </span>
          <div className="pas-switcher-list" role="tablist">
            {registrationRecords.map((item) => {
              const isSelected = Number(item.registrationId) === Number(activeRecord.registrationId);
              const itemMeta = getApplicationStatusMeta(item);
              const code = formatApplicationCode(item.registrationId);
              return (
                <button
                  key={item.registrationId}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  className={`pas-switcher-chip${isSelected ? ' is-active' : ''}`}
                  onClick={() => handleSelectRecord(item.registrationId)}
                >
                  <span className={`pas-dot is-${itemMeta.tone}`} aria-hidden="true" />
                  <span className="pas-switcher-name">{item.name}</span>
                  {code && <span className="pas-switcher-code">{code}</span>}
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* INLINE SYNC WARNING (if background refresh failed while showing cached/initial record) */}
      {recordsState.error && (
        <div className="pas-inline-alert" role="alert">
          <AlertCircle size={16} aria-hidden="true" />
          <span>Không thể đồng bộ lại trạng thái mới nhất: {recordsState.error}</span>
          <button type="button" onClick={() => setRevision((v) => v + 1)}>
            Thử lại
          </button>
        </div>
      )}

      {/* 2-COLUMN DASHBOARD (70% LEFT / 30% RIGHT) */}
      <div className="pas-grid">
        <div className="pas-col-main">
          {/* STATUS & PROGRESS HERO CARD */}
          <section className="pas-card pas-status-card" role="status" aria-live="polite">
            <div className="pas-status-hero">
              <span className={`pas-hero-icon is-${meta.tone}`} aria-hidden="true">
                <HeroIcon size={26} />
              </span>
              <div className="pas-hero-copy">
                <h3>{meta.headline}</h3>
                <p>{meta.describe(activeRecord.name)}</p>
              </div>
            </div>

            {feedback.hasFeedback && (
              <aside
                className={`pas-feedback-box is-${status === 'REJECTED' ? 'error' : 'warning'}`}
                aria-label="Phản hồi từ nhân viên thẩm định"
              >
                <AlertTriangle size={18} aria-hidden="true" />
                <div className="pas-feedback-body">
                  <strong>
                    {status === 'REJECTED'
                      ? 'Lý do từ chối từ nhân viên NestHub'
                      : 'Nội dung nhân viên NestHub yêu cầu bổ sung'}
                  </strong>
                  {feedback.generalNote && <p>{feedback.generalNote}</p>}
                  {Boolean(feedback.inlineItems.length) && (
                    <ul>
                      {feedback.inlineItems.map((item) => (
                        <li key={item.key}>{item.note}</li>
                      ))}
                    </ul>
                  )}
                  {Boolean(feedback.photoItems.length) && (
                    <ul>
                      {feedback.photoItems.map((item) => (
                        <li key={item.key}>
                          <strong>{item.label}:</strong> {item.note}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </aside>
            )}

            <ApplicationReviewProgress record={activeRecord} />
          </section>

          {/* APPLICATION INFORMATION PANEL */}
          <ApplicationInformationCard record={activeRecord} />

          {/* PRIMARY & SECONDARY ACTIONS */}
          <ApplicationActions
            record={activeRecord}
            loadingDetail={recordsState.refreshing && !activeRecord.address && !activeRecord.documents}
            onViewDetail={() => setDrawerOpen(true)}
          />
        </div>

        <aside className="pas-col-side" aria-label="Hướng dẫn và hỗ trợ">
          <ApplicationNextSteps />
          <ApplicationSupportCard />

          {onRegisterAnother && (
            <div className="pas-register-another-wrap">
              <button
                type="button"
                className="pas-register-another-btn"
                disabled={checkingNew || propertyQuotaReached}
                onClick={handleRegisterAnotherClick}
              >
                {checkingNew ? (
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                ) : (
                  <Plus size={16} aria-hidden="true" />
                )}
                <span>{propertyQuotaReached ? 'Đã đạt hạn mức nhà trọ' : 'Đăng ký nhà trọ khác'}</span>
              </button>
              {registerAnotherError && (
                <p className="pas-register-another-error" role="alert">
                  {registerAnotherError}
                </p>
              )}
            </div>
          )}
        </aside>
      </div>

      {/* READ-ONLY DETAIL DRAWER */}
      <ApplicationDetailDrawer
        open={drawerOpen}
        record={activeRecord}
        loading={recordsState.refreshing && !activeRecord.documents}
        onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
