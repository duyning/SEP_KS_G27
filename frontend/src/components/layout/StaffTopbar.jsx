/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý vận hành.
 * Phụ thuộc nội bộ gồm «Button.jsx», «AuthContext.jsx».
 * Điểm đọc đầu tiên gồm «StaffTopbar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffTopbar.jsx · F00332 · docs/modules/M04.md.
 */
import UIButton from '../common/Button.jsx';
import { Link } from 'react-router-dom';
import { Bell, ExternalLink, Menu, User } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

/*
 * Điểm gọi chính gồm «useAuth».
 * Nhận «{ title = 'Bảng điều khiển Nhân viên', onToggleSidebar }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function StaffTopbar({ title = 'Bảng điều khiển Nhân viên', onToggleSidebar }) {
  const { user } = useAuth();

  return (
    <header className="staff-topbar" role="banner">
      <div className="topbar-left">
        <UIButton
          type="button"
          id="btnToggleSidebarMobile"
          className="btn-toggle-sidebar"
          aria-label="Mở menu điều hướng"
          /* «Mở menu điều hướng» · điểm xử lý onToggleSidebar. E01698. */ onClick={onToggleSidebar}
        >
          <Menu size={22} />
        </UIButton>
        <div className="topbar-title-wrap">
          <h1 className="topbar-title">{title}</h1>
          <div className="topbar-status-chip">
            <span className="live-dot-green" />
            <span>Hệ thống trực tuyến</span>
          </div>
        </div>
      </div>

      <div className="topbar-right">
        {/* View Public Site CTA */}
        <Link /* «Xem giao diện tìm kiếm phòng của người thuê» · Đích «/». E01699. */ to="/" className="btn-view-public-site" title="Xem giao diện tìm kiếm phòng của người thuê">
          <ExternalLink size={15} />
          <span className="hide-mobile">Trang người thuê</span>
        </Link>

        {/* Topbar Notification Bell */}
        <Link
          /* «Thông báo» · Đích «/notifications». E01700. */ to="/notifications"
          className="p-icon"
          title="Thông báo"
          aria-label="Thông báo"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '38px',
            height: '38px',
            borderRadius: '10px',
            border: '1px solid #e2e8f0',
            backgroundColor: '#ffffff',
            color: '#475569',
            textDecoration: 'none',
          }}
        >
          <Bell size={18} />
        </Link>

        {/* User profile link */}
        {user && (
          <Link
            /* «Hồ sơ cá nhân» · Đích «/profile» · hiển thị phụ thuộc user. E01701. */ to="/profile"
            className="user-profile-badge"
            title="Hồ sơ cá nhân"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 'var(--space-2)',
              padding: '6px var(--space-3)',
              borderRadius: '10px',
              border: '1px solid #e2e8f0',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              textDecoration: 'none',
              fontSize: '13px',
              fontWeight: 600,
            }}
          >
            <User size={16} />
            <span className="hide-mobile">{user.fullName || user.email}</span>
          </Link>
        )}
      </div>
    </header>
  );
}
