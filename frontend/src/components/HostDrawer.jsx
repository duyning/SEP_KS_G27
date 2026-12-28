/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «host-management-saas.css».
 * Được tham chiếu từ «HostManagementShell.jsx», «RoomDetailModal.jsx», «RoomTypeDetailModal.jsx», «BillingDetailDrawer.jsx», «BillingScheduleDrawer.jsx», «MissingUtilityDrawer.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostDrawer».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostDrawer.jsx · F00184 · docs/modules/M04.md.
 */
import { useId } from 'react';
import { X } from 'lucide-react';
import { MotionButton, MotionSheet } from './motion/MotionUI.jsx';
import '../styles/host-management-saas.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «subtitle».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useId», «trim».
 * Trả về cây giao diện cho React render.
 */
export default function HostDrawer({
  icon = null,
  title,
  subtitle,
  badge,
  kicker,
  headerActions = null,
  stickyTop = null,
  onClose,
  footer,
  children,
  className = '',
  size = 'md',
  side = 'right',
}) {
  const titleId = useId();
  const subtitleId = useId();

  return (
    <MotionSheet
      side={side}
      aria-labelledby={titleId}
      aria-describedby={subtitle ? subtitleId : undefined}
      /* onClose của MotionSheet chuyển tới onClose. E00344. Tra nơi truyền E00348, E02858. */ onClose={onClose}
      panelClassName={`hm-drawer hm-drawer-${size} ${className}`.trim()}
    >
      <header className="hm-drawer-header">
        <div className="hm-drawer-header-main">
          {icon && (
            <span className="hm-drawer-header-icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="hm-drawer-heading">
            {kicker && <span className="hm-drawer-kicker">{kicker}</span>}
            <div className="hm-drawer-title-row">
              <h2 id={titleId}>{title}</h2>
              {badge}
            </div>
            {subtitle && (
              <p id={subtitleId} className="hm-drawer-subtitle">
                {subtitle}
              </p>
            )}
          </div>
        </div>
        <div className="hm-drawer-header-actions">
          {headerActions}
          <MotionButton
            type="button"
            className="hm-icon-btn hm-drawer-close"
            title="Đóng bảng chi tiết"
            aria-label="Đóng"
            /* «Đóng» · điểm xử lý onClose. E00345. Tra nơi truyền E00348, E02858. */ onClick={onClose}
          >
            <X size={18} />
          </MotionButton>
        </div>
      </header>

      {stickyTop && <div className="hm-drawer-sticky-top">{stickyTop}</div>}

      <div className="hm-drawer-body">{children}</div>

      {footer && <footer className="hm-drawer-footer">{footer}</footer>}
    </MotionSheet>
  );
}
