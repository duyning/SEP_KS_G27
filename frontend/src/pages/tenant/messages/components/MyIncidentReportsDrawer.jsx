/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Màn hình hoặc route cho sự cố · báo cáo.
 * Phụ thuộc nội bộ gồm «messaging.js».
 * Được tham chiếu từ «MessagesPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MyIncidentReportsDrawer», «onKey», «stats», «filtered».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MyIncidentReportsDrawer.jsx · F00534 · docs/modules/M13.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «r.status === 'PENDING'», «IN_PROGRESS_SET.has(r.status)».
 * Nhận «{ open, reports = [], loading = false, error = '', onRefresh, onSelectReport, onClose, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [open, onClose]», «useMemo [reports]», «useMemo [reports, statusFilter]».
 * Điểm gọi chính gồm «useState», «window.addEventListener», «IN_PROGRESS_SET.has», «reports.filter», «STATUS_FILTERS.map», «filtered.map».
 * Trả về cây giao diện cho React render.
 */
export default function MyIncidentReportsDrawer({
  open,
  reports = [],
  loading = false,
  error = '',
  onRefresh,
  onSelectReport,
  onClose,
}) {
  /* Trạng thái «statusFilter» được cập nhật qua «setStatusFilter». */
  const [statusFilter, setStatusFilter] = useState('ALL');

  /* Hiệu ứng liên quan đến «window.addEventListener», «window.removeEventListener» khi phụ thuộc thay đổi, gồm «open», «onClose». Hàm trả về phụ trách dọn dẹp. K03282 · Có nhánh dọn tài nguyên qua window.removeEventListener. */
  useEffect(() => {
    if (!open) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «e.key === 'Escape'».
     * Nhận «e» từ bên gọi.
     * Điểm gọi chính gồm «onClose».
     */
    const onKey = e => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  /* Tính lại «stats» khi phụ thuộc thay đổi, gồm «reports». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «r.status === 'PENDING'», «IN_PROGRESS_SET.has(r.status)», «r.status === 'RESOLVED'».
   * Điểm gọi chính gồm «IN_PROGRESS_SET.has».
   */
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

  /* Tính lại «filtered» khi phụ thuộc thay đổi, gồm «reports», «statusFilter». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter === 'ALL'», «statusFilter === 'PENDING'», «statusFilter === 'ACTIVE'».
   * Điểm gọi chính gồm «reports.filter», «IN_PROGRESS_SET.has».
   */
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
      /* onClick của div chuyển tới onClose. E03610. Tra nơi truyền E02568. */ onClick={e => {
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
              /* «Làm mới danh sách báo cáo» · khóa khi loading. E03611. Tra nơi truyền E02566. */ onClick={onRefresh}
            >
              <RefreshCw size={15} className={loading ? 'msg-spin' : ''} />
            </button>
            <button type="button" className="msg-icon-btn sm" aria-label="Đóng" /* «Đóng» · điểm xử lý onClose. E03612. Tra nơi truyền E02568. */ onClick={onClose}>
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
                /* cập nhật qua setStatusFilter. E03613. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setStatusFilter(f.key)}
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
                        /* «Xem chi tiết» · hiển thị phụ thuộc nhánh của filtered.length === 0. E03614. Tra nơi truyền E02567. */ onClick={() => onSelectReport?.(item.id)}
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
