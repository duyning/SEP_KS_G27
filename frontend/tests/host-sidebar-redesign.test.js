/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host-navigation.js».
 * Điểm đọc đầu tiên gồm «read».
 * host-sidebar-redesign.test.js · F00854 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('HOST_NAV_GROUPS matches exact 4-group compact Host Portal menu hierarchy and pinned bottom nav', async () => {
  const {
    HOST_NAV_GROUPS,
    HOST_BOTTOM_NAV_ITEMS,
  } = await import('../src/routing/host-navigation.js');

  assert.deepEqual(
    HOST_NAV_GROUPS.map(g => g.label),
    [
      'TỔNG QUAN',
      'QUẢN LÝ NHÀ TRỌ',
      'TÀI CHÍNH & TIỆN ÍCH',
      'TRAO ĐỔI & HỖ TRỢ',
    ]
  );

  // TỔNG QUAN
  assert.deepEqual(
    HOST_NAV_GROUPS[0].items.map(i => [i.label, i.to]),
    [
      ['Bảng điều khiển', '/host'],
      ['Gói sử dụng', '/host/plan'],
      ['Quảng cáo', '/host/advertisements'],
    ]
  );

  // QUẢN LÝ NHÀ TRỌ (Phòng & giá accordion, Lịch xem phòng renamed, no /host/property/new in sidebar)
  assert.equal(HOST_NAV_GROUPS[1].items[0].label, 'Nhà trọ của tôi');
  assert.equal(HOST_NAV_GROUPS[1].items[0].to, '/host/property');
  assert.equal(HOST_NAV_GROUPS[1].items[1].label, 'Phòng & giá');
  assert.deepEqual(
    HOST_NAV_GROUPS[1].items[1].children.map(c => [c.label, c.to]),
    [
      ['Danh sách phòng', '/host/rooms'],
      ['Loại phòng & giá', '/host/room-types'],
    ]
  );
  assert.equal(HOST_NAV_GROUPS[1].items[2].label, 'Lịch xem phòng');
  assert.equal(HOST_NAV_GROUPS[1].items[2].to, '/host/viewings');
  assert.equal(HOST_NAV_GROUPS[1].items[2].badgeKey, 'viewings');

  // TÀI CHÍNH & TIỆN ÍCH (Điện & nước accordion)
  assert.equal(HOST_NAV_GROUPS[2].items[0].label, 'Điện & nước');
  assert.deepEqual(
    HOST_NAV_GROUPS[2].items[0].children.map(c => [c.label, c.to]),
    [
      ['Điện', '/host/utilities/electricity'],
      ['Nước', '/host/utilities/water'],
    ]
  );
  assert.deepEqual(
    HOST_NAV_GROUPS[2].items.slice(1).map(i => [i.label, i.to]),
    [
      ['Hóa đơn & công nợ', '/host/billing'],
      ['Thiết lập thanh toán', '/host/billing/settings'],
    ]
  );

  // TRAO ĐỔI & HỖ TRỢ (Hỗ trợ renamed)
  assert.deepEqual(
    HOST_NAV_GROUPS[3].items.map(i => [i.label, i.to, i.badgeKey]),
    [
      ['Tin nhắn', '/host/messages', 'messages'],
      ['Thông báo', '/host/notifications', 'notifications'],
      ['Hỗ trợ', '/host/support', 'support'],
    ]
  );

  // BOTTOM NAVIGATION
  assert.deepEqual(
    HOST_BOTTOM_NAV_ITEMS.map(i => [i.label, i.to]),
    [['Trang người thuê', '/']]
  );

  // Ensure /host/property/new is NOT a standalone sidebar item
  const allSidebarTos = HOST_NAV_GROUPS.flatMap(g =>
    g.items.flatMap(i => (i.children ? i.children.map(c => c.to) : [i.to]))
  );
  assert.ok(!allSidebarTos.includes('/host/property/new'));
});

test('isHostNavItemActive, resolveHostScopedLink, and formatSidebarBadge handle edge cases accurately', async () => {
  const {
    HOST_NAV_GROUPS,
    isHostNavItemActive,
    resolveHostScopedLink,
    formatSidebarBadge,
  } = await import('../src/routing/host-navigation.js');

  const dashboard = HOST_NAV_GROUPS[0].items[0];
  const property = HOST_NAV_GROUPS[1].items[0];
  const roomsGroup = HOST_NAV_GROUPS[1].items[1];
  const utilitiesGroup = HOST_NAV_GROUPS[2].items[0];
  const billing = HOST_NAV_GROUPS[2].items[1];
  const billingSettings = HOST_NAV_GROUPS[2].items[2];

  // Dashboard exact match only
  assert.equal(isHostNavItemActive(dashboard, '/host'), true);
  assert.equal(isHostNavItemActive(dashboard, '/host/rooms'), false);

  // Property covers /host/property, /host/property/new, /host/property/edit
  assert.equal(isHostNavItemActive(property, '/host/property'), true);
  assert.equal(isHostNavItemActive(property, '/host/property/new'), true);
  assert.equal(isHostNavItemActive(property, '/host/property/edit'), true);

  // Accordion parent auto-activates for child routes
  assert.equal(isHostNavItemActive(roomsGroup, '/host/rooms'), true);
  assert.equal(isHostNavItemActive(roomsGroup, '/host/room-types'), true);
  assert.equal(isHostNavItemActive(roomsGroup, '/host/viewings'), false);

  assert.equal(isHostNavItemActive(utilitiesGroup, '/host/utilities/electricity'), true);
  assert.equal(isHostNavItemActive(utilitiesGroup, '/host/utilities/electricity/settings'), true);
  assert.equal(isHostNavItemActive(utilitiesGroup, '/host/utilities/water'), true);
  assert.equal(isHostNavItemActive(utilitiesGroup, '/host/utilities/water/settings'), true);

  // Billing vs Billing Settings never conflict
  assert.equal(isHostNavItemActive(billing, '/host/billing'), true);
  assert.equal(isHostNavItemActive(billing, '/host/billing/settings'), false);
  assert.equal(isHostNavItemActive(billingSettings, '/host/billing/settings'), true);
  assert.equal(isHostNavItemActive(billingSettings, '/host/billing/accounts'), true);

  // Scoped propertyId query preservation
  assert.equal(resolveHostScopedLink('/host/rooms', '?propertyId=21', null), '/host/rooms?propertyId=21');
  assert.equal(resolveHostScopedLink('/host/billing', '', '42'), '/host/billing?propertyId=42');
  assert.equal(resolveHostScopedLink('/host/messages', '?propertyId=21', '42'), '/host/messages');

  // Badge formatting hides 0 / negative / invalid and caps > 99
  assert.equal(formatSidebarBadge(0), null);
  assert.equal(formatSidebarBadge(-2), null);
  assert.equal(formatSidebarBadge(null), null);
  assert.equal(formatSidebarBadge(undefined), null);
  assert.equal(formatSidebarBadge(5), '5');
  assert.equal(formatSidebarBadge(99), '99');
  assert.equal(formatSidebarBadge(124), '99+');
});

test('HostSidebar, useHostSidebarBadges, PortalLayout, HostPropertyPage, and CSS meet design & functional contracts', () => {
  const sidebar = read('src/components/layout/HostSidebar.jsx');
  const badgesHook = read('src/hooks/useHostSidebarBadges.js');
  const layout = read('src/layouts/PortalLayout.jsx');
  const propertyPage = read('src/pages/host/HostPropertyPage.jsx');
  const css = read('src/styles/host-sidebar.css');

  // Reusable SidebarGroup, SidebarItem, SidebarAccordionItem components
  assert.match(sidebar, /export function SidebarItem/);
  assert.match(sidebar, /export function SidebarAccordionItem/);
  assert.match(sidebar, /export function SidebarGroup/);

  // Cannot collapse parent while child route is active + auto-expand active parents
  assert.match(sidebar, /if \(hasActiveChild\) return;/);
  assert.match(sidebar, /activeParentIds/);

  // Collapsed mode supports flyout submenu and hover/focus tooltip
  assert.match(sidebar, /className="hsb-flyout"/);
  assert.match(sidebar, /className="hsb-tooltip"/);
  assert.match(sidebar, /role="tooltip"/);

  // Collapsible persistence & main content expansion in PortalLayout
  assert.match(layout, /readInitialHostSidebarCollapsed/);
  assert.match(layout, /persistHostSidebarCollapsed/);
  assert.match(layout, /host-sidebar-collapsed/);
  assert.match(layout, /useHostSidebarBadges/);
  // Staff & Admin sidebars remain wired independently in PortalLayout
  assert.match(layout, /<StaffSidebar/);
  assert.match(layout, /<AdminSidebar/);

  // Real badge hook fetches backend APIs with zero hardcoded positive defaults
  assert.match(badgesHook, /notificationSummary/);
  assert.match(badgesHook, /hostApi\.dashboard/);
  assert.match(badgesHook, /messagingHubApi\.hub/);
  assert.match(badgesHook, /messagingApi\.inbox/);
  assert.match(badgesHook, /messages:\s*0/);
  assert.match(badgesHook, /notifications:\s*0/);
  assert.match(badgesHook, /viewings:\s*0/);
  assert.match(badgesHook, /support:\s*0/);

  // + Đăng ký nhà trọ button inside Nhà trọ của tôi page
  assert.match(propertyPage, /to="\/host\/property\/new"[\s\S]*?<Plus[\s\S]*?Đăng ký nhà trọ/);

  // Compact SaaS design tokens & dimensions
  assert.match(css, /--p-sidebar-width:\s*240px/);
  assert.match(css, /--p-sidebar-width:\s*64px/);
  assert.match(css, /--hsb-primary:\s*#0f766e/i);
  assert.match(css, /--hsb-active-bg:\s*#e0f2ed/i);
  assert.match(css, /height:\s*40px/);
  assert.match(css, /margin-left:\s*24px/);
  assert.match(css, /width:\s*3px/);
});
