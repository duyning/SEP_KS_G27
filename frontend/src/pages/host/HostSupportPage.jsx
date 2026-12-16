import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Headset,
  Inbox,
  LayoutGrid,
  List,
  MessageSquare,
  Plus,
  Search,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { hostApi } from '../../services/host.js';
import {
  appendSupportReply,
  createHostSupportTicket,
  loadSupportTickets,
  subscribeSupportTickets,
} from '../../services/support-tickets-store.js';
import Pagination from '../../components/common/Pagination.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import CreateSupportTicketModal from '../../components/support/CreateSupportTicketModal.jsx';
import TicketDetailDrawer, {
  SupportStatusBadge,
} from '../../components/support/TicketDetailDrawer.jsx';
import {
  SUPPORT_CATEGORIES,
  SUPPORT_STATUS_TABS,
  computeSupportStats,
  filterAndSortSupportRequests,
  formatSupportDate,
  getCategoryLabel,
} from '../../components/support/support-helpers.js';
import '../../styles/host-support-center.css';

const PAGE_SIZE = 8;

export default function HostSupportPage() {
  const { user } = useAuth();
  const notify = useToast();

  const [requests, setRequests] = useState(() => loadSupportTickets());
  const [properties, setProperties] = useState([]);
  const [loadError, setLoadError] = useState('');

  // Keep Host support list & drawer synchronized with Staff portal updates
  useEffect(() => subscribeSupportTickets(setRequests), []);

  const [viewMode, setViewMode] = useState('table');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [sortOrder, setSortOrder] = useState('NEWEST');
  const [page, setPage] = useState(1);

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  // Load real host properties so host can optionally tag a property on a support ticket.
  useEffect(() => {
    const controller = new AbortController();
    hostApi
      .property(controller.signal)
      .then(data => {
        if (!controller.signal.aborted && Array.isArray(data?.records)) {
          setProperties(data.records.filter(r => r && r.name));
        }
      })
      .catch(() => {
        // Non-blocking: support center remains usable even if property list is unavailable.
      });
    return () => controller.abort();
  }, [user?.userId]);

  const stats = useMemo(() => computeSupportStats(requests), [requests]);

  const filteredRequests = useMemo(
    () =>
      filterAndSortSupportRequests(requests, {
        statusFilter,
        categoryFilter,
        search,
        sortOrder,
      }),
    [requests, statusFilter, categoryFilter, search, sortOrder]
  );

  const totalPages = Math.max(1, Math.ceil(filteredRequests.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedRequests = useMemo(
    () => filteredRequests.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredRequests, safePage]
  );

  const selectedRequest = useMemo(
    () => requests.find(r => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  );

  const hasActiveFilters =
    categoryFilter !== 'ALL' || search.trim().length > 0;

  const handleSelectStatus = nextStatus => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSearch('');
    setPage(1);
  };

  const handleCreateTicket = async payload => {
    const { tickets } = createHostSupportTicket({
      subject: payload.subject,
      category: payload.category,
      content: payload.content,
      propertyId: payload.propertyId || null,
      propertyName: payload.propertyName || '',
      hostUser: user,
    });
    setRequests(tickets);
    setIsCreateOpen(false);
    setStatusFilter('PENDING');
    setPage(1);
    notify('Đã gửi yêu cầu hỗ trợ tới đội ngũ NestHub.', 'success');
  };

  const handleSendReply = async (ticketId, text) => {
    const authorName = user?.fullName || user?.email || 'Chủ trọ';
    const { tickets } = appendSupportReply(ticketId, {
      role: 'HOST',
      author: authorName,
      text,
    });
    setRequests(tickets);
    notify('Đã gửi phản hồi bổ sung tới Staff.', 'success');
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
      label: 'Tổng yêu cầu',
      value: stats.total,
      tone: 'primary',
      icon: FileText,
    },
    {
      key: 'PENDING',
      label: 'Chờ tiếp nhận',
      value: stats.pending,
      tone: 'warning',
      icon: Clock,
    },
    {
      key: 'IN_PROGRESS',
      label: 'Đang xử lý',
      value: stats.inProgress,
      tone: 'processing',
      icon: MessageSquare,
    },
    {
      key: 'RESOLVED',
      label: 'Đã hoàn tất',
      value: stats.resolved,
      tone: 'success',
      icon: CheckCircle2,
    },
  ];

  const renderTicketCard = item => {
    const title = item.subject || item.title;
    const content = item.content || item.description;
    const categoryText = getCategoryLabel(item.category, item.categoryLabel);
    return (
      <article
        key={item.id}
        className="hsc-card"
        tabIndex={0}
        role="button"
        onClick={() => setSelectedRequestId(item.id)}
        onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setSelectedRequestId(item.id);
          }
        }}
      >
        <div className="hsc-card-top">
          <span className="hsc-cat-chip">{categoryText}</span>
          <SupportStatusBadge status={item.status} label={item.statusLabel} />
        </div>

        <h3 className="hsc-card-title">{title}</h3>
        <p className="hsc-card-preview">{content}</p>

        {(item.assignedStaff || item.propertyName) && (
          <div className="hsc-ticket-submeta">
            {item.assignedStaff && (
              <span>
                <User size={12} aria-hidden="true" />
                Phụ trách: {item.assignedStaff}
              </span>
            )}
            {item.propertyName && (
              <span>
                <Building2 size={12} aria-hidden="true" />
                {item.propertyName}
              </span>
            )}
          </div>
        )}

        <div className="hsc-card-footer">
          <span className="hsc-date">{formatSupportDate(item.createdAt)}</span>
          <span className="hsc-btn hsc-btn-sm">
            <Eye size={13} aria-hidden="true" />
            <span>Chi tiết</span>
          </span>
        </div>
      </article>
    );
  };

  return (
    <div className="hsc-page">
      {/* Compact Page Header (Host Topbar already displays H1 "Yêu cầu hỗ trợ") */}
      <header className="hsc-page-header">
        <p className="hsc-page-subtitle">
          Kết nối và theo dõi yêu cầu hỗ trợ từ NestHub.
        </p>

        <div className="hsc-page-actions">
          <button
            type="button"
            className="hsc-btn hsc-btn-primary"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus size={16} aria-hidden="true" />
            <span>Gửi yêu cầu hỗ trợ</span>
          </button>
        </div>
      </header>

      {/* Compact Support Information Banner */}
      <section className="hsc-info-banner" aria-label="Thông tin đội ngũ hỗ trợ">
        <div className="hsc-info-banner-main">
          <div className="hsc-info-icon" aria-hidden="true">
            <Headset size={20} />
          </div>
          <div className="hsc-info-copy">
            <div className="hsc-info-title-row">
              <h2 className="hsc-info-title">Đội ngũ hỗ trợ NestHub</h2>
            </div>
            <p className="hsc-info-desc">
              Hỗ trợ kỹ thuật, kiểm định hồ sơ nhà trọ và xử lý vấn đề vận hành dành cho chủ trọ.
            </p>
          </div>
        </div>

        <div className="hsc-info-hours">
          <Clock size={14} aria-hidden="true" />
          <span>08:00–18:00, Thứ 2–Thứ 7</span>
        </div>
      </section>

      {/* 4 Interactive Statistics Cards */}
      <section className="hsc-stats-grid" aria-label="Thống kê yêu cầu hỗ trợ">
        {statCards.map(card => {
          const Icon = card.icon;
          const active = statusFilter === card.key;
          return (
            <button
              key={card.key}
              type="button"
              className={`hsc-stat-card tone-${card.tone}${active ? ' is-active' : ''}`}
              aria-pressed={active}
              onClick={() => handleSelectStatus(card.key)}
            >
              <div className="hsc-stat-meta">
                <span className="hsc-stat-label">{card.label}</span>
                <span className="hsc-stat-value">{card.value}</span>
              </div>
              <span className="hsc-stat-icon" aria-hidden="true">
                <Icon size={19} />
              </span>
            </button>
          );
        })}
      </section>

      {/* Unified Ticket Management Container */}
      <section className="hsc-panel" aria-label="Danh sách yêu cầu hỗ trợ">
        <div className="hsc-panel-head">
          <div className="hsc-panel-title-wrap">
            <h2 className="hsc-panel-title">Danh sách yêu cầu</h2>
            <span className="hsc-count-pill">{filteredRequests.length} phiếu</span>
          </div>
        </div>

        {/* Single-Row Desktop Toolbar (no duplicate status dropdown) */}
        <div className="hsc-toolbar">
          <div className="hsc-search-wrap">
            <Search size={15} className="hsc-search-icon" aria-hidden="true" />
            <input
              type="text"
              className="hsc-search-input"
              placeholder="Tìm theo tiêu đề, nội dung hoặc nhân viên phụ trách..."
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
                className="hsc-search-clear"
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

          <div className="hsc-toolbar-controls">
            <select
              className="hsc-select"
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
              className="hsc-select"
              aria-label="Sắp xếp danh sách"
              value={sortOrder}
              onChange={e => {
                setSortOrder(e.target.value);
                setPage(1);
              }}
            >
              <option value="NEWEST">Mới nhất</option>
              <option value="OLDEST">Cũ nhất</option>
            </select>

            <div className="hsc-view-toggle" role="group" aria-label="Chế độ hiển thị">
              <button
                type="button"
                className={`hsc-view-btn${viewMode === 'table' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'table'}
                title="Xem dạng bảng"
                aria-label="Xem dạng bảng"
                onClick={() => setViewMode('table')}
              >
                <List size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`hsc-view-btn${viewMode === 'grid' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'grid'}
                title="Xem dạng lưới"
                aria-label="Xem dạng lưới"
                onClick={() => setViewMode('grid')}
              >
                <LayoutGrid size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Synchronized Status Tabs */}
        <div className="hsc-tabs" role="tablist" aria-label="Lọc theo trạng thái xử lý">
          {SUPPORT_STATUS_TABS.map(tab => {
            const active = statusFilter === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                className={`hsc-tab${active ? ' is-active' : ''}`}
                onClick={() => handleSelectStatus(tab.key)}
              >
                <span>{tab.label}</span>
                <span className="hsc-tab-count">{tabCountFor(tab.key)}</span>
              </button>
            );
          })}
        </div>

        {/* Error / Empty / Data Views */}
        {loadError ? (
          <div className="hsc-state" role="alert">
            <div className="hsc-state-icon is-error" aria-hidden="true">
              <AlertCircle size={22} />
            </div>
            <h3>Không thể tải danh sách yêu cầu</h3>
            <p>{loadError}</p>
            <button type="button" className="hsc-btn" onClick={() => setLoadError('')}>
              <span>Thử lại</span>
            </button>
          </div>
        ) : filteredRequests.length === 0 ? (
          <div className="hsc-state">
            <div className="hsc-state-icon" aria-hidden="true">
              <Inbox size={22} />
            </div>
            <h3>
              {hasActiveFilters
                ? 'Không tìm thấy yêu cầu phù hợp'
                : 'Chưa có yêu cầu hỗ trợ nào'}
            </h3>
            <p>
              {hasActiveFilters
                ? 'Thử thay đổi từ khóa tìm kiếm, loại vấn đề hoặc trạng thái để xem thêm phiếu hỗ trợ.'
                : 'Nếu gặp vấn đề trong quá trình quản lý nhà trọ, hãy gửi yêu cầu để đội ngũ NestHub hỗ trợ.'}
            </p>
            {hasActiveFilters ? (
              <button type="button" className="hsc-btn" onClick={handleClearFilters}>
                Xóa bộ lọc
              </button>
            ) : (
              <button
                type="button"
                className="hsc-btn hsc-btn-primary"
                onClick={() => setIsCreateOpen(true)}
              >
                <Plus size={15} aria-hidden="true" />
                <span>Gửi yêu cầu hỗ trợ</span>
              </button>
            )}
          </div>
        ) : viewMode === 'table' ? (
          <>
            <div className="hsc-table-wrap">
              <table className="hsc-table">
                <thead>
                  <tr>
                    <th>Tiêu đề & nội dung</th>
                    <th>Loại vấn đề</th>
                    <th>Trạng thái</th>
                    <th>Ngày gửi</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedRequests.map(item => {
                    const title = item.subject || item.title;
                    const content = item.content || item.description;
                    const categoryText = getCategoryLabel(
                      item.category,
                      item.categoryLabel
                    );
                    const isSelected = selectedRequestId === item.id;
                    return (
                      <tr
                        key={item.id}
                        className={isSelected ? 'is-selected' : ''}
                        onClick={() => setSelectedRequestId(item.id)}
                      >
                        <td className="hsc-ticket-main">
                          <div className="hsc-ticket-title" title={title}>
                            {title}
                          </div>
                          <div className="hsc-ticket-preview" title={content}>
                            {content}
                          </div>
                          {(item.assignedStaff || item.propertyName) && (
                            <div className="hsc-ticket-submeta">
                              {item.assignedStaff && (
                                <span>
                                  <User size={12} aria-hidden="true" />
                                  Phụ trách: {item.assignedStaff}
                                </span>
                              )}
                              {item.propertyName && (
                                <span>
                                  <Building2 size={12} aria-hidden="true" />
                                  {item.propertyName}
                                </span>
                              )}
                            </div>
                          )}
                        </td>
                        <td>
                          <span className="hsc-cat-chip">{categoryText}</span>
                        </td>
                        <td>
                          <SupportStatusBadge
                            status={item.status}
                            label={item.statusLabel}
                          />
                        </td>
                        <td>
                          <span className="hsc-date">
                            {formatSupportDate(item.createdAt)}
                          </span>
                        </td>
                        <td className="hsc-row-actions">
                          <button
                            type="button"
                            className="hsc-btn hsc-btn-sm"
                            onClick={e => {
                              e.stopPropagation();
                              setSelectedRequestId(item.id);
                            }}
                          >
                            <Eye size={14} aria-hidden="true" />
                            <span>Chi tiết</span>
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Responsive Mobile Ticket Cards */}
            <div className="hsc-mobile-cards">
              {paginatedRequests.map(renderTicketCard)}
            </div>
          </>
        ) : (
          <div className="hsc-cards-grid">
            {paginatedRequests.map(renderTicketCard)}
          </div>
        )}

        {!loadError && filteredRequests.length > 0 && (
          <Pagination
            currentPage={safePage}
            totalPages={totalPages}
            totalItems={filteredRequests.length}
            pageSize={PAGE_SIZE}
            onPageChange={next => setPage(next)}
          />
        )}
      </section>

      {/* Create Support Ticket Modal */}
      <CreateSupportTicketModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSubmit={handleCreateTicket}
        properties={properties}
      />

      {/* Right Slide-Over Ticket Detail Drawer */}
      <TicketDetailDrawer
        ticket={selectedRequest}
        onClose={() => setSelectedRequestId(null)}
        onSendReply={handleSendReply}
      />
    </div>
  );
}
