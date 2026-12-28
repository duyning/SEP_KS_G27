/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý «ApplicationStatusBadge».
 * Phụ thuộc nội bộ gồm «application-status.js».
 * Được tham chiếu từ «ApplicationDetailDrawer.jsx», «ApplicationInformationCard.jsx», «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationStatusBadge».
 * ApplicationStatusBadge.jsx · F00372 · docs/modules/M05.md.
 */
import { AlertTriangle, CheckCircle2, Clock3, Info, XCircle } from 'lucide-react';
import { getApplicationStatusMeta } from '../../services/application-status.js';

const ICONS = {
  clock: Clock3,
  alert: AlertTriangle,
  check: CheckCircle2,
  x: XCircle,
  info: Info,
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «size === 'sm'».
 * Nhận «{ record, size = 'md' }» từ bên gọi.
 * Điểm gọi chính gồm «getApplicationStatusMeta».
 * Trả về cây giao diện cho React render.
 */
export default function ApplicationStatusBadge({ record, size = 'md' }) {
  const meta = getApplicationStatusMeta(record);
  const Icon = ICONS[meta.icon] || Clock3;

  return (
    <span className={`pas-status-badge is-${meta.tone} size-${size}`}>
      <Icon size={size === 'sm' ? 13 : 14} aria-hidden="true" />
      <span>{meta.label}</span>
    </span>
  );
}
