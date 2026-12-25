import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('account-management-utils builds 5 KPI cards from live API data without hardcoded counts', async () => {
  const { buildAccountKpiStats } = await import(
    '../src/components/admin/account-management-utils.js'
  );

  // Loading state returns null values (never hardcoded 5, 1, 2, 1, 1)
  const emptyStats = buildAccountKpiStats(null);
  assert.equal(emptyStats.length, 5);
  assert.deepEqual(
    emptyStats.map(k => [k.key, k.label, k.value]),
    [
      ['ALL', 'Tổng tài khoản', null],
      ['ROOM_HOST', 'Chủ trọ', null],
      ['USER', 'Người thuê', null],
      ['STAFF', 'Nhân viên vận hành', null],
      ['ADMIN', 'Quản trị viên', null],
    ]
  );

  const liveStats = buildAccountKpiStats({
    totalAccounts: 42,
    roles: [
      { role: 'ROOM_HOST', count: 12 },
      { role: 'USER', count: 25 },
      { role: 'STAFF', count: 3 },
      { role: 'ADMIN', count: 2 },
    ],
  });
  assert.deepEqual(
    liveStats.map(k => k.value),
    [42, 12, 25, 3, 2]
  );
});

test('getAccountInitials and formatAccountJoinDate format names cleanly and dates strictly as dd/MM/yyyy', async () => {
  const { getAccountInitials, formatAccountJoinDate } = await import(
    '../src/components/admin/account-management-utils.js'
  );

  assert.equal(getAccountInitials('Duy Ninh Đào (HE186113)', 'a@b.com'), 'DĐ');
  assert.equal(getAccountInitials('Nguyễn Văn An', 'an@nesthub.vn'), 'NA');
  assert.equal(getAccountInitials('Admin', 'admin@nesthub.vn'), 'AD');
  assert.equal(getAccountInitials('', 'staff01@nesthub.vn'), 'ST');

  assert.equal(formatAccountJoinDate('2026-12-05T14:43:00'), '05/12/2026');
  assert.equal(formatAccountJoinDate('2026-01-09T08:05:12Z'), '09/01/2026');
  assert.equal(formatAccountJoinDate(null), '—');
  assert.equal(formatAccountJoinDate('invalid'), '—');
});

test('fetchAccountsWithStatusFilter preserves backend pagination for ALL and combines status filter accurately across pages', async () => {
  const { fetchAccountsWithStatusFilter } = await import(
    '../src/components/admin/account-management-utils.js'
  );

  // Case 1: status === 'ALL' delegates directly to backend pagination with size=8
  let capturedFilters = null;
  const directRes = await fetchAccountsWithStatusFilter({
    fetchPage: async filters => {
      capturedFilters = filters;
      return { content: [{ userId: 1 }], totalElements: 1, totalPages: 1, number: 0, size: 8 };
    },
    query: 'ninh',
    role: 'ROOM_HOST',
    status: 'ALL',
    page: 0,
  });
  assert.deepEqual(capturedFilters, { q: 'ninh', role: 'ROOM_HOST', page: '0', size: '8' });
  assert.equal(directRes.totalElements, 1);

  // Case 2: status === 'INACTIVE' fetches full backend matches across pages and paginates filtered results accurately
  const page0 = Array.from({ length: 10 }, (_, i) => ({
    userId: i + 1,
    status: i % 2 === 0 ? 'ACTIVE' : 'INACTIVE',
  }));
  const page1 = Array.from({ length: 4 }, (_, i) => ({
    userId: 11 + i,
    status: 'INACTIVE',
  }));
  const calls = [];
  const filteredPage0 = await fetchAccountsWithStatusFilter({
    fetchPage: async filters => {
      calls.push(filters);
      return filters.page === '0'
        ? { content: page0, totalElements: 14, totalPages: 2, number: 0, size: 100 }
        : { content: page1, totalElements: 14, totalPages: 2, number: 1, size: 100 };
    },
    query: '',
    role: 'ALL',
    status: 'INACTIVE',
    page: 0,
    pageSize: 8,
  });

  // 5 inactive from page0 + 4 inactive from page1 = 9 total inactive -> 2 pages (8 + 1)
  assert.equal(calls.length, 2);
  assert.equal(filteredPage0.totalElements, 9);
  assert.equal(filteredPage0.totalPages, 2);
  assert.equal(filteredPage0.content.length, 8);
  assert.ok(filteredPage0.content.every(item => item.status === 'INACTIVE'));
});

test('PortalLayout removes red topbar logout button on Admin Header while preserving dropdown logout', () => {
  const layout = read('src/layouts/PortalLayout.jsx');

  // Red logout button is NOT rendered in Admin topbar
  assert.doesNotMatch(layout, /\{portal\s*===\s*'admin'\s*&&\s*topbarLogoutButton\}/);

  // Admin can still log out via account dropdown popover
  assert.match(layout, /id="btnHostUserDropdown"/);
  assert.match(layout, /id="btnPopoverLogout"/);
  assert.match(layout, /signOut\(\)/);
});

test('AdminDashboardPage Accounts view satisfies all acceptance criteria: clean header, 5 KPIs, 6-col table without TK-xxx or inline deactivate, ellipsis menu, self-protection, and confirmation modal', () => {
  const page = read('src/pages/admin/AdminDashboardPage.jsx');

  // Accounts Page Header: only title + primary "+ Thêm tài khoản Staff", no subtitle / updated time / refresh button
  assert.match(page, /className="ad-page-header ad-accounts-page-header"/);
  assert.match(page, /<h1>Quản lý tài khoản<\/h1>/);
  assert.match(page, /Thêm tài khoản Staff/);

  // 5 KPI cards + skeleton loading
  assert.match(page, /className="ad-account-kpis"/);
  assert.match(page, /ad-account-kpi-skeleton/);

  // Account list card header + Search + Status dropdown + Segmented Role tabs
  assert.match(page, /<h2>Danh sách tài khoản<\/h2>/);
  assert.match(page, /Tìm họ tên, email, số điện thoại\.\.\./);
  assert.match(page, /className="ad-status-select"/);
  assert.match(page, /className="ad-role-tabs ad-accounts-role-tabs"/);

  // 6-column table headers
  assert.match(page, /<th>Tài khoản<\/th>/);
  assert.match(page, /<th>Liên hệ<\/th>/);
  assert.match(page, /<th>Vai trò<\/th>/);
  assert.match(page, /<th>Trạng thái<\/th>/);
  assert.match(page, /<th>Ngày tham gia<\/th>/);
  assert.match(page, /<th className="ad-th-action">Thao tác<\/th>/);

  // No TK-{id} displayed below account names and no inline red deactivate button under status
  assert.doesNotMatch(page, /TK-\{item\.userId\}/);
  assert.doesNotMatch(page, /className="ad-account-action"/);
  assert.doesNotMatch(page, /className=\{`ad-status-button/);

  // Ellipsis action menu & Admin self-protection lock icon with tooltip
  assert.match(page, /<MoreHorizontal/);
  assert.match(page, /Vô hiệu hóa tài khoản/);
  assert.match(page, /Kích hoạt lại tài khoản/);
  assert.match(page, /className="ad-self-lock"/);
  assert.match(page, /title="Tài khoản của bạn"/);
  assert.match(page, /<Lock size=\{15\}/);

  // Confirmation modal copy & states
  assert.match(page, /Vô hiệu hóa tài khoản\?/);
  assert.match(page, /Kích hoạt lại tài khoản\?/);
  assert.match(page, /Xác nhận vô hiệu hóa/);
  assert.match(page, /Xác nhận kích hoạt/);

  // Skeleton table rows, empty states, and pagination footer
  assert.match(page, /className="ad-table-skeleton"/);
  assert.match(page, /Không tìm thấy tài khoản phù hợp/);
  assert.match(page, /Chưa có tài khoản nào/);
  assert.match(page, /Xóa bộ lọc/);
  assert.match(page, /ad-accounts-pagination/);
});

test('admin-dashboard.css defines 5-column KPI grid, 70px account rows, 38px avatars, ellipsis menu, and responsive tablet/mobile grids', () => {
  const css = read('src/styles/admin-dashboard.css');

  assert.match(css, /\.ad-account-kpis\s*\{[^}]*grid-template-columns:\s*repeat\(5,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /\.ad-table\.ad-accounts tbody tr\s*\{[^}]*height:\s*70px;/s);
  assert.match(css, /\.ad-table\.ad-accounts \.ad-avatar\s*\{[^}]*width:\s*38px;[^}]*height:\s*38px;/s);
  assert.match(css, /\.ad-row-menu\s*\{/);
  assert.match(css, /\.ad-self-lock\s*\{/);
  assert.match(css, /@media\s*\(max-width:\s*1180px\)[\s\S]*?\.ad-account-kpis\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /@media\s*\(max-width:\s*768px\)[\s\S]*?\.ad-account-kpis\s*\{[^}]*grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s);
});
