/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «MotionUI.jsx», «ApplicationActions.jsx», «ApplicationDetailDrawer.jsx», «ApplicationInformationCard.jsx», «ApplicationNextSteps.jsx», «ApplicationReviewProgress.jsx».
 * Được tham chiếu từ «RegistrationWizard.jsx», «HostPropertyCreatePage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationStatusSkeleton», «PropertyApplicationStatusPage», «onVisible», «registrationRecords», «activeRecord», «handleSelectRecord», «handleRegisterAnotherClick».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyApplicationStatusPage.jsx · F00374 · docs/modules/M05.md. Các thao tác có thể đi qua A00271.
 */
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

/* Trả về cây giao diện cho React render. */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «nextId != null», «controller.signal.aborted || !mountedRef.current», «Array.isArray(data?.records)».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [requestedRegistrationId, initialApplication?.registrationId]», «useEffect [revision, initialApplication]».
 * Điểm gọi chính gồm «useState», «useHostPlan», «hostPlan.remaining», «useRef», «Number», «document.addEventListener».
 * Các lời gọi cập nhật gồm «setSelectedId», «setRecordsState», «setRegisterAnotherError», «setCheckingNew».
 * Xử lý lỗi qua «err».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyApplicationStatusPage({
  initialApplication = null,
  requestedRegistrationId = null,
  onSelectApplication = null,
  onRegisterAnother = null,
}) {
  /* Trạng thái «recordsState» được cập nhật qua «setRecordsState» trong «PropertyApplicationStatusPage». */
  const [recordsState, setRecordsState] = useState({
    loading: !initialApplication,
    refreshing: false,
    records: null,
    error: '',
    unauthorized: false,
  });
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId» trong «PropertyApplicationStatusPage». */
  const [selectedId, setSelectedId] = useState(
    () => requestedRegistrationId ?? initialApplication?.registrationId ?? null
  );
  /* Trạng thái «drawerOpen» được cập nhật qua «setDrawerOpen». */
  const [drawerOpen, setDrawerOpen] = useState(false);
  /* Trạng thái «checkingNew» được cập nhật qua «setCheckingNew» trong «PropertyApplicationStatusPage». */
  const [checkingNew, setCheckingNew] = useState(false);
  const hostPlan = useHostPlan();
  const propertyQuotaReached = hostPlan?.remaining('properties') === 0;
  /* Trạng thái «registerAnotherError» được cập nhật qua «setRegisterAnotherError» trong «PropertyApplicationStatusPage». */
  const [registerAnotherError, setRegisterAnotherError] = useState('');
  /* Trạng thái «revision» được cập nhật qua «setRevision». K01780 · Nơi đặt lại gồm onVisible. */
  const [revision, setRevision] = useState(0);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  /* Hiệu ứng liên quan đến «setSelectedId», «Number» khi phụ thuộc thay đổi, gồm «requestedRegistrationId», «initialApplication.registrationId». */
  useEffect(() => {
    const nextId = requestedRegistrationId ?? initialApplication?.registrationId ?? null;
    if (nextId != null) setSelectedId(Number(nextId));
  }, [requestedRegistrationId, initialApplication?.registrationId]);

  // Refresh live status whenever the host returns to the tab (no polling interval loop)
  /* Hiệu ứng liên quan đến «setRevision», «document.addEventListener», «document.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01784 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «document.visibilityState === 'visible'».
     * Các lời gọi cập nhật gồm «setRevision».
     */
    const onVisible = () => {
      if (document.visibilityState === 'visible') setRevision((v) => v + 1);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, []);

  /* Hiệu ứng liên quan đến «setRecordsState», «Boolean», «catch» khi phụ thuộc thay đổi, gồm «revision», «initialApplication». Hàm trả về phụ trách dọn dẹp. K01785 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Tính lại «registrationRecords» khi phụ thuộc thay đổi, gồm «recordsState.records», «initialApplication». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Điểm gọi chính gồm «filter», «list.some», «Number».
   */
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

  /* Tính lại «activeRecord» khi phụ thuộc thay đổi, gồm «selectedId», «registrationRecords», «initialApplication», «recordsState.records». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «selectedId != null», «matchedFromList», «matchesInitial».
   * Điểm gọi chính gồm «findApplicationById», «Number», «mergeApplicationRecord», «registrationRecords.find», «includes», «normalizeApplicationStatus».
   */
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

  /* Giữ tham chiếu hàm «handleSelectRecord» khi phụ thuộc thay đổi, gồm «onSelectApplication». */
  /*
   * Điểm gọi chính gồm «Number», «onSelectApplication».
   * Nhận «registrationId» từ bên gọi.
   * Các lời gọi cập nhật gồm «setSelectedId», «setRegisterAnotherError».
   */
  const handleSelectRecord = useCallback(
    (registrationId) => {
      setSelectedId(Number(registrationId));
      setRegisterAnotherError('');
      onSelectApplication?.(Number(registrationId));
    },
    [onSelectApplication]
  );

  /* Giữ tham chiếu hàm «handleRegisterAnotherClick» khi phụ thuộc thay đổi, gồm «checkingNew», «onRegisterAnother», «propertyQuotaReached». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «checkingNew || propertyQuotaReached», «!mountedRef.current», «eligibility?.canRegister».
   * Điểm gọi chính gồm «hostApi.registrationEligibility», «onRegisterAnother».
   * Các lời gọi cập nhật gồm «setCheckingNew», «setRegisterAnotherError».
   * Xử lý lỗi qua «err».
   */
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
          <Link className="pas-btn pas-btn-primary" /* «Về Nhà trọ của tôi» · Đích «/host/property». E01956. */ to="/host/property">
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
            /* cập nhật qua setRevision. E01957. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((v) => v + 1)}
          >
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </MotionButton>
          <Link className="pas-btn pas-btn-secondary" /* «Về Nhà trọ của tôi» · Đích «/host/property». E01958. */ to="/host/property">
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
              /* khóa khi checkingNew || propertyQuotaReached · hiển thị phụ thuộc nhánh của onRegisterAnother · xét checkingNew || propertyQuotaReached · có thể gọi GET /api/host/property-registrations/eligibility · cập nhật qua setCheckingNew, setRegisterAnotherError. E01959 → H01585. Tra nơi truyền E02018, E02735. Đích có thể có A00271. */ onClick={handleRegisterAnotherClick}
              disabled={checkingNew || propertyQuotaReached}
            >
              <Plus size={16} aria-hidden="true" />
              <span>{propertyQuotaReached ? 'Đã đạt hạn mức nhà trọ' : 'Đăng ký nhà trọ'}</span>
            </MotionButton>
          ) : (
            <Link className="pas-btn pas-btn-primary" /* Đích «/host/property/new?mode=create» · hiển thị phụ thuộc nhánh của onRegisterAnother. E01960. */ to="/host/property/new?mode=create">
              <Plus size={16} aria-hidden="true" />
              <span>Đăng ký nhà trọ</span>
            </Link>
          )}
          <Link className="pas-btn pas-btn-secondary" /* «Nhà trọ của tôi» · Đích «/host/property». E01961. */ to="/host/property">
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
        <Link /* «Quản lý nhà trọ» · Đích «/host/property». E01962. */ to="/host/property">Quản lý nhà trọ</Link>
        <ChevronRight size={14} aria-hidden="true" />
        {onRegisterAnother ? (
          <button
            type="button"
            className="pas-breadcrumb-link"
            /* khóa khi checkingNew || propertyQuotaReached · hiển thị phụ thuộc nhánh của onRegisterAnother · xét checkingNew || propertyQuotaReached · có thể gọi GET /api/host/property-registrations/eligibility · cập nhật qua setCheckingNew, setRegisterAnotherError. E01963 → H01585. Tra nơi truyền E02018, E02735. Đích có thể có A00271. */ onClick={handleRegisterAnotherClick}
            disabled={checkingNew || propertyQuotaReached}
          >
            {propertyQuotaReached ? 'Đã đạt hạn mức nhà trọ' : 'Đăng ký nhà trọ'}
          </button>
        ) : (
          <Link /* «Đăng ký nhà trọ» · Đích «/host/property/new?mode=create» · hiển thị phụ thuộc nhánh của onRegisterAnother. E01964. */ to="/host/property/new?mode=create">Đăng ký nhà trọ</Link>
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
          /* «Kiểm tra lại trạng thái mới nhất từ hệ thống» · khóa khi recordsState.refreshing · cập nhật qua setRevision. E01965. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((v) => v + 1)}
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
                  /* hiển thị phụ thuộc registrationRecords.length > 1 · cập nhật qua setSelectedId, setRegisterAnotherError. E01966 → H01584. Tra nơi truyền E02734. */ onClick={() => handleSelectRecord(item.registrationId)}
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
          <button type="button" /* «Thử lại» · hiển thị phụ thuộc recordsState.error · cập nhật qua setRevision. E01967. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRevision((v) => v + 1)}>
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
            /* cập nhật qua setDrawerOpen. E01968. Setter cục bộ, xem effect khi giá trị đổi. */ onViewDetail={() => setDrawerOpen(true)}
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
                /* khóa khi checkingNew || propertyQuotaReached · hiển thị phụ thuộc onRegisterAnother · xét checkingNew || propertyQuotaReached · có thể gọi GET /api/host/property-registrations/eligibility · cập nhật qua setCheckingNew, setRegisterAnotherError. E01969 → H01585. Tra nơi truyền E02018, E02735. Đích có thể có A00271. */ onClick={handleRegisterAnotherClick}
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
        /* cập nhật qua setDrawerOpen. E01970. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDrawerOpen(false)}
      />
    </div>
  );
}
