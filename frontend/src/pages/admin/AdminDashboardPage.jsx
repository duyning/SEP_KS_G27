/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Màn hình Tổng quan hệ thống & Quản lý tài khoản Admin Portal (/admin).
 * Luồng dữ liệu chính:
 *   - Tổng quan & 5 KPI tài khoản: GET /api/admin/dashboard -> adminApi.dashboard()
 *   - Danh sách tài khoản (tìm kiếm q, lọc vai trò role, lọc trạng thái status, phân trang):
 *       GET /api/admin/accounts -> adminApi.list('accounts', ...) kết hợp fetchAccountsWithStatusFilter()
 *   - Thêm tài khoản Staff: nút "+ Thêm tài khoản Staff" -> mở Modal StaffAccountForm ->
 *       adminApi.createStaff() -> POST /api/admin/accounts/staff
 *   - Vô hiệu hóa / Kích hoạt lại tài khoản: menu ba chấm -> AccountStatusDialog ->
 *       saveAccountStatus() -> adminApi.changeAccountStatus() -> PATCH /api/admin/accounts/{userId}/status
 *   - Hàng đợi vận hành: AdminServiceSummary -> GET /api/staff/service-applications & /api/staff/service-complaints
 */
import Link from '../../components/OperationsLink.jsx';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Activity,
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Clock3,
  FolderOpen,
  Layers,
  LoaderCircle,
  Lock,
  MoreHorizontal,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldCheck,
  UserCheck,
  UserRound,
  UserRoundCheck,
  UserRoundPlus,
  Users,
  UserX,
  XCircle,
} from 'lucide-react';
import { MotionButton } from '../../components/motion/MotionUI.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import Modal from '../../components/common/Modal.jsx';
import AdminServiceSummary from '../../components/AdminServiceSummary.jsx';
import AccountDonutChart from '../../components/admin/AccountDonutChart.jsx';
import {
  ACCOUNT_PAGE_SIZE,
  ACCOUNT_ROLE_BADGE,
  ACCOUNT_ROLE_TABS,
  ACCOUNT_STATUS_OPTIONS,
  buildAccountKpiStats,
  fetchAccountsWithStatusFilter,
  formatAccountJoinDate,
  getAccountInitials,
} from '../../components/admin/account-management-utils.js';
import StaffAccountForm from './StaffAccountForm.jsx';
import { useAuth } from '../../context/AuthContext.jsx';
import {
  adminDashboardViews,
  getAdminDashboardView,
} from '../../routing/admin-navigation.js';
import { roleLabels } from '../../routing/screens.js';
import { adminApi } from '../../services/admin.js';
import { staffApi } from '../../services/staff.js';
import useCommunityLive from '../../components/useCommunityLive.js';
import {
  beginCommunityLoad,
  failCommunityLoad,
} from '../../services/community-load.js';
import '../../styles/admin-dashboard.css';

const STATUS_META = {
  PENDING: { label: 'Chờ xác minh', tone: 'warning' },
  IN_PROGRESS: { label: 'Đang xử lý', tone: 'processing' },
  NEEDS_SUPPLEMENT: { label: 'Cần bổ sung', tone: 'processing' },
  APPROVED: { label: 'Đã phê duyệt', tone: 'success' },
  REJECTED: { label: 'Từ chối', tone: 'danger' },
  ACTIVE: { label: 'Đang hoạt động', tone: 'success' },
  INACTIVE: { label: 'Đã vô hiệu hóa', tone: 'danger' },
};

const ACTION_LABELS = {
  APPROVED: 'Phê duyệt',
  REJECTED: 'Từ chối',
  REQUESTED_SUPPLEMENT: 'Yêu cầu bổ sung',
  REQUEST_SUPPLEMENT: 'Yêu cầu bổ sung',
  RESOLVED: 'Đã xử lý',
  COMPLETED: 'Hoàn tất',
  DISMISSED: 'Bỏ qua báo cáo',
  HIDDEN: 'Ẩn bài viết',
  ACTIVATED: 'Kích hoạt',
  DEACTIVATED: 'Vô hiệu hóa',
  CREATED: 'Tạo tài khoản',
};

const TARGET_TYPES = {
  PROPERTY_REGISTRATION: 'Hồ sơ nhà trọ',
  PROPERTY_REPORT: 'Báo cáo nhà trọ',
  SERVICE_REGISTRATION: 'Hồ sơ dịch vụ',
  HOST_APPLICATION: 'Đăng ký chủ trọ',
  COMMUNITY_POST: 'Bài đăng cộng đồng',
  COMMUNITY_POST_REPORT: 'Báo cáo bài viết',
  COMMUNITY_COMMENT: 'Báo cáo bình luận',
  USER_ACCOUNT: 'Tài khoản',
};

const date = value =>
  value && !Number.isNaN(Date.parse(value))
    ? new Date(value).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      })
    : 'Chưa có thời gian';

const count = value => (value == null ? '—' : value.toLocaleString('vi-VN'));

function getInitials(name, fallback = 'S') {
  const parts = String(name || '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (!parts.length) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function StatusBadge({ value }) {
  const key = String(value || '').toUpperCase();
  const meta = STATUS_META[key] || {
    label: value || 'Chưa cập nhật',
    tone: 'neutral',
  };
  return (
    <span className={`ad-status tone-${meta.tone}`}>
      <span aria-hidden="true" />
      {meta.label}
    </span>
  );
}

function LoadState({ state, retry, empty = 'Chưa có dữ liệu', children }) {
  if (state.loading) {
    return (
      <div className="ad-state" role="status">
        <LoaderCircle className="spin" size={24} />
        <h3>Đang cập nhật dữ liệu</h3>
      </div>
    );
  }
  if (state.error) {
    return (
      <div className="ad-state is-error" role="alert">
        <AlertCircle size={24} />
        <h3>Chưa thể tải dữ liệu</h3>
        <p>{state.error}</p>
        <MotionButton
          type="button"
          className="ad-button ad-secondary"
          onClick={retry}
        >
          <RefreshCw size={14} />
          Thử lại
        </MotionButton>
      </div>
    );
  }
  if (!state.data?.content?.length) {
    return (
      <div className="ad-state is-compact">
        <FolderOpen size={24} />
        <h3>{empty}</h3>
        <p>Dữ liệu phù hợp sẽ xuất hiện tại đây.</p>
      </div>
    );
  }
  return children;
}

function PanelTitle({
  icon: Icon,
  title,
  subtitle,
  to,
  link = 'Xem tất cả',
  action = null,
}) {
  return (
    <header className="ad-panel-title">
      <div className="ad-panel-title-left">
        <span className="ad-panel-icon" aria-hidden="true">
          <Icon size={17} />
        </span>
        <div>
          <h2>{title}</h2>
          {subtitle && <p>{subtitle}</p>}
        </div>
      </div>
      <div className="ad-panel-title-right">
        {action}
        {to && (
          <Link className="ad-panel-link" to={to}>
            <span>{link}</span>
            <ArrowUpRight size={14} aria-hidden="true" />
          </Link>
        )}
      </div>
    </header>
  );
}

function AssignmentTable({ rows, compact = false }) {
  return (
    <div className="ad-table-wrap">
      <table className={`ad-table ad-assignments${compact ? ' compact' : ''}`}>
        <thead>
          <tr>
            <th>Tên nhà trọ</th>
            <th>Staff phụ trách</th>
            <th>Trạng thái</th>
            <th>Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(row => (
            <tr key={row.registrationId}>
              <td data-label="Tên nhà trọ">
                <strong>{row.name}</strong>
                <small>
                  HS-{row.registrationId} ·{' '}
                  {row.ownerName || 'Chưa có tên chủ trọ'}
                </small>
              </td>
              <td data-label="Staff phụ trách">
                {row.assignedStaffId ? (
                  <div className="ad-assignee-cell">
                    <span className="ad-assignee">
                      <UserRound size={13} aria-hidden="true" />
                      {row.assignedStaffName || `Staff #${row.assignedStaffId}`}
                    </span>
                    {row.assignedStaffStatus &&
                      row.assignedStaffStatus !== 'ACTIVE' && (
                        <small className="ad-warning">
                          Tài khoản ngừng hoạt động
                        </small>
                      )}
                  </div>
                ) : (
                  <span className="ad-status tone-neutral">
                    <span aria-hidden="true" />
                    Chưa phân công
                  </span>
                )}
              </td>
              <td data-label="Trạng thái">
                <StatusBadge value={row.status} />
              </td>
              <td data-label="Thao tác" className="ad-col-action">
                <Link
                  className="ad-row-link"
                  to={`/admin/verifications/detail?id=${row.registrationId}`}
                  aria-label={`Xem chi tiết hồ sơ HS-${row.registrationId}`}
                >
                  <span>Chi tiết</span>
                  <ArrowRight size={14} aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ActivityTimeline({ rows, limit = null }) {
  const items = limit ? rows.slice(0, limit) : rows;
  return (
    <ol className="ad-timeline">
      {items.map(row => {
        const isApproved = row.action === 'APPROVED' || row.action === 'RESOLVED';
        const isRejected = row.action === 'REJECTED' || row.action === 'DEACTIVATED';
        return (
          <li key={row.logId} className="ad-timeline-item">
            <span
              className={`ad-timeline-icon${isApproved ? ' is-success' : isRejected ? ' is-danger' : ''}`}
              aria-hidden="true"
            >
              {isApproved ? (
                <CheckCircle2 size={15} />
              ) : isRejected ? (
                <XCircle size={15} />
              ) : (
                <Activity size={15} />
              )}
            </span>
            <div className="ad-timeline-body">
              <div className="ad-timeline-top">
                <strong>{row.actor || 'Hệ thống'}</strong>
                <time>{date(row.createdAt)}</time>
              </div>
              <p className="ad-timeline-summary">
                <span className="ad-timeline-verb">
                  {ACTION_LABELS[row.action] || row.action}
                </span>{' '}
                · {TARGET_TYPES[row.type] || row.type} #{row.targetId}
              </p>
              {row.note && <blockquote className="ad-timeline-note">{row.note}</blockquote>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/*
 * Menu thao tác ba chấm (MoreHorizontal) ở cuối mỗi hàng tài khoản.
 * - Với tài khoản Admin đang đăng nhập (userId === currentUserId): ẩn menu thao tác và hiển thị icon khóa bảo vệ.
 * - Với tài khoản ACTIVE: hiển thị "Vô hiệu hóa tài khoản" -> gọi onStatusChange({ account, status: 'INACTIVE' }).
 * - Với tài khoản INACTIVE: hiển thị "Kích hoạt lại tài khoản" -> gọi onStatusChange({ account, status: 'ACTIVE' }).
 */
function AccountRowActionMenu({ item, currentUserId, onStatusChange }) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const handleOutside = event => {
      if (menuRef.current && !menuRef.current.contains(event.target)) {
        setOpen(false);
      }
    };
    const handleEscape = event => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [open]);

  if (item.userId === currentUserId) {
    return (
      <span
        className="ad-self-lock"
        title="Tài khoản của bạn"
        aria-label="Tài khoản của bạn"
      >
        <Lock size={15} aria-hidden="true" />
      </span>
    );
  }

  const isActive = item.status === 'ACTIVE';
  const nextStatus = isActive ? 'INACTIVE' : 'ACTIVE';

  return (
    <div className="ad-row-menu-wrap" ref={menuRef}>
      <button
        type="button"
        className={`ad-row-menu-trigger${open ? ' is-open' : ''}`}
        aria-label={`Thao tác tài khoản ${item.fullName || item.email}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen(prev => !prev)}
      >
        <MoreHorizontal size={17} aria-hidden="true" />
      </button>

      {open && (
        <div className="ad-row-menu" role="menu">
          {/* Nút thao tác mở AccountStatusDialog -> saveAccountStatus -> adminApi.changeAccountStatus (PATCH /api/admin/accounts/{userId}/status) */}
          <button
            type="button"
            role="menuitem"
            className={`ad-row-menu-item${isActive ? ' is-danger' : ' is-success'}`}
            onClick={() => {
              setOpen(false);
              onStatusChange({ account: item, status: nextStatus });
            }}
          >
            {isActive ? (
              <>
                <UserX size={15} aria-hidden="true" />
                <span>Vô hiệu hóa tài khoản</span>
              </>
            ) : (
              <>
                <UserCheck size={15} aria-hidden="true" />
                <span>Kích hoạt lại tài khoản</span>
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

/*
 * Bảng danh sách tài khoản 6 cột: Tài khoản, Liên hệ, Vai trò, Trạng thái, Ngày tham gia, Thao tác.
 * - Chỉ ẩn mã TK-xxx trên giao diện; vẫn giữ nguyên item.userId trong dữ liệu phục vụ API nghiệp vụ.
 * - Ngày tham gia hiển thị chuẩn dd/MM/yyyy (không giờ/phút), lưu timestamp gốc ở thuộc tính dateTime/title.
 */
function AccountTable({ rows, currentUserId, onStatusChange }) {
  return (
    <div className="ad-table-wrap">
      <table className="ad-table ad-accounts">
        <thead>
          <tr>
            <th>Tài khoản</th>
            <th>Liên hệ</th>
            <th>Vai trò</th>
            <th>Trạng thái</th>
            <th>Ngày tham gia</th>
            <th className="ad-th-action">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(item => {
            const roleKey = String(item.role || '').toUpperCase();
            const roleMeta = ACCOUNT_ROLE_BADGE[roleKey] || {
              label: roleLabels[roleKey] || item.role || 'Chưa phân loại',
              tone: 'neutral',
            };
            return (
              <tr key={item.userId}>
                <td data-label="Tài khoản">
                  <div className="ad-account-person">
                    <span className="ad-avatar" aria-hidden="true">
                      {getAccountInitials(item.fullName, item.email)}
                    </span>
                    <div className="ad-account-name-col">
                      <strong>{item.fullName || 'Chưa có tên'}</strong>
                    </div>
                  </div>
                </td>
                <td data-label="Liên hệ">
                  <div className="ad-contact-cell">
                    <span className="ad-contact-email">{item.email}</span>
                    <small className="ad-contact-phone">
                      {item.phoneNumber || '—'}
                    </small>
                  </div>
                </td>
                <td data-label="Vai trò">
                  <span className={`ad-role-pill tone-${roleMeta.tone}`}>
                    {roleMeta.label}
                  </span>
                </td>
                <td data-label="Trạng thái">
                  <StatusBadge value={item.status} />
                </td>
                <td data-label="Ngày tham gia">
                  <time
                    className="ad-join-date"
                    dateTime={item.createdAt || undefined}
                    title={date(item.createdAt)}
                  >
                    {formatAccountJoinDate(item.createdAt)}
                  </time>
                </td>
                <td data-label="Thao tác" className="ad-col-action">
                  <AccountRowActionMenu
                    item={item}
                    currentUserId={currentUserId}
                    onStatusChange={onStatusChange}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/*
 * Modal xác nhận vô hiệu hóa hoặc kích hoạt lại tài khoản.
 * - Nút "Xác nhận vô hiệu hóa" / "Xác nhận kích hoạt" gọi onConfirm -> saveAccountStatus() ->
 *   adminApi.changeAccountStatus(userId, status) -> PATCH /api/admin/accounts/{userId}/status.
 * - Vô hiệu hóa nút trong khi đang gọi API (busy) để ngăn gửi trùng yêu cầu.
 */
function AccountStatusDialog({ change, error, busy, onCancel, onConfirm }) {
  const deactivating = change.status === 'INACTIVE';

  return (
    <Modal
      isOpen={Boolean(change)}
      onClose={() => {
        if (!busy) onCancel();
      }}
      maxWidth="440px"
      title={deactivating ? 'Vô hiệu hóa tài khoản?' : 'Kích hoạt lại tài khoản?'}
      icon={
        deactivating ? (
          <UserX size={20} color="#dc2626" />
        ) : (
          <UserCheck size={20} color="#0f766e" />
        )
      }
      footer={
        <div className="ad-confirm-footer">
          <MotionButton
            type="button"
            className="ad-button ad-secondary"
            disabled={busy}
            onClick={onCancel}
          >
            Hủy
          </MotionButton>
          <MotionButton
            type="button"
            className={`ad-button ${deactivating ? 'ad-danger-btn' : 'ad-primary'}`}
            disabled={busy}
            onClick={onConfirm}
          >
            {busy && <LoaderCircle size={14} className="spin" aria-hidden="true" />}
            <span>
              {busy
                ? 'Đang xử lý...'
                : deactivating
                ? 'Xác nhận vô hiệu hóa'
                : 'Xác nhận kích hoạt'}
            </span>
          </MotionButton>
        </div>
      }
    >
      <div className="ad-confirm-body">
        <div className="ad-confirm-target">
          <span className="ad-avatar" aria-hidden="true">
            {getAccountInitials(change.account.fullName, change.account.email)}
          </span>
          <div className="ad-confirm-target-info">
            <strong>{change.account.fullName || 'Chưa có tên'}</strong>
            <span>{change.account.email}</span>
          </div>
        </div>

        <p className={`ad-confirm-warning${deactivating ? ' is-danger' : ' is-info'}`}>
          {deactivating
            ? 'Tài khoản sẽ lập tức mất quyền truy cập hệ thống và toàn bộ phiên đăng nhập hiện tại sẽ hết hiệu lực. Bạn có thể kích hoạt lại tài khoản này bất cứ lúc nào.'
            : 'Người dùng sẽ được khôi phục quyền truy cập và có thể đăng nhập lại vào NestHub ngay sau khi kích hoạt.'}
        </p>

        {error && (
          <div className="ad-confirm-error" role="alert">
            <AlertCircle size={15} aria-hidden="true" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </Modal>
  );
}

const VIEW_HEADERS = {
  overview: {
    title: 'Tổng quan hệ thống',
    subtitle: 'Theo dõi hoạt động và điều phối vận hành NestHub.',
  },
  accounts: {
    title: 'Quản lý tài khoản',
    subtitle: 'Tra cứu tài khoản, lọc theo vai trò, cập nhật trạng thái và cấp tài khoản Staff.',
  },
  'create-staff': {
    title: 'Thêm tài khoản Staff',
    subtitle: 'Cấp tài khoản nhân viên vận hành và gửi thông tin đăng nhập tự động.',
  },
  assignment: {
    title: 'Phân công xác minh',
    subtitle: 'Giám sát hồ sơ xác minh, nhân viên phụ trách và tiến độ xử lý.',
  },
  activity: {
    title: 'Nhật ký kiểm duyệt',
    subtitle: 'Đối chiếu lịch sử quyết định toàn hệ thống và hoạt động vận hành của Staff.',
  },
};

export default function AdminDashboardPage() {
  const { user } = useAuth();
  const [params, setParams] = useSearchParams();
  const notify = useToast();

  const view = getAdminDashboardView(params);
  const q = params.get('q') || '';
  const role = params.get('role') || 'ALL';
  const statusParam = String(params.get('status') || 'ALL').toUpperCase();
  const statusFilter = ['ACTIVE', 'INACTIVE'].includes(statusParam)
    ? statusParam
    : 'ALL';
  const unassigned = params.get('unassigned') === 'true';
  const page = Math.max(0, parseInt(params.get('page'), 10) || 0);

  const [revision, setRevision] = useState(0);
  const [query, setQuery] = useState(q);
  const [overviewRevision, setOverviewRevision] = useState(0);
  const [statusChange, setStatusChange] = useState(null);
  const [statusError, setStatusError] = useState('');
  const [savingStatus, setSavingStatus] = useState(false);
  const [createStaffOpen, setCreateStaffOpen] = useState(false);
  const [auditTab, setAuditTab] = useState('system');
  const [staffHistory, setStaffHistory] = useState({
    loading: false,
    data: null,
    error: '',
  });

  // Live refresh when community/post/report events occur
  useCommunityLive('posts,reports', () => {
    if (['overview', 'activity'].includes(view)) {
      setRevision(value => value + 1);
    }
  });

  const [overview, setOverview] = useState({
    loading: true,
    data: null,
    error: '',
  });
  const [list, setList] = useState({ loading: true, data: null, error: '' });

  // Debounce search query changes
  useEffect(() => {
    const timer = setTimeout(() => setQuery(q), 250);
    return () => clearTimeout(timer);
  }, [q]);

  // Fetch main Admin overview KPIs, role structure, staff list, recent applications & activities
  useEffect(() => {
    const controller = new AbortController();
    const scope = `overview:${user.userId}`;
    setOverview(current => beginCommunityLoad(current, scope));
    adminApi
      .dashboard(controller.signal)
      .then(data => {
        if (!controller.signal.aborted) {
          setOverview({ loading: false, data, error: '', scope });
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setOverview(current =>
            [401, 403, 404].includes(error.status)
              ? { loading: false, data: null, error: error.message, scope }
              : failCommunityLoad(current, scope, error.message)
          );
        }
      });
    return () => controller.abort();
  }, [user.userId, revision, overviewRevision]);

  /*
   * Tải danh sách phân trang cho các màn hình con (accounts / assignment / activity).
   * - Riêng màn accounts: dùng fetchAccountsWithStatusFilter() để kết hợp tìm kiếm (q),
   *   lọc vai trò (role), lọc trạng thái (statusFilter) và phân trang trên nền API hiện có
   *   GET /api/admin/accounts (adminApi.list) mà không thay đổi API contract backend.
   */
  useEffect(() => {
    if (view === 'overview' || view === 'create-staff') return undefined;
    const controller = new AbortController();
    const scope = JSON.stringify([
      user.userId,
      view,
      query,
      role,
      statusFilter,
      unassigned,
      page,
    ]);
    setList(current => beginCommunityLoad(current, scope));

    const requestPromise =
      view === 'accounts'
        ? fetchAccountsWithStatusFilter({
            fetchPage: (filters, signal) =>
              adminApi.list('accounts', filters, signal),
            query,
            role,
            status: statusFilter,
            page,
            pageSize: ACCOUNT_PAGE_SIZE,
            signal: controller.signal,
          })
        : adminApi.list(
            view,
            {
              q: query,
              role,
              unassigned: String(unassigned),
              page: String(page),
              size: String(ACCOUNT_PAGE_SIZE),
            },
            controller.signal
          );

    requestPromise
      .then(data => {
        if (!controller.signal.aborted) {
          setList({ loading: false, data, error: '', scope });
        }
      })
      .catch(error => {
        if (!controller.signal.aborted) {
          setList(current =>
            [401, 403, 404].includes(error.status)
              ? { loading: false, data: null, error: error.message, scope }
              : failCommunityLoad(current, scope, error.message)
          );
        }
      });
    return () => controller.abort();
  }, [view, query, role, statusFilter, unassigned, page, user.userId, revision]);

  // Load Staff operational history when the second tab of Nhật ký kiểm duyệt is opened
  useEffect(() => {
    if (view !== 'activity' || auditTab !== 'staff') return undefined;
    const controller = new AbortController();
    setStaffHistory(prev => ({ loading: true, data: prev.data, error: '' }));
    staffApi
      .dashboard(controller.signal)
      .then(res => {
        if (!controller.signal.aborted) {
          setStaffHistory({
            loading: false,
            data: res?.activities || [],
            error: '',
          });
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setStaffHistory({
            loading: false,
            data: null,
            error: err?.message || 'Chưa thể tải lịch sử vận hành Staff.',
          });
        }
      });
    return () => controller.abort();
  }, [view, auditTab, revision]);

  function change(key, value) {
    const next = new URLSearchParams(params);
    if (value === '' || value === 'ALL' || value === false) next.delete(key);
    else next.set(key, String(value));
    if (key !== 'page') next.delete('page');
    setParams(next, { replace: key === 'q' });
  }

  /*
   * Xóa toàn bộ bộ lọc tìm kiếm, vai trò, trạng thái và đưa về trang đầu tiên.
   */
  function clearAccountFilters() {
    const next = new URLSearchParams(params);
    next.delete('q');
    next.delete('role');
    next.delete('status');
    next.delete('page');
    setParams(next, { replace: true });
  }

  /*
   * Mở modal xác nhận thay đổi trạng thái tài khoản.
   * Kiểm tra bảo vệ phía frontend: chặn Admin tự thay đổi trạng thái chính mình (backend cũng kiểm tra tương tự).
   */
  function openStatusChange(nextChange) {
    if (!nextChange?.account || nextChange.account.userId === user.userId) {
      return;
    }
    setStatusError('');
    setStatusChange(nextChange);
  }

  /*
   * Xác nhận vô hiệu hóa hoặc kích hoạt lại tài khoản:
   * - Gọi adminApi.changeAccountStatus(userId, status) -> PATCH /api/admin/accounts/{userId}/status.
   * - Khi thành công: đóng modal, hiển thị toast thông báo, đồng thời tăng revision + overviewRevision
   *   để tự động đồng bộ lại danh sách tài khoản (kể cả khi đang lọc trạng thái) và 5 KPI Cards.
   */
  async function saveAccountStatus() {
    if (!statusChange || savingStatus) return;
    if (statusChange.account.userId === user.userId) {
      setStatusError('Bạn không thể tự vô hiệu hóa tài khoản của chính mình.');
      return;
    }
    setSavingStatus(true);
    setStatusError('');
    try {
      const updated = await adminApi.changeAccountStatus(
        statusChange.account.userId,
        statusChange.status
      );
      setStatusChange(null);
      setOverviewRevision(value => value + 1);
      setRevision(value => value + 1);
      notify(
        `Đã ${updated.status === 'ACTIVE' ? 'kích hoạt lại' : 'vô hiệu hóa'} tài khoản ${updated.email}.`
      );
    } catch (error) {
      const message =
        error?.message || 'Không thể cập nhật trạng thái tài khoản. Vui lòng thử lại.';
      setStatusError(message);
      notify(message, 'error');
    } finally {
      setSavingStatus(false);
    }
  }

  const refresh = () => setRevision(v => v + 1);
  const data = overview.data;
  const pageData = list.data;
  const waiting = list.loading || q !== query;
  const headerCopy = VIEW_HEADERS[view] || VIEW_HEADERS.overview;

  // 4 Primary KPI Cards wired directly to real Admin overview fields
  const kpiCards = [
    {
      label: 'Tổng tài khoản',
      value: data?.totalAccounts,
      hint: data
        ? `${count(data.activeAccounts)} đang hoạt động`
        : 'Đang tải số liệu',
      icon: Users,
      tone: 'teal',
      to: '/admin?view=accounts',
    },
    {
      label: 'Nhà trọ trên hệ thống',
      value: data?.totalProperties,
      hint: 'Tổng cơ sở đã ghi nhận',
      icon: Building2,
      tone: 'blue',
      to: '/admin/verifications',
    },
    {
      label: 'Hồ sơ chờ xác minh',
      value: data?.pendingVerifications,
      hint: 'Chờ Staff hoặc Admin thẩm định',
      icon: Clock3,
      tone: 'amber',
      to: '/admin/verifications',
    },
    {
      label: 'Công việc chờ phân công',
      value: data?.unassignedVerifications,
      hint: 'Hồ sơ chưa có Staff phụ trách',
      icon: ClipboardList,
      tone: 'violet',
      to: '/admin?view=assignment&unassigned=true',
    },
  ];

  // 4 Quick Actions mapped to real Admin routes / modals (zero Staff operational duplicates)
  const quickActions = [
    {
      id: 'qa-accounts',
      label: 'Quản lý tài khoản',
      desc: 'Tra cứu & cập nhật trạng thái tài khoản',
      icon: Users,
      to: '/admin?view=accounts',
    },
    {
      id: 'qa-create-staff',
      label: 'Thêm tài khoản Staff',
      desc: 'Cấp tài khoản nhân viên vận hành mới',
      icon: UserRoundPlus,
      onClick: () => setCreateStaffOpen(true),
    },
    {
      id: 'qa-assignment',
      label: 'Phân công xác minh',
      desc: 'Điều phối hồ sơ chờ cho đội ngũ Staff',
      icon: ClipboardList,
      to: '/admin?view=assignment',
    },
    {
      id: 'qa-host-plans',
      label: 'Gói chủ trọ',
      desc: 'Cấu hình gói sử dụng và cấp gói chủ trọ',
      icon: Layers,
      to: '/admin/host-plans',
    },
  ];

  // 5 KPI Cards cho màn hình Quản lý tài khoản (dữ liệu thực từ GET /api/admin/dashboard)
  const ACCOUNT_KPI_ICONS = {
    ALL: Users,
    ROOM_HOST: Building2,
    USER: UserRound,
    STAFF: UserRoundCheck,
    ADMIN: ShieldCheck,
  };
  const accountKpiCards = buildAccountKpiStats(data);
  const hasActiveAccountFilter = Boolean(
    q.trim() || role !== 'ALL' || statusFilter !== 'ALL'
  );
  const accountDisplayStart =
    pageData && pageData.totalElements > 0
      ? pageData.number * pageData.size + 1
      : 0;
  const accountDisplayEnd =
    pageData && pageData.totalElements > 0
      ? Math.min(
          pageData.number * pageData.size + pageData.content.length,
          pageData.totalElements
        )
      : 0;

  return (
    <div className="ad-page">
      {/* Page Header: riêng màn Quản lý tài khoản chỉ hiển thị tiêu đề và nút "+ Thêm tài khoản Staff" */}
      {view === 'accounts' ? (
        <header className="ad-page-header ad-accounts-page-header">
          <div className="ad-page-header-copy">
            <h1>Quản lý tài khoản</h1>
          </div>
          <div className="ad-page-header-actions">
            {/* Nút mở modal thêm Staff -> StaffAccountForm -> adminApi.createStaff() -> POST /api/admin/accounts/staff */}
            <MotionButton
              type="button"
              className="ad-button ad-primary"
              onClick={() => setCreateStaffOpen(true)}
            >
              <Plus size={16} aria-hidden="true" />
              <span>Thêm tài khoản Staff</span>
            </MotionButton>
          </div>
        </header>
      ) : (
        <header className="ad-page-header">
          <div className="ad-page-header-copy">
            <h1>{headerCopy.title}</h1>
            <p>{headerCopy.subtitle}</p>
          </div>
          <div className="ad-page-header-actions">
            {data?.fetchedAt && (
              <span className="ad-updated-at">
                Cập nhật: {date(data.fetchedAt)}
              </span>
            )}
            <MotionButton
              type="button"
              className="ad-button ad-secondary"
              disabled={overview.loading}
              onClick={refresh}
            >
              <RefreshCw
                size={14}
                className={overview.loading ? 'spin' : ''}
                aria-hidden="true"
              />
              <span>Làm mới dữ liệu</span>
            </MotionButton>
          </div>
        </header>
      )}

      {view === 'create-staff' ? (
        <>
          <div className="ad-subnav-back">
            <Link className="ad-row-link" to="/admin?view=accounts">
              <ArrowLeft size={15} aria-hidden="true" />
              <span>Quay lại Quản lý tài khoản</span>
            </Link>
          </div>
          <StaffAccountForm
            onCreated={() => {
              setOverviewRevision(value => value + 1);
              setRevision(value => value + 1);
            }}
          />
        </>
      ) : view === 'overview' ? (
        <div className="ad-overview-stack">
          {/* Overview API Error State */}
          {overview.error && !data && (
            <LoadState state={overview} retry={refresh} />
          )}

          {/* 4 KPI Cards (with skeleton loading) */}
          {overview.loading && !data ? (
            <div className="ad-metrics" aria-label="Đang tải chỉ số tổng quan">
              {[0, 1, 2, 3].map(idx => (
                <div key={idx} className="ad-metric ad-metric-skeleton">
                  <div className="ad-skeleton-line sm" />
                  <div className="ad-skeleton-line lg" />
                  <div className="ad-skeleton-line md" />
                </div>
              ))}
            </div>
          ) : (
            data && (
              <section className="ad-metrics" aria-label="Chỉ số tổng quan hệ thống">
                {kpiCards.map(card => {
                  const Icon = card.icon;
                  return (
                    <Link
                      key={card.label}
                      className={`ad-metric tone-${card.tone}`}
                      to={card.to}
                    >
                      <div className="ad-metric-head">
                        <span className="ad-metric-label">{card.label}</span>
                        <span className="ad-metric-icon" aria-hidden="true">
                          <Icon size={18} />
                        </span>
                      </div>
                      <strong className="ad-metric-value">
                        {count(card.value)}
                      </strong>
                      <footer className="ad-metric-footer">
                        <span>{card.hint}</span>
                        <ArrowUpRight size={14} aria-hidden="true" />
                      </footer>
                    </Link>
                  );
                })}
              </section>
            )
          )}

          {/* Unified Operations Queue Card (replaces old yellow banner + Service summary) */}
          <AdminServiceSummary refreshSignal={revision} />

          {/* Main 2-Column SaaS Grid (Left 68% / Right 32%) */}
          {data && (
            <div className="ad-overview-grid">
              {/* Left Column: Recent Verifications, Activity Timeline, Quick Actions */}
              <div className="ad-main-column">
                <section className="ad-panel" aria-label="Hồ sơ xác minh gần đây">
                  <PanelTitle
                    icon={ClipboardList}
                    title="Hồ sơ xác minh gần đây"
                    subtitle="Trạng thái xét duyệt và nhân viên đang phụ trách"
                    to="/admin?view=assignment"
                    link="Xem tất cả"
                  />
                  {data.recentApplications.length ? (
                    <AssignmentTable rows={data.recentApplications} compact />
                  ) : (
                    <div className="ad-state is-compact">
                      <FolderOpen size={24} />
                      <h3>Chưa có hồ sơ xác minh</h3>
                      <p>Hồ sơ đăng ký nhà trọ mới gửi sẽ xuất hiện tại đây.</p>
                    </div>
                  )}
                </section>

                <section className="ad-panel" aria-label="Hoạt động kiểm duyệt gần đây">
                  <PanelTitle
                    icon={Activity}
                    title="Hoạt động kiểm duyệt gần đây"
                    subtitle="5 quyết định kiểm duyệt mới nhất trong hệ thống"
                    to="/admin?view=activity"
                    link="Xem nhật ký"
                  />
                  {data.activities.length ? (
                    <ActivityTimeline rows={data.activities} limit={5} />
                  ) : (
                    <div className="ad-state is-compact">
                      <Activity size={24} />
                      <h3>Chưa có hoạt động kiểm duyệt</h3>
                      <p>Nhật ký xử lý của Staff và Admin sẽ hiển thị tại đây.</p>
                    </div>
                  )}
                </section>

                <section className="ad-panel" aria-label="Truy cập nhanh">
                  <PanelTitle
                    icon={Layers}
                    title="Truy cập nhanh"
                    subtitle="Thao tác quản trị thường dùng trong Admin Portal"
                  />
                  <div className="ad-quick-grid">
                    {quickActions.map(item => {
                      const Icon = item.icon;
                      if (item.onClick) {
                        return (
                          <button
                            key={item.id}
                            type="button"
                            className="ad-quick-item"
                            onClick={item.onClick}
                          >
                            <span className="ad-quick-icon" aria-hidden="true">
                              <Icon size={18} />
                            </span>
                            <div className="ad-quick-copy">
                              <strong>{item.label}</strong>
                              <span>{item.desc}</span>
                            </div>
                            <ArrowRight
                              size={15}
                              className="ad-quick-arrow"
                              aria-hidden="true"
                            />
                          </button>
                        );
                      }
                      return (
                        <Link
                          key={item.id}
                          className="ad-quick-item"
                          to={item.to}
                        >
                          <span className="ad-quick-icon" aria-hidden="true">
                            <Icon size={18} />
                          </span>
                          <div className="ad-quick-copy">
                            <strong>{item.label}</strong>
                            <span>{item.desc}</span>
                          </div>
                          <ArrowRight
                            size={15}
                            className="ad-quick-arrow"
                            aria-hidden="true"
                          />
                        </Link>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Right Column: Account Structure Donut Chart + Staff Team */}
              <aside className="ad-side-column">
                <section className="ad-panel" aria-label="Cơ cấu tài khoản">
                  <PanelTitle
                    icon={Users}
                    title="Cơ cấu tài khoản"
                    subtitle="Phân bố theo vai trò thực tế"
                  />
                  <AccountDonutChart
                    roles={data.roles}
                    totalAccounts={data.totalAccounts}
                  />
                </section>

                <section className="ad-panel" aria-label="Đội ngũ Staff">
                  <PanelTitle
                    icon={UserRoundCheck}
                    title="Đội ngũ Staff"
                    subtitle="Khối lượng hồ sơ đang phụ trách"
                    to="/admin?view=accounts&role=STAFF"
                    link="Xem tất cả"
                  />
                  {data.staff.length ? (
                    <div className="ad-staff-list">
                      {data.staff.slice(0, 5).map(item => (
                        <div key={item.userId} className="ad-staff-row">
                          <span className="ad-avatar" aria-hidden="true">
                            {getInitials(item.name, 'S')}
                          </span>
                          <div className="ad-staff-info">
                            <strong>
                              {item.name || `Staff #${item.userId}`}
                            </strong>
                            <div className="ad-staff-meta">
                              <StatusBadge value={item.status} />
                              <span>{count(item.assigned)} hồ sơ</span>
                            </div>
                          </div>
                          <div className="ad-staff-pending">
                            <strong>{count(item.pending)}</strong>
                            <small>chờ duyệt</small>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="ad-state is-compact">
                      <Users size={22} />
                      <h3>Chưa có tài khoản Staff</h3>
                      <p>Tạo tài khoản Staff để bắt đầu phân công xác minh.</p>
                    </div>
                  )}
                </section>
              </aside>
            </div>
          )}
        </div>
      ) : view === 'accounts' ? (
        <div className="ad-accounts-stack">
          {/* 5 KPI Cards thống kê tài khoản theo vai trò thực tế từ GET /api/admin/dashboard */}
          {overview.loading && !data ? (
            <div
              className="ad-account-kpis"
              aria-label="Đang tải thống kê tài khoản"
            >
              {[0, 1, 2, 3, 4].map(idx => (
                <div
                  key={idx}
                  className="ad-account-kpi ad-account-kpi-skeleton"
                >
                  <div className="ad-skeleton-line sm" />
                  <div className="ad-skeleton-line lg" />
                </div>
              ))}
            </div>
          ) : (
            <section
              className="ad-account-kpis"
              aria-label="Thống kê tài khoản theo vai trò"
            >
              {accountKpiCards.map(kpi => {
                const Icon = ACCOUNT_KPI_ICONS[kpi.key] || Users;
                const isSelected = role === kpi.key;
                return (
                  <button
                    key={kpi.key}
                    type="button"
                    className={`ad-account-kpi tone-${kpi.tone}${isSelected ? ' is-active' : ''}`}
                    aria-pressed={isSelected}
                    /* Click vào KPI Card lọc nhanh danh sách theo vai trò -> change('role', kpi.key) -> GET /api/admin/accounts */
                    onClick={() => change('role', kpi.key)}
                  >
                    <div className="ad-account-kpi-top">
                      <span className="ad-account-kpi-label">{kpi.label}</span>
                      <span className="ad-account-kpi-icon" aria-hidden="true">
                        <Icon size={17} />
                      </span>
                    </div>
                    <strong className="ad-account-kpi-value">
                      {count(kpi.value)}
                    </strong>
                  </button>
                );
              })}
            </section>
          )}

          {/* Card lớn chứa toàn bộ Danh sách tài khoản, bộ lọc kết hợp, bảng 6 cột và phân trang */}
          <section
            className="ad-panel ad-accounts-card"
            aria-label="Danh sách tài khoản"
          >
            <header className="ad-accounts-card-header">
              <h2>Danh sách tài khoản</h2>
              <span className="ad-accounts-total-badge" aria-live="polite">
                {waiting
                  ? 'Đang tải...'
                  : pageData
                  ? `${count(pageData.totalElements)} ${hasActiveAccountFilter ? 'kết quả' : 'tài khoản'}`
                  : '—'}
              </span>
            </header>

            {/* Hàng 1: Ô tìm kiếm (flex: 1) + Dropdown lọc trạng thái */}
            <div className="ad-accounts-toolbar">
              <label className="ad-search ad-accounts-search">
                <Search size={16} aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Tìm kiếm tài khoản theo họ tên, email hoặc số điện thoại"
                  placeholder="Tìm họ tên, email, số điện thoại..."
                  value={q}
                  /* Gõ tìm kiếm -> change('q', ...) -> debounce 250ms -> adminApi.list('accounts', { q, role, ... }) */
                  onChange={e => change('q', e.target.value)}
                />
              </label>

              <select
                className="ad-status-select"
                aria-label="Lọc theo trạng thái tài khoản"
                value={statusFilter}
                /* Chọn trạng thái -> change('status', ...) -> fetchAccountsWithStatusFilter -> GET /api/admin/accounts */
                onChange={e => change('status', e.target.value)}
              >
                {ACCOUNT_STATUS_OPTIONS.map(opt => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Hàng 2: Thanh lọc vai trò dạng segmented control gọn gàng */}
            <div
              className="ad-role-tabs ad-accounts-role-tabs"
              role="tablist"
              aria-label="Lọc tài khoản theo vai trò"
            >
              {ACCOUNT_ROLE_TABS.filter(
                tab => tab.key === 'ALL' || Object.hasOwn(roleLabels, tab.key)
              ).map(tab => (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-label={tab.ariaLabel}
                  aria-selected={role === tab.key}
                  className={`ad-role-tab${role === tab.key ? ' is-active' : ''}`}
                  /* Chọn tab vai trò -> change('role', tab.key) -> GET /api/admin/accounts */
                  onClick={() => change('role', tab.key)}
                >
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>

            {/* Trạng thái Skeleton Loading / Error / Empty / Bảng 6 cột */}
            {waiting ? (
              <div
                className="ad-table-skeleton"
                role="status"
                aria-label="Đang tải danh sách tài khoản"
              >
                {[0, 1, 2, 3, 4].map(rowIdx => (
                  <div key={rowIdx} className="ad-table-skeleton-row">
                    <div className="ad-skeleton-avatar" />
                    <div className="ad-skeleton-line md" />
                    <div className="ad-skeleton-line lg" />
                    <div className="ad-skeleton-line sm" />
                    <div className="ad-skeleton-line sm" />
                    <div className="ad-skeleton-line xs" />
                  </div>
                ))}
              </div>
            ) : list.error ? (
              <div className="ad-state is-error" role="alert">
                <AlertCircle size={24} />
                <h3>Không thể tải danh sách tài khoản</h3>
                <p>{list.error}</p>
                {/* Nút Thử lại -> refresh() -> gọi lại GET /api/admin/accounts */}
                <MotionButton
                  type="button"
                  className="ad-button ad-secondary"
                  onClick={refresh}
                >
                  <RefreshCw size={14} aria-hidden="true" />
                  <span>Thử lại</span>
                </MotionButton>
              </div>
            ) : !pageData?.content?.length ? (
              <div className="ad-state is-compact">
                <FolderOpen size={24} />
                <h3>
                  {hasActiveAccountFilter
                    ? 'Không tìm thấy tài khoản phù hợp'
                    : 'Chưa có tài khoản nào'}
                </h3>
                <p>
                  {hasActiveAccountFilter
                    ? 'Hãy thử điều chỉnh từ khóa tìm kiếm, vai trò hoặc trạng thái lọc.'
                    : 'Các tài khoản người dùng trên hệ thống sẽ hiển thị tại đây.'}
                </p>
                {hasActiveAccountFilter && (
                  <MotionButton
                    type="button"
                    className="ad-button ad-secondary"
                    onClick={clearAccountFilters}
                  >
                    <RotateCcw size={14} aria-hidden="true" />
                    <span>Xóa bộ lọc</span>
                  </MotionButton>
                )}
              </div>
            ) : (
              <AccountTable
                rows={pageData.content}
                currentUserId={user.userId}
                onStatusChange={openStatusChange}
              />
            )}

            {/* Footer phân trang danh sách tài khoản */}
            {!waiting && pageData && !list.error && pageData.totalElements > 0 && (
              <footer className="ad-pagination ad-accounts-pagination">
                <span className="ad-pagination-summary">
                  Hiển thị {count(accountDisplayStart)}–{count(accountDisplayEnd)}{' '}
                  trên {count(pageData.totalElements)} tài khoản
                </span>
                <div className="ad-pagination-controls">
                  {/* Nút Trang trước -> change('page', page - 1) -> GET /api/admin/accounts */}
                  <MotionButton
                    type="button"
                    className="ad-page-nav-btn"
                    aria-label="Trang trước"
                    disabled={pageData.number <= 0}
                    onClick={() => change('page', pageData.number - 1)}
                  >
                    <ChevronLeft size={16} aria-hidden="true" />
                    <span>Trang trước</span>
                  </MotionButton>
                  <span className="ad-page-indicator">
                    Trang {pageData.number + 1} / {Math.max(1, pageData.totalPages)}
                  </span>
                  {/* Nút Trang sau -> change('page', page + 1) -> GET /api/admin/accounts */}
                  <MotionButton
                    type="button"
                    className="ad-page-nav-btn"
                    aria-label="Trang sau"
                    disabled={pageData.number + 1 >= pageData.totalPages}
                    onClick={() => change('page', pageData.number + 1)}
                  >
                    <span>Trang sau</span>
                    <ChevronRight size={16} aria-hidden="true" />
                  </MotionButton>
                </div>
              </footer>
            )}
          </section>
        </div>
      ) : (
        <section className="ad-panel ad-list-panel">
          <PanelTitle
            icon={adminDashboardViews[view][2]}
            title={
              view === 'assignment'
                ? 'Giám sát phân công xác minh'
                : 'Nhật ký kiểm duyệt'
            }
            subtitle={
              view === 'assignment'
                ? 'Theo dõi hồ sơ xác minh, người phụ trách và tiến độ xử lý của đội ngũ Staff.'
                : 'Tổng hợp nhật ký kiểm duyệt toàn hệ thống và lịch sử xử lý vận hành của Staff.'
            }
          />
          {view === 'activity' && (
            <div
              className="ad-role-tabs"
              role="tablist"
              aria-label="Nguồn nhật ký kiểm duyệt"
            >
              <button
                type="button"
                role="tab"
                aria-selected={auditTab === 'system'}
                className={`ad-role-tab${auditTab === 'system' ? ' is-active' : ''}`}
                onClick={() => setAuditTab('system')}
              >
                <span>Nhật ký kiểm duyệt hệ thống</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={auditTab === 'staff'}
                className={`ad-role-tab${auditTab === 'staff' ? ' is-active' : ''}`}
                onClick={() => setAuditTab('staff')}
              >
                <span>Lịch sử kiểm duyệt vận hành</span>
              </button>
            </div>
          )}
          {!(view === 'activity' && auditTab === 'staff') && (
            <div className="ad-filterbar">
              {view !== 'activity' && (
                <label className="ad-search">
                  <Search size={16} aria-hidden="true" />
                  <input
                    aria-label="Tìm dữ liệu quản trị"
                    placeholder="Tìm tên nhà trọ hoặc người nộp hồ sơ..."
                    value={q}
                    onChange={e => change('q', e.target.value)}
                  />
                </label>
              )}
              {view === 'assignment' && (
                <label className="ad-check">
                  <input
                    type="checkbox"
                    checked={unassigned}
                    onChange={e => change('unassigned', e.target.checked)}
                  />
                  Chờ duyệt, chưa phân công
                </label>
              )}
              <span className="ad-result-count" aria-live="polite">
                {waiting
                  ? 'Đang cập nhật...'
                  : pageData
                  ? `${count(pageData.totalElements)} kết quả`
                  : 'Chưa tải dữ liệu'}
              </span>
            </div>
          )}
          {view === 'activity' && auditTab === 'staff' ? (
            staffHistory.loading ? (
              <div className="ad-state" role="status">
                <LoaderCircle className="spin" size={24} />
                <h3>Đang tải lịch sử kiểm duyệt vận hành</h3>
              </div>
            ) : staffHistory.error ? (
              <div className="ad-state is-error" role="alert">
                <AlertCircle size={24} />
                <h3>Chưa thể tải lịch sử vận hành</h3>
                <p>{staffHistory.error}</p>
                <MotionButton
                  type="button"
                  className="ad-button ad-secondary"
                  onClick={refresh}
                >
                  <RefreshCw size={14} />
                  Thử lại
                </MotionButton>
              </div>
            ) : !staffHistory.data?.length ? (
              <div className="ad-state is-compact">
                <FolderOpen size={24} />
                <h3>Chưa có lịch sử kiểm duyệt vận hành</h3>
                <p>Các quyết định thẩm định của đội ngũ Staff sẽ hiển thị tại đây.</p>
              </div>
            ) : (
              <div className="ad-table-wrap">
                <table className="ad-table">
                  <thead>
                    <tr>
                      <th>Phân loại</th>
                      <th>Đối tượng</th>
                      <th>Nhân viên xử lý</th>
                      <th>Quyết định</th>
                      <th>Thời gian</th>
                    </tr>
                  </thead>
                  <tbody>
                    {staffHistory.data.map(item => (
                      <tr key={item.logId}>
                        <td data-label="Phân loại">
                          {TARGET_TYPES[item.targetType] || item.targetType}
                        </td>
                        <td data-label="Đối tượng">
                          {item.targetType === 'PROPERTY_REGISTRATION' ? (
                            <Link
                              className="ad-row-link"
                              to={`/admin/verifications/detail?id=${item.targetId}`}
                            >
                              Hồ sơ #{item.targetId}
                            </Link>
                          ) : (
                            `#${item.targetId}`
                          )}
                        </td>
                        <td data-label="Nhân viên xử lý">
                          {item.staffName || 'Chưa lưu tên'}
                        </td>
                        <td data-label="Quyết định">
                          {ACTION_LABELS[item.action] || item.action}
                        </td>
                        <td data-label="Thời gian">
                          <time>{date(item.createdAt)}</time>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            <>
              <LoadState
                state={{ ...list, loading: waiting }}
                retry={refresh}
                empty={
                  q || role !== 'ALL' || unassigned
                    ? 'Không có kết quả phù hợp'
                    : 'Chưa có dữ liệu'
                }
              >
                {view === 'assignment' ? (
                  <AssignmentTable rows={pageData?.content || []} />
                ) : (
                  <ActivityTimeline rows={pageData?.content || []} />
                )}
              </LoadState>
              {!waiting && pageData && !list.error && (
                <footer className="ad-pagination">
                  <span>
                    {pageData.totalElements
                      ? `Trang ${pageData.number + 1} / ${Math.max(1, pageData.totalPages)} · ${count(pageData.totalElements)} bản ghi`
                      : '0 bản ghi'}
                  </span>
                  <div>
                    <MotionButton
                      type="button"
                      aria-label="Trang trước"
                      disabled={page === 0}
                      onClick={() => change('page', page - 1)}
                    >
                      <ChevronLeft size={17} />
                    </MotionButton>
                    <MotionButton
                      type="button"
                      aria-label="Trang sau"
                      disabled={page + 1 >= pageData.totalPages}
                      onClick={() => change('page', page + 1)}
                    >
                      <ChevronRight size={17} />
                    </MotionButton>
                  </div>
                </footer>
              )}
            </>
          )}
        </section>
      )}

      {/* Modal: Create Staff Account (shared by Quick Actions & Accounts Header) */}
      <Modal
        isOpen={createStaffOpen}
        onClose={() => setCreateStaffOpen(false)}
        maxWidth="540px"
        title="Thêm tài khoản Staff"
        subtitle="Cấp tài khoản nhân viên vận hành và gửi thông tin đăng nhập tự động."
        icon={<UserRoundPlus size={20} color="#0f766e" />}
      >
        <StaffAccountForm embedded
          onCreated={() => {
            setOverviewRevision(value => value + 1);
            setRevision(value => value + 1);
          }}
        />
      </Modal>

      {statusChange && (
        <AccountStatusDialog
          change={statusChange}
          error={statusError}
          busy={savingStatus}
          onCancel={() => setStatusChange(null)}
          onConfirm={saveAccountStatus}
        />
      )}
    </div>
  );
}
