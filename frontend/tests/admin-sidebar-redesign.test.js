import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('ADMIN_NAV_GROUPS enforces 5-group 8-item Admin/Staff separation with zero Staff operational duplicates', async () => {
  const { ADMIN_NAV_GROUPS } = await import('../src/routing/admin-navigation.js');

  assert.equal(ADMIN_NAV_GROUPS.length, 5);
  assert.deepEqual(
    ADMIN_NAV_GROUPS.map(g => g.label),
    [
      'TỔNG QUAN',
      'QUẢN TRỊ NGƯỜI DÙNG',
      'ĐIỀU PHỐI & VẬN HÀNH',
      'QUẢN LÝ CỘNG ĐỒNG',
      'HỆ THỐNG',
    ]
  );

  const allItems = ADMIN_NAV_GROUPS.flatMap(g => g.items);
  assert.equal(allItems.length, 9);

  assert.deepEqual(
    allItems.map(i => [i.label, i.to, i.badgeKey ?? null]),
    [
      ['Tổng quan', '/admin', null],
      ['Quản lý tài khoản', '/admin?view=accounts', null],
      ['Phân công xác minh', '/admin?view=assignment', 'assignment'],
      ['Hàng đợi vận hành', '/admin/operations', 'operations'],
      ['Báo cáo bài viết', '/admin/community/reports', 'postReports'],
      ['Báo cáo bình luận', '/admin/community/comment-reports', 'commentReports'],
      ['Nhật ký kiểm duyệt', '/admin?view=activity', null],
      ['Gói chủ trọ', '/admin/host-plans', null],
      ['Quản lý quảng cáo', '/admin/advertisements', null],
    ]
  );

  // Confirm Staff-level operational menus, merged create-staff item, and TÀI KHOẢN items are excluded
  const labels = allItems.map(i => i.label);
  for (const excluded of [
    'Xác minh nhà trọ',
    'Bài đăng tổng hợp',
    'Hồ sơ dịch vụ',
    'Báo cáo dịch vụ',
    'Kiểm duyệt tin đăng',
    'Xác minh đánh giá',
    'Yêu cầu hỗ trợ',
    'Kiểm duyệt cộng đồng',
    'Thêm tài khoản Staff',
    'Lịch sử kiểm duyệt',
    'Tin nhắn',
    'Nhắn tin',
    'Hồ sơ cá nhân',
    'Đăng xuất',
  ]) {
    assert.ok(!labels.includes(excluded), `Excluded menu should not appear in Admin Sidebar: ${excluded}`);
  }
});

test('isAdminNavItemActive and formatAdminSidebarBadge handle nested/merged routes accurately', async () => {
  const {
    ADMIN_NAV_GROUPS,
    isAdminNavItemActive,
    formatAdminSidebarBadge,
  } = await import('../src/routing/admin-navigation.js');

  const byId = Object.fromEntries(ADMIN_NAV_GROUPS.flatMap(g => g.items).map(i => [i.id, i]));

  // Overview active only on exact /admin with no view
  assert.equal(isAdminNavItemActive(byId.overview, '/admin', ''), true);
  assert.equal(isAdminNavItemActive(byId.overview, '/admin', '?view=accounts'), false);

  // Accounts covers both ?view=accounts and legacy ?view=create-staff
  assert.equal(isAdminNavItemActive(byId.accounts, '/admin', '?view=accounts'), true);
  assert.equal(isAdminNavItemActive(byId.accounts, '/admin', '?view=create-staff'), true);
  assert.equal(isAdminNavItemActive(byId.accounts, '/admin', '?view=assignment'), false);

  // Assignment
  assert.equal(isAdminNavItemActive(byId.assignment, '/admin', '?view=assignment'), true);
  assert.equal(isAdminNavItemActive(byId.assignment, '/admin', '?view=assignment&unassigned=true'), true);

  // Operations covers /admin/operations and operational drill-downs, but NOT dedicated community report screens or operations?view=history
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/operations', ''), true);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/verifications', ''), true);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/verifications/detail', '?id=7'), true);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/service-applications', ''), true);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/community/reports', ''), false);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/community/comment-reports', ''), false);
  assert.equal(isAdminNavItemActive(byId.operations, '/admin/operations', '?view=history'), false);

  // Community reports active independently
  assert.equal(isAdminNavItemActive(byId['post-reports'], '/admin/community/reports', ''), true);
  assert.equal(isAdminNavItemActive(byId['comment-reports'], '/admin/community/comment-reports', ''), true);

  // Merged audit log covers both /admin?view=activity and /admin/operations?view=history
  assert.equal(isAdminNavItemActive(byId.activity, '/admin', '?view=activity'), true);
  assert.equal(isAdminNavItemActive(byId.activity, '/admin/operations', '?view=history'), true);

  // Host plans
  assert.equal(isAdminNavItemActive(byId['host-plans'], '/admin/host-plans', ''), true);

  // Badges hide 0/negative/null and cap > 99
  assert.equal(formatAdminSidebarBadge(0), null);
  assert.equal(formatAdminSidebarBadge(-3), null);
  assert.equal(formatAdminSidebarBadge(null), null);
  assert.equal(formatAdminSidebarBadge(7), '7');
  assert.equal(formatAdminSidebarBadge(150), '99+');
});

test('Role guards preserve Admin supervisory routes and block Staff from Admin account management', async () => {
  const { screens, canAccess, findScreen } = await import('../src/routing/screens.js');

  const adminUser = { role: 'ADMIN' };
  const staffUser = { role: 'STAFF' };
  const hostUser = { role: 'ROOM_HOST' };

  // All Admin routes remain registered (none deleted)
  for (const route of [
    '/admin',
    '/admin/host-plans',
    '/admin/community/reports',
    '/admin/community/comment-reports',
    '/admin/operations',
    '/admin/verifications',
    '/admin/verifications/detail',
    '/admin/service-applications',
    '/admin/service-complaints',
    '/admin/assistance',
  ]) {
    const scr = findScreen(route);
    assert.ok(scr, `Admin route must remain preserved: ${route}`);
    assert.equal(canAccess(scr.portal, adminUser), true, `ADMIN can access ${route}`);
    assert.equal(canAccess(scr.portal, staffUser), false, `STAFF must NOT access Admin portal route ${route}`);
    assert.equal(canAccess(scr.portal, hostUser), false, `HOST must NOT access Admin portal route ${route}`);
  }

  // Staff routes remain accessible to STAFF and ADMIN
  assert.equal(canAccess(findScreen('/staff').portal, staffUser), true);
  assert.equal(canAccess(findScreen('/staff/verifications').portal, staffUser), true);
  assert.ok(screens.length > 0);
});

test('AdminSidebar, useAdminSidebarBadges, AdminDashboardPage consolidation, PortalLayout, and CSS meet spec', () => {
  const sidebar = read('src/components/layout/AdminSidebar.jsx');
  const badgesHook = read('src/hooks/useAdminSidebarBadges.js');
  const dashboard = read('src/pages/admin/AdminDashboardPage.jsx');
  const layout = read('src/layouts/PortalLayout.jsx');
  const css = read('src/styles/admin-sidebar.css');

  // AdminSidebar has ADMIN PORTAL header, collapse toggle, tooltips, and NO TÀI KHOẢN / logout duplication
  assert.match(sidebar, /ADMIN PORTAL/);
  assert.match(sidebar, /asb-collapse-btn/);
  assert.match(sidebar, /role="tooltip"/);
  assert.doesNotMatch(sidebar, /TÀI KHOẢN|Đăng xuất|Hồ sơ cá nhân|Tin nhắn/);

  // Real badges hook queries existing Admin APIs & reuses staffCounts
  assert.match(badgesHook, /adminApi\.dashboard/);
  assert.match(badgesHook, /communityReportsApi\.stats/);
  assert.match(badgesHook, /commentReportsApi\.stats/);
  assert.match(badgesHook, /staffCounts\?\.queue/);

  // AdminDashboardPage consolidates "+ Thêm tài khoản Staff" inside Accounts view with role tabs & Audit Log tabs
  assert.match(dashboard, /Thêm tài khoản Staff/);
  assert.match(dashboard, /ad-role-tabs/);
  assert.match(dashboard, /ACCOUNT_ROLE_TABS/);
  assert.match(dashboard, /Nhật ký kiểm duyệt hệ thống/);
  assert.match(dashboard, /Lịch sử kiểm duyệt vận hành/);
  assert.match(dashboard, /<StaffAccountForm embedded/);

  // PortalLayout wires AdminSidebar cleanly alongside HostSidebar & StaffSidebar
  assert.match(layout, /<AdminSidebar/);
  assert.match(layout, /<StaffSidebar/);
  assert.match(layout, /<HostSidebar/);
  assert.match(layout, /admin-sidebar-collapsed/);
  assert.match(layout, /useAdminSidebarBadges/);

  // Design tokens & dimensions in admin-sidebar.css
  assert.match(css, /--p-sidebar-width:\s*240px/);
  assert.match(css, /--p-sidebar-width:\s*64px/);
  assert.match(css, /--asb-primary:\s*#0f766e/i);
  assert.match(css, /--asb-active-bg:\s*#e0f2ed/i);
  assert.match(css, /--asb-section-label:\s*#8492a6/i);
  assert.match(css, /height:\s*72px/);
  assert.match(css, /height:\s*40px/);
  assert.match(css, /font-size:\s*14px/);
  assert.match(css, /font-size:\s*11px/);
  assert.match(css, /gap:\s*4px/);
  assert.match(css, /margin:\s*0 0 20px/);
  assert.match(css, /width:\s*3px/);
  assert.match(css, /\.asb-brand-role\s*\{[\s\S]*?border:\s*0/);
});
