import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { BrandIcon, BRAND } from '../brand/index.js';
import {
  ADMIN_NAV_GROUPS,
  formatAdminSidebarBadge,
  isAdminNavItemActive,
} from '../../routing/admin-navigation.js';
import '../../styles/admin-sidebar.css';

export function AdminSidebarItem({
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
  const active = isAdminNavItemActive(item, pathname, search);
  const badgeText = formatAdminSidebarBadge(badgeCount);

  const handleEnterOrFocus = event => {
    if (!collapsed) return;
    onShowTooltip?.(item.label, badgeText, event.currentTarget);
  };

  return (
    <Link
      to={item.to}
      className={`asb-item${active ? ' is-active' : ''}${collapsed ? ' is-collapsed' : ''}`}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed ? item.label : undefined}
      onClick={onNavigate}
      onMouseEnter={handleEnterOrFocus}
      onMouseLeave={onHideTooltip}
      onFocus={handleEnterOrFocus}
      onBlur={onHideTooltip}
    >
      <span className="asb-item-icon" aria-hidden="true">
        <Icon size={18} strokeWidth={active ? 2.1 : 1.85} />
        {collapsed && badgeText && (
          <span className="asb-badge-mini" aria-hidden="true">
            {badgeText}
          </span>
        )}
      </span>

      {!collapsed && <span className="asb-item-text">{item.label}</span>}

      {!collapsed && badgeText && (
        <span
          className="asb-badge"
          aria-label={`${badgeText} mục cần xử lý`}
        >
          {badgeText}
        </span>
      )}
    </Link>
  );
}

export function AdminSidebarGroup({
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
      className={`asb-group${collapsed ? ' is-collapsed' : ''}`}
      aria-label={group.label}
    >
      {!collapsed ? (
        <p className="asb-group-label">{group.label}</p>
      ) : (
        <div className="asb-group-divider" aria-hidden="true" />
      )}

      <div className="asb-group-items">
        {group.items.map(item => (
          <AdminSidebarItem
            key={item.id}
            item={item}
            pathname={pathname}
            search={search}
            badgeCount={item.badgeKey ? badges?.[item.badgeKey] : 0}
            collapsed={collapsed}
            onNavigate={onNavigate}
            onShowTooltip={onShowTooltip}
            onHideTooltip={onHideTooltip}
          />
        ))}
      </div>
    </section>
  );
}

/**
 * Compact Collapsible Admin Portal Sidebar (5 groups, 8 governance & coordination items).
 * Account and session controls live solely in the header user dropdown
 * to avoid duplicate controls in the sidebar.
 */
export default function AdminSidebar({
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
  const [tooltip, setTooltip] = useState(null);

  useEffect(() => {
    setTooltip(null);
  }, [pathname, search, effectiveCollapsed]);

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

  const handleHideTooltip = useCallback(() => {
    setTooltip(null);
  }, []);

  const handleNavigate = useCallback(() => {
    setTooltip(null);
    onCloseMobile?.();
  }, [onCloseMobile]);

  return (
    <>
      <aside
        ref={sidebarRef}
        id="portal-navigation"
        className={`portal-sidebar asb-sidebar${effectiveCollapsed ? ' is-collapsed' : ''}${mobileOpen ? ' is-open' : ''}`}
        aria-label="Điều hướng Admin Portal"
        aria-modal={mobileOpen ? true : undefined}
        role={mobileOpen ? 'dialog' : undefined}
      >
        <div className="asb-header">
          <Link
            className="asb-brand-link"
            to="/admin"
            onClick={handleNavigate}
            aria-label={effectiveCollapsed ? `${BRAND.name} — Admin Portal` : undefined}
            onMouseEnter={e =>
              effectiveCollapsed &&
              handleShowTooltip(`${BRAND.name} · Admin Portal`, null, e.currentTarget)
            }
            onMouseLeave={handleHideTooltip}
            onFocus={e =>
              effectiveCollapsed &&
              handleShowTooltip(`${BRAND.name} · Admin Portal`, null, e.currentTarget)
            }
            onBlur={handleHideTooltip}
          >
            <BrandIcon size={32} variant="teal" />
            {!effectiveCollapsed && (
              <div className="asb-brand-text">
                <span className="asb-brand-name">{BRAND.name}</span>
                <span className="asb-brand-role">ADMIN PORTAL</span>
              </div>
            )}
          </Link>

          <button
            type="button"
            className={`asb-collapse-btn${effectiveCollapsed ? ' is-collapsed' : ''}`}
            onClick={onToggleCollapse}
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
            className="p-icon portal-close-menu asb-mobile-close"
            title="Đóng menu"
            aria-label="Đóng menu"
            onClick={onCloseMobile}
          >
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="asb-nav" aria-label="Menu quản trị hệ thống">
          {ADMIN_NAV_GROUPS.map(group => (
            <AdminSidebarGroup
              key={group.id}
              group={group}
              pathname={pathname}
              search={search}
              badges={badges}
              collapsed={effectiveCollapsed}
              onNavigate={handleNavigate}
              onShowTooltip={handleShowTooltip}
              onHideTooltip={handleHideTooltip}
            />
          ))}
        </nav>
      </aside>

      {effectiveCollapsed && tooltip && (
        <div
          className="asb-tooltip"
          role="tooltip"
          style={{ top: `${tooltip.top}px`, left: `${tooltip.left}px` }}
        >
          <span>{tooltip.label}</span>
          {tooltip.badgeText && (
            <span className="asb-tooltip-badge">{tooltip.badgeText}</span>
          )}
        </div>
      )}
    </>
  );
}
