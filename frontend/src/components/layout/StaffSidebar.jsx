/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý vận hành.
 * Phụ thuộc nội bộ gồm «index.js», «staff-navigation.js», «staff-sidebar.css».
 * Được tham chiếu từ «PortalLayout.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffSidebarItem», «handleEnterOrFocus», «StaffSidebarGroup», «StaffSidebar», «handleShowTooltip», «handleHideTooltip», «handleNavigate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffSidebar.jsx · F00331 · docs/modules/M04.md.
 */
import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { BrandIcon, BRAND } from '../brand/index.js';
import {
  STAFF_NAV_GROUPS,
  formatStaffSidebarBadge,
  isStaffNavItemActive,
} from '../../routing/staff-navigation.js';
import '../../styles/staff-sidebar.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «active», «collapsed».
 * Nhận «{ item, pathname, search, badgeCount, collapsed, onNavigate, onShowTooltip, onHideTooltip, }» từ bên gọi.
 * Điểm gọi chính gồm «isStaffNavItemActive», «formatStaffSidebarBadge».
 * Trả về cây giao diện cho React render.
 */
export function StaffSidebarItem({
  item,
  pathname,
  search,
  badgeCount,
  collapsed,
  onNavigate,
  onShowTooltip,
  onHideTooltip,
}) {
  const Icon = item.icon;
  const active = isStaffNavItemActive(item, pathname, search);
  const badgeText = formatStaffSidebarBadge(badgeCount);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!collapsed».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «onShowTooltip».
   * H01397 nhận thao tác từ E01680, E01682.
   */
  const handleEnterOrFocus = event => {
    if (!collapsed) return;
    onShowTooltip?.(item.label, badgeText, event.currentTarget);
  };

  return (
    <Link
      /* «collapsed ? item.label : undefined» · Đích theo to. E01678. */ to={item.to}
      className={`ssb-item${active ? ' is-active' : ''}${collapsed ? ' is-collapsed' : ''}`}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      /* «collapsed ? item.label : undefined» · điểm xử lý onNavigate. E01679. */ onClick={onNavigate}
      /* «collapsed ? item.label : undefined» · xét !collapsed. E01680 → H01397. */ onMouseEnter={handleEnterOrFocus}
      /* «collapsed ? item.label : undefined» · điểm xử lý onHideTooltip. E01681. */ onMouseLeave={onHideTooltip}
      /* «collapsed ? item.label : undefined» · xét !collapsed. E01682 → H01397. */ onFocus={handleEnterOrFocus}
      /* «collapsed ? item.label : undefined» · điểm xử lý onHideTooltip. E01683. */ onBlur={onHideTooltip}
    >
      <span className="ssb-item-icon" aria-hidden="true">
        <Icon size={18} strokeWidth={active ? 2.1 : 1.85} />
        {collapsed && badgeText && (
          <span className="ssb-badge-mini" aria-hidden="true">
            {badgeText}
          </span>
        )}
      </span>

      {!collapsed && <span className="ssb-item-text">{item.label}</span>}

      {!collapsed && badgeText && (
        <span
          className="ssb-badge"
          aria-label={`${badgeText} mục chờ xử lý`}
        >
          {badgeText}
        </span>
      )}
    </Link>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «collapsed», «!collapsed», «item.badgeKey».
 * Nhận «{ group, pathname, search, badges, collapsed, onNavigate, onShowTooltip, onHideTooltip, }» từ bên gọi.
 * Điểm gọi chính gồm «group.items.map».
 * Trả về cây giao diện cho React render.
 */
export function StaffSidebarGroup({
  group,
  pathname,
  search,
  badges,
  collapsed,
  onNavigate,
  onShowTooltip,
  onHideTooltip,
}) {
  return (
    <section
      className={`ssb-group${collapsed ? ' is-collapsed' : ''}`}
      aria-label={group.label}
    >
      {!collapsed ? (
        <p className="ssb-group-label">{group.label}</p>
      ) : (
        <div className="ssb-group-divider" aria-hidden="true" />
      )}

      <div className="ssb-group-items">
        {group.items.map(item => (
          <StaffSidebarItem
            key={item.id}
            item={item}
            pathname={pathname}
            search={search}
            badgeCount={item.badgeKey ? badges?.[item.badgeKey] : 0}
            collapsed={collapsed}
            /* onNavigate của StaffSidebarItem chuyển tới onNavigate. E01684. */ onNavigate={onNavigate}
            /* onShowTooltip của StaffSidebarItem chuyển tới onShowTooltip. E01685. */ onShowTooltip={onShowTooltip}
            /* onHideTooltip của StaffSidebarItem chuyển tới onHideTooltip. E01686. */ onHideTooltip={onHideTooltip}
          />
        ))}
      </div>
    </section>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!rect», «effectiveCollapsed», «mobileOpen».
 * Nhận «{ sidebarRef, mobileOpen, onCloseMobile, collapsed, onToggleCollapse, pathname, search, badges, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [pathname, search, effectiveCollapsed]», «useCallback []», «useCallback [onCloseMobile]».
 * Điểm gọi chính gồm «useState», «targetEl.getBoundingClientRect», «onCloseMobile», «STAFF_NAV_GROUPS.map».
 * Các lời gọi cập nhật gồm «setTooltip».
 * Trả về cây giao diện cho React render.
 */
export default function StaffSidebar({
  sidebarRef,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  pathname,
  search,
  badges,
}) {
  const effectiveCollapsed = collapsed && !mobileOpen;
  /* Trạng thái «tooltip» được cập nhật qua «setTooltip» trong «StaffSidebar». */
  const [tooltip, setTooltip] = useState(null);

  /* Hiệu ứng liên quan đến «setTooltip» khi phụ thuộc thay đổi, gồm «pathname», «search», «effectiveCollapsed». */
  useEffect(() => {
    setTooltip(null);
  }, [pathname, search, effectiveCollapsed]);

  /* Giữ tham chiếu hàm «handleShowTooltip» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!rect».
   * Nhận «label», «badgeText», «targetEl» từ bên gọi.
   * Điểm gọi chính gồm «targetEl.getBoundingClientRect».
   * Các lời gọi cập nhật gồm «setTooltip».
   */
  const handleShowTooltip = useCallback((label, badgeText, targetEl) => {
    const rect = targetEl?.getBoundingClientRect();
    if (!rect) return;
    setTooltip({
      label,
      badgeText,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  }, []);

  /* Giữ tham chiếu hàm «handleHideTooltip» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «handleHideTooltip» trong phạm vi vận hành.
   * Các lời gọi cập nhật gồm «setTooltip».
   */
  const handleHideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  /* Giữ tham chiếu hàm «handleNavigate» khi phụ thuộc thay đổi, gồm «onCloseMobile». */
  /*
   * Điểm gọi chính gồm «onCloseMobile».
   * Các lời gọi cập nhật gồm «setTooltip».
   */
  const handleNavigate = useCallback(() => {
    setTooltip(null);
    onCloseMobile?.();
  }, [onCloseMobile]);

  return (
    <>
      <aside
        ref={sidebarRef}
        id="portal-navigation"
        className={`portal-sidebar ssb-sidebar${effectiveCollapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-open' : ''}`}
        aria-label="Điều hướng Staff Portal"
        aria-modal={mobileOpen ? true : undefined}
        role={mobileOpen ? 'dialog' : undefined}
      >
        <div className="ssb-header">
          <Link
            className="ssb-brand-link"
            /* Đích «/staff». E01687. */ to="/staff"
            /* cập nhật qua setTooltip. E01688 → H01402. Tra nơi truyền E02348. */ onClick={handleNavigate}
            aria-label={effectiveCollapsed ? `${BRAND.name} — Staff Portal` : undefined}
            /* xét !rect · cập nhật qua setTooltip. E01689 → H01400. */ onMouseEnter={e =>
              effectiveCollapsed &&
              handleShowTooltip(`${BRAND.name} · Staff Portal`, null, e.currentTarget)
            }
            /* cập nhật qua setTooltip. E01690 → H01401. */ onMouseLeave={handleHideTooltip}
            /* xét !rect · cập nhật qua setTooltip. E01691 → H01400. */ onFocus={e =>
              effectiveCollapsed &&
              handleShowTooltip(`${BRAND.name} · Staff Portal`, null, e.currentTarget)
            }
            /* cập nhật qua setTooltip. E01692 → H01401. */ onBlur={handleHideTooltip}
          >
            <BrandIcon size={32} variant="teal" />
            {!effectiveCollapsed && (
              <div className="ssb-brand-text">
                <span className="ssb-brand-name">{BRAND.name}</span>
                <span className="ssb-brand-role">STAFF PORTAL</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className={`ssb-collapse-btn${effectiveCollapsed ? ' is-collapsed' : ''}`}
            /* onClick của button chuyển tới onToggleCollapse. E01693. Tra nơi truyền E02349. */ onClick={onToggleCollapse}
            aria-label={
              effectiveCollapsed
                ? 'Mở rộng thanh điều hướng'
                : 'Thu gọn thanh điều hướng'
            }
            title={
              effectiveCollapsed
                ? 'Mở rộng thanh điều hướng'
                : 'Thu gọn thanh điều hướng'
            }
            aria-pressed={effectiveCollapsed}
          >
            {effectiveCollapsed ? (
              <PanelLeftOpen size={16} aria-hidden="true" />
            ) : (
              <PanelLeftClose size={17} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            className="p-icon portal-close-menu ssb-mobile-close"
            title="Đóng menu"
            aria-label="Đóng menu"
            /* «Đóng menu» · điểm xử lý onCloseMobile. E01694. Tra nơi truyền E02348. */ onClick={onCloseMobile}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="ssb-nav" aria-label="Menu vận hành Staff">
          {STAFF_NAV_GROUPS.map(group => (
            <StaffSidebarGroup
              key={group.id}
              group={group}
              pathname={pathname}
              search={search}
              badges={badges}
              collapsed={effectiveCollapsed}
              /* cập nhật qua setTooltip. E01695 → H01402. Tra nơi truyền E02348. */ onNavigate={handleNavigate}
              /* xét !rect · cập nhật qua setTooltip. E01696 → H01400. */ onShowTooltip={handleShowTooltip}
              /* cập nhật qua setTooltip. E01697 → H01401. */ onHideTooltip={handleHideTooltip}
            />
          ))}
        </nav>
      </aside>

      {effectiveCollapsed && tooltip && (
        <div
          className="ssb-tooltip"
          role="tooltip"
          style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
        >
          <span>{tooltip.label}</span>
          {tooltip.badgeText && (
            <span className="ssb-tooltip-badge">{tooltip.badgeText}</span>
          )}
        </div>
      )}
    </>
  );
}
