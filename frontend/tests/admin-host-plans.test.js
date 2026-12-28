/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của quản trị · chủ trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «admin-plan-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * admin-host-plans.test.js · F00819 · docs/modules/M07.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildHostPlanFilterOptions,
  computeGrantExpiryDate,
  filterHistoryRows,
  filterHostRows,
  formatHostValidity,
  initialsOf,
  maxGrantStartDateIso,
  resolveCompactHostStatus,
  resolveHistoryStatus,
  todayVietnamIso,
  validatePlanForm,
} from '../src/components/admin-plans/admin-plan-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('validatePlanForm enforces paid plan rules, preserves null limits, and protects locked Free plan', () => {
  const validPaid = validatePlanForm({
    name: 'Gói Vận Hành 30 ngày',
    type: 'PAID',
    price: 199000,
    durationDays: 30,
    description: 'Quản lý chuyên nghiệp',
    maxProperties: null,
    maxRooms: 100,
    maxImages: 10,
  });
  assert.deepEqual(validPaid, {});

  const invalidPaid = validatePlanForm({
    name: '   ',
    type: 'PAID',
    price: 0,
    durationDays: 0,
    description: 'x'.repeat(1001),
    maxProperties: 0,
    maxRooms: -1,
    maxImages: 11,
  });
  assert.ok(invalidPaid.name);
  assert.ok(invalidPaid.price);
  assert.ok(invalidPaid.durationDays);
  assert.ok(invalidPaid.description);
  assert.ok(invalidPaid.maxProperties);
  assert.ok(invalidPaid.maxRooms);
  assert.ok(invalidPaid.maxImages);

  // Free default allows 0 price and 0 durationDays while still validating limits & description
  const validFree = validatePlanForm({
    code: 'FREE_DEFAULT',
    name: 'Free',
    type: 'FREE',
    price: 0,
    durationDays: 0,
    description: 'Cơ bản',
    maxProperties: 1,
    maxRooms: null,
    maxImages: 5,
  });
  assert.deepEqual(validFree, {});
});

test('computeGrantExpiryDate matches backend +07:00 duration rule and returns null for FREE', () => {
  assert.equal(computeGrantExpiryDate('2026-12-08', 30, 'FREE'), null);
  assert.equal(computeGrantExpiryDate('2026-12-08', 0, 'PAID'), null);
  assert.equal(computeGrantExpiryDate('2026-12-08', 3651, 'PAID'), null);

  const expiry = computeGrantExpiryDate('2026-12-08', 30, 'PAID');
  assert.ok(expiry instanceof Date);
  const expected = new Date(Date.parse('2026-12-08T00:00:00+07:00') + 30 * 86400000);
  assert.equal(expiry.getTime(), expected.getTime());

  assert.match(todayVietnamIso(new Date('2026-12-08T05:00:00Z')), /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(maxGrantStartDateIso(new Date('2026-12-08T05:00:00Z')), '2027-12-08');
});

test('resolveHistoryStatus, filterHostRows, and filterHistoryRows classify and filter accurately', () => {
  const now = Date.parse('2026-12-10T00:00:00Z');
  assert.equal(resolveHistoryStatus({ revokedAt: '2026-12-09T00:00:00Z' }, now).key, 'REVOKED');
  assert.equal(resolveHistoryStatus({ supersededAt: '2026-12-09T00:00:00Z' }, now).key, 'SUPERSEDED');
  assert.equal(resolveHistoryStatus({ startsAt: '2026-12-15T00:00:00Z' }, now).key, 'SCHEDULED');
  assert.equal(resolveHistoryStatus({ startsAt: '2026-11-01T00:00:00Z', expiresAt: '2026-12-01T00:00:00Z' }, now).key, 'EXPIRED');
  assert.equal(resolveHistoryStatus({ startsAt: '2026-12-01T00:00:00Z', expiresAt: '2026-12-31T00:00:00Z' }, now).key, 'ACTIVE');

  const hosts = [
    { id: 1, name: 'Nguyễn Văn An', email: 'an@nesthub.vn', access: { type: 'PAID', name: 'Gói Pro 30 ngày' } },
    { id: 2, name: 'Trần Minh Bình', email: 'binh@nesthub.vn', access: { type: 'LEGACY', name: 'Quyền chuyển tiếp' } },
    { id: 3, name: 'Lê Thị Cúc', email: 'cuc@nesthub.vn', access: { type: 'FREE', name: 'Free' } },
  ];
  assert.deepEqual(filterHostRows(hosts, { query: 'nguyen van', typeFilter: 'ALL' }).map(h => h.id), [1]);
  assert.deepEqual(filterHostRows(hosts, { typeFilter: 'LEGACY' }).map(h => h.id), [2]);
  assert.equal(initialsOf('Nguyễn Văn An', 'an@nesthub.vn'), 'VA');

  const hostMap = new Map(hosts.map(h => [h.id, h]));
  const history = [
    { id: 101, hostId: 1, planName: 'Gói 30 ngày', note: 'Tặng dùng thử', grantedBy: 9, startsAt: '2026-12-01T00:00:00Z', expiresAt: '2026-12-31T00:00:00Z' },
    { id: 102, hostId: 2, planName: 'Quyền chuyển tiếp', note: 'Thu hồi chuyển tiếp', grantedBy: 9, revokedAt: '2026-12-05T00:00:00Z' },
  ];
  assert.deepEqual(filterHistoryRows(history, hostMap, { query: 'dung thu', statusFilter: 'ACTIVE' }, now).map(r => r.id), [101]);
  assert.deepEqual(filterHistoryRows(history, hostMap, { statusFilter: 'REVOKED' }, now).map(r => r.id), [102]);
});

test('AdminHostPlansPage preserves business warnings, Free lock, Admin/Host separation, and responsive contracts', () => {
  const page = read('src/pages/admin/AdminHostPlansPage.jsx');
  const modal = read('src/components/admin-plans/PlanFormDialog.jsx');
  const drawer = read('src/components/admin-plans/AssignPlanDrawer.jsx');
  const card = read('src/components/admin-plans/AdminPlanCatalogCard.jsx');
  const hostPage = read('src/components/HostPlans.jsx');
  const css = read('src/styles/admin-host-plans.css');

  // Header, KPIs, and 3 tabs
  assert.match(page, /Gói chủ trọ/);
  assert.match(page, /Gói đang cung cấp/);
  assert.match(page, /Chủ trọ dùng gói trả phí/);
  assert.match(page, /Tổng lượt cấp gói/);
  assert.match(page, /Danh mục gói/);
  assert.match(page, /Chủ trọ đang dùng/);
  assert.match(page, /Lịch sử cấp gói/);

  // CreatePlanShortcutCard stays outside plans array / KPI calculations
  assert.match(page, /CreatePlanShortcutCard/);

  // Free lock & null preservation in PlanFormDialog
  assert.match(modal, /isLockedFree/);
  assert.match(modal, /Để trống nếu không giới hạn\./);
  assert.match(modal, /updateLimit/);
  assert.match(modal, /ahp-live-preview/);

  // Mandatory business warning preserved verbatim in AssignPlanDrawer
  assert.match(drawer, /Cấp thủ công, không phát sinh thu tiền\./);
  assert.match(drawer, /Gói áp dụng từ ngày đã chọn sẽ thay thế các lịch cấp trước đó từ thời điểm này\./);
  assert.match(drawer, /Lịch sử được giữ lại\./);
  assert.match(drawer, /setHostStatus\(null\)/);

  // Admin card actions stay strictly inside Admin; HostPlans never imports admin-plans
  assert.match(card, /Sửa mô tả và hạn mức/);
  assert.doesNotMatch(hostPage, /admin-plans/);

  // Responsive grid & drawer width
  assert.match(css, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /min\(560px,\s*100vw\)/);
});

test('Hosts tab dynamic plan filter, compact status, merged validity, overflow menu, and Revoke dialog contracts', () => {
  const plans = [
    { id: 1, code: 'FREE_DEFAULT', name: 'Free', type: 'FREE' },
    { id: 2, name: 'Gói Vận Hành', type: 'PAID' },
    { id: 3, name: 'Gói Chuyên Nghiệp', type: 'PAID' },
  ];
  const hosts = [
    { id: 1, name: 'Nguyễn An', email: 'an@nesthub.vn', access: { planId: 2, name: 'Gói Vận Hành', type: 'PAID', startsAt: '2026-12-01T00:00:00Z', expiresAt: '2026-12-31T00:00:00Z' } },
    { id: 2, name: 'Trần Bình', email: 'binh@nesthub.vn', access: { planId: null, name: 'Quyền chuyển tiếp', type: 'LEGACY', startsAt: null, expiresAt: null } },
    { id: 3, name: 'Lê Cúc', email: 'cuc@nesthub.vn', access: { planId: 1, name: 'Free', type: 'FREE', startsAt: null, expiresAt: null } },
    { id: 4, name: 'Phạm Dũng', email: 'dung@nesthub.vn', access: { planId: 3, name: 'Gói Chuyên Nghiệp', type: 'PAID', startsAt: '2026-11-01T00:00:00Z', expiresAt: '2026-12-01T00:00:00Z' } },
  ];

  // Dynamic options include ALL, LEGACY, FREE, all paid, and each paid plan from real data
  const options = buildHostPlanFilterOptions(hosts, plans);
  assert.equal(options[0].value, 'ALL');
  assert.ok(options.some(o => o.value === 'TYPE:LEGACY' && o.label === 'Quyền chuyển tiếp'));
  assert.ok(options.some(o => o.value === 'TYPE:FREE'));
  assert.ok(options.some(o => o.value === 'TYPE:PAID'));
  assert.ok(options.some(o => o.value === 'PLAN:2' && o.label === 'Gói Vận Hành'));
  assert.ok(options.some(o => o.value === 'PLAN:3' && o.label === 'Gói Chuyên Nghiệp'));

  // Filter by specific paid plan ID & by LEGACY without conflating with FREE
  assert.deepEqual(filterHostRows(hosts, { typeFilter: 'PLAN:2' }).map(h => h.id), [1]);
  assert.deepEqual(filterHostRows(hosts, { typeFilter: 'TYPE:LEGACY' }).map(h => h.id), [2]);
  assert.deepEqual(filterHostRows(hosts, { typeFilter: 'TYPE:FREE' }).map(h => h.id), [3]);
  assert.deepEqual(filterHostRows(hosts, { query: 'van hanh' }).map(h => h.id), [1]);
  assert.deepEqual(filterHostRows(hosts, { query: '#2' }).map(h => h.id), [2]);

  // Compact status & merged validity without Invalid Date
  const now = Date.parse('2026-12-08T00:00:00Z');
  assert.equal(resolveCompactHostStatus(hosts[0].access, now).label, 'Đang hoạt động');
  assert.equal(resolveCompactHostStatus(hosts[1].access, now).label, 'Đang áp dụng');
  assert.equal(resolveCompactHostStatus(hosts[3].access, now).label, 'Đã hết hạn');

  const finiteVal = formatHostValidity(hosts[0].access, now);
  assert.equal(finiteVal.isUnlimited, false);
  assert.match(finiteVal.primary, /^Đến \d{2}\/\d{2}\/2026$/);
  assert.match(finiteVal.secondary, /^Từ \d{2}\/\d{2}\/2026$/);
  assert.equal(finiteVal.remainingDays, 23);

  const unlimitedVal = formatHostValidity(hosts[1].access, now);
  assert.equal(unlimitedVal.isUnlimited, true);
  assert.equal(unlimitedVal.primary, 'Không thời hạn');
  assert.equal(unlimitedVal.secondary, null);

  const badDateVal = formatHostValidity({ startsAt: 'not-a-date', expiresAt: 'invalid' }, now);
  assert.equal(badDateVal.primary, 'Không thời hạn');
  assert.equal(badDateVal.secondary, null);

  // UI & Safety contracts in HostSubscriptionTable and RevokeSubscriptionDialog
  const tableSrc = read('src/components/admin-plans/HostSubscriptionTable.jsx');
  const revokeSrc = read('src/components/admin-plans/RevokeSubscriptionDialog.jsx');
  const pageSrc = read('src/pages/admin/AdminHostPlansPage.jsx');

  assert.match(tableSrc, /Danh sách chủ trọ/);
  assert.match(tableSrc, /Theo dõi gói dịch vụ và quyền sử dụng của từng chủ trọ\./);
  assert.match(tableSrc, /Cấp \/ đổi gói/);
  assert.match(tableSrc, /MoreHorizontal/);
  assert.match(tableSrc, /Thu hồi gói/);
  assert.match(tableSrc, /Chưa có chủ trọ/);
  assert.match(tableSrc, /Không tìm thấy chủ trọ/);
  assert.match(tableSrc, /Xóa bộ lọc/);
  assert.match(tableSrc, /PAGE_SIZE_OPTIONS = \[10, 20, 50\]/);

  // Revoke dialog preserves impact summary, warning, no fake reason field, and stays open on error
  assert.match(revokeSrc, /Xác nhận thu hồi/);
  assert.match(revokeSrc, /Tác động của thao tác thu hồi/);
  assert.doesNotMatch(revokeSrc, /<textarea/);
  assert.match(pageSrc, /setRevokeError\(e\.message/);
});

test('PlanFormDialog displays all core and advanced host features while sending only backend-gated flags', () => {
  const modal = read('src/components/admin-plans/PlanFormDialog.jsx');
  const helpers = read('src/components/subscription/subscription-helpers.js');

  assert.match(helpers, /export const HOST_CORE_FEATURES = \[/);
  assert.match(helpers, /Bảng điều khiển tổng quan/);
  assert.match(helpers, /Đăng ký & quản lý nhà trọ/);
  assert.match(helpers, /Quản lý loại phòng & danh sách phòng/);
  assert.match(helpers, /Hợp đồng thuê phòng & AI Scan/);
  assert.match(helpers, /Quản lý yêu cầu xem phòng/);
  assert.match(helpers, /Mẫu bài đăng cho thuê/);
  assert.match(helpers, /Hỗ trợ Staff, tin nhắn & thông báo/);

  assert.match(modal, /Chức năng của chủ trọ/);
  assert.match(modal, /Tính năng cơ bản/);
  assert.match(modal, /Tính năng nâng cao/);
  assert.match(modal, /HOST_CORE_FEATURES\.map/);
  assert.match(modal, /is-core-included/);
  assert.match(modal, /is-locked-excluded/);
  assert.match(modal, /toggleAllAdvancedFeatures/);
});
