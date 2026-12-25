/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «admin-plan-helpers.js», «pagination.js».
 * Được tham chiếu từ «AdminHostPlansPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostPlanCell», «HostRowActionMenu», «handlePointer», «handleKey», «HostSubscriptionTableSkeleton», «HostSubscriptionTable», «filterOptions».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostSubscriptionTable.jsx · F00276 · docs/modules/M07.md.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Layers,
  MoreHorizontal,
  Package,
  RefreshCw,
  RotateCcw,
  Search,
  SearchX,
  ShieldAlert,
  ShieldCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { paginationRange } from '../../services/pagination.js';
import {
  buildHostPlanFilterOptions,
  filterHostRows,
  formatHostValidity,
  initialsOf,
  resolveCompactHostStatus,
} from './admin-plan-helpers.js';

const PAGE_SIZE_OPTIONS = [10, 20, 50];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type === 'LEGACY'», «type === 'PAID'».
 * Nhận «{ access }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function HostPlanCell({ access }) {
  const type = access?.type || 'FREE';
  const name = access?.name || 'Free';

  if (type === 'LEGACY') {
    return (
      <div className="ahp-plan-identity">
        <span className="ahp-plan-type-icon is-legacy" aria-hidden="true">
          <ShieldCheck size={16} />
        </span>
        <div className="ahp-plan-identity-text">
          <strong>{name}</strong>
          <small>Chuyển tiếp chủ trọ cũ</small>
        </div>
      </div>
    );
  }

  if (type === 'PAID') {
    return (
      <div className="ahp-plan-identity">
        <span className="ahp-plan-type-icon is-paid" aria-hidden="true">
          <Package size={16} />
        </span>
        <div className="ahp-plan-identity-text">
          <strong>{name}</strong>
          <small>Gói trả phí</small>
        </div>
      </div>
    );
  }

  return (
    <div className="ahp-plan-identity">
      <span className="ahp-plan-type-icon is-free" aria-hidden="true">
        <Layers size={16} />
      </span>
      <div className="ahp-plan-identity-text">
        <strong>{name}</strong>
        <small>Mặc định</small>
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isOpen», «!canRevoke», «placement».
 * Nhận «{ host, busy, isOpen, placement, onToggle, onClose, onRevoke }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [isOpen, onClose]».
 * Điểm gọi chính gồm «useRef», «document.addEventListener».
 * Trả về cây giao diện cho React render.
 */
function HostRowActionMenu({ host, busy, isOpen, placement, onToggle, onClose, onRevoke }) {
  /* Giữ «menuRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const menuRef = useRef(null);
  /* Giữ «triggerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const triggerRef = useRef(null);

  /* Hiệu ứng liên quan đến «onClose», «event.preventDefault», «document.addEventListener» khi phụ thuộc thay đổi, gồm «isOpen», «onClose». Hàm trả về phụ trách dọn dẹp. K01289 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!isOpen) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!menuRef.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «menuRef.current.contains», «onClose».
     */
    const handlePointer = event => {
      if (!menuRef.current?.contains(event.target)) onClose();
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault», «onClose», «triggerRef.current.focus».
     */
    const handleKey = event => {
      if (event.key === 'Escape') {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        onClose();
        triggerRef.current?.focus();
      }
    };
    document.addEventListener('pointerdown', handlePointer);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handlePointer);
      document.removeEventListener('keydown', handleKey);
    };
  }, [isOpen, onClose]);

  const canRevoke = host.access?.type !== 'FREE';
  if (!canRevoke) return null;

  return (
    <div className="ahp-row-menu" ref={menuRef}>
      <button
        ref={triggerRef}
        type="button"
        className="ahp-icon-btn"
        aria-label={`Thao tác khác cho ${host.name || `chủ trọ #${host.id}`}`}
        title="Thao tác khác"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        disabled={busy}
        /* «Thao tác khác» · khóa khi busy. E01229. */ onClick={onToggle}
      >
        <MoreHorizontal size={16} aria-hidden="true" />
      </button>

      {isOpen && (
        <div className={`ahp-row-menu-popover${placement ? ` is-${placement}` : ''}`} role="menu">
          <button
            type="button"
            role="menuitem"
            className="ahp-row-menu-item is-danger"
            disabled={busy}
            /* khóa khi busy · hiển thị phụ thuộc isOpen. E01230. */ onClick={() => {
              onClose();
              onRevoke(host);
            }}
          >
            <ShieldAlert size={15} aria-hidden="true" />
            <span>Thu hồi gói</span>
          </button>
        </div>
      )}
    </div>
  );
}

/* Trả về cây giao diện cho React render. */
function HostSubscriptionTableSkeleton() {
  return (
    <div className="ahp-table-scroll" role="status" aria-label="Đang tải danh sách chủ trọ">
      <table className="ahp-table ahp-hosts-table">
        <thead>
          <tr>
            <th>Chủ trọ</th>
            <th>Gói sử dụng</th>
            <th>Hiệu lực</th>
            <th>Trạng thái</th>
            <th className="ahp-col-actions">Thao tác</th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }, (_, idx) => (
            <tr key={idx}>
              <td>
                <div className="ahp-host-cell">
                  <div className="ahp-sk" style={{ width: 36, height: 36, borderRadius: '50%', flexShrink: 0 }} />
                  <div style={{ display: 'grid', gap: 6, flex: 1 }}>
                    <div className="ahp-sk" style={{ width: '62%', height: 14 }} />
                    <div className="ahp-sk" style={{ width: '80%', height: 12 }} />
                  </div>
                </div>
              </td>
              <td><div className="ahp-sk" style={{ width: 130, height: 16 }} /></td>
              <td><div className="ahp-sk" style={{ width: 112, height: 16 }} /></td>
              <td><div className="ahp-sk" style={{ width: 96, height: 24, borderRadius: 999 }} /></td>
              <td className="ahp-col-actions">
                <div className="ahp-sk" style={{ width: 118, height: 34, marginLeft: 'auto' }} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filterOptions.some(opt => opt.value === planFilter)», «filtered.length», «loading && rows.length === 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [rows, plans]», «useMemo [rows, query, activePlanFilter]».
 * Điểm gọi chính gồm «useState», «buildHostPlanFilterOptions», «filterOptions.some», «filterHostRows», «filtered.slice», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function HostSubscriptionTable({
  rows = [],
  plans = [],
  loading = false,
  error = '',
  busy = false,
  onRetry,
  onGrantHost,
  onRevokeHost,
}) {
  /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery». K01290 · Nơi đặt lại gồm resetFilters. */
  const [query, setQuery] = useState('');
  /* Trạng thái «planFilter» được cập nhật qua «setPlanFilter». K01291 · Nơi đặt lại gồm resetFilters. */
  const [planFilter, setPlanFilter] = useState('ALL');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K01292 · Nơi đặt lại gồm resetFilters. */
  const [page, setPage] = useState(1);
  /* Trạng thái «pageSize» được cập nhật qua «setPageSize». */
  const [pageSize, setPageSize] = useState(10);
  /* Trạng thái «openMenuHostId» được cập nhật qua «setOpenMenuHostId». */
  const [openMenuHostId, setOpenMenuHostId] = useState(null);

  /* Tính lại «filterOptions» khi phụ thuộc thay đổi, gồm «rows», «plans». */
  /* Điểm gọi chính gồm «buildHostPlanFilterOptions». */
  const filterOptions = useMemo(
    () => buildHostPlanFilterOptions(rows, plans),
    [rows, plans]
  );

  // If a previously selected plan filter disappears after refetch, safely reset to ALL
  const activePlanFilter = filterOptions.some(opt => opt.value === planFilter)
    ? planFilter
    : 'ALL';

  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «rows», «query», «activePlanFilter». */
  /* Điểm gọi chính gồm «filterHostRows». */
  const filtered = useMemo(
    () => filterHostRows(rows, { query, typeFilter: activePlanFilter }),
    [rows, query, activePlanFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const visible = filtered.slice(startIdx, startIdx + pageSize);
  const displayStart = filtered.length ? startIdx + 1 : 0;
  const displayEnd = Math.min(startIdx + pageSize, filtered.length);
  const hasFilters = Boolean(query.trim()) || activePlanFilter !== 'ALL';

  /*
   * Xử lý «resetFilters» trong phạm vi chủ trọ · gói sử dụng.
   * Các lời gọi cập nhật gồm «setQuery», «setPlanFilter», «setPage».
   * H01178 nhận thao tác từ E01234, E01236.
   */
  function resetFilters() {
    setQuery('');
    setPlanFilter('ALL');
    setPage(1);
  }

  return (
    <div className="ahp-hosts-section">
      {/* Section Header (reuses tab bar Refresh button to avoid duplicate refresh controls) */}
      <div className="ahp-sub-header">
        <div>
          <h2>Danh sách chủ trọ</h2>
          <p>Theo dõi gói dịch vụ và quyền sử dụng của từng chủ trọ.</p>
        </div>
      </div>

      <div className="ahp-table-panel">
        {/* Compact Single-Row Search & Filter Toolbar */}
        <div className="ahp-hosts-toolbar">
          <div className="ahp-search-box ahp-hosts-search">
            <Search size={16} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm tên, email, mã chủ trọ hoặc tên gói"
              placeholder="Tìm tên, email, mã chủ trọ hoặc tên gói..."
              value={query}
              /* «Tìm tên, email, mã chủ trọ hoặc tên gói» · cập nhật qua setQuery, setPage. E01231. */ onChange={e => {
                setQuery(e.target.value);
                setPage(1);
              }}
            />
            {query && (
              <button
                type="button"
                className="ahp-clear-btn"
                aria-label="Xóa từ khóa tìm kiếm"
                /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc query · cập nhật qua setQuery, setPage. E01232. */ onClick={() => {
                  setQuery('');
                  setPage(1);
                }}
              >
                <X size={14} aria-hidden="true" />
              </button>
            )}
          </div>

          <select
            className="ahp-select-filter ahp-hosts-plan-select"
            aria-label="Lọc theo gói sử dụng"
            value={activePlanFilter}
            /* «Lọc theo gói sử dụng» · cập nhật qua setPlanFilter, setPage. E01233. */ onChange={e => {
              setPlanFilter(e.target.value);
              setPage(1);
            }}
          >
            {filterOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div className="ahp-hosts-toolbar-meta">
            <span className="ahp-toolbar-count" role="status" aria-live="polite">
              Hiển thị <strong>{filtered.length}</strong> / {rows.length} chủ trọ
            </span>

            {hasFilters && (
              <button
                type="button"
                className="ahp-btn ahp-btn-ghost ahp-btn-sm"
                /* hiển thị phụ thuộc hasFilters · cập nhật qua setQuery, setPlanFilter, setPage. E01234 → H01178. */ onClick={resetFilters}
              >
                <RotateCcw size={13} aria-hidden="true" />
                <span>Xóa bộ lọc</span>
              </button>
            )}
          </div>
        </div>

        {/* Body States: Loading Skeleton / Error / Empty / No Results / Data Table */}
        {loading && rows.length === 0 ? (
          <HostSubscriptionTableSkeleton />
        ) : error && rows.length === 0 ? (
          <div className="ahp-empty-box is-error" role="alert">
            <div className="ahp-empty-icon is-danger" aria-hidden="true">
              <AlertCircle size={22} />
            </div>
            <h3>Không tải được danh sách chủ trọ</h3>
            <p>{error}</p>
            {onRetry && (
              <button type="button" className="ahp-btn ahp-btn-secondary" /* hiển thị phụ thuộc onRetry. E01235. Tra nơi truyền E02641. */ onClick={onRetry}>
                <RefreshCw size={14} aria-hidden="true" />
                <span>Thử lại</span>
              </button>
            )}
          </div>
        ) : rows.length === 0 ? (
          <div className="ahp-empty-box">
            <div className="ahp-empty-icon" aria-hidden="true">
              <Users size={22} />
            </div>
            <h3>Chưa có chủ trọ</h3>
            <p>
              Hiện chưa có tài khoản chủ trọ nào đang hoạt động trong hệ thống.
            </p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="ahp-empty-box">
            <div className="ahp-empty-icon" aria-hidden="true">
              <SearchX size={22} />
            </div>
            <h3>Không tìm thấy chủ trọ</h3>
            <p>Thử thay đổi từ khóa hoặc bộ lọc.</p>
            <button type="button" className="ahp-btn ahp-btn-secondary" /* hiển thị phụ thuộc nhánh của filtered.length === 0 · cập nhật qua setQuery, setPlanFilter, setPage. E01236 → H01178. */ onClick={resetFilters}>
              <RotateCcw size={14} aria-hidden="true" />
              <span>Xóa bộ lọc</span>
            </button>
          </div>
        ) : (
          <>
            <div className="ahp-table-scroll">
              <table className="ahp-table ahp-hosts-table">
                <thead>
                  <tr>
                    <th>Chủ trọ</th>
                    <th>Gói sử dụng</th>
                    <th>Hiệu lực</th>
                    <th>Trạng thái</th>
                    <th className="ahp-col-actions">Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((host, rowIdx) => {
                    const status = resolveCompactHostStatus(host.access);
                    const validity = formatHostValidity(host.access);
                    const emailDisplay = host.email || 'Chưa có email';

                    return (
                      <tr key={host.id}>
                        <td data-label="Chủ trọ">
                          <div className="ahp-host-cell">
                            <span className="ahp-avatar" aria-hidden="true">
                              {initialsOf(host.name, host.email)}
                            </span>
                            <div className="ahp-host-meta">
                              <strong className="ahp-host-name">
                                {host.name || `Chủ trọ #${host.id}`}
                              </strong>
                              <span
                                className="ahp-host-sub"
                                title={`${emailDisplay} · #${host.id}`}
                              >
                                <span className="ahp-email-truncate">{emailDisplay}</span>
                                <span className="ahp-host-id">#{host.id}</span>
                              </span>
                            </div>
                          </div>
                        </td>

                        <td data-label="Gói sử dụng">
                          <HostPlanCell access={host.access} />
                        </td>

                        <td data-label="Hiệu lực" className="ahp-validity-cell">
                          <span className={`ahp-validity-primary ${validity.expired ? 'is-expired' : ''}`}>
                            {validity.primary}
                          </span>
                          {(validity.secondary || validity.remainingDays != null) && (
                            <span className="ahp-validity-secondary">
                              {validity.secondary}
                              {validity.secondary && validity.remainingDays != null && ' · '}
                              {validity.remainingDays != null && `Còn ${validity.remainingDays} ngày`}
                            </span>
                          )}
                        </td>

                        <td data-label="Trạng thái">
                          <span
                            className={`ahp-status-dot-pill is-${status.tone}`}
                            title={status.tooltip}
                          >
                            <span className="ahp-status-dot" aria-hidden="true" />
                            <span>{status.label}</span>
                          </span>
                        </td>

                        <td data-label="Thao tác" className="ahp-col-actions">
                          <div className="ahp-row-actions">
                            <button
                              type="button"
                              className="ahp-btn ahp-btn-secondary ahp-btn-sm"
                              /* khóa khi busy · hiển thị phụ thuộc nhánh của filtered.length === 0. E01237. Tra nơi truyền E02642. */ onClick={() => onGrantHost(host.id)}
                              disabled={busy}
                            >
                              <UserPlus size={14} aria-hidden="true" />
                              <span>Cấp / đổi gói</span>
                            </button>

                            <HostRowActionMenu
                              host={host}
                              busy={busy}
                              isOpen={openMenuHostId === host.id}
                              placement={visible.length === 1 ? 'left' : rowIdx >= visible.length - 1 ? 'up' : ''}
                              /* hiển thị phụ thuộc nhánh của filtered.length === 0 · cập nhật qua setOpenMenuHostId. E01238. Setter cục bộ, xem effect khi giá trị đổi. */ onToggle={() =>
                                setOpenMenuHostId(prev => (prev === host.id ? null : host.id))
                              }
                              /* hiển thị phụ thuộc nhánh của filtered.length === 0 · cập nhật qua setOpenMenuHostId. E01239. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setOpenMenuHostId(null)}
                              /* hiển thị phụ thuộc nhánh của filtered.length === 0. E01240. Tra nơi truyền E02643. */ onRevoke={onRevokeHost}
                            />
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
            <div className="ahp-pagination-bar">
              <div className="ahp-pagination-summary">
                Hiển thị <strong>{displayStart}–{displayEnd}</strong> trên{' '}
                <strong>{filtered.length}</strong> kết quả
                {hasFilters && <span> (tổng {rows.length} chủ trọ)</span>}
              </div>

              <div className="ahp-pagination-controls">
                <label className="ahp-page-size-select">
                  <span>Mỗi trang</span>
                  <select
                    aria-label="Số bản ghi mỗi trang"
                    value={pageSize}
                    /* «Số bản ghi mỗi trang» · hiển thị phụ thuộc nhánh của filtered.length === 0 · cập nhật qua setPageSize, setPage. E01241. */ onChange={e => {
                      setPageSize(Number(e.target.value));
                      setPage(1);
                    }}
                  >
                    {PAGE_SIZE_OPTIONS.map(size => (
                      <option key={size} value={size}>{size}</option>
                    ))}
                  </select>
                </label>

                {totalPages > 1 && (
                  <nav className="ahp-page-buttons" aria-label="Phân trang danh sách chủ trọ">
                    <button
                      type="button"
                      className="ahp-page-btn"
                      aria-label="Trang trước"
                      title="Trang trước"
                      disabled={safePage <= 1}
                      /* «Trang trước» · khóa khi safePage <= 1 · hiển thị phụ thuộc totalPages > 1 · cập nhật qua setPage. E01242. */ onClick={() => setPage(p => Math.max(1, p - 1))}
                    >
                      <ChevronLeft size={15} aria-hidden="true" />
                    </button>

                    {paginationRange(safePage, totalPages).map(item =>
                      typeof item === 'string' ? (
                        <span key={item} className="ahp-page-ellipsis" aria-hidden="true">…</span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`ahp-page-btn ${item === safePage ? 'is-active' : ''}`}
                          aria-current={item === safePage ? 'page' : undefined}
                          /* hiển thị phụ thuộc nhánh của typeof item === 'string' · cập nhật qua setPage. E01243. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPage(item)}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="ahp-page-btn"
                      aria-label="Trang sau"
                      title="Trang sau"
                      disabled={safePage >= totalPages}
                      /* «Trang sau» · khóa khi safePage >= totalPages · hiển thị phụ thuộc totalPages > 1 · cập nhật qua setPage. E01244. */ onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    >
                      <ChevronRight size={15} aria-hidden="true" />
                    </button>
                  </nav>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
