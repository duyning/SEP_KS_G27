import { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  Search,
  Wrench,
} from 'lucide-react';
import {
  formatDateTimeVi,
  INCIDENT_CATEGORY_META,
  INCIDENT_PRIORITY_META,
  INCIDENT_STATUS_META,
  incidentsApi,
} from '../../services/messaging.js';

export default function HostIncidentsPanel({ revision = 0, onOpenIncident }) {
  const [propertyId, setPropertyId] = useState('');
  const [status, setStatus] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [priority, setPriority] = useState('ALL');
  const [q, setQ] = useState('');
  const [page, setPage] = useState(0);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(
    (signal) => {
      setLoading(true);
      setError('');
      incidentsApi
        .hostDashboard(
          { propertyId, status, category, priority, q: q.trim(), page, size: 10 },
          signal
        )
        .then(res => {
          if (!signal?.aborted) setData(res);
        })
        .catch(err => {
          if (!signal?.aborted) setError(err.message || 'Không tải được danh sách báo cáo sự cố.');
        })
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        });
    },
    [propertyId, status, category, priority, q, page]
  );

  useEffect(() => {
    const c = new AbortController();
    const timer = setTimeout(() => load(c.signal), q ? 250 : 0);
    return () => {
      clearTimeout(timer);
      c.abort();
    };
  }, [load, revision, q]);

  const stats = data?.stats || { total: 0, pending: 0, inProgress: 0, resolved: 0 };
  const items = data?.items || [];
  const properties = data?.properties || [];

  return (
    <section className="msg-incidents-dash" aria-label="Quản lý báo cáo sự cố">
      <header className="msg-incidents-head">
        <div>
          <h2>Quản lý báo cáo sự cố</h2>
          <p>Theo dõi, tiếp nhận và cập nhật tiến độ xử lý sự cố từ người thuê tại các nhà trọ.</p>
        </div>
        <button
          type="button"
          className="msg-btn msg-btn-sm"
          disabled={loading}
          onClick={() => load()}
        >
          <RefreshCw size={14} className={loading ? 'msg-spin' : undefined} aria-hidden="true" />
          <span>Làm mới</span>
        </button>
      </header>

      {/* 4 Real KPI Cards */}
      <div className="msg-kpi-grid">
        <article className="msg-kpi-card">
          <span className="msg-kpi-icon"><AlertTriangle size={18} /></span>
          <div>
            <span>Tổng báo cáo</span>
            <strong>{stats.total}</strong>
          </div>
        </article>
        <article className="msg-kpi-card">
          <span className="msg-kpi-icon is-warn"><Clock size={18} /></span>
          <div>
            <span>Chờ tiếp nhận</span>
            <strong className="is-warn">{stats.pending}</strong>
          </div>
        </article>
        <article className="msg-kpi-card">
          <span className="msg-kpi-icon is-teal"><Wrench size={18} /></span>
          <div>
            <span>Đang xử lý</span>
            <strong className="is-teal">{stats.inProgress}</strong>
          </div>
        </article>
        <article className="msg-kpi-card">
          <span className="msg-kpi-icon is-ok"><CheckCircle2 size={18} /></span>
          <div>
            <span>Đã hoàn thành</span>
            <strong className="is-ok">{stats.resolved}</strong>
          </div>
        </article>
      </div>

      {/* Filters Toolbar */}
      <div className="msg-incidents-filters">
        <label className="msg-search msg-incidents-search">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            placeholder="Tìm mã sự cố, tiêu đề hoặc số phòng..."
            value={q}
            onChange={e => {
              setPage(0);
              setQ(e.target.value);
            }}
          />
        </label>

        <select
          className="msg-select"
          aria-label="Lọc theo nhà trọ"
          value={propertyId}
          onChange={e => {
            setPage(0);
            setPropertyId(e.target.value);
          }}
        >
          <option value="">Tất cả nhà trọ</option>
          {properties.map(p => (
            <option key={p.propertyId} value={p.propertyId}>{p.name}</option>
          ))}
        </select>

        <select
          className="msg-select"
          aria-label="Lọc theo trạng thái"
          value={status}
          onChange={e => {
            setPage(0);
            setStatus(e.target.value);
          }}
        >
          <option value="ALL">Tất cả trạng thái</option>
          {Object.entries(INCIDENT_STATUS_META).map(([key, meta]) => (
            <option key={key} value={key}>{meta.label}</option>
          ))}
        </select>

        <select
          className="msg-select"
          aria-label="Lọc theo loại sự cố"
          value={category}
          onChange={e => {
            setPage(0);
            setCategory(e.target.value);
          }}
        >
          <option value="ALL">Tất cả loại sự cố</option>
          {Object.entries(INCIDENT_CATEGORY_META).map(([key, meta]) => (
            <option key={key} value={key}>{meta.label}</option>
          ))}
        </select>

        <select
          className="msg-select"
          aria-label="Lọc theo mức ưu tiên"
          value={priority}
          onChange={e => {
            setPage(0);
            setPriority(e.target.value);
          }}
        >
          <option value="ALL">Tất cả ưu tiên</option>
          {Object.entries(INCIDENT_PRIORITY_META).map(([key, meta]) => (
            <option key={key} value={key}>{meta.label}</option>
          ))}
        </select>
      </div>

      {error && (
        <div className="msg-alert is-danger" role="alert">
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="msg-state" role="status">
          <Loader2 size={22} className="msg-spin" aria-hidden="true" />
          <p>Đang tải danh sách báo cáo sự cố…</p>
        </div>
      ) : items.length === 0 ? (
        <div className="msg-state">
          <CheckCircle2 size={28} aria-hidden="true" />
          <p>Chưa có báo cáo sự cố nào phù hợp bộ lọc hiện tại.</p>
        </div>
      ) : (
        <>
          <div className="msg-table-wrap">
            <table className="msg-table">
              <thead>
                <tr>
                  <th>Mã báo cáo</th>
                  <th>Tiêu đề</th>
                  <th>Nhà trọ / Phòng</th>
                  <th>Người báo cáo</th>
                  <th>Loại</th>
                  <th>Ưu tiên</th>
                  <th>Thời gian</th>
                  <th>Trạng thái</th>
                  <th style={{ textAlign: 'right' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {items.map(item => {
                  const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                  const cat = INCIDENT_CATEGORY_META[item.category] || { label: item.category, tone: 'neutral' };
                  const pr = INCIDENT_PRIORITY_META[item.priority] || { label: item.priority, tone: 'neutral' };
                  return (
                    <tr key={item.id}>
                      <td><strong className="msg-mono">{item.reportCode}</strong></td>
                      <td className="msg-table-title">{item.title}</td>
                      <td>
                        <div><strong>{item.propertyName}</strong></div>
                        <small>Phòng {item.roomNumber}</small>
                      </td>
                      <td>{item.reporterName}</td>
                      <td><span className={`msg-pill is-${cat.tone}`}>{cat.label}</span></td>
                      <td><span className={`msg-pill is-${pr.tone}`}>{pr.label}</span></td>
                      <td><small>{formatDateTimeVi(item.createdAt)}</small></td>
                      <td><span className={`msg-pill is-${st.tone}`}>{st.label}</span></td>
                      <td style={{ textAlign: 'right' }}>
                        <button
                          type="button"
                          className="msg-btn msg-btn-sm"
                          onClick={() => onOpenIncident?.(item.id)}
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

          {data && data.totalPages > 1 && (
            <div className="msg-pagination">
              <span>Trang {data.page + 1} / {data.totalPages} ({data.totalElements} báo cáo)</span>
              <div className="msg-pagination-btns">
                <button
                  type="button"
                  className="msg-btn msg-btn-sm"
                  disabled={page <= 0}
                  onClick={() => setPage(p => Math.max(0, p - 1))}
                >
                  Trang trước
                </button>
                <button
                  type="button"
                  className="msg-btn msg-btn-sm"
                  disabled={page + 1 >= data.totalPages}
                  onClick={() => setPage(p => p + 1)}
                >
                  Trang sau
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </section>
  );
}
