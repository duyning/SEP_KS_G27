/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Phụ thuộc nội bộ gồm «admin-plan-helpers.js», «Pagination.jsx», «subscription-helpers.js».
 * Được tham chiếu từ «AdminHostPlansPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SubscriptionHistoryTable», «hostLookup», «filtered», «resetFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SubscriptionHistoryTable.jsx · F00280 · docs/modules/M07.md.
 */
import { useMemo, useState } from 'react';
import { History, RotateCcw, Search, X } from 'lucide-react';
import Pagination from '../common/Pagination.jsx';
import { formatDateVi, formatVndPrice } from '../subscription/subscription-helpers.js';
import { filterHistoryRows, resolveHistoryStatus } from './admin-plan-helpers.js';

const PAGE_SIZE = 10;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «visible.length === 0», «hasFilters», «item.expiresAt».
 * Nhận «{ rows = [], hosts = [] }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [hosts]», «useMemo [rows, hostLookup, query, statusFilter]».
 * Điểm gọi chính gồm «useState», «map.set», «filterHistoryRows», «filtered.slice», «Boolean», «query.trim».
 * Trả về cây giao diện cho React render.
 */
export default function SubscriptionHistoryTable({ rows = [], hosts = [] }) {
  /* Trạng thái «query» · truy vấn được cập nhật qua «setQuery». K01309 · Nơi đặt lại gồm resetFilters. */
  const [query, setQuery] = useState('');
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». K01310 · Nơi đặt lại gồm resetFilters. */
  const [statusFilter, setStatusFilter] = useState('ALL');
  /* Trạng thái «page» · trang kết quả được cập nhật qua «setPage». K01311 · Nơi đặt lại gồm resetFilters. */
  const [page, setPage] = useState(1);
  /* Trạng thái «expandedId» được cập nhật qua «setExpandedId». */
  const [expandedId, setExpandedId] = useState(null);

  /* Tính lại «hostLookup» khi phụ thuộc thay đổi, gồm «hosts». */
  /* Điểm gọi chính gồm «map.set». */
  const hostLookup = useMemo(() => {
    const map = new Map();
    for (const h of hosts) map.set(h.id, h);
    return map;
  }, [hosts]);

  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «rows», «hostLookup», «query», «statusFilter». */
  /* Điểm gọi chính gồm «filterHistoryRows». */
  const filtered = useMemo(
    () => filterHistoryRows(rows, hostLookup, { query, statusFilter }),
    [rows, hostLookup, query, statusFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = Boolean(query.trim()) || statusFilter !== 'ALL';

  /*
   * Xử lý «resetFilters» trong phạm vi gói sử dụng.
   * Các lời gọi cập nhật gồm «setQuery», «setStatusFilter», «setPage».
   * H01196 nhận thao tác từ E01268, E01269.
   */
  function resetFilters() {
    setQuery('');
    setStatusFilter('ALL');
    setPage(1);
  }

  return (
    <div className="ahp-table-panel">
      <div className="ahp-table-toolbar">
        <div className="ahp-search-box">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm trong lịch sử cấp gói"
            placeholder="Tìm chủ trọ, tên gói, lý do hoặc mã Admin…"
            value={query}
            /* «Tìm trong lịch sử cấp gói» · cập nhật qua setQuery, setPage. E01265. */ onChange={e => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          {query && (
            <button
              type="button"
              className="ahp-clear-btn"
              aria-label="Xóa từ khóa tìm kiếm"
              /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc query · cập nhật qua setQuery, setPage. E01266. */ onClick={() => {
                setQuery('');
                setPage(1);
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>

        <select
          className="ahp-select-filter"
          aria-label="Lọc theo trạng thái lịch sử"
          value={statusFilter}
          /* «Lọc theo trạng thái lịch sử» · cập nhật qua setStatusFilter, setPage. E01267. */ onChange={e => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">Tất cả trạng thái ({rows.length})</option>
          <option value="ACTIVE">Đang hiệu lực</option>
          <option value="SCHEDULED">Chờ hiệu lực</option>
          <option value="EXPIRED">Hết hạn</option>
          <option value="SUPERSEDED">Đã thay gói</option>
          <option value="REVOKED">Đã thu hồi</option>
        </select>

        {hasFilters && (
          <button type="button" className="ahp-btn ahp-btn-ghost" /* hiển thị phụ thuộc hasFilters · cập nhật qua setQuery, setStatusFilter, setPage. E01268 → H01196. */ onClick={resetFilters}>
            <RotateCcw size={14} aria-hidden="true" />
            <span>Xóa lọc</span>
          </button>
        )}

        <span className="ahp-toolbar-count">
          Hiển thị <strong>{filtered.length}</strong> / {rows.length} bản ghi
        </span>
      </div>

      {visible.length === 0 ? (
        <div className="ahp-empty-box">
          <div className="ahp-empty-icon" aria-hidden="true">
            <History size={22} />
          </div>
          <h3>{hasFilters ? 'Không tìm thấy bản ghi phù hợp' : 'Chưa có lịch sử cấp gói'}</h3>
          <p>
            {hasFilters
              ? 'Hãy thử điều chỉnh từ khóa tìm kiếm hoặc trạng thái lọc.'
              : 'Mọi quyết định cấp, thay đổi và thu hồi gói cho chủ trọ sẽ được lưu trữ tại đây.'}
          </p>
          {hasFilters && (
            <button type="button" className="ahp-btn ahp-btn-secondary" /* «Đặt lại bộ lọc» · hiển thị phụ thuộc hasFilters · cập nhật qua setQuery, setStatusFilter, setPage. E01269 → H01196. */ onClick={resetFilters}>
              Đặt lại bộ lọc
            </button>
          )}
        </div>
      ) : (
        <>
          <div className="ahp-table-scroll">
            <table className="ahp-table ahp-history-table">
              <thead>
                <tr>
                  <th>Chủ trọ</th>
                  <th>Gói được cấp</th>
                  <th>Người thực hiện</th>
                  <th>Thời gian hiệu lực</th>
                  <th>Lý do</th>
                  <th>Trạng thái</th>
                </tr>
              </thead>
              <tbody>
                {visible.map(item => {
                  const host = hostLookup.get(item.hostId);
                  const status = resolveHistoryStatus(item);
                  const startLabel = formatDateVi(item.startsAt) || '—';
                  const endLabel = item.expiresAt ? formatDateVi(item.expiresAt) : 'Không thời hạn';
                  const noteText = item.note?.trim() || '—';
                  const isLongNote = noteText.length > 90;
                  const isExpanded = expandedId === item.id;

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="ahp-host-meta">
                          <strong>{host?.name || `Chủ trọ #${item.hostId}`}</strong>
                          <small>{host?.email ? `${host.email} · #${item.hostId}` : `Mã #${item.hostId}`}</small>
                        </div>
                      </td>

                      <td>
                        <div className="ahp-plan-cell">
                          <strong>{item.planName || '—'}</strong>
                          <small>
                            {item.planType === 'FREE'
                              ? 'Miễn phí'
                              : item.planType === 'LEGACY'
                              ? 'Quyền chuyển tiếp'
                              : `${formatVndPrice(item.price)}đ`}
                          </small>
                        </div>
                      </td>

                      <td>
                        <div className="ahp-actor-cell">
                          <strong>{item.grantedBy != null ? `Admin #${item.grantedBy}` : 'Hệ thống'}</strong>
                          {item.revokedBy != null && (
                            <small>Thu hồi: Admin #{item.revokedBy}</small>
                          )}
                        </div>
                      </td>

                      <td className="ahp-date-cell">
                        <span>{startLabel} → {endLabel}</span>
                        {item.revokedAt && (
                          <small>Thu hồi: {formatDateVi(item.revokedAt)}</small>
                        )}
                      </td>

                      <td className="ahp-note-cell">
                        <p
                          className={isLongNote && !isExpanded ? 'is-clamped' : undefined}
                          title={isLongNote ? noteText : undefined}
                        >
                          {noteText}
                        </p>
                        {isLongNote && (
                          <button
                            type="button"
                            className="ahp-link-toggle"
                            /* hiển thị phụ thuộc isLongNote · cập nhật qua setExpandedId. E01270. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setExpandedId(isExpanded ? null : item.id)}
                          >
                            {isExpanded ? 'Thu gọn' : 'Xem đầy đủ'}
                          </button>
                        )}
                      </td>

                      <td>
                        <span className={`ahp-badge ahp-badge--${status.tone}`}>
                          {status.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {filtered.length > PAGE_SIZE && (
            <Pagination
              currentPage={safePage}
              totalPages={totalPages}
              totalItems={filtered.length}
              pageSize={PAGE_SIZE}
              /* hiển thị phụ thuộc filtered.length > PAGE_SIZE · cập nhật qua setPage. E01271. Setter cục bộ, xem effect khi giá trị đổi. */ onPageChange={setPage}
            />
          )}

          <div className="ahp-table-footnote">
            Hiển thị tối đa 500 lượt cấp gần nhất theo thứ tự mới nhất. Lịch sử cấp gói chỉ đọc và không thể chỉnh sửa.
          </div>
        </>
      )}
    </div>
  );
}
