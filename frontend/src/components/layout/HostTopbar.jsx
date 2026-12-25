/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «Button.jsx», «AuthContext.jsx».
 * Điểm đọc đầu tiên gồm «HostTopbar», «handleClickOutside», «handleLogout».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostTopbar.jsx · F00328 · docs/modules/M04.md.
 */
import UIButton from '../common/Button.jsx';
import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, ExternalLink, LogOut, Menu, User, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «leaving».
 * Nhận «{ title = 'Bảng điều khiển', onToggleSidebar }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useState», «useRef», «document.addEventListener», «toUpperCase».
 * Trả về cây giao diện cho React render.
 */
export default function HostTopbar({ title = 'Bảng điều khiển', onToggleSidebar }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  /* Trạng thái «userMenuOpen» được cập nhật qua «setUserMenuOpen». K01469 · Nơi đặt lại gồm handleClickOutside. */
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  /* Trạng thái «leaving» được cập nhật qua «setLeaving». K01470 · Nơi đặt lại gồm handleLogout. */
  const [leaving, setLeaving] = useState(false);
  /* Giữ «popoverRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const popoverRef = useRef(null);

  /* Hiệu ứng liên quan đến «popoverRef.current.contains», «setUserMenuOpen», «document.addEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01472 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «popoverRef.current && !popoverRef.current.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «popoverRef.current.contains».
     * Các lời gọi cập nhật gồm «setUserMenuOpen».
     */
    const handleClickOutside = (event) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «leaving», «await logout() === false».
   * Điểm gọi chính gồm «logout», «navigate».
   * Các lời gọi cập nhật gồm «setLeaving».
   * Xử lý lỗi qua «catch».
   * H01388 nhận thao tác từ E01630, E01636.
   */
  const handleLogout = async () => {
    if (leaving) return;
    setLeaving(true);
    try {
      if (await logout() === false) return;
      navigate('/login');
    } catch {
      navigate('/login');
    } finally {
      setLeaving(false);
    }
  };

  return (
    <header className="host-topbar" role="banner">
      <div className="topbar-left">
        <UIButton
          type="button"
          id="btnToggleSidebarMobile"
          className="btn-toggle-sidebar"
          aria-label="Mở menu quản lý"
          /* «Mở menu quản lý» · điểm xử lý onToggleSidebar. E01627. */ onClick={onToggleSidebar}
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
        <Link /* «Xem giao diện tìm kiếm phòng của người thuê» · Đích «/». E01628. */ to="/" className="btn-view-public-site" title="Xem giao diện tìm kiếm phòng của người thuê">
          <ExternalLink size={15} />
          <span className="hide-mobile">Trang người thuê</span>
        </Link>

        {/* Topbar Notification Bell */}
        <Link
          /* «Thông báo» · Đích «/host/notifications». E01629. */ to="/host/notifications"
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

        {/* Direct Logout Button */}
        {user && (
          <UIButton
            type="button"
            className="btn-host-topbar-logout"
            title="Đăng xuất khỏi tài khoản Chủ trọ"
            aria-label="Đăng xuất"
            /* «Đăng xuất» · khóa khi leaving · hiển thị phụ thuộc user · xét leaving · cập nhật qua setLeaving. E01630 → H01388. */ onClick={handleLogout}
            disabled={leaving}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: 'var(--space-2) var(--space-3)',
              borderRadius: '10px',
              border: '1px solid #fecdd3',
              backgroundColor: '#fff1f2',
              color: '#e11d48',
              fontSize: '13px',
              fontWeight: 600,
              cursor: 'pointer'
            }}
          >
            <LogOut size={16} />
            <span className="hide-mobile">{leaving ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
          </UIButton>
        )}

        {/* Host User Dropdown */}
        {user && (
          <div className="host-user-menu-wrapper" ref={popoverRef} style={{ position: 'relative' }}>
            <UIButton
              type="button"
              className="host-user-btn"
              id="btnHostUserDropdown"
              aria-expanded={userMenuOpen}
              aria-haspopup="true"
              /* hiển thị phụ thuộc user · cập nhật qua setUserMenuOpen. E01631. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setUserMenuOpen(!userMenuOpen)}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 'var(--space-2)',
                padding: '6px var(--space-3)',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                color: '#0f172a',
                cursor: 'pointer',
                fontSize: '13px',
                fontWeight: 600,
              }}
            >
              <div
                className="host-user-avatar"
                style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '50%',
                  background: '#0f766e',
                  color: '#ffffff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '12px',
                  fontWeight: 700
                }}
              >
                {(user.fullName || 'H').slice(0, 1).toUpperCase()}
              </div>
              <div className="host-user-text hide-mobile" style={{ textAlign: 'left' }}>
                <span className="host-user-name" style={{ display: 'block', fontSize: '13px', lineHeight: 1.2 }}>
                  {user.fullName || user.email}
                </span>
                <span className="host-user-role" style={{ display: 'block', fontSize: '11px', color: 'var(--ui-muted)', fontWeight: 400 }}>
                  Chủ trọ đối tác
                </span>
              </div>
              <ChevronDown size={14} style={{ color: 'var(--ui-muted)' }} />
            </UIButton>

            {/* Dropdown Popover */}
            {userMenuOpen && (
              <div
                className="host-user-popover"
                id="hostUserPopover"
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 8px)',
                  right: 0,
                  width: '210px',
                  background: '#ffffff',
                  borderRadius: '10px',
                  border: '1px solid #e2e8f0',
                  boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1), 0 8px 10px -6px rgba(0,0,0,0.1)',
                  padding: 'var(--space-2) 0',
                  zIndex: 100,
                }}
              >
                <div className="popover-header" style={{ padding: 'var(--space-2) 14px 10px', borderBottom: '1px solid #e2e8f0' }}>
                  <div className="popover-name" style={{ fontSize: '13.5px', fontWeight: 700, color: '#0f172a' }}>
                    {user.fullName || 'Chủ trọ'}
                  </div>
                  <div className="popover-phone" style={{ fontSize: '12px', color: 'var(--ui-muted)' }}>
                    {user.phoneNumber || user.email}
                  </div>
                </div>
                <ul className="popover-links" style={{ listStyle: 'none', padding: '6px 0 0', margin: 0 }}>
                  <li>
                    <Link
                      /* «Hồ sơ cá nhân» · Đích «/profile» · hiển thị phụ thuộc userMenuOpen. E01632. */ to="/profile"
                      /* «Hồ sơ cá nhân» · hiển thị phụ thuộc userMenuOpen · cập nhật qua setUserMenuOpen. E01633. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setUserMenuOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2) 14px', fontSize: '13px', color: '#0f172a', textDecoration: 'none' }}
                    >
                      <UserRound size={15} /> Hồ sơ cá nhân
                    </Link>
                  </li>
                  <li>
                    <Link
                      /* «Xem trang công khai» · Đích «/» · hiển thị phụ thuộc userMenuOpen. E01634. */ to="/"
                      /* «Xem trang công khai» · hiển thị phụ thuộc userMenuOpen · cập nhật qua setUserMenuOpen. E01635. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setUserMenuOpen(false)}
                      style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-2)', padding: 'var(--space-2) 14px', fontSize: '13px', color: '#0f172a', textDecoration: 'none' }}
                    >
                      <ExternalLink size={15} /> Xem trang công khai
                    </Link>
                  </li>
                  <li className="popover-divider" style={{ height: '1px', background: '#e2e8f0', margin: '6px 0' }} />
                  <li>
                    <UIButton
                      type="button"
                      id="btnPopoverLogout"
                      className="btn-popover-logout"
                      /* khóa khi leaving · hiển thị phụ thuộc userMenuOpen · xét leaving · cập nhật qua setUserMenuOpen, setLeaving. E01636 → H01388. */ onClick={() => {
                        setUserMenuOpen(false);
                        handleLogout();
                      }}
                      disabled={leaving}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 'var(--space-2)',
                        width: '100%',
                        padding: 'var(--space-2) 14px',
                        fontSize: '13px',
                        color: '#e11d48',
                        fontWeight: 600,
                        background: 'none',
                        border: 'none',
                        textAlign: 'left',
                        cursor: 'pointer'
                      }}
                    >
                      <LogOut size={15} /> {leaving ? 'Đang đăng xuất...' : 'Đăng xuất'}
                    </UIButton>
                  </li>
                </ul>
              </div>
            )}
          </div>
        )}
      </div>
    </header>
  );
}
