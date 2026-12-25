/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho chủ trọ · hỗ trợ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «Pagination.jsx», «CreateSupportTicketModal.jsx», «TicketDetailDrawer.jsx», «support-helpers.js», «AuthContext.jsx», «host.js».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostSupportPage», «stats», «filteredRequests», «paginatedRequests», «selectedRequest», «handleSelectStatus», «handleClearFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostSupportPage.jsx · F00492 · docs/modules/M13.md. Mở qua /host/support. ROOM_HOST, ADMIN.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!controller.signal.aborted && Array.isArray(data?.records)», «active», «viewMode === 'table'».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [user?.userId]», «useMemo [requests]».
 * Điểm gọi chính gồm «useAuth», «useToast», «useState», «loadSupportTickets», «subscribeSupportTickets», «catch».
 * Các lời gọi cập nhật gồm «setProperties».
 * Trả về cây giao diện cho React render.
 */
export default function HostSupportPage() {
  const { user } = useAuth();
  const notify = useToast();

  /* Trạng thái «requests» được cập nhật qua «setRequests». K02673 · Nơi đặt lại gồm handleCreateTicket, handleSendReply. */
  const [requests, setRequests] = useState(() => loadSupportTickets());
  /* Trạng thái «properties» được cập nhật qua «setProperties» trong «HostSupportPage». */
  const [properties, setProperties] = useState([]);
  /* Trạng thái «loadError» được cập nhật qua «setLoadError». */
  const [loadError, setLoadError] = useState('');

  // Keep Host support list & drawer synchronized with Staff portal updates
  /* Hiệu ứng liên quan đến «subscribeSupportTickets» với danh sách phụ thuộc rỗng. */
  useEffect(() => subscribeSupportTickets(setRequests), []);

  /* Trạng thái «viewMode» được cập nhật qua «setViewMode». */
  const [viewMode, setViewMode] = useState('table');
  /* Trạng thái «search» được cập nhật qua «setSearch». K02678 · Nơi đặt lại gồm handleClearFilters. */
  const [search, setSearch] = useState('');
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». K02679 · Nơi đặt lại gồm handleSelectStatus, handleClearFilters, handleCreateTicket. */
  const [statusFilter, setStatusFilter] = useState('PENDING');
  /* Trạng thái «categoryFilter» được cập nhật qua «setCategoryFilter». K02680 · Nơi đặt lại gồm handleClearFilters. */
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  /* Trạng thái «sortOrder» được cập nhật qua «setSortOrder». */
  const [sortOrder, setSortOrder] = useState('NEWEST');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K02682 · Nơi đặt lại gồm handleSelectStatus, handleClearFilters, handleCreateTicket. */
  const [page, setPage] = useState(1);

  /* Trạng thái «isCreateOpen» được cập nhật qua «setIsCreateOpen». K02683 · Nơi đặt lại gồm handleCreateTicket. */
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  /* Trạng thái «selectedRequestId» được cập nhật qua «setSelectedRequestId». K02684 · Nơi đặt lại gồm renderTicketCard. */
  const [selectedRequestId, setSelectedRequestId] = useState(null);

  // Load real host properties so host can optionally tag a property on a support ticket.
  /* Hiệu ứng liên quan đến «catch», «then», «hostApi.property» khi phụ thuộc thay đổi, gồm «user.userId». Hàm trả về phụ trách dọn dẹp. K02685 · Có nhánh dọn tài nguyên qua controller.abort. */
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

  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «requests». */
  /* Điểm gọi chính gồm «computeSupportStats». */
  const stats = useMemo(() => computeSupportStats(requests), [requests]);

  /* Tính lại «filteredRequests» khi phụ thuộc thay đổi, gồm «requests», «statusFilter», «categoryFilter», «search», «sortOrder». */
  /* Điểm gọi chính gồm «filterAndSortSupportRequests». */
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
  /* Tính lại «paginatedRequests» khi phụ thuộc thay đổi, gồm «filteredRequests», «safePage». */
  /* Điểm gọi chính gồm «filteredRequests.slice». */
  const paginatedRequests = useMemo(
    () => filteredRequests.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredRequests, safePage]
  );

  /* Tính lại «selectedRequest» khi phụ thuộc thay đổi, gồm «requests», «selectedRequestId». */
  /* Điểm gọi chính gồm «requests.find». */
  const selectedRequest = useMemo(
    () => requests.find(r => r.id === selectedRequestId) || null,
    [requests, selectedRequestId]
  );

  const hasActiveFilters =
    categoryFilter !== 'ALL' || search.trim().length > 0;

  /*
   * Xử lý thao tác «handleSelectStatus» trong phạm vi chủ trọ · hỗ trợ.
   * Nhận «nextStatus» từ bên gọi.
   * Các lời gọi cập nhật gồm «setStatusFilter», «setPage».
   * H02259 nhận thao tác từ E02947, E02954.
   */
  const handleSelectStatus = nextStatus => {
    setStatusFilter(nextStatus);
    setPage(1);
  };

  /*
   * Xử lý thao tác «handleClearFilters» trong phạm vi chủ trọ · hỗ trợ.
   * Các lời gọi cập nhật gồm «setStatusFilter», «setCategoryFilter», «setSearch», «setPage».
   * H02260 nhận thao tác từ E02956.
   */
  const handleClearFilters = () => {
    setStatusFilter('ALL');
    setCategoryFilter('ALL');
    setSearch('');
    setPage(1);
  };

  /*
   * Điểm gọi chính gồm «createHostSupportTicket», «notify».
   * Nhận «payload» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRequests», «setIsCreateOpen», «setStatusFilter», «setPage».
   * H02261 nhận thao tác từ E02962.
   */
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

  /*
   * Điểm gọi chính gồm «appendSupportReply», «notify».
   * Nhận «ticketId», «text» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRequests».
   * H02262 nhận thao tác từ E02964.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «key === 'PENDING'», «key === 'IN_PROGRESS'», «key === 'RESOLVED'».
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «HostSupportPage».
   * H02263 được tham chiếu từ HostSupportPage.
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

  /*
   * Điểm gọi chính gồm «getCategoryLabel», «formatSupportDate».
   * Nhận «item» từ bên gọi.
   * Trả về cây giao diện cho React render.
   */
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
        /* cập nhật qua setSelectedRequestId. E02944. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSelectedRequestId(item.id)}
        /* cập nhật qua setSelectedRequestId. E02945. */ onKeyDown={e => {
          if (e.key === 'Enter' || e.key === ' ') {
            /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
            /* cập nhật qua setIsCreateOpen. E02946. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setIsCreateOpen(true)}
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
              /* cập nhật qua setStatusFilter, setPage. E02947 → H02259. */ onClick={() => handleSelectStatus(card.key)}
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
              /* «Tìm kiếm yêu cầu hỗ trợ» · cập nhật qua setSearch, setPage. E02948. */ onChange={e => {
                setSearch(e.target.value);
                setPage(1);
              }}
              aria-label="Tìm kiếm yêu cầu hỗ trợ"
            />
            {search && (
              <button
                type="button"
                className="hsc-search-clear"
                /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc search · cập nhật qua setSearch, setPage. E02949. */ onClick={() => {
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
              /* «Lọc theo loại vấn đề» · cập nhật qua setCategoryFilter, setPage. E02950. */ onChange={e => {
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
              /* «Sắp xếp danh sách» · cập nhật qua setSortOrder, setPage. E02951. */ onChange={e => {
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
                /* «Xem dạng bảng» · cập nhật qua setViewMode. E02952. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setViewMode('table')}
              >
                <List size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                className={`hsc-view-btn${viewMode === 'grid' ? ' is-active' : ''}`}
                aria-pressed={viewMode === 'grid'}
                title="Xem dạng lưới"
                aria-label="Xem dạng lưới"
                /* «Xem dạng lưới» · cập nhật qua setViewMode. E02953. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setViewMode('grid')}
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
                /* cập nhật qua setStatusFilter, setPage. E02954 → H02259. */ onClick={() => handleSelectStatus(tab.key)}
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
            <button type="button" className="hsc-btn" /* hiển thị phụ thuộc nhánh của loadError · cập nhật qua setLoadError. E02955. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLoadError('')}>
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
              <button type="button" className="hsc-btn" /* «Xóa bộ lọc» · hiển thị phụ thuộc nhánh của hasActiveFilters · cập nhật qua setStatusFilter, setCategoryFilter, setSearch. E02956 → H02260. */ onClick={handleClearFilters}>
                Xóa bộ lọc
              </button>
            ) : (
              <button
                type="button"
                className="hsc-btn hsc-btn-primary"
                /* hiển thị phụ thuộc nhánh của hasActiveFilters · cập nhật qua setIsCreateOpen. E02957. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setIsCreateOpen(true)}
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
                        /* hiển thị phụ thuộc nhánh của viewMode === 'table' · cập nhật qua setSelectedRequestId. E02958. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setSelectedRequestId(item.id)}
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
                            /* hiển thị phụ thuộc nhánh của viewMode === 'table' · cập nhật qua setSelectedRequestId. E02959. */ onClick={e => {
                              /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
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
            /* hiển thị phụ thuộc !loadError && filteredRequests.length > 0 · cập nhật qua setPage. E02960. Setter cục bộ, xem effect khi giá trị đổi. */ onPageChange={next => setPage(next)}
          />
        )}
      </section>

      {/* Create Support Ticket Modal */}
      <CreateSupportTicketModal
        isOpen={isCreateOpen}
        /* cập nhật qua setIsCreateOpen. E02961. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setIsCreateOpen(false)}
        /* cập nhật qua setRequests, setIsCreateOpen, setStatusFilter. E02962 → H02261. */ onSubmit={handleCreateTicket}
        properties={properties}
      />

      {/* Right Slide-Over Ticket Detail Drawer */}
      <TicketDetailDrawer
        ticket={selectedRequest}
        /* cập nhật qua setSelectedRequestId. E02963. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setSelectedRequestId(null)}
        /* cập nhật qua setRequests. E02964 → H02262. */ onSendReply={handleSendReply}
      />
    </div>
  );
}
