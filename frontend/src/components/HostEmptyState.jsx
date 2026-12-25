/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «host-empty-state.css».
 * Được tham chiếu từ «HostSetupRequired.jsx», «HostDashboardPage.jsx», «HostPropertyPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostEmptyState».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostEmptyState.jsx · F00185 · docs/modules/M04.md.
 */
import { Link } from 'react-router-dom';
import { House, Clock3 } from 'lucide-react';
import '../styles/host-empty-state.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «pending».
 * Nhận «{id,title,description,action,hint,pending=false,children}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
/** One task and one primary action; optional guidance stays out of the way. */
export default function HostEmptyState({id,title,description,action,hint,pending=false,children}) {
  const Icon=pending?Clock3:House;
  return <section id={id} className={`host-empty-state${pending?' is-pending':''}`} aria-label={title}>
    <span className="host-empty-symbol" aria-hidden="true"><Icon size={27} strokeWidth={1.6}/></span>
    <div className="host-empty-copy"><h2>{title}</h2><p>{description}</p>
      {action&&<Link className="host-empty-action" /* Đích theo to · hiển thị phụ thuộc action. E00346. */ to={action.to}>{action.label}</Link>}
      {hint&&<p className="host-empty-hint">{hint}</p>}
      {children}
    </div>
  </section>;
}
