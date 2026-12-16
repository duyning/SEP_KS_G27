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

function isFeatureLocked(to, hostPlan) {
  if (!to || !hostPlan?.access) return false;
  const feature = hostFeatureForPath(to);
  return Boolean(feature && !hostPlan.has(feature));
}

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

  const handleEnterOrFocus = event => {
    if (!collapsed || isSubItem) return;
    onShowTooltip?.(item.label, badgeText, event.currentTarget);
  };

  return (
    <Link
      to={destination}
      className={`hsb-item${isSubItem ? ' is-sub' : ''}${active ? ' is-active' : ''}${collapsed && !isSubItem ? ' is-collapsed' : ''}`}
      aria-current={active ? 'page' : undefined}
      aria-label={collapsed && !isSubItem ? item.label : undefined}
      onClick={onNavigate}
      onMouseEnter={handleEnterOrFocus}
      onMouseLeave={onHideTooltip}
      onFocus={handleEnterOrFocus}
      onBlur={onHideTooltip}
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
        onClick={handleClick}
        onMouseEnter={handleEnterOrFocus}
        onMouseLeave={onHideTooltip}
        onFocus={handleEnterOrFocus}
        onBlur={onHideTooltip}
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
                  onNavigate={onNavigate}
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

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
              onToggleExpand={onToggleAccordion}
              onOpenFlyout={onOpenFlyout}
              onNavigate={onNavigate}
              onShowTooltip={onShowTooltip}
              onHideTooltip={onHideTooltip}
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
              onNavigate={onNavigate}
              onShowTooltip={onShowTooltip}
              onHideTooltip={onHideTooltip}
            />
          )
        )}
      </div>
    </section>
  );
}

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

  const [openAccordions, setOpenAccordions] = useState(() => {
    const initial = {};
    for (const id of activeParentIds) initial[id] = true;
    return initial;
  });

  const [flyout, setFlyout] = useState(null);
  const [tooltip, setTooltip] = useState(null);
  const flyoutRef = useRef(null);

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
  useEffect(() => {
    setFlyout(null);
    setTooltip(null);
  }, [pathname, effectiveCollapsed]);

  useEffect(() => {
    if (!flyout) return undefined;
    const handleOutside = event => {
      if (flyoutRef.current?.contains(event.target)) return;
      if (event.target.closest?.('.hsb-accordion-trigger')) return;
      setFlyout(null);
    };
    const handleKey = event => {
      if (event.key === 'Escape') {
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

  const handleToggleAccordion = useCallback(itemId => {
    setOpenAccordions(prev => ({ ...prev, [itemId]: !prev[itemId] }));
  }, []);

  const handleOpenFlyout = useCallback((item, triggerEl) => {
    setFlyout(prev => {
      if (prev?.item?.id === item.id) return null;
      const rect = triggerEl?.getBoundingClientRect();
      const top = rect ? Math.max(12, Math.min(rect.top, window.innerHeight - 170)) : 80;
      const left = rect ? rect.right + 10 : 74;
      return { item, top, left };
    });
  }, []);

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
            to="/host"
            onClick={handleNavigate}
            aria-label={effectiveCollapsed ? `${BRAND.name} — Bảng điều khiển` : undefined}
            onMouseEnter={e => effectiveCollapsed && handleShowTooltip(`${BRAND.name} · Bảng điều khiển`, null, e.currentTarget)}
            onMouseLeave={handleHideTooltip}
            onFocus={e => effectiveCollapsed && handleShowTooltip(`${BRAND.name} · Bảng điều khiển`, null, e.currentTarget)}
            onBlur={handleHideTooltip}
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
            onClick={onToggleCollapse}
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
            onClick={onCloseMobile}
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
              onToggleAccordion={handleToggleAccordion}
              onOpenFlyout={handleOpenFlyout}
              onNavigate={handleNavigate}
              onShowTooltip={handleShowTooltip}
              onHideTooltip={handleHideTooltip}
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
              onNavigate={handleNavigate}
              onShowTooltip={handleShowTooltip}
              onHideTooltip={handleHideTooltip}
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
                onNavigate={handleNavigate}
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
