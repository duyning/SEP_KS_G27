/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho vận hành · hỗ trợ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Pagination.jsx», «StaffTicketDrawer.jsx», «support-helpers.js», «AuthContext.jsx», «support-tickets-store.js», «staff-support-center.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffAssistanceRequestsPage», «stats», «filteredRequests», «paginatedItems», «selectedTicket», «handleSelectStatus», «handleResetFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffAssistanceRequestsPage.jsx · F00519 · docs/modules/M13.md. Mở qua /staff/assistance, /admin/assistance. STAFF, ADMIN, ADMIN.
 */
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Inbox,
  MessageSquare,
  Search,
  UserCheck,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import Pagination from '../../components/common/Pagination.jsx';
import StaffTicketDrawer, {
  StaffSupportStatusBadge,
} from '../../components/support/StaffTicketDrawer.jsx';
import {
  SUPPORT_CATEGORIES,
  computeSupportStats,
  formatSupportDate,
  getCategoryLabel,
  getInitials,
  normalizeSupportStatus,
} from '../../components/support/support-helpers.js';
import {
  appendSupportReply,
  getStaffActionMeta,
  loadSupportTickets,
  subscribeSupportTickets,
  transitionSupportTicketStatus,
} from '../../services/support-tickets-store.js';
import '../../styles/staff-support-center.css';

const PAGE_SIZE = 6;

const STAFF_STATUS_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ tiếp nhận' },
  { key: 'IN_PROGRESS', label: 'Đang xử lý' },
  { key: 'RESOLVED', label: 'Đã giải quyết' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ticketParam», «statusFilter !== 'ALL'», «bucket !== statusFilter».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [params]», «useMemo [requests]».
 * Điểm gọi chính gồm «useAuth», «useToast», «useSearchParams», «useState», «loadSupportTickets», «params.get».
 * Các lời gọi cập nhật gồm «setSelectedId».
 * Trả về cây giao diện cho React render.
 */
export default function StaffAssistanceRequestsPage() {
  const { user } = useAuth();
  const notify = useToast();
  const [params, setParams] = useSearchParams();

  /* Trạng thái «requests» được cập nhật qua «setRequests». K03130 · Nơi đặt lại gồm handleTransitionStatus, handleSendReply. */
  const [requests, setRequests] = useState(() => loadSupportTickets());
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». */
  const [loadError, setLoadError] = useState('');

  /* Trạng thái «search» được cập nhật qua «setSearch». K03132 · Nơi đặt lại gồm handleResetFilters. */
  const [search, setSearch] = useState('');
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». K03133 · Nơi đặt lại gồm handleSelectStatus. */
  const [statusFilter, setStatusFilter] = useState('PENDING');
  /* Trạng thái «categoryFilter» được cập nhật qua «setCategoryFilter». K03134 · Nơi đặt lại gồm handleResetFilters. */
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  /* Trạng thái «sortOrder» được cập nhật qua «setSortOrder». K03135 · Nơi đặt lại gồm handleResetFilters. */
  const [sortOrder, setSortOrder] = useState('NEWEST');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K03136 · Nơi đặt lại gồm handleSelectStatus, handleResetFilters. */
  const [page, setPage] = useState(1);
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId» trong «StaffAssistanceRequestsPage». K03137 · Nơi đặt lại gồm openTicketDrawer, closeTicketDrawer. */
  const [selectedId, setSelectedId] = useState(() => params.get('ticket') || null);

  const canProcess = ['STAFF', 'ADMIN'].includes(
    String(user?.role || '').toUpperCase()
  );

  // Sync live updates from Host Portal or other tabs
  /* Hiệu ứng liên quan đến «subscribeSupportTickets» với danh sách phụ thuộc rỗng. */
  useEffect(() => subscribeSupportTickets(setRequests), []);

  // Support optional deep-link ?ticket=<id>
  /* Hiệu ứng liên quan đến «params.get», «setSelectedId» khi phụ thuộc thay đổi, gồm «params». */
  useEffect(() => {
    const ticketParam = params.get('ticket');
    if (ticketParam) setSelectedId(ticketParam);
  }, [params]);

  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «requests». */
  /* Điểm gọi chính gồm «computeSupportStats». */
  const stats = useMemo(() => computeSupportStats(requests), [requests]);

  /* Tính lại «filteredRequests» khi phụ thuộc thay đổi, gồm «requests», «statusFilter», «categoryFilter», «search», «sortOrder». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter !== 'ALL'», «bucket !== statusFilter», «categoryFilter !== 'ALL' && item.category !== categoryFilter».
   * Điểm gọi chính gồm «toLowerCase», «search.trim», «sort», «requests.filter», «normalizeSupportStatus», «join».
   */
  const filteredRequests = useMemo(() => {
    const query = search.trim().toLowerCase();
    return requests
      .filter(item => {
        if (statusFilter !== 'ALL') {
          const bucket = normalizeSupportStatus(item.status).bucket;
          if (bucket !== statusFilter) return false;
        }
        if (categoryFilter !== 'ALL' && item.category !== categoryFilter) {
          return false;
        }
        if (query) {
          const haystack = [
            item.code,
            item.id,
            item.title,
            item.description,
            item.hostName,
            item.propertyTitle,
            item.categoryLabel,
          ]
            .filter(Boolean)
            .join(' ')
            .toLowerCase();
          if (!haystack.includes(query)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortOrder === 'OLDEST') {
          return (Date.parse(a.createdAt) || 0) - (Date.parse(b.createdAt) || 0);
        }
        if (sortOrder === 'UPDATED') {
          return (Date.parse(b.updatedAt) || 0) - (Date.parse(a.updatedAt) || 0);
        }
        return (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
      });
  }, [requests, statusFilter, categoryFilter, search, sortOrder]);

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  /* Tính lại «paginatedItems» khi phụ thuộc thay đổi, gồm «filteredRequests», «safePage». */
  /* Điểm gọi chính gồm «filteredRequests.slice». */
  const paginatedItems = useMemo(
    () => filteredRequests.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredRequests, safePage]
  );

  /* Tính lại «selectedTicket» khi phụ thuộc thay đổi, gồm «requests», «selectedId». */
  /* Điểm gọi chính gồm «requests.find». */
  const selectedTicket = useMemo(
    () => requests.find(item => item.id === selectedId) || null,
    [requests, selectedId]
  );

  const hasActiveFilters =
    categoryFilter !== 'ALL' ||
    search.trim().length > 0 ||
    sortOrder !== 'NEWEST';

  /*
   * Xử lý thao tác «handleSelectStatus» trong phạm vi vận hành · hỗ trợ.
   * Nhận «nextStatus» từ bên gọi.
   * Các lời gọi cập nhật gồm «setStatusFilter», «setPage».
   * H02508 nhận thao tác từ E03466, E03472.
   */
  const handleSelectStatus = nextStatus => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  /*
   * Xử lý thao tác «handleResetFilters» trong phạm vi vận hành · hỗ trợ.
   * Các lời gọi cập nhật gồm «setSearch», «setCategoryFilter», «setSortOrder», «setPage».
   * H02509 nhận thao tác từ E03471, E03474.
   */
  const handleResetFilters = () => {
    setSearch('');
    setCategoryFilter('ALL');
    setSortOrder('NEWEST');
    setPage(1);
  };

  /*
   * Xử lý «openTicketDrawer» trong phạm vi vận hành · hỗ trợ.
   * Nhận «id» · định danh từ bên gọi.
   * Các lời gọi cập nhật gồm «setSelectedId».
   * H02510 nhận thao tác từ E03475, E03476, E03477.
   */
  const openTicketDrawer = id => {
    setSelectedId(id);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «params.has('ticket')».
   * Điểm gọi chính gồm «params.has», «next.delete».
   * Các lời gọi cập nhật gồm «setSelectedId», «setParams».
   * H02511 nhận thao tác từ E03481.
   */
  const closeTicketDrawer = () => {
    setSelectedId(null);
    if (params.has('ticket')) {
      const next = new URLSearchParams(params);
      next.delete('ticket');
      setParams(next, { replace: true });
    }
  };

  /*
   * Điểm gọi chính gồm «transitionSupportTicketStatus», «notify».
   * Nhận «ticketId», «nextStatus», «note = ''» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRequests».
   * Xử lý lỗi qua «err», «throw».
   * H02512 nhận thao tác từ E03482.
   */
  const handleTransitionStatus = async (ticketId, nextStatus, note = '') => {
    try {
      const { ticket, tickets } = transitionSupportTicketStatus(ticketId, {
        nextStatus,
        staffUser: user,
        note,
      });
      setRequests(tickets);
      notify(
        `Đã cập nhật trạng thái yêu cầu sang: ${ticket.statusLabel}`,
        'success'
      );
    } catch (err) {
      notify(err?.message || 'Không thể cập nhật trạng thái yêu cầu.', 'error');
      throw err;
    }
  };

  /*
   * Điểm gọi chính gồm «appendSupportReply», «notify».
   * Nhận «ticketId», «text» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRequests».
   * H02513 nhận thao tác từ E03483.
   */
  const handleSendReply = async (ticketId, text) => {
    const staffName = user?.fullName || user?.email || 'Nhân viên NestHub';
    const { tickets } = appendSupportReply(ticketId, {
      role: 'STAFF',
      author: `${staffName} (Staff)`,
      text,
    });
    setRequests(tickets);
    notify('Đã gửi phản hồi tới chủ trọ.', 'success');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'PENDING'», «key === 'IN_PROGRESS'», «key === 'RESOLVED'».
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «StaffAssistanceRequestsPage».
   * H02514 được tham chiếu từ StaffAssistanceRequestsPage.
   */
  const tabCountFor = key => {
    if (key === 'PENDING') return stats.pending;
    if (key === 'IN_PROGRESS') return stats.inProgress;
    if (key === 'RESOLVED') return stats.resolved;
    return stats.total;
  };

  const statCards = [
    {
      key: 'ALL',
      label: 'Được giao cho tôi',
      sub: 'Tổng phụ trách',
      value: stats.total,
      tone: 'primary',
      icon: UserCheck,
    },
    {
      key: 'PENDING',
      label: 'Chờ tiếp nhận',
      sub: 'Chưa tiếp nhận',
      value: stats.pending,
      tone: 'warning',
      icon: Clock,
    },
    {
      key: 'IN_PROGRESS',
      label: 'Đang xử lý',
      sub: 'Đang trao đổi',
      value: stats.inProgress,
      tone: 'processing',
      icon: MessageSquare,
    },
    {
      key: 'RESOLVED',
      label: 'Đã giải quyết',
      sub: 'Đã hoàn tất',
      value: stats.resolved,
      tone: 'success',
      icon: CheckCircle2,
    },
  ];

  return (
    <div className="ssc-page">
      {/* Compact Page Header (Staff Topbar already renders H1 & live status chip) */}
      <header className="ssc-page-header">
        <p className="ssc-page-subtitle">
          Tiếp nhận, xử lý và theo dõi yêu cầu từ chủ trọ.
        </p>
      </header>

      {/* 4 Interactive Statistics Cards */}
      <section className="ssc-stats-grid" aria-label="Thống kê yêu cầu hỗ trợ">
        {statCards.map(card => {
          const Icon = card.icon;
          const active = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              className={`ssc-stat-card tone-${card.tone}${active ? ' is-active' : ''}`}
              aria-pressed={active}
              /* cập nhật qua setStatusFilter, setPage. E03466 → H02508. */ onClick={() => handleSelectStatus(card.key)}
            >
              <div className="ssc-stat-meta">
                <span className="ssc-stat-label">{card.label}</span>
                <span className="ssc-stat-value">{card.value}</span>
                <span className="ssc-stat-sub">{card.sub}</span>
              </div>
              <span className="ssc-stat-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
            </button>
          );
        })}
      </section>

      {/* Unified Ticket Management Container */}
      <section className="ssc-panel" aria-label="Quản lý danh sách yêu cầu hỗ trợ">
        <div className="ssc-panel-head">
          <div className="ssc-panel-title-wrap">
            <h2 className="ssc-panel-title">Danh sách yêu cầu</h2>
            <span className="ssc-count-pill">
              {filteredRequests.length} yêu cầu
            </span>
          </div>
        </div>

        {/* Single-Row Desktop Toolbar (no duplicate status dropdown) */}
        <div className="ssc-toolbar">
          <div className="ssc-search-wrap">
            <Search size={15} className="ssc-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="ssc-search-input"
              placeholder="Tìm theo tiêu đề, nội dung, chủ trọ hoặc nhà trọ..."
              value={search}
              /* «Tìm kiếm yêu cầu hỗ trợ» · cập nhật qua setSearch, setPage. E03467. */ onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Tìm kiếm yêu cầu hỗ trợ"
            />
            {search && (
              <button
                type="button"
                className="ssc-search-clear"
                /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc search · cập nhật qua setSearch, setPage. E03468. */ onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
                aria-label="Xóa từ khóa tìm kiếm"
                title="Xóa tìm kiếm"
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="ssc-toolbar-controls">
            <select
              className="ssc-select"
              aria-label="Lọc theo loại vấn đề"
              value={categoryFilter}
              /* «Lọc theo loại vấn đề» · cập nhật qua setCategoryFilter, setPage. E03469. */ onChange={e => {
                setCategoryFilter(e.target.value);
                setPage(1);
              }}
            >
              <option value="ALL">Tất cả loại vấn đề</option>
              {SUPPORT_CATEGORIES.map(c => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>

            <select
              className="ssc-select"
              aria-label="Sắp xếp yêu cầu"
              value={sortOrder}
              /* «Sắp xếp yêu cầu» · cập nhật qua setSortOrder, setPage. E03470. */ onChange={e => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
            >
              <option value="NEWEST">Mới nhất trước</option>
              <option value="OLDEST">Cũ nhất trước</option>
              <option value="UPDATED">Cập nhật gần nhất</option>
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                className="ssc-btn ssc-btn-outline ssc-btn-sm"
                /* «Xóa bộ lọc» · hiển thị phụ thuộc hasActiveFilters · cập nhật qua setSearch, setCategoryFilter, setSortOrder. E03471 → H02509. */ onClick={handleResetFilters}
              >
                Xóa bộ lọc
              </button>
            )}
          </div>
        </div>

        {/* Synchronized Status Tabs */}
        <div
          className="ssc-tabs"
          role="tablist"
          aria-label="Lọc yêu cầu theo trạng thái"
        >
          {STAFF_STATUS_TABS.map(tab => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`ssc-tab${active ? ' is-active' : ''}`}
                /* cập nhật qua setStatusFilter, setPage. E03472 → H02508. */ onClick={() => handleSelectStatus(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="ssc-tab-count">{tabCountFor(tab.key)}</span>
              </button>
            );
          })}
        </div>

        {/* Error / Empty / Table & Mobile Cards */}
        {loadError ? (
          <div className="ssc-state" role="alert">
            <div className="ssc-state-icon" aria-hidden="true">
              <AlertCircle size={22} color="#dc2626" />
            </div>
            <h3>Không thể tải danh sách yêu cầu</h3>
            <p>{loadError}</p>
            <button
              type="button"
              className="ssc-btn ssc-btn-outline"
              /* «Thử lại» · hiển thị phụ thuộc nhánh của loadError · cập nhật qua setLoadError, setRequests. E03473 → H03514. */ onClick={() => {
                setLoadError('');
                setRequests(loadSupportTickets());
              }}
            >
              Thử lại
            </button>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="ssc-state">
            <div className="ssc-state-icon" aria-hidden="true">
              <Inbox size={22} />
            </div>
            <h3>
              {hasActiveFilters
                ? 'Không tìm thấy yêu cầu phù hợp'
                : 'Chưa có yêu cầu hỗ trợ nào'}
            </h3>
            <p>
              {hasActiveFilters
                ? 'Thử điều chỉnh từ khóa tìm kiếm, loại vấn đề hoặc trạng thái để xem các yêu cầu khác.'
                : 'Các yêu cầu hỗ trợ từ chủ trọ được phân công cho bạn sẽ hiển thị tại đây.'}
            </p>
            {hasActiveFilters && (
              <button
                type="button"
                className="ssc-btn ssc-btn-outline"
                /* «Đặt lại bộ lọc» · hiển thị phụ thuộc hasActiveFilters · cập nhật qua setSearch, setCategoryFilter, setSortOrder. E03474 → H02509. */ onClick={handleResetFilters}
              >
                Đặt lại bộ lọc
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Desktop 6-Column Table (fixed proportional widths — zero horizontal scroll) */}
            <div className="ssc-table-wrap">
              <table className="ssc-table">
                <colgroup>
                  <col style={{ width: '28%' }} />
                  <col style={{ width: '20%' }} />
                  <col style={{ width: '15%' }} />
                  <col style={{ width: '10%' }} />
                  <col style={{ width: '14%' }} />
                  <col style={{ width: '13%' }} />
                </colgroup>
                <thead>
                  <tr>
                    <th>Tiêu đề & nội dung</th>
                    <th>Chủ trọ / Nhà trọ</th>
                    <th>Loại vấn đề</th>
                    <th>Ngày gửi</th>
                    <th>Trạng thái</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map(item => {
                    const action = getStaffActionMeta(item.status);
                    const categoryText = getCategoryLabel(
                      item.category,
                      item.categoryLabel
                    );
                    const isSelected = selectedId === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? 'is-selected' : ''}
                        /* hiển thị phụ thuộc nhánh của filteredRequests.length === 0 · cập nhật qua setSelectedId. E03475 → H02510. */ onClick={() => openTicketDrawer(item.id)}
                      >
                        <td className="ssc-ticket-col">
                          <div className="ssc-ticket-title" title={item.title}>
                            {item.title}
                          </div>
                          <div
                            className="ssc-ticket-preview"
                            title={item.description}
                          >
                            {item.description}
                          </div>
                        </td>
                        <td>
                          <div className="ssc-host-cell">
                            <span
                              className="ssc-host-avatar"
                              aria-hidden="true"
                            >
                              {getInitials(item.hostName, 'CT')}
                            </span>
                            <div className="ssc-host-text">
                              <div
                                className="ssc-host-name"
                                title={item.hostName}
                              >
                                {item.hostName}
                              </div>
                              <div
                                className="ssc-property-name"
                                title={item.propertyTitle}
                              >
                                {item.propertyTitle || 'Chưa gắn nhà trọ'}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td>
                          <span className="ssc-cat-chip" title={categoryText}>
                            {categoryText}
                          </span>
                        </td>
                        <td>
                          <span className="ssc-date">
                            {formatSupportDate(item.createdAt)}
                          </span>
                        </td>
                        <td>
                          <StaffSupportStatusBadge
                            status={item.status}
                            label={item.statusLabel}
                          />
                        </td>
                        <td className="ssc-row-actions">
                          <button
                            type="button"
                            className={`ssc-btn ssc-btn-${action.variant} ssc-btn-sm`}
                            /* hiển thị phụ thuộc nhánh của filteredRequests.length === 0 · cập nhật qua setSelectedId. E03476 → H02510. */ onClick={e => {
                              /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                              e.stopPropagation();
                              openTicketDrawer(item.id);
                            }}
                          >
                            {action.label}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile Ticket Cards (zero horizontal overflow) */}
            <div className="ssc-mobile-cards">
              {paginatedItems.map(item => {
                const action = getStaffActionMeta(item.status);
                const categoryText = getCategoryLabel(
                  item.category,
                  item.categoryLabel
                );
                return (
                  <article
                    key={item.id}
                    className="ssc-mobile-card"
                    tabIndex={0}
                    role="button"
                    /* hiển thị phụ thuộc nhánh của filteredRequests.length === 0 · cập nhật qua setSelectedId. E03477 → H02510. */ onClick={() => openTicketDrawer(item.id)}
                    /* hiển thị phụ thuộc nhánh của filteredRequests.length === 0 · cập nhật qua setSelectedId. E03478 → H02510. */ onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                        e.preventDefault();
                        openTicketDrawer(item.id);
                      }
                    }}
                  >
                    <div className="ssc-mobile-card-top">
                      <span className="ssc-cat-chip">{categoryText}</span>
                      <StaffSupportStatusBadge
                        status={item.status}
                        label={item.statusLabel}
                      />
                    </div>
                    <div className="ssc-ticket-title">{item.title}</div>
                    <div className="ssc-ticket-preview">{item.description}</div>
                    <div className="ssc-host-cell">
                      <span className="ssc-host-avatar" aria-hidden="true">
                        {getInitials(item.hostName, 'CT')}
                      </span>
                      <div className="ssc-host-text">
                        <div className="ssc-host-name">{item.hostName}</div>
                        <div className="ssc-property-name">
                          {item.propertyTitle || categoryText}
                        </div>
                      </div>
                    </div>
                    <div className="ssc-mobile-card-footer">
                      <span className="ssc-date">
                        {formatSupportDate(item.createdAt)}
                      </span>
                      <button
                        type="button"
                        className={`ssc-btn ssc-btn-${action.variant} ssc-btn-sm`}
                        /* hiển thị phụ thuộc nhánh của filteredRequests.length === 0 · cập nhật qua setSelectedId. E03479 → H02510. */ onClick={e => {
                          /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                          e.stopPropagation();
                          openTicketDrawer(item.id);
                        }}
                      >
                        {action.label}
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          </>
        )}

        {/* Compact Pagination Footer */}
        {!loadError && filteredRequests.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            /* hiển thị phụ thuộc !loadError && filteredRequests.length > 0 · cập nhật qua setPage. E03480. Setter cục bộ, xem effect khi giá trị đổi. */ onPageChange={setPage}
            totalItems={filteredRequests.length}
            pageSize={PAGE_SIZE}
          />
        )}
      </section>

      {/* Right Slide-Over Ticket Processing Drawer */}
      <StaffTicketDrawer
        ticket={selectedTicket}
        canProcess={canProcess}
        /* xét params.has('ticket') · cập nhật qua setSelectedId, setParams. E03481 → H02511. */ onClose={closeTicketDrawer}
        /* cập nhật qua setRequests. E03482 → H02512. */ onTransitionStatus={handleTransitionStatus}
        /* cập nhật qua setRequests. E03483 → H02513. */ onSendReply={handleSendReply}
      />
    </div>
  );
}
