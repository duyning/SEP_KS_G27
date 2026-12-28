/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «index.js», «subscription-helpers.js», «host-navigation.js», «host-sidebar.css».
 * Được tham chiếu từ «PortalLayout.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «isFeatureLocked», «SidebarItem», «handleEnterOrFocus», «SidebarAccordionItem», «handleClick», «SidebarGroup», «HostSidebar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostSidebar.jsx · F00327 · docs/modules/M04.md.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronDown,
  Lock,
  PanelLeftClose,
  PanelLeftOpen,
  X,
} from 'lucide-react';
import { BrandIcon, BRAND } from '../brand/index.js';
import { hostFeatureForPath } from '../subscription/subscription-helpers.js';
import {
  HOST_BOTTOM_NAV_ITEMS,
  HOST_NAV_GROUPS,
  formatSidebarBadge,
  isHostNavItemActive,
  resolveHostScopedLink,
} from '../../routing/host-navigation.js';
import '../../styles/host-sidebar.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!to || !hostPlan?.access».
 * Nhận «to», «hostPlan» từ bên gọi.
 * Điểm gọi chính gồm «hostFeatureForPath», «Boolean», «hostPlan.has».
 * Điểm gọi trong mã gồm «SidebarItem», «SidebarAccordionItem».
 * H01370 được tham chiếu từ SidebarItem, SidebarAccordionItem.
 */
function isFeatureLocked(to, hostPlan) {
  if (!to || !hostPlan?.access) return false;
  const feature = hostFeatureForPath(to);
  return Boolean(feature && !hostPlan.has(feature));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isSubItem», «active», «collapsed && !isSubItem».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «isHostNavItemActive», «isFeatureLocked», «formatSidebarBadge», «resolveHostScopedLink».
 * Trả về cây giao diện cho React render.
 */
export function SidebarItem({
  item,
  pathname,
  search,
  rememberedPropertyId,
  hostPlan,
  badgeCount,
  collapsed,
  isSubItem = false,
  onNavigate,
  onShowTooltip,
  onHideTooltip,
}) {
  const Icon = item.icon;
  const active = isHostNavItemActive(item, pathname);
  const locked = isFeatureLocked(item.to, hostPlan);
  const badgeText = formatSidebarBadge(badgeCount);
  const destination = resolveHostScopedLink(item.to, search, rememberedPropertyId);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!collapsed || isSubItem».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «onShowTooltip».
   * H01372 nhận thao tác từ E01592, E01594.
   */
  const handleEnterOrFocus = event => {
    if (!collapsed || isSubItem) return;
    onShowTooltip?.(item.label, badgeText, event.currentTarget);
  };

  return (
    <Link
      /* «collapsed && !isSubItem ? item.label : undefined» · Đích theo to. E01590. */ to={destination}
      className={`hsb-item${isSubItem ? ' is-sub' : ''}${active ? ' is-active' : ''}${collapsed && !isSubItem ? ' is-collapsed' : ''}`}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed && !isSubItem ? item.label : undefined}
      /* «collapsed && !isSubItem ? item.label : undefined» · điểm xử lý onNavigate. E01591. */ onClick={onNavigate}
      /* «collapsed && !isSubItem ? item.label : undefined» · xét !collapsed || isSubItem. E01592 → H01372. */ onMouseEnter={handleEnterOrFocus}
      /* «collapsed && !isSubItem ? item.label : undefined» · điểm xử lý onHideTooltip. E01593. */ onMouseLeave={onHideTooltip}
      /* «collapsed && !isSubItem ? item.label : undefined» · xét !collapsed || isSubItem. E01594 → H01372. */ onFocus={handleEnterOrFocus}
      /* «collapsed && !isSubItem ? item.label : undefined» · điểm xử lý onHideTooltip. E01595. */ onBlur={onHideTooltip}
    >
      <span className="hsb-item-icon" aria-hidden="true">
        <Icon size={isSubItem ? 16 : 18} strokeWidth={active ? 2.1 : 1.85} />
        {collapsed && !isSubItem && badgeText && (
          <span className="hsb-badge-mini" aria-hidden="true">
            {badgeText}
          </span>
        )}
      </span>

      {(!collapsed || isSubItem) && (
        <span className="hsb-item-label">
          <span className="hsb-item-text">{item.label}</span>
          {locked && (
            <span className="hsb-lock-chip" title="Tính năng cần nâng cấp gói">
              <Lock size={11} aria-hidden="true" />
              <span className="hsb-sr-only">Đã khóa</span>
            </span>
          )}
        </span>
      )}

      {(!collapsed || isSubItem) && badgeText && (
        <span
          className="hsb-badge"
          aria-label={`${badgeText} mục cần xử lý`}
        >
          {badgeText}
        </span>
      )}
    </Link>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isOpen», «hasActiveChild», «flyoutOpen».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «isHostNavItemActive», «item.children.every», «isFeatureLocked», «item.children.map».
 * Trả về cây giao diện cho React render.
 */
export function SidebarAccordionItem({
  item,
  pathname,
  search,
  rememberedPropertyId,
  hostPlan,
  expanded,
  collapsed,
  flyoutOpen,
  onToggleExpand,
  onOpenFlyout,
  onNavigate,
  onShowTooltip,
  onHideTooltip,
}) {
  const Icon = item.icon;
  const hasActiveChild = isHostNavItemActive(item, pathname);
  const allChildrenLocked =
    Array.isArray(item.children) &&
    item.children.length > 0 &&
    item.children.every(child => isFeatureLocked(child.to, hostPlan));
  const isOpen = hasActiveChild || expanded;
  const submenuId = `hsb-submenu-${item.id}`;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «collapsed», «hasActiveChild».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «onHideTooltip», «onOpenFlyout», «onToggleExpand».
   * H01374 nhận thao tác từ E01596.
   */
  const handleClick = event => {
    if (collapsed) {
      onHideTooltip?.();
      onOpenFlyout?.(item, event.currentTarget);
      return;
    }
    // Keep parent open when one of its child routes is currently active.
    if (hasActiveChild) return;
    onToggleExpand(item.id);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!collapsed || flyoutOpen».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «onShowTooltip».
   * H01375 nhận thao tác từ E01597, E01599.
   */
  const handleEnterOrFocus = event => {
    if (!collapsed || flyoutOpen) return;
    onShowTooltip?.(item.label, null, event.currentTarget);
  };

  return (
    <div className={`hsb-accordion${isOpen ? ' is-open' : ''}`}>
      <button
        type="button"
        className={`hsb-item hsb-accordion-trigger${hasActiveChild ? ' is-active-parent' : ''}${flyoutOpen ? ' is-flyout-open' : ''}${collapsed ? ' is-collapsed' : ''}`}
        aria-expanded={collapsed ? flyoutOpen : isOpen}
        aria-controls={collapsed ? undefined : submenuId}
        aria-haspopup={collapsed ? 'menu' : undefined}
        aria-label={collapsed ? item.label : undefined}
        /* «collapsed ? item.label : undefined» · xét collapsed. E01596 → H01374. */ onClick={handleClick}
        /* «collapsed ? item.label : undefined» · xét !collapsed || isSubItem. E01597 → H01375. */ onMouseEnter={handleEnterOrFocus}
        /* «collapsed ? item.label : undefined» · điểm xử lý onHideTooltip. E01598. */ onMouseLeave={onHideTooltip}
        /* «collapsed ? item.label : undefined» · xét !collapsed || isSubItem. E01599 → H01375. */ onFocus={handleEnterOrFocus}
        /* «collapsed ? item.label : undefined» · điểm xử lý onHideTooltip. E01600. */ onBlur={onHideTooltip}
      >
        <span className="hsb-item-icon" aria-hidden="true">
          <Icon size={18} strokeWidth={hasActiveChild ? 2.1 : 1.85} />
        </span>

        {!collapsed && (
          <>
            <span className="hsb-item-label">
              <span className="hsb-item-text">{item.label}</span>
              {allChildrenLocked && (
                <span className="hsb-lock-chip" title="Tính năng cần nâng cấp gói">
                  <Lock size={11} aria-hidden="true" />
                  <span className="hsb-sr-only">Đã khóa</span>
                </span>
              )}
            </span>
            <ChevronDown
              size={15}
              className={`hsb-chevron${isOpen ? ' is-rotated' : ''}`}
              aria-hidden="true"
            />
          </>
        )}
      </button>

      {!collapsed && (
        <div
          id={submenuId}
          className={`hsb-submenu-wrap${isOpen ? ' is-open' : ''}`}
          aria-hidden={!isOpen}
        >
          <div className="hsb-submenu-inner">
            <div className="hsb-submenu-list">
              {item.children.map(child => (
                <SidebarItem
                  key={child.id}
                  item={child}
                  pathname={pathname}
                  search={search}
                  rememberedPropertyId={rememberedPropertyId}
                  hostPlan={hostPlan}
                  collapsed={false}
                  isSubItem
                  /* hiển thị phụ thuộc !collapsed. E01601. */ onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «collapsed», «!collapsed», «Array.isArray(item.children) && item.children.length > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «group.items.map», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export function SidebarGroup({
  group,
  pathname,
  search,
  rememberedPropertyId,
  hostPlan,
  badges,
  collapsed,
  openAccordions,
  flyoutItemId,
  onToggleAccordion,
  onOpenFlyout,
  onNavigate,
  onShowTooltip,
  onHideTooltip,
}) {
  return (
    <section
      className={`hsb-group${collapsed ? ' is-collapsed' : ''}`}
      aria-label={group.label}
    >
      {!collapsed ? (
        <p className="hsb-group-label">{group.label}</p>
      ) : (
        <div className="hsb-group-divider" aria-hidden="true" />
      )}

      <div className="hsb-group-items">
        {group.items.map(item =>
          Array.isArray(item.children) && item.children.length > 0 ? (
            <SidebarAccordionItem
              key={item.id}
              item={item}
              pathname={pathname}
              search={search}
              rememberedPropertyId={rememberedPropertyId}
              hostPlan={hostPlan}
              expanded={Boolean(openAccordions[item.id])}
              collapsed={collapsed}
              flyoutOpen={flyoutItemId === item.id}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01602. */ onToggleExpand={onToggleAccordion}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01603. */ onOpenFlyout={onOpenFlyout}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01604. */ onNavigate={onNavigate}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01605. */ onShowTooltip={onShowTooltip}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01606. */ onHideTooltip={onHideTooltip}
            />
          ) : (
            <SidebarItem
              key={item.id}
              item={item}
              pathname={pathname}
              search={search}
              rememberedPropertyId={rememberedPropertyId}
              hostPlan={hostPlan}
              badgeCount={item.badgeKey ? badges?.[item.badgeKey] : 0}
              collapsed={collapsed}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01607. */ onNavigate={onNavigate}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01608. */ onShowTooltip={onShowTooltip}
              /* hiển thị phụ thuộc nhánh của Array.isArray(item.children) && item.children.length > 0. E01609. */ onHideTooltip={onHideTooltip}
            />
          )
        )}
      </div>
    </section>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.children?.length && isHostNavItemActive(item, pathname)», «!activeParentIds.length», «!next[id]».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [pathname]», «useEffect [activeParentIds]», «useEffect [pathname, effectiveCollapsed]».
 * Điểm gọi chính gồm «isHostNavItemActive», «ids.push», «useState», «useRef», «document.addEventListener», «triggerEl.getBoundingClientRect».
 * Các lời gọi cập nhật gồm «setOpenAccordions», «setFlyout», «setTooltip».
 * Trả về cây giao diện cho React render.
 */
export default function HostSidebar({
  sidebarRef,
  mobileOpen,
  onCloseMobile,
  collapsed,
  onToggleCollapse,
  pathname,
  search,
  rememberedPropertyId,
  hostPlan,
  badges,
}) {
  const effectiveCollapsed = collapsed && !mobileOpen;

  /* Tính lại «activeParentIds» khi phụ thuộc thay đổi, gồm «pathname». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.children?.length && isHostNavItemActive(item, pathname)».
   * Điểm gọi chính gồm «isHostNavItemActive», «ids.push».
   */
  const activeParentIds = useMemo(() => {
    const ids = [];
    for (const group of HOST_NAV_GROUPS) {
      for (const item of group.items) {
        if (item.children?.length && isHostNavItemActive(item, pathname)) {
          ids.push(item.id);
        }
      }
    }
    return ids;
  }, [pathname]);

  /* Trạng thái «openAccordions» được cập nhật qua «setOpenAccordions» trong «HostSidebar». */
  const [openAccordions, setOpenAccordions] = useState(() => {
    const initial = {};
    for (const id of activeParentIds) initial[id] = true;
    return initial;
  });

  /* Trạng thái «flyout» được cập nhật qua «setFlyout» trong «HostSidebar». K01456 · Nơi đặt lại gồm handleOutside, handleKey. */
  const [flyout, setFlyout] = useState(null);
  /* Trạng thái «tooltip» được cập nhật qua «setTooltip» trong «HostSidebar». */
  const [tooltip, setTooltip] = useState(null);
  /* Giữ «flyoutRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const flyoutRef = useRef(null);

  /* Hiệu ứng liên quan đến «setOpenAccordions» khi phụ thuộc thay đổi, gồm «activeParentIds». */
  useEffect(() => {
    if (!activeParentIds.length) return;
    setOpenAccordions(prev => {
      let changed = false;
      const next = { ...prev };
      for (const id of activeParentIds) {
        if (!next[id]) {
          next[id] = true;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [activeParentIds]);

  // Close flyout & tooltip on route change or sidebar expansion.
  /* Hiệu ứng liên quan đến «setFlyout», «setTooltip» khi phụ thuộc thay đổi, gồm «pathname», «effectiveCollapsed». */
  useEffect(() => {
    setFlyout(null);
    setTooltip(null);
  }, [pathname, effectiveCollapsed]);

  /* Hiệu ứng liên quan đến «setFlyout», «event.preventDefault», «document.addEventListener» khi phụ thuộc thay đổi, gồm «flyout». Hàm trả về phụ trách dọn dẹp. K01461 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!flyout) return undefined;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «flyoutRef.current?.contains(event.target)», «event.target.closest?.('.hsb-accordion-trigger')».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «flyoutRef.current.contains», «event.target.closest».
     * Các lời gọi cập nhật gồm «setFlyout».
     */
    const handleOutside = event => {
      if (flyoutRef.current?.contains(event.target)) return;
      if (event.target.closest?.('.hsb-accordion-trigger')) return;
      setFlyout(null);
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «event.preventDefault».
     * Các lời gọi cập nhật gồm «setFlyout».
     */
    const handleKey = event => {
      if (event.key === 'Escape') {
        /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
        event.preventDefault();
        setFlyout(null);
      }
    };
    document.addEventListener('pointerdown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('pointerdown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, [flyout]);

  /* Giữ tham chiếu hàm «handleToggleAccordion» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «handleToggleAccordion» trong phạm vi chủ trọ.
   * Nhận «itemId» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOpenAccordions».
   */
  const handleToggleAccordion = useCallback(itemId => {
    setOpenAccordions(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  }, []);

  /* Giữ tham chiếu hàm «handleOpenFlyout» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev?.item?.id === item.id», «rect».
   * Nhận «item», «triggerEl» từ bên gọi.
   * Điểm gọi chính gồm «triggerEl.getBoundingClientRect».
   * Các lời gọi cập nhật gồm «setFlyout».
   */
  const handleOpenFlyout = useCallback((item, triggerEl) => {
    setFlyout(prev => {
      if (prev?.item?.id === item.id) return null;
      const rect = triggerEl?.getBoundingClientRect();
      const top = rect ? Math.max(12, Math.min(rect.top, window.innerHeight - 170)) : 80;
      const left = rect ? rect.right + 10 : 74;
      return { item, top, left };
    });
  }, []);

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
   * Xử lý thao tác «handleHideTooltip» trong phạm vi chủ trọ.
   * Các lời gọi cập nhật gồm «setTooltip».
   */
  const handleHideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  /* Giữ tham chiếu hàm «handleNavigate» khi phụ thuộc thay đổi, gồm «onCloseMobile». */
  /*
   * Điểm gọi chính gồm «onCloseMobile».
   * Các lời gọi cập nhật gồm «setFlyout», «setTooltip».
   */
  const handleNavigate = useCallback(() => {
    setFlyout(null);
    setTooltip(null);
    onCloseMobile?.();
  }, [onCloseMobile]);

  return (
    <>
      <aside
        ref={sidebarRef}
        id="portal-navigation"
        className={`portal-sidebar hsb-sidebar${effectiveCollapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-open' : ''}`}
        aria-label="Điều hướng Room Host Portal"
        aria-modal={mobileOpen ? true : undefined}
        role={mobileOpen ? 'dialog' : undefined}
      >
        <div className="hsb-header">
          <Link
            className="hsb-brand-link"
            /* Đích «/host». E01610. */ to="/host"
            /* cập nhật qua setFlyout, setTooltip. E01611 → H01385. Tra nơi truyền E02346. */ onClick={handleNavigate}
            aria-label={effectiveCollapsed ? `${BRAND.name} — Bảng điều khiển` : undefined}
            /* xét !rect · cập nhật qua setTooltip. E01612 → H01383. */ onMouseEnter={e => effectiveCollapsed && handleShowTooltip(`${BRAND.name} · Bảng điều khiển`, null, e.currentTarget)}
            /* cập nhật qua setTooltip. E01613 → H01384. */ onMouseLeave={handleHideTooltip}
            /* xét !rect · cập nhật qua setTooltip. E01614 → H01383. */ onFocus={e => effectiveCollapsed && handleShowTooltip(`${BRAND.name} · Bảng điều khiển`, null, e.currentTarget)}
            /* cập nhật qua setTooltip. E01615 → H01384. */ onBlur={handleHideTooltip}
          >
            <BrandIcon size={32} variant="teal" />
            {!effectiveCollapsed && (
              <div className="hsb-brand-text">
                <span className="hsb-brand-name">{BRAND.name}</span>
                <span className="hsb-brand-role">ROOM HOST PORTAL</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className={`hsb-collapse-btn${effectiveCollapsed ? ' is-collapsed' : ''}`}
            /* onClick của button chuyển tới onToggleCollapse. E01616. Tra nơi truyền E02347. */ onClick={onToggleCollapse}
            aria-label={effectiveCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
            title={effectiveCollapsed ? 'Mở rộng thanh điều hướng' : 'Thu gọn thanh điều hướng'}
            aria-pressed={effectiveCollapsed}
          >
            {effectiveCollapsed ? <PanelLeftOpen size={16} aria-hidden="true" /> : <PanelLeftClose size={17} aria-hidden="true" />}
          </button>

          <button
            type="button"
            className="p-icon portal-close-menu hsb-mobile-close"
            title="Đóng menu"
            aria-label="Đóng menu"
            /* «Đóng menu» · điểm xử lý onCloseMobile. E01617. Tra nơi truyền E02346. */ onClick={onCloseMobile}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="hsb-nav" aria-label="Menu quản lý nhà trọ">
          {HOST_NAV_GROUPS.map(group => (
            <SidebarGroup
              key={group.id}
              group={group}
              pathname={pathname}
              search={search}
              rememberedPropertyId={rememberedPropertyId}
              hostPlan={hostPlan}
              badges={badges}
              collapsed={effectiveCollapsed}
              openAccordions={openAccordions}
              flyoutItemId={flyout?.item?.id ?? null}
              /* cập nhật qua setOpenAccordions. E01618 → H01381. */ onToggleAccordion={handleToggleAccordion}
              /* xét prev?.item?.id === item.id · cập nhật qua setFlyout. E01619 → H01382. */ onOpenFlyout={handleOpenFlyout}
              /* cập nhật qua setFlyout, setTooltip. E01620 → H01385. Tra nơi truyền E02346. */ onNavigate={handleNavigate}
              /* xét !rect · cập nhật qua setTooltip. E01621 → H01383. */ onShowTooltip={handleShowTooltip}
              /* cập nhật qua setTooltip. E01622 → H01384. */ onHideTooltip={handleHideTooltip}
            />
          ))}
        </nav>

        <div className="hsb-footer">
          {HOST_BOTTOM_NAV_ITEMS.map(item => (
            <SidebarItem
              key={item.id}
              item={item}
              pathname={pathname}
              search={search}
              rememberedPropertyId={rememberedPropertyId}
              hostPlan={hostPlan}
              collapsed={effectiveCollapsed}
              /* cập nhật qua setFlyout, setTooltip. E01623 → H01385. Tra nơi truyền E02346. */ onNavigate={handleNavigate}
              /* xét !rect · cập nhật qua setTooltip. E01624 → H01383. */ onShowTooltip={handleShowTooltip}
              /* cập nhật qua setTooltip. E01625 → H01384. */ onHideTooltip={handleHideTooltip}
            />
          ))}
        </div>
      </aside>

      {effectiveCollapsed && flyout && (
        <div
          ref={flyoutRef}
          className="hsb-flyout"
          role="menu"
          aria-label={flyout.item.label}
          style={{ top: `${flyout.top}px`, left: `${flyout.left}px` }}
        >
          <div className="hsb-flyout-header">{flyout.item.label}</div>
          <div className="hsb-flyout-items">
            {flyout.item.children.map(child => (
              <SidebarItem
                key={child.id}
                item={child}
                pathname={pathname}
                search={search}
                rememberedPropertyId={rememberedPropertyId}
                hostPlan={hostPlan}
                collapsed={false}
                isSubItem
                /* hiển thị phụ thuộc effectiveCollapsed && flyout · cập nhật qua setFlyout, setTooltip. E01626 → H01385. Tra nơi truyền E02346. */ onNavigate={handleNavigate}
              />
            ))}
          </div>
        </div>
      )}

      {effectiveCollapsed && tooltip && !flyout && (
        <div
          className="hsb-tooltip"
          role="tooltip"
          style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
        >
          <span>{tooltip.label}</span>
          {tooltip.badgeText && (
            <span className="hsb-tooltip-badge">{tooltip.badgeText}</span>
          )}
        </div>
      )}
    </>
  );
}
