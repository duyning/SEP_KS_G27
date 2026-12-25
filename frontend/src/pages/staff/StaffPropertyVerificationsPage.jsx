/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Màn hình hoặc route cho vận hành · nhà trọ.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «StaffUI.jsx», «MotionUI.jsx», «AuthContext.jsx», «staff-verifications.js», «ui-clock.js», «staff-verifications-refinement.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «VerificationQueueRow», «StaffPropertyVerificationsPage», «selectStatus», «metrics», «rows».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffPropertyVerificationsPage.jsx · F00531 · docs/modules/M05.md. Mở qua /staff/verifications, /admin/verifications. STAFF, ADMIN, ADMIN.
 */
import {subscribeUiClock,stopUiClock} from '../../services/ui-clock.js';
import Link from '../../components/OperationsLink.jsx';
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, useIsPresent } from 'motion/react';
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import { useMotionTokens, useShouldReduceMotion, useTempoTransition } from '@animate-ui/react/utils/motion';
import {
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock3,
  FilePenLine,
  FileText,
  FolderKanban,
  MapPin,
  Phone,
  RefreshCw,
  RotateCcw,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { AnimatePresence, MotionButton } from '../../components/motion/MotionUI.jsx';
import { StaffLoadState, StaffStatus, StaffThumbnail, staffDate, useStaffLoad } from '../../components/StaffUI.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  VERIFICATION_STATUS_TABS,
  classifyVerificationRecord,
  computeVerificationMetrics,
  filterAndSortVerifications,
  getVerificationRowActions,
  getVerificationWait,
} from '../../services/staff-verifications.js';
import '../../styles/staff-verifications-refinement.css';

const PAGE_SIZE = 8;
const VALID_STATUS_VALUES = new Set(VERIFICATION_STATUS_TABS.map(tab => tab.value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reduce», «meta.allDocsUploaded», «meta.docsComplete».
 * Nhận «{ item, now, reflowSpring, fadeTransition, reduce }» từ bên gọi.
 * Điểm gọi chính gồm «useIsPresent», «classifyVerificationRecord», «getVerificationRowActions», «getVerificationWait», «item.status.toLowerCase», «staffDate».
 * Trả về cây giao diện cho React render.
 */
function VerificationQueueRow({ item, now, reflowSpring, fadeTransition, reduce }) {
  const present = useIsPresent();
  const meta = classifyVerificationRecord(item);
  const actions = getVerificationRowActions(item);
  const wait = getVerificationWait(item, now);
  const contactName = item.managerName || item.ownerName || 'Chưa cập nhật';
  const contactPhone = item.contactPhone || item.ownerPhone || 'Chưa có SĐT';

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, transform: reduce ? 'none' : 'scale(0.985)' }}
      animate={{ opacity: 1, transform: 'none', transition: fadeTransition }}
      exit={{ opacity: 0, transform: reduce ? 'none' : 'scale(0.985)', transition: fadeTransition }}
      transition={{ layout: reflowSpring }}
      inert={!present || undefined}
      className={`sv-queue-row status-${item.status.toLowerCase()}`}
      data-slot="verification-row"
    >
      <div className="sv-col sv-col-property" data-label="Hồ sơ nhà trọ">
        <div className="sv-property-media">
          <StaffThumbnail registrationId={item.registrationId} fileId={item.coverId} name={item.name} />
        </div>
        <div className="sv-property-body">
          <div className="sv-record-badges">
            <span className={`sv-kind-chip tone-${meta.submissionTone}`}>
              {meta.isResubmitted && <Sparkles size={11} />}
              {meta.submissionLabel}
            </span>
            {item.reverificationRequired && <span className="sv-kind-chip tone-orange">Tái xác minh</span>}
            {item.propertyType && <span className="sv-type-chip">{item.propertyType}</span>}
          </div>
          <Link className="sv-property-title" /* Đích theo to. E03581. */ to={`/staff/verifications/detail?id=${item.registrationId}`}>
            {item.name || 'Nhà trọ chưa đặt tên'}
          </Link>
          <p className="sv-property-addr">
            <MapPin size={13} />
            <span>{item.address || 'Chưa cập nhật địa chỉ cụ thể'}</span>
          </p>
        </div>
      </div>

      <div className="sv-col sv-col-evidence" data-label="Chứng từ & Phân công">
        <div className={`sv-doc-pill ${meta.allDocsUploaded ? 'complete' : 'incomplete'}`}>
          <FileText size={13} />
          <span>{meta.docsUploaded}/3 tài liệu pháp lý</span>
        </div>
        <span className="sv-evidence-sub">
          {meta.allDocsUploaded
            ? 'Đủ GPKD · CCCD · PCCC'
            : meta.docsComplete
              ? 'Có GPKD & CCCD · Chưa có PCCC'
              : 'Thiếu giấy tờ bắt buộc'}
        </span>
        {typeof item.photoCount === 'number' && (
          <span className="sv-evidence-meta">
            {item.photoCount} ảnh thực tế
            {item.assignedStaffName ? ` · Phụ trách: ${item.assignedStaffName}` : ''}
          </span>
        )}
        {typeof item.photoCount !== 'number' && item.assignedStaffName && (
          <span className="sv-evidence-meta">
            <UserCheck size={12} /> Phụ trách: {item.assignedStaffName}
          </span>
        )}
      </div>

      <div className="sv-col sv-col-owner" data-label="Chủ trọ / Liên hệ">
        <strong className="sv-owner-name">{contactName}</strong>
        <span className="sv-owner-phone">
          <Phone size={12} />
          {contactPhone}
        </span>
        {item.ownerEmail && <small className="sv-owner-email">{item.ownerEmail}</small>}
      </div>

      <div className="sv-col sv-col-status" data-label="Trạng thái & Tiến độ">
        <div className="sv-status-stack">
          <StaffStatus status={item.status} />
          <span className="sv-status-time">
            {item.status === 'PENDING'
              ? `${meta.isResubmitted ? 'Gửi lại:' : 'Nộp:'} ${staffDate(item.submittedAt || item.createdAt)}`
              : item.reviewedAt
                ? `Cập nhật: ${staffDate(item.reviewedAt)}`
                : `Nộp: ${staffDate(item.createdAt)}`}
          </span>
          {wait.overdue && (
            <span className="sv-wait-warning" title="Hồ sơ đang chờ duyệt quá 48 giờ kể từ lần gửi gần nhất">
              <Clock3 size={13} aria-hidden="true" /> Chờ duyệt quá 48 giờ · {wait.label}
            </span>
          )}
          {item.reviewerName && item.status !== 'PENDING' && (
            <small className="sv-reviewer-by">Xử lý bởi {item.reviewerName}</small>
          )}
        </div>
        {meta.reasonPreview && ['NEEDS_SUPPLEMENT', 'REJECTED'].includes(item.status) && (
          <p className={`sv-inline-reason ${item.status.toLowerCase()}`} title={item.reasonNote}>
            {meta.reasonPreview}
          </p>
        )}
      </div>

      <div className="sv-col sv-col-actions" data-label="Hành động">
        <div className="sv-action-group">
          <Link className="sv-row-btn primary" /* Đích theo to. E03582. */ to={actions.primary.to}>
            <ClipboardCheck size={15} />
            <span>Thẩm định ngay</span>
          </Link>
        </div>
      </div>
    </motion.article>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «VALID_STATUS_VALUES.has(initialStatusParam)», «state.loading || state.error», «metrics.counts.PENDING > 0».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useMemo [state.data]», «useMemo [state.data, status]».
 * Điểm gọi chính gồm «useAuth», «useStaffLoad», «useSearchParams», «searchParams.get», «VALID_STATUS_VALUES.has», «useState».
 * Các lời gọi cập nhật gồm «setNow».
 * Trả về cây giao diện cho React render.
 */
export default function StaffPropertyVerificationsPage() {
  const { user } = useAuth();
  const state = useStaffLoad('verifications');
  const [searchParams, setSearchParams] = useSearchParams();
  const initialStatusParam = searchParams.get('status');
  const status = VALID_STATUS_VALUES.has(initialStatusParam) ? initialStatusParam : 'PENDING';

  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K03245 · Nơi đặt lại gồm selectStatus. */
  const [page, setPage] = useState(1);

  /* Trạng thái «now» được cập nhật qua «setNow» trong «StaffPropertyVerificationsPage». */
  const [now, setNow] = useState(Date.now);
  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNow», «Date.now» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const timer = subscribeUiClock(() => setNow(Date.now()), 60_000);
    return () => stopUiClock(timer);
  }, []);

  const reduce = useShouldReduceMotion();
  const tokens = useMotionTokens();
  const reflowSpring = useTempoTransition(tokens.spring.reflow);
  const fadeTransition = useTempoTransition(tokens.transition.fade);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!nextValue || !VALID_STATUS_VALUES.has(nextValue)», «nextValue === 'PENDING'».
   * Nhận «nextValue» từ bên gọi.
   * Điểm gọi chính gồm «VALID_STATUS_VALUES.has», «nextParams.delete», «nextParams.set».
   * Các lời gọi cập nhật gồm «setSearchParams», «setPage».
   * H02574 nhận thao tác từ E03584, E03585.
   */
  const selectStatus = nextValue => {
    if (!nextValue || !VALID_STATUS_VALUES.has(nextValue)) return;
    const nextParams = new URLSearchParams(searchParams);
    if (nextValue === 'PENDING') nextParams.delete('status');
    else nextParams.set('status', nextValue);
    setSearchParams(nextParams, { replace: true });
    setPage(1);
  };

  /* Tính lại «metrics» khi phụ thuộc thay đổi, gồm «state.data». */
  /* Điểm gọi chính gồm «computeVerificationMetrics». */
  const metrics = useMemo(() => computeVerificationMetrics(state.data || []), [state.data]);
  /* Tính lại «rows» khi phụ thuộc thay đổi, gồm «state.data», «status». */
  /* Điểm gọi chính gồm «filterAndSortVerifications». */
  const rows = useMemo(
    () => filterAndSortVerifications(state.data || [], { status, kind: 'ALL', search: '', sort: 'NEWEST' }),
    [state.data, status]
  );

  if (state.loading || state.error) {
    return (
      <div className="sw-page">
        <StaffLoadState state={state} />
      </div>
    );
  }

  const totalPages = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, totalPages);
  const pagedRows = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);
  const activeTab = VERIFICATION_STATUS_TABS.find(tab => tab.value === status) || VERIFICATION_STATUS_TABS[0];

  const kpiCards = [
    {
      key: 'PENDING',
      label: 'Cần thẩm định ngay',
      value: metrics.counts.PENDING,
      hint:
        metrics.counts.PENDING > 0
          ? `${metrics.readyPendingCount} hồ sơ đủ giấy tờ bắt buộc`
          : 'Không có hồ sơ tồn đọng',
      icon: Clock3,
      tone: 'amber',
    },
    {
      key: 'NEEDS_SUPPLEMENT',
      label: 'Chờ chủ trọ bổ sung',
      value: metrics.counts.NEEDS_SUPPLEMENT,
      hint: 'Đã gửi ghi chú theo từng mục',
      icon: FilePenLine,
      tone: 'orange',
    },
    {
      key: 'APPROVED',
      label: 'Đã phê duyệt',
      value: metrics.counts.APPROVED,
      hint: 'Đạt chuẩn & hiển thị công khai',
      icon: CheckCircle2,
      tone: 'emerald',
    },
    {
      key: 'REJECTED',
      label: 'Đã từ chối',
      value: metrics.counts.REJECTED,
      hint: 'Đã đóng & lưu biên bản',
      icon: XCircle,
      tone: 'rose',
    },
  ];

  return (
    <div className="sw-page sv-list">
      <header className="sv-workspace-header">
        <div className="sv-workspace-intro">
          <div className="sv-workspace-eyebrow">
            <span className="sv-role-pill">
              <Building2 size={13} />
              {user?.role === 'ADMIN' ? 'Giám sát Quản trị viên' : 'Nghiệp vụ Thẩm định Nhà trọ'}
            </span>
            <span className={`sv-live-pill ${metrics.counts.PENDING > 0 ? 'busy' : 'calm'}`}>
              <span className="sv-live-dot" aria-hidden="true" />
              {metrics.counts.PENDING > 0
                ? `${metrics.counts.PENDING} hồ sơ đang chờ xử lý`
                : 'Hàng đợi thẩm định đã xử lý hết'}
            </span>
          </div>
          <h2>Quản lý &amp; Xác minh Hồ sơ Nhà trọ</h2>
          <p>
            Phân luồng hồ sơ theo trạng thái thực tế, kiểm tra chứng từ pháp lý bảo mật và thực hiện đúng hành động
            nghiệp vụ cho từng giai đoạn.
          </p>
        </div>
        <div className="sv-workspace-actions">
          <MotionButton
            type="button"
            className="p-button sv-refresh-btn"
            /* «Làm mới danh sách hồ sơ từ máy chủ» · điểm xử lý state.reload. E03583. */ onClick={() => state.reload()}
            title="Làm mới danh sách hồ sơ từ máy chủ"
          >
            <RefreshCw size={15} />
            <span>Làm mới dữ liệu</span>
          </MotionButton>
        </div>
      </header>

      <section className="sv-kpis" aria-label="Tổng quan số lượng theo trạng thái">
        {kpiCards.map(card => {
          const Icon = card.icon;
          const active = status === card.key;
          return (
            <MotionButton
              type="button"
              key={card.key}
              className={`sv-kpi ${card.tone}`}
              aria-pressed={active}
              /* xét !nextValue || !VALID_STATUS_VALUES.has(nextValue) · cập nhật qua setSearchParams, setPage. E03584 → H02574. */ onClick={() => selectStatus(active ? 'ALL' : card.key)}
            >
              <span className="sv-kpi-label">
                <span>{card.label}</span>
                <span className="sv-kpi-icon">
                  <Icon size={18} />
                </span>
              </span>
              <strong className="sv-kpi-number">
                <SlidingNumber number={card.value} initiallyStable />
              </strong>
              <span className="sv-kpi-hint">{card.hint}</span>
            </MotionButton>
          );
        })}
      </section>

      <section className="sw-panel sv-results" aria-label="Danh sách hồ sơ xác minh">
        <div id="sv-verification-tabpanel" className="sv-queue-wrapper">
          {pagedRows.length > 0 ? (
            <div className="sv-queue-table">
              <div className="sv-queue-head" aria-hidden="true">
                <span>Hồ sơ Nhà trọ &amp; Phân loại</span>
                <span>Chứng từ &amp; Phân công</span>
                <span>Chủ trọ / Đại diện</span>
                <span>Trạng thái &amp; Tiến độ</span>
                <span>Hành động</span>
              </div>
              <div className="sv-queue-body">
                <AnimatePresence mode="popLayout" initial={false}>
                  {pagedRows.map(item => (
                    <VerificationQueueRow
                      key={item.registrationId}
                      item={item}
                      now={now}
                      reflowSpring={reflowSpring}
                      fadeTransition={fadeTransition}
                      reduce={reduce}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </div>
          ) : (
            <div className="sv-empty-state">
              <div className={`sv-empty-icon tone-${activeTab.tone}`}>
                <FolderKanban size={26} />
              </div>
              <h3>{state.data.length ? activeTab.emptyTitle : 'Chưa có hồ sơ đăng ký nhà trọ được gửi lên'}</h3>
              <p>{activeTab.emptyHint}</p>
              {status !== 'ALL' && state.data.length > 0 && (
                <MotionButton
                  type="button"
                  className="p-button"
                  /* hiển thị phụ thuộc status !== 'ALL' && state.data.length > 0 · xét !nextValue || !VALID_STATUS_VALUES.has(nextValue) · cập nhật qua setSearchParams, setPage. E03585 → H02574. */ onClick={() => selectStatus('ALL')}
                >
                  <RotateCcw size={14} />
                  <span>Xem toàn bộ hồ sơ</span>
                </MotionButton>
              )}
            </div>
          )}
        </div>

        <footer className="sw-pagination sv-pagination">
          <span>
            {rows.length
              ? `Hiển thị ${(current - 1) * PAGE_SIZE + 1}–${Math.min(current * PAGE_SIZE, rows.length)} / ${rows.length} hồ sơ`
              : '0 hồ sơ hiển thị'}
          </span>
          <div className="sv-page-controls">
            <MotionButton
              type="button"
              className="p-icon"
              aria-label="Trang trước"
              title="Trang trước"
              disabled={current === 1}
              /* «Trang trước» · khóa khi current === 1 · cập nhật qua setPage. E03586. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(current - 1)}
            >
              <ChevronLeft size={16} />
            </MotionButton>
            <span className="sv-page-indicator">
              Trang <strong>{current}</strong> / {totalPages}
            </span>
            <MotionButton
              type="button"
              className="p-icon"
              aria-label="Trang sau"
              title="Trang sau"
              disabled={current === totalPages}
              /* «Trang sau» · khóa khi current === totalPages · cập nhật qua setPage. E03587. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(current + 1)}
            >
              <ChevronRight size={16} />
            </MotionButton>
          </div>
        </footer>
      </section>

    </div>
  );
}
