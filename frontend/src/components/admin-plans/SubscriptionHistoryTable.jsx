import { useMemo, useState } from 'react';
import { History, RotateCcw, Search, X } from 'lucide-react';
import Pagination from '../common/Pagination.jsx';
import { formatDateVi, formatVndPrice } from '../subscription/subscription-helpers.js';
import { filterHistoryRows, resolveHistoryStatus } from './admin-plan-helpers.js';

const PAGE_SIZE = 10;

export default function SubscriptionHistoryTable({ rows = [], hosts = [] }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [page, setPage] = useState(1);
  const [expandedId, setExpandedId] = useState(null);

  const hostLookup = useMemo(() => {
    const map = new Map();
    for (const h of hosts) map.set(h.id, h);
    return map;
  }, [hosts]);

  const filtered = useMemo(
    () => filterHistoryRows(rows, hostLookup, { query, statusFilter }),
    [rows, hostLookup, query, statusFilter]
  );

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const hasFilters = Boolean(query.trim()) || statusFilter !== 'ALL';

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
            onChange={e => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          {query && (
            <button
              type="button"
              className="ahp-clear-btn"
              aria-label="Xóa từ khóa tìm kiếm"
              onClick={() => {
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
          onChange={e => {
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
          <button type="button" className="ahp-btn ahp-btn-ghost" onClick={resetFilters}>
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
            <button type="button" className="ahp-btn ahp-btn-secondary" onClick={resetFilters}>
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
                            onClick={() => setExpandedId(isExpanded ? null : item.id)}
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
              onPageChange={setPage}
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
