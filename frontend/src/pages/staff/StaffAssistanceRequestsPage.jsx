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

export default function StaffAssistanceRequestsPage() {
  const { user } = useAuth();
  const notify = useToast();
  const [params, setParams] = useSearchParams();

  const [requests, setRequests] = useState(() => loadSupportTickets());
  const [loadError, setLoadError] = useState('');

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState(() => params.get('ticket') || null);

  const canProcess = ['STAFF', 'ADMIN'].includes(
    String(user?.role || '').toUpperCase()
  );

  // Sync live updates from Host Portal or other tabs
  useEffect(() => subscribeSupportTickets(setRequests), []);

  // Support optional deep-link ?ticket=<id>
  useEffect(() => {
    const ticketParam = params.get('ticket');
    if (ticketParam) setSelectedId(ticketParam);
  }, [params]);

  const stats = useMemo(() => computeSupportStats(requests), [requests]);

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
  const paginatedItems = useMemo(
    () => filteredRequests.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredRequests, safePage]
  );

  const selectedTicket = useMemo(
    () => requests.find(item => item.id === selectedId) || null,
    [requests, selectedId]
  );

  const hasActiveFilters =
    categoryFilter !== 'ALL' ||
    search.trim().length > 0 ||
    sortOrder !== 'NEWEST';

  const handleSelectStatus = nextStatus => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleResetFilters = () => {
    setSearch('');
    setCategoryFilter('ALL');
    setSortOrder('NEWEST');
    setPage(1);
  };

  const openTicketDrawer = id => {
    setSelectedId(id);
  };

  const closeTicketDrawer = () => {
    setSelectedId(null);
    if (params.has('ticket')) {
      const next = new URLSearchParams(params);
      next.delete('ticket');
      setParams(next, { replace: true });
    }
  };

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
              onClick={() => handleSelectStatus(card.key)}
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
              onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Tìm kiếm yêu cầu hỗ trợ"
            />
            {search && (
              <button
                type="button"
                className="ssc-search-clear"
                onClick={() => {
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
              onChange={e => {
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
              onChange={e => {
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
                onClick={handleResetFilters}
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
                onClick={() => handleSelectStatus(tab.key)}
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
              onClick={() => {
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
                onClick={handleResetFilters}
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
                        onClick={() => openTicketDrawer(item.id)}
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
                            onClick={e => {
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
                    onClick={() => openTicketDrawer(item.id)}
                    onKeyDown={e => {
                      if (e.key === 'Enter' || e.key === ' ') {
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
                        onClick={e => {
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
            onPageChange={setPage}
            totalItems={filteredRequests.length}
            pageSize={PAGE_SIZE}
          />
        )}
      </section>

      {/* Right Slide-Over Ticket Processing Drawer */}
      <StaffTicketDrawer
        ticket={selectedTicket}
        canProcess={canProcess}
        onClose={closeTicketDrawer}
        onTransitionStatus={handleTransitionStatus}
        onSendReply={handleSendReply}
      />
    </div>
  );
}
