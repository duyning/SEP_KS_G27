/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý vận hành · dịch vụ.
 * Phụ thuộc nội bộ gồm «OperationsLink.jsx», «Button.jsx», «staff-service-lists.css».
 * Được tham chiếu từ «StaffServiceApplicationsPage.jsx», «StaffServiceComplaintsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffListIcon», «StaffListStatus», «StaffListFilters», «StaffListPanel», «StaffListOpen», «StaffListTag».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffServiceListUI.jsx · F00261 · docs/modules/M04.md.
 */
import Link from './OperationsLink.jsx';
import UIButton from './common/Button.jsx';

import '../styles/staff-service-lists.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «type === 'arrow'», «type === 'clock'», «type === 'refresh'».
 * Nhận «{ type }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function StaffListIcon({ type }) {
  return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
    {type === 'arrow' ? <path d="M5 12h14m-5-5 5 5-5 5" /> : type === 'clock' ? <><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></> : type === 'refresh' ? <><path d="M20 7v5h-5M4 17v-5h5" /><path d="M6 7a7 7 0 0 1 12-1l2 6M4 12l2 6a7 7 0 0 0 12-1" /></> : <><path d="M6 3h9l4 4v14H6zM14 3v5h5M9 12h7M9 16h5" /></>}
  </svg>;
}

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ label, tone = 'neutral' }» từ bên gọi.
 */
export function StaffListStatus({ label, tone = 'neutral' }) {
  return <span className={`staff-report-status tone-${tone}`}><span className="staff-report-dot" aria-hidden="true" />{label}</span>;
}
/*
 * Điểm gọi chính gồm «options.map».
 * Nhận «{ options, value, onChange, label = 'Lọc theo trạng thái' }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function StaffListFilters({ options, value, onChange, label = 'Lọc theo trạng thái' }) {
  return <div className="staff-report-filters" role="group" aria-label={label}>{options.map(option => <UIButton type="button" key={option.value} className={`staff-status-filter filter-${option.tone || "neutral"}`} aria-pressed={value === option.value} /* onClick của UIButton chuyển tới onChange. E01184. Tra nơi truyền E03598, E03607. */ onClick={() => onChange(option.value)}>{option.label}<span className="staff-report-count">{option.count}</span></UIButton>)}</div>;
}
/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ title, description, loading, onReload, children }» từ bên gọi.
 */
export function StaffListPanel({ title, description, loading, onReload, children }) {
  return <div className="staff-report-list"><div className="staff-report-toolbar"><div><h2>{title}</h2><p>{description}</p></div></div>{children}</div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «to».
 * Nhận «{ to, onClick, children }» từ bên gọi.
 */
export function StaffListOpen({ to, onClick, children }) {
  const content = <>{children}<StaffListIcon type="arrow" /></>;
  return to ? <Link className="ui-button staff-report-open" /* Đích theo to · hiển thị phụ thuộc nhánh của to. E01185. */ to={to}>{content}</Link> : <UIButton className="staff-report-open" variant="primary" /* hiển thị phụ thuộc nhánh của to. E01186. Tra nơi truyền E03609. */ onClick={onClick}>{content}</UIButton>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «children».
 * Nhận «{ children }» từ bên gọi.
 */
export function StaffListTag({ children }) { return children ? <span className="staff-list-tag">{children}</span> : null; }
