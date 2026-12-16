import { operationsDestination } from '../routing/operations-navigation.js';
import { HostPlanProvider, HostPlanRouteGate, useHostPlan } from '../components/HostPlans.jsx';
import { AnimatePresence, MotionMenu, MotionButton } from '../components/motion/MotionUI.jsx';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronRight, ExternalLink, Flag, Globe, History, House, Layers, LayoutDashboard, LogOut, Menu, MessagesSquare, Star, UserRound, Users, Wrench, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { roleLabels } from '../routing/screens.js';
import { adminDashboardViews, adminReportsLink, adminCommentReportsLink, getAdminDashboardView } from '../routing/admin-navigation.js';
import { persistHostSidebarCollapsed, readInitialHostSidebarCollapsed } from '../routing/host-navigation.js';
import { persistStaffSidebarCollapsed, readInitialStaffSidebarCollapsed } from '../routing/staff-navigation.js';
import { useToast } from '../components/PortalUI.jsx';
import { staffApi } from '../services/staff.js';
import { serviceFeedbackApi } from '../services/service-feedback.js';
import { HostHeaderTarget } from '../components/HostHeaderSlot.jsx';
import useCommunityLive from '../components/useCommunityLive.js';
import { staffHostApi } from '../services/staff-host-applications.js';
import PublicNavbar from '../components/layout/PublicNavbar.jsx';
import HostSidebar from '../components/layout/HostSidebar.jsx';
import StaffSidebar from '../components/layout/StaffSidebar.jsx';
import { useHostSidebarBadges } from '../hooks/useHostSidebarBadges.js';
import { BrandIcon, BRAND, formatDocumentTitle } from '../components/brand/index.js';
import NotificationBell from '../components/NotificationBell.jsx';
import { getHostWorkspaceMemory } from '../services/host-management.js';
import '../styles/host-workspace.css';
import '../styles/host-header.css';

const hostFooterTitles = {
  '/host/property': 'Quản lý nhà trọ',
  '/host/room-types': 'Quản lý loại phòng',
  '/host/rooms': 'Danh sách phòng',
  '/host/utilities/electricity': 'Quản lý điện',
  '/host/utilities/electricity/settings': 'Cấu hình giá điện',
  '/host/utilities/water': 'Quản lý nước',
  '/host/utilities/water/settings': 'Cấu hình thu nước',
  '/host/utilities/settings': 'Cấu hình điện nước',
  '/host/billing': 'Hóa đơn & công nợ',
  '/host/billing/settings': 'Thiết lập thanh toán',
  '/host/billing/accounts': 'Thiết lập thanh toán',
  '/host/viewings': 'Lịch xem phòng',
  '/host/messages': 'Tin nhắn & hỗ trợ',
  '/host/property/new': 'Đăng ký nhà trọ',
  '/host/property/edit': 'Cập nhật hồ sơ nhà trọ',
};

const menus = {
  staff: [['TỔNG QUAN', [['Bảng điều khiển', '/staff', LayoutDashboard]]], ['XÁC MINH & KIỂM DUYỆT', [['Xác minh nhà trọ', '/staff/verifications', House], ['Bài đăng tổng hợp', '/staff/collected-posts', Globe], ['Hồ sơ dịch vụ', '/staff/service-applications', Wrench], ['Báo cáo dịch vụ', '/staff/service-complaints', Flag], ['Kiểm duyệt tin đăng', '/staff?view=content-moderation', Flag], ['Kiểm duyệt cộng đồng', '/staff/community', Users], ['Xác minh đánh giá', '/staff?view=feedback-verification', Star], ['Yêu cầu hỗ trợ', '/staff/assistance', MessagesSquare]]], ['HỆ THỐNG & NHẬT KÝ', [['Lịch sử kiểm duyệt', '/staff?view=history', History]]]],
  admin: [
    ['TỔNG QUAN', [adminDashboardViews.overview, adminDashboardViews.accounts, adminDashboardViews['create-staff']]],
    ['ĐIỀU PHỐI', [adminDashboardViews.assignment, adminReportsLink, adminCommentReportsLink]],
    ['HỆ THỐNG', [adminDashboardViews.activity, ['Gói chủ trọ', '/admin/host-plans', Layers]]],
  ],
};
// Reuse Staff navigation in the Admin portal; operational modules have one implementation.
menus.admin.push(...menus.staff.map(([group, links]) => [
  group === 'TỔNG QUAN' ? 'VẬN HÀNH' : group,
  links.map(([label, to, Icon]) => [to === '/staff' ? 'Hàng đợi vận hành' : label, operationsDestination('ADMIN', to), Icon]),
]));
const adminLinks = menus.admin.flatMap(([, links]) => links).filter(([, to]) => to.startsWith('/admin'));

function HeaderRow({ workspace, children }) {
  return workspace ? <div className="portal-topbar-inner">{children}</div> : children;
}

export function Brand({ portal = 'public', onClick }) {
  return (
    <Link className="sidebar-brand-link" to={portal === 'public' ? '/' : `/${portal}`} onClick={onClick}>
      <BrandIcon size={34} variant="teal" />
      <div className="brand-text-block">
        <div className="brand-portal-title" style={{ color: '#0F5955', fontWeight: 800, letterSpacing: '-0.025em' }}>{BRAND.name}</div>
        <div className="brand-portal-role">
          {portal === 'public'
            ? BRAND.shortTagline
            : portal === 'host'
            ? 'ROOM HOST PORTAL'
            : `${portal.toUpperCase()} PORTAL`}
        </div>
      </div>
    </Link>
  );
}
function PublicLayout({ screen, children }) {
  useEffect(() => { document.title = formatDocumentTitle(screen.title); }, [screen.title]);
  const framedPage = screen.kind === 'communityReports' || screen.kind === 'contractSigning';
  return (
    <>
      {framedPage && <a className="skip-link" href="#main-content">Đến nội dung chính</a>}
      <PublicNavbar />
      {framedPage ? (
        <div className="portal-app public-portal">
          <main id="main-content" className="portal-content public-content" tabIndex={-1}>
            <nav className="portal-breadcrumbs" aria-label="Đường dẫn">
              <Link to="/">Trang chủ</Link>
              <ChevronRight size={13} aria-hidden="true" />
              <span aria-current="page">{screen.title}</span>
            </nav>
            {children}
          </main>
          <footer className="public-footer">
            <Brand />
            <p>Kết nối trực tiếp, minh bạch và an toàn.</p>
            <nav aria-label="Khám phá">
              <Link to="/search">Tìm phòng</Link>
              <Link to="/community">Cộng đồng</Link>
              <Link to="/services">Dịch vụ</Link>
            </nav>
          </footer>
        </div>
      ) : children}
    </>
  );
}

export default function PortalLayout({ screen, children }) {
  const { user } = useAuth();
  const operations = <OperationsLayout screen={screen}>{children}</OperationsLayout>;
  if (screen.portal === 'host') {
    return <HostPlanProvider key={user?.userId}>{operations}</HostPlanProvider>;
  }
  return ['staff', 'admin'].includes(screen.portal) ? operations : <PublicLayout screen={screen}>{children}</PublicLayout>;
}

function OperationsLayout({ screen, children }) {
  const { user, logout } = useAuth();
  const hostPlan = useHostPlan();
  const notify = useToast();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [hostHeaderTarget,setHostHeaderTarget] = useState(null);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const toggle = useRef();
  const sidebar = useRef();
  const popoverRef = useRef();
  const portal = screen.portal;
  const workspace = ['host', 'staff', 'admin'].includes(portal);
  const operationsPortal = portal === 'staff' || portal === 'admin';
  const communityReports = ['/admin/community/reports', '/admin/community/comment-reports'].includes(screen.path);
  const adminDestination = location.pathname === '/admin'
    ? adminDashboardViews[getAdminDashboardView(new URLSearchParams(location.search))][1]
    : location.pathname;
  const topbarTitle = ['/host/property', '/host/room-types', '/host/rooms'].includes(screen.path) ? 'Quản lý nhà trọ' : screen.path === '/staff/host-registrations/detail' ? 'Chi tiết hồ sơ chủ trọ' : screen.path === '/staff' ? 'Bảng điều khiển Nhân viên' : screen.path === '/staff/verifications' ? 'Xác minh nhà trọ' : screen.path === '/staff/verifications/detail' ? 'Thẩm định hồ sơ xác minh' : screen.title;
  const [staffCounts, setStaffCounts] = useState(null);
  const [pendingServiceComplaints, setPendingServiceComplaints] = useState(0);
  const [hostSidebarCollapsed, setHostSidebarCollapsed] = useState(() =>
    portal === 'host' ? readInitialHostSidebarCollapsed() : false
  );
  const toggleHostSidebarCollapsed = () => {
    setHostSidebarCollapsed(prev => {
      const next = !prev;
      persistHostSidebarCollapsed(next);
      return next;
    });
  };
  const [staffSidebarCollapsed, setStaffSidebarCollapsed] = useState(() =>
    portal === 'staff' ? readInitialStaffSidebarCollapsed() : false
  );
  const toggleStaffSidebarCollapsed = () => {
    setStaffSidebarCollapsed(prev => {
      const next = !prev;
      persistStaffSidebarCollapsed(next);
      return next;
    });
  };
  const hostBadges = useHostSidebarBadges({
    enabled: portal === 'host',
    user,
    pathname: location.pathname,
  });
  const rememberedHostPropertyId =
    portal === 'host' ? getHostWorkspaceMemory(user?.userId).selectedPropertyId : null;
  const [staffRevision, setStaffRevision] = useState(0);
  useCommunityLive('posts', () => { if (operationsPortal) setStaffRevision(value => value + 1); });
  useEffect(() => {
    if (!operationsPortal) return;
    const refresh = () => setStaffRevision(value => value + 1);
    window.addEventListener('hlrcs:staff-updated', refresh);
    return () => window.removeEventListener('hlrcs:staff-updated', refresh);
  }, [portal]);
  useEffect(() => {
    if (!operationsPortal) return;
    const controller = new AbortController();
    staffApi.dashboard(controller.signal).then(data => {
      if (!controller.signal.aborted) setStaffCounts(data);
    }).catch(() => {
      if (!controller.signal.aborted) setStaffCounts(null);
    });
    if (portal === 'staff') {
      serviceFeedbackApi.complaints('staff', controller.signal).then(rows => {
        if (!controller.signal.aborted) {
          setPendingServiceComplaints(rows.filter(row => row.status === 'PENDING').length);
        }
      }).catch(() => {
        if (!controller.signal.aborted) setPendingServiceComplaints(0);
      });
    }
    return () => controller.abort();
  }, [portal, user?.userId, location.pathname, staffRevision]);
  const staffBadgeValues = { '/staff/verifications': staffCounts?.pendingVerifications, '/staff?view=content-moderation': staffCounts?.pendingReports, '/staff/community': staffCounts?.pendingCommunity, '/staff?view=feedback-verification': staffCounts?.pendingFeedback, '/staff/assistance': staffCounts?.pendingSupport };
  const staffBadges = Object.fromEntries(Object.entries(staffBadgeValues).map(([path, count]) => [operationsDestination(user?.role, path), count]));
  const staffSidebarBadges = {
    verifications: staffCounts?.pendingVerifications || 0,
    reports: staffCounts?.pendingReports || 0,
    feedback: staffCounts?.pendingFeedback || 0,
    serviceComplaints: pendingServiceComplaints,
    support: staffCounts?.pendingSupport || 0,
  };
  const closeMenu = () => { setOpen(false); toggle.current?.focus(); };

  useEffect(() => {
    setOpen(false);
    setUserMenuOpen(false);
    document.title = formatDocumentTitle(screen.title);
  }, [location.key, screen.title]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const handleOutsideClick = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    const keydown = event => { if (event.key === 'Escape') { event.preventDefault(); setUserMenuOpen(false); popoverRef.current?.querySelector('#btnHostUserDropdown')?.focus(); } };
    document.addEventListener('keydown', keydown);
    return () => { document.removeEventListener('mousedown', handleOutsideClick); document.removeEventListener('keydown', keydown); };
  }, [userMenuOpen]);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const element = sidebar.current;
    element?.querySelector('button,a')?.focus();
    const keydown = event => {
      if (event.key === 'Escape') { event.preventDefault(); closeMenu(); }
      if (event.key === 'Tab' && element) {
        const items = [...element.querySelectorAll('a,button:not(:disabled)')].filter(item => item.getClientRects().length);
        const first = items[0], last = items.at(-1);
        if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
        else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
      }
    };
    document.addEventListener('keydown', keydown);
    const overflow = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', keydown); document.body.style.overflow = overflow; previous?.focus(); };
  }, [open]);

  async function signOut() {
    if (leaving) return;
    setLeaving(true);
    try { await logout(); } catch { notify('Phiên trên thiết bị đã được xóa. Máy chủ không phản hồi khi đăng xuất.', 'error'); }
    finally { setLeaving(false); }
  }

  const avatarChar = user?.fullName
    ? user.fullName.trim().charAt(0).toUpperCase()
    : (user?.email ? user.email.charAt(0).toUpperCase() : 'H');
  const initials = user?.fullName?.split(/\s+/).filter(Boolean).slice(-2).map(part => part[0]).join('') || (user?.email ? user.email.slice(0, 2).toUpperCase() : 'U');

  const userRoleText = portal === 'host' ? 'Chủ trọ đối tác' : (user ? roleLabels[user.role] : '');

  const account = user ? (
    <div className="host-user-menu-wrapper" ref={popoverRef}>
      <MotionButton
        type="button"
        className="host-user-btn"
        id="btnHostUserDropdown"
        aria-label={`Tài khoản ${user.fullName || user.email} · ${roleLabels[user.role] || ''}`}
        aria-expanded={userMenuOpen}
        aria-controls={userMenuOpen ? 'hostUserPopover' : undefined}
        aria-haspopup="true"
        onClick={() => setUserMenuOpen((prev) => !prev)}
      >
        <div className="host-user-avatar">{portal === 'host' ? avatarChar : initials}</div>
        <div className="host-user-text hide-mobile">
          <span className="host-user-name">{user.fullName || user.email}</span>
          <span className="host-user-role">{userRoleText}</span>
        </div>
        <ChevronDown size={14} className="chevron-icon" />
      </MotionButton>

      <AnimatePresence>{userMenuOpen && (
        <MotionMenu className="host-user-popover" id="hostUserPopover">
          <div className="popover-header">
            <div className="popover-name">{user.fullName || 'Người dùng'}</div>
            <div className="popover-phone">{user.phoneNumber || user.email}</div>
          </div>
          <ul className="popover-links">
            <li>
              <Link to="/profile" onClick={() => setUserMenuOpen(false)}>
                <UserRound size={15} /> Hồ sơ cá nhân
              </Link>
            </li>
            <li>
              <Link to="/" onClick={() => setUserMenuOpen(false)}>
                <ExternalLink size={15} /> Xem trang công khai
              </Link>
            </li>
            <li className="popover-divider" />
            <li>
              <MotionButton
                type="button"
                id="btnPopoverLogout"
                className="btn-popover-logout"
                onClick={() => {
                  setUserMenuOpen(false);
                  signOut();
                }}
                disabled={leaving}
              >
                <LogOut size={15} /> {leaving ? 'Đang đăng xuất...' : 'Đăng xuất'}
              </MotionButton>
            </li>
          </ul>
        </MotionMenu>
      )}</AnimatePresence>
    </div>
  ) : (
    <div className="portal-auth-links">
      <Link to="/login">Đăng nhập</Link>
      <Link className="p-button primary" to="/register">Đăng ký ngay</Link>
    </div>
  );

  const sidebarLogoutButton = (
    <MotionButton
      type="button"
      id="btnSidebarLogout"
      className="portal-nav-link btn-logout-sidebar"
      onClick={signOut}
      disabled={leaving}
    >
      <LogOut size={18} />
      <span>{leaving ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
    </MotionButton>
  );

  const topbarLogoutButton = user && (
    <MotionButton
      type="button"
      id="btnHostLogout"
      className="btn-topbar-logout"
      title="Đăng xuất khỏi tài khoản"
      aria-label="Đăng xuất"
      onClick={signOut}
      disabled={leaving}
    >
      <LogOut size={16} />
      <span className="btn-logout-label">{leaving ? 'Đang đăng xuất...' : 'Đăng xuất'}</span>
    </MotionButton>
  );

  return (
    <div className={`portal-app ${portal}-portal ${portal === 'host' && hostSidebarCollapsed ? 'host-sidebar-collapsed' : ''} ${portal === 'staff' && staffSidebarCollapsed ? 'staff-sidebar-collapsed' : ''} ${portal === 'host' && (['/host', '/host/property', '/host/property/new', '/host/room-types', '/host/rooms', '/host/messages'].includes(screen.path) || screen.path.startsWith('/host/billing') || screen.path.startsWith('/host/utilities')) ? 'host-workspace' : ''} ${screen.path === '/host' ? 'host-dashboard-route' : ''} ${screen.path === '/host/property' ? 'host-property-route' : ''} ${screen.path === '/host/room-types' ? 'host-room-types-route' : ''} ${screen.path === '/host/rooms' ? 'host-rooms-route' : ''} ${screen.path.startsWith('/host/billing') ? 'host-billing-route' : ''} ${screen.path.startsWith('/host/utilities') ? 'host-utilities-route' : ''} ${screen.path === '/host/viewings' ? 'host-viewings-route' : ''} ${screen.path === '/host/property/new' ? 'host-property-create-route' : ''} ${screen.path === '/host/messages' ? 'host-messages-route' : ''}`}>
      <a className="skip-link" href="#main-content">Đến nội dung chính</a>

      <header className={`portal-topbar${workspace ? ' workspace-header' : ''}${communityReports ? ' report-portal-topbar' : ''}`}>
        <HeaderRow workspace={workspace}>
          <div className="portal-topbar-left">
            <MotionButton ref={toggle} className="p-icon portal-menu-toggle" title="Mở menu" aria-label="Mở menu" aria-expanded={open} aria-controls="portal-navigation" onClick={() => setOpen(true)}>
              <Menu size={22} />
            </MotionButton>
            <div className="portal-topbar-title">
              <h1 title={topbarTitle}>{topbarTitle}</h1>
              {operationsPortal && staffCounts && <div className="topbar-status-chip hide-mobile"><span className="live-dot-green" /><span>{(screen.componentPath || screen.path).startsWith('/staff/verifications') ? 'Thẩm định hồ sơ' : 'Hệ thống trực tuyến'}</span></div>}
            </div>
          </div>
          <div className="portal-topbar-right">
            {portal === 'host' && screen.path === '/host' && <div className="host-header-actions" ref={setHostHeaderTarget}/>}
            <Link className="btn-view-public-site" to="/" title="Xem giao diện tìm kiếm phòng của người thuê">
              <ExternalLink size={15} /> <span className="hide-mobile">Trang người thuê</span>
            </Link>
            <NotificationBell className="p-icon workspace-notification" to={portal === 'host' ? '/host/notifications' : '/notifications'} />
            {portal === 'admin' && topbarLogoutButton}
            {account}
          </div>
        </HeaderRow>
      </header>

      {open && <MotionButton type="button" className="portal-backdrop" aria-label="Đóng menu" onClick={closeMenu} tabIndex={-1} />}

      {portal === 'host' ? (
        <HostSidebar
          sidebarRef={sidebar}
          mobileOpen={open}
          onCloseMobile={closeMenu}
          collapsed={hostSidebarCollapsed}
          onToggleCollapse={toggleHostSidebarCollapsed}
          pathname={location.pathname}
          search={location.search}
          rememberedPropertyId={rememberedHostPropertyId}
          hostPlan={hostPlan}
          badges={hostBadges}
        />
      ) : portal === 'staff' ? (
        <StaffSidebar
          sidebarRef={sidebar}
          mobileOpen={open}
          onCloseMobile={closeMenu}
          collapsed={staffSidebarCollapsed}
          onToggleCollapse={toggleStaffSidebarCollapsed}
          pathname={location.pathname}
          search={location.search}
          badges={staffSidebarBadges}
        />
      ) : (
        <aside ref={sidebar} id="portal-navigation" className={`portal-sidebar ${open ? 'is-open' : ''}`} aria-label="Điều hướng portal" aria-modal={open ? true : undefined} role={open ? 'dialog' : undefined}>
          <div className="portal-sidebar-brand">
            <Brand portal={portal} />
            <MotionButton type="button" className="p-icon portal-close-menu" title="Đóng menu" aria-label="Đóng menu" onClick={closeMenu}>
              <X size={20} />
            </MotionButton>
          </div>
          <nav>
            {menus[portal].map(([group, links]) => (
              <section className="portal-nav-group" key={group}>
                <p>{group}</p>
                {links.map(([label, to, Icon]) => {
                  const target = new URL(to, window.location.origin);
                  const viewMatches = (target.searchParams.get('view') || '') === (new URLSearchParams(location.search).get('view') || '');
                  // Pick the most specific parent, so community reports do not select moderation too.
                  const exactParent = menus[portal].flatMap(([, items]) => items).map(([, path]) => path)
                    .filter(path => !path.includes('?') && path !== '/' + portal && (location.pathname === path || location.pathname.startsWith(path + '/')))
                    .sort((a, b) => b.length - a.length)[0];
                  const active = to.includes('?') ? location.pathname === target.pathname && viewMatches
                    : exactParent ? to === exactParent && (to !== '/admin/operations' || viewMatches)
                    : location.pathname === to && viewMatches;

                  return (
                    <Link key={to} to={to} className={`portal-nav-link ${active ? 'active' : ''}`} aria-current={active ? 'page' : undefined} onClick={() => setOpen(false)}>
                      <Icon size={19} />
                      <span>{label}</span>
                      {operationsPortal && staffBadges[to] != null && <span className="sw-nav-count">{staffBadges[to]}</span>}
                    </Link>
                  );
                })}
              </section>
            ))}
            <section className="portal-nav-group">
              <p>TÀI KHOẢN</p>
              {user && (
                <><Link className="portal-nav-link" to="/messages" onClick={() => setOpen(false)}><MessagesSquare size={18}/><span>Tin nhắn</span></Link>
                <Link className="portal-nav-link" to="/profile" onClick={() => setOpen(false)}>
                  <UserRound size={19} />
                  <span>Hồ sơ cá nhân</span>
                </Link></>
              )}
              {user ? sidebarLogoutButton : <Link className="portal-nav-link" to="/login" onClick={() => setOpen(false)}>Đăng nhập</Link>}
            </section>
          </nav>
          {portal !== 'staff' && user && (
            <footer className="portal-sidebar-footer" style={{ padding: '14px 16px', borderTop: '1px solid #e2e8f0' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div className="host-user-avatar" style={{ width: '34px', height: '34px', fontSize: '12px' }}>{initials}</div>
                <div style={{ overflow: 'hidden' }}>
                  <div style={{ fontWeight: 700, fontSize: '13px', color: '#0f172a', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                    {user.fullName || user.email}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b' }}>{userRoleText}</div>
                </div>
              </div>
            </footer>
          )}
        </aside>
      )}

      <main id="main-content" tabIndex={-1} className={`portal-content${workspace ? ' workspace-content' : ''}${communityReports ? ' report-portal-content' : ''}`}>
        {!communityReports && portal === 'admin' && (
          <nav className="portal-breadcrumbs" aria-label="Đường dẫn">
            <Link to="/">{BRAND.name}</Link>
            <ChevronRight size={13} />
            <Link to="/admin">Admin Portal</Link>
            <ChevronRight size={13} />
            <span aria-current="page">{adminLinks.find(([, to]) => to === adminDestination)?.[0] ?? screen.title}</span>
          </nav>
        )}
        <HostHeaderTarget.Provider value={hostHeaderTarget}>
          {portal === 'host' ? <HostPlanRouteGate path={location.pathname}>{children}</HostPlanRouteGate> : children}
        </HostHeaderTarget.Provider>
      </main>

      {portal === 'host' && screen.path !== '/host/messages' && (
        <footer className="host-footer">
          <div className="footer-inner">
            <span>{hostFooterTitles[screen.path] ? `© 2026 ${BRAND.name} · ${hostFooterTitles[screen.path]} (Room Host Portal).` : `© 2026 ${BRAND.name} • Bảng điều khiển dành riêng cho Chủ trọ Hòa Lạc (Room Host Portal).`}</span>
            <span className="footer-links">
              <Link to="/">Trang chủ</Link> • 
              {hostFooterTitles[screen.path] ? <><Link to="/host">Bảng điều khiển</Link> · <Link to="/profile">Hồ sơ cá nhân</Link></> : <><Link to="/profile">Hồ sơ</Link> • <a href="tel:0912345678">Hotline: 0912 345 678</a></>}
            </span>
          </div>
        </footer>
      )}

    </div>
  );
}
