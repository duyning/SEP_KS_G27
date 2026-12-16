import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Building2,
  Clock,
  RefreshCw,
  ShieldAlert,
  X,
} from 'lucide-react';
import {
  formatDateTimeVi,
  INCIDENT_CATEGORY_META,
  INCIDENT_STATUS_META,
} from '../../../../services/messaging.js';

const STATUS_FILTERS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ tiếp nhận' },
  { key: 'ACTIVE', label: 'Đang xử lý' },
  { key: 'RESOLVED', label: 'Đã hoàn thành' },
  { key: 'CANCELLED', label: 'Đã hủy' },
];

const IN_PROGRESS_SET = new Set(['ACKNOWLEDGED', 'IN_PROGRESS', 'WAITING_CONFIRMATION']);

export default function MyIncidentReportsDrawer({
  open,
  reports = [],
  loading = false,
  error = '',
  onRefresh,
  onSelectReport,
  onClose,
}) {
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    if (!open) return undefined;
    const onKey = e => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const stats = useMemo(() => {
    let pending = 0;
    let inProgress = 0;
    let resolved = 0;
    for (const r of reports) {
      if (r.status === 'PENDING') pending++;
      else if (IN_PROGRESS_SET.has(r.status)) inProgress++;
      else if (r.status === 'RESOLVED') resolved++;
    }
    return { pending, inProgress, resolved };
  }, [reports]);

  const filtered = useMemo(() => {
    return reports.filter(r => {
      if (statusFilter === 'ALL') return true;
      if (statusFilter === 'PENDING') return r.status === 'PENDING';
      if (statusFilter === 'ACTIVE') return IN_PROGRESS_SET.has(r.status);
      if (statusFilter === 'RESOLVED') return r.status === 'RESOLVED';
      if (statusFilter === 'CANCELLED') return r.status === 'CANCELLED';
      return true;
    });
  }, [reports, statusFilter]);

  if (!open) return null;

  return (
    <div
      className="tm-drawer-backdrop"
      role="presentation"
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.();
      }}
    >
      <aside className="tm-reports-drawer" role="dialog" aria-modal="true" aria-labelledby="tm-my-reports-title">
        <header className="tm-drawer-head">
          <div className="tm-drawer-head-copy">
            <span className="tm-drawer-icon" aria-hidden="true">
              <ShieldAlert size={18} />
            </span>
            <div>
              <h2 id="tm-my-reports-title">Báo cáo của tôi</h2>
              <p>Theo dõi tiến độ xử lý các sự cố bạn đã gửi tới chủ trọ.</p>
            </div>
          </div>
          <div className="tm-drawer-head-actions">
            <button
              type="button"
              className="msg-icon-btn sm"
              title="Làm mới danh sách"
              aria-label="Làm mới danh sách báo cáo"
              disabled={loading}
              onClick={onRefresh}
            >
              <RefreshCw size={15} className={loading ? 'msg-spin' : ''} />
            </button>
            <button type="button" className="msg-icon-btn sm" aria-label="Đóng" onClick={onClose}>
              <X size={18} />
            </button>
          </div>
        </header>

        <div className="tm-drawer-body">
          {/* 3 Real Status Stats */}
          <div className="tm-drawer-stats" aria-label="Thống kê báo cáo của bạn">
            <div className="tm-drawer-stat is-warn">
              <span>Chờ tiếp nhận</span>
              <strong>{stats.pending}</strong>
            </div>
            <div className="tm-drawer-stat is-teal">
              <span>Đang xử lý</span>
              <strong>{stats.inProgress}</strong>
            </div>
            <div className="tm-drawer-stat is-ok">
              <span>Đã hoàn thành</span>
              <strong>{stats.resolved}</strong>
            </div>
          </div>

          {/* Status Filter Chips */}
          <div className="tm-drawer-filters" role="tablist" aria-label="Lọc báo cáo theo trạng thái">
            {STATUS_FILTERS.map(f => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={statusFilter === f.key}
                className={statusFilter === f.key ? 'is-active' : ''}
                onClick={() => setStatusFilter(f.key)}
              >
                {f.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="msg-alert is-danger" role="alert">
              <AlertCircle size={15} aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}

          {loading ? (
            <p className="msg-state" role="status">Đang tải danh sách báo cáo…</p>
          ) : filtered.length === 0 ? (
            <div className="tm-drawer-empty">
              <ShieldAlert size={24} aria-hidden="true" />
              <p>
                {statusFilter === 'ALL'
                  ? 'Bạn chưa gửi báo cáo sự cố nào.'
                  : 'Không có báo cáo nào thuộc trạng thái này.'}
              </p>
            </div>
          ) : (
            <ul className="tm-report-cards">
              {filtered.map(item => {
                const st = INCIDENT_STATUS_META[item.status] || { label: item.status, tone: 'neutral' };
                const cat = INCIDENT_CATEGORY_META[item.category] || { label: item.category, tone: 'neutral' };
                return (
                  <li key={item.id} className="tm-report-card">
                    <div className="tm-report-card-top">
                      <span className={`msg-pill is-${cat.tone}`}>{cat.label}</span>
                      <span className={`msg-pill is-${st.tone}`}>{st.label}</span>
                    </div>
                    <h4>{item.title}</h4>
                    <div className="tm-report-card-meta">
                      <span>
                        <Building2 size={12} aria-hidden="true" /> {item.propertyName} · Phòng {item.roomNumber}
                      </span>
                    </div>
                    <div className="tm-report-card-foot">
                      <span className="tm-report-dates">
                        <Clock size={12} aria-hidden="true" /> Tạo: {formatDateTimeVi(item.createdAt)}
                        {item.updatedAt && item.updatedAt !== item.createdAt
                          ? ` · Cập nhật: ${formatDateTimeVi(item.updatedAt)}`
                          : ''}
                      </span>
                      <button
                        type="button"
                        className="msg-btn msg-btn-sm"
                        onClick={() => onSelectReport?.(item.id)}
                      >
                        Xem chi tiết
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
