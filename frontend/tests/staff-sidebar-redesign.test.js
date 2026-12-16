import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('STAFF_NAV_GROUPS has exact 4 groups, 9 items, exact order, and excludes removed account/messaging/community menus', async () => {
  const { STAFF_NAV_GROUPS } = await import('../src/routing/staff-navigation.js');

  assert.equal(STAFF_NAV_GROUPS.length, 4);
  assert.deepEqual(
    STAFF_NAV_GROUPS.map(g => g.label),
    [
      'TỔNG QUAN',
      'XÁC MINH & KIỂM DUYỆT',
      'DỊCH VỤ & HỖ TRỢ',
      'HỆ THỐNG',
    ]
  );

  const allItems = STAFF_NAV_GROUPS.flatMap(g => g.items);
  assert.equal(allItems.length, 9);

  assert.deepEqual(
    STAFF_NAV_GROUPS[0].items.map(i => [i.label, i.to]),
    [['Bảng điều khiển', '/staff']]
  );

  assert.deepEqual(
    STAFF_NAV_GROUPS[1].items.map(i => [i.label, i.to, i.badgeKey ?? null]),
    [
      ['Xác minh nhà trọ', '/staff/verifications', 'verifications'],
      ['Kiểm duyệt tin đăng', '/staff?view=content-moderation', 'reports'],
      ['Xác minh đánh giá', '/staff?view=feedback-verification', 'feedback'],
      ['Bài đăng tổng hợp', '/staff/collected-posts', null],
    ]
  );

  assert.deepEqual(
    STAFF_NAV_GROUPS[2].items.map(i => [i.label, i.to, i.badgeKey ?? null]),
    [
      ['Hồ sơ dịch vụ', '/staff/service-applications', null],
      ['Báo cáo dịch vụ', '/staff/service-complaints', 'serviceComplaints'],
      ['Yêu cầu hỗ trợ', '/staff/assistance', 'support'],
    ]
  );

  assert.deepEqual(
    STAFF_NAV_GROUPS[3].items.map(i => [i.label, i.to]),
    [['Lịch sử kiểm duyệt', '/staff?view=history']]
  );

  // Verify removed items are absent from Staff Sidebar
  const labels = allItems.map(i => i.label);
  const paths = allItems.map(i => i.to);
  for (const removed of ['Nhắn tin', 'Tin nhắn', 'Kiểm duyệt cộng đồng', 'Hồ sơ cá nhân', 'Đăng xuất']) {
    assert.ok(!labels.includes(removed), `Removed label should not appear: ${removed}`);
  }
  for (const removedPath of ['/messages', '/staff/community', '/profile']) {
    assert.ok(!paths.includes(removedPath), `Removed path should not appear: ${removedPath}`);
  }
});

test('isStaffNavItemActive and formatStaffSidebarBadge match query views, detail routes, and hide zero badges', async () => {
  const {
    STAFF_NAV_GROUPS,
    isStaffNavItemActive,
    formatStaffSidebarBadge,
  } = await import('../src/routing/staff-navigation.js');

  const items = STAFF_NAV_GROUPS.flatMap(g => g.items);
  const byId = Object.fromEntries(items.map(i => [i.id, i]));

  // Dashboard active ONLY when no ?view= query param
  assert.equal(isStaffNavItemActive(byId.dashboard, '/staff', ''), true);
  assert.equal(isStaffNavItemActive(byId.dashboard, '/staff', '?view=content-moderation'), false);
  assert.equal(isStaffNavItemActive(byId.dashboard, '/staff/verifications', ''), false);

  // Query-based views active only on matching view
  assert.equal(isStaffNavItemActive(byId['content-moderation'], '/staff', '?view=content-moderation'), true);
  assert.equal(isStaffNavItemActive(byId['content-moderation'], '/staff', '?view=history'), false);
  assert.equal(isStaffNavItemActive(byId['feedback-verification'], '/staff', '?view=feedback-verification'), true);
  assert.equal(isStaffNavItemActive(byId.history, '/staff', '?view=history'), true);

  // Detail sub-routes keep parent menu active
  assert.equal(isStaffNavItemActive(byId.verifications, '/staff/verifications', ''), true);
  assert.equal(isStaffNavItemActive(byId.verifications, '/staff/verifications/detail', '?id=10'), true);
  assert.equal(isStaffNavItemActive(byId.verifications, '/staff/host-registrations/detail', '?id=3'), true);
  assert.equal(isStaffNavItemActive(byId.assistance, '/staff/assistance/detail', '?id=5'), true);
  assert.equal(isStaffNavItemActive(byId['service-complaints'], '/staff/service-complaints', ''), true);

  // Badges hide 0, negative, null/undefined; format positive and cap > 99
  assert.equal(formatStaffSidebarBadge(0), null);
  assert.equal(formatStaffSidebarBadge(-1), null);
  assert.equal(formatStaffSidebarBadge(null), null);
  assert.equal(formatStaffSidebarBadge(undefined), null);
  assert.equal(formatStaffSidebarBadge(1), '1');
  assert.equal(formatStaffSidebarBadge(42), '42');
  assert.equal(formatStaffSidebarBadge(120), '99+');
});

test('StaffSidebar, PortalLayout, and staff-sidebar.css meet design system, collapsible, badge, and isolation contracts', () => {
  const sidebar = read('src/components/layout/StaffSidebar.jsx');
  const nav = read('src/routing/staff-navigation.js');
  const layout = read('src/layouts/PortalLayout.jsx');
  const css = read('src/styles/staff-sidebar.css');

  // Exact icon choices
  for (const iconName of [
    'LayoutDashboard',
    'ShieldCheck',
    'FileCheck',
    'Star',
    'Newspaper',
    'BriefcaseBusiness',
    'Flag',
    'MessagesSquare',
    'History',
  ]) {
    assert.match(nav, new RegExp(`\\b${iconName}\\b`));
  }

  // StaffSidebar has no TÀI KHOẢN section or logout button; header logout stays intact in PortalLayout
  assert.doesNotMatch(sidebar, /TÀI KHOẢN|Đăng xuất|Hồ sơ cá nhân|Kiểm duyệt cộng đồng/);
  assert.match(sidebar, /STAFF PORTAL/);
  assert.match(sidebar, /role="tooltip"/);
  assert.match(sidebar, /ssb-collapse-btn/);
  assert.match(sidebar, /formatStaffSidebarBadge/);

  // PortalLayout wires StaffSidebar with real counts & persistence while preserving Host & Admin sidebars
  assert.match(layout, /<StaffSidebar/);
  assert.match(layout, /<HostSidebar/);
  assert.match(layout, /staff-sidebar-collapsed/);
  assert.match(layout, /readInitialStaffSidebarCollapsed/);
  assert.match(layout, /persistStaffSidebarCollapsed/);
  assert.match(layout, /serviceFeedbackApi\.complaints\('staff'/);
  assert.match(layout, /btnPopoverLogout/);

  // Design tokens & measurements in CSS
  assert.match(css, /--p-sidebar-width:\s*240px/);
  assert.match(css, /--p-sidebar-width:\s*64px/);
  assert.match(css, /--ssb-primary:\s*#0f766e/i);
  assert.match(css, /--ssb-active-bg:\s*#e0f2ed/i);
  assert.match(css, /--ssb-section-label:\s*#8492a6/i);
  assert.match(css, /height:\s*40px/);
  assert.match(css, /font-size:\s*14px/);
  assert.match(css, /font-size:\s*11px/);
  assert.match(css, /gap:\s*4px/);
  assert.match(css, /margin:\s*0 0 20px/);
  assert.match(css, /width:\s*3px/);
  // STAFF PORTAL has no border around it
  assert.match(css, /\.ssb-brand-role\s*\{[\s\S]*?border:\s*0/);
});
