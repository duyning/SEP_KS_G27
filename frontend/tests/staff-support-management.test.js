/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của vận hành · hỗ trợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «support-tickets-store.js».
 * Điểm đọc đầu tiên gồm «read».
 * staff-support-management.test.js · F00918 · docs/modules/M13.md.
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

test('support-tickets-store normalizes tickets, maps dynamic Staff actions, and enforces Staff role permission', async () => {
  const {
    normalizeSupportTicket,
    getStaffActionMeta,
    transitionSupportTicketStatus,
  } = await import('../src/services/support-tickets-store.js');

  // Dynamic action button mapping by status
  assert.deepEqual(getStaffActionMeta('PENDING'), { label: 'Tiếp nhận', variant: 'primary' });
  assert.deepEqual(getStaffActionMeta('IN_PROGRESS'), { label: 'Tiếp tục xử lý', variant: 'tonal' });
  assert.deepEqual(getStaffActionMeta('WAITING_FOR_HOST'), { label: 'Tiếp tục xử lý', variant: 'tonal' });
  assert.deepEqual(getStaffActionMeta('RESOLVED'), { label: 'Chi tiết', variant: 'outline' });

  // Ticket normalization bridges Staff & Host field shapes cleanly
  const normalized = normalizeSupportTicket({
    id: 'REQ-99',
    code: 'SP-9999',
    title: 'Kiểm tra PCCC',
    category: 'VERIFICATION',
    description: 'Đã cập nhật hồ sơ.',
    hostName: 'Nguyễn Văn Host',
    propertyTitle: 'Nhà trọ An Khang',
    status: 'PENDING',
    messages: [{ id: 'M1', senderRole: 'HOST', senderName: 'Host', text: 'Xin hỗ trợ', timestamp: '2026-10-21T03:15:00Z' }],
  });
  assert.equal(normalized.ticketCode, 'SP-9999');
  assert.equal(normalized.subject, 'Kiểm tra PCCC');
  assert.equal(normalized.propertyName, 'Nhà trọ An Khang');
  assert.equal(normalized.replies.length, 1);
  assert.equal(normalized.replies[0].role, 'HOST');

  // Permission check blocks non-STAFF/non-ADMIN roles from mutating workflow state
  assert.throws(
    () =>
      transitionSupportTicketStatus('REQ-2026-001', {
        nextStatus: 'IN_PROGRESS',
        staffUser: { role: 'ROOM_HOST', fullName: 'Host' },
      }),
    /không có quyền/
  );

  // Valid Staff transition succeeds and returns updated ticket
  const res = transitionSupportTicketStatus('REQ-2026-001', {
    nextStatus: 'IN_PROGRESS',
    staffUser: { role: 'STAFF', fullName: 'Staff A' },
  });
  assert.equal(res.ticket.status, 'IN_PROGRESS');
  assert.equal(res.ticket.statusLabel, 'Đang xử lý');
  assert.ok(res.ticket.history.some(h => h.action === 'TIẾP NHẬN'));
});

test('StaffAssistanceRequestsPage, StaffTicketDrawer, and CSS satisfy Modern SaaS Helpdesk spec', () => {
  const page = read('src/pages/staff/StaffAssistanceRequestsPage.jsx');
  const drawer = read('src/components/support/StaffTicketDrawer.jsx');
  const hostPage = read('src/pages/host/HostSupportPage.jsx');
  const css = read('src/styles/staff-support-center.css');

  // No bulky DemoNoticeBanner, no duplicated H1, no refresh button, no SP-xxxx code, defaults to PENDING
  assert.doesNotMatch(page, /DemoNoticeBanner/);
  assert.doesNotMatch(page, /<h1[\s>]/);
  assert.doesNotMatch(page, /RotateCcw|Làm mới/);
  assert.doesNotMatch(page, /ssc-code/);
  assert.doesNotMatch(drawer, /ssc-code/);
  assert.match(page, /useState\('PENDING'\)/);
  assert.match(page, /Tiếp nhận, xử lý và theo dõi yêu cầu từ chủ trọ\./);

  // 4 synchronized KPI cards + underline tabs + NO duplicate status select dropdown
  assert.match(page, /Được giao cho tôi/);
  assert.match(page, /Chờ tiếp nhận/);
  assert.match(page, /Đang xử lý/);
  assert.match(page, /Đã giải quyết/);
  assert.match(page, /role="tablist"/);
  assert.doesNotMatch(page, /Tất cả trạng thái/);

  // 6 table columns with fixed layout (zero horizontal scroll) + dynamic action button opening Drawer
  assert.match(page, /Tiêu đề & nội dung/);
  assert.match(page, /Chủ trọ \/ Nhà trọ/);
  assert.match(page, /Loại vấn đề/);
  assert.match(page, /Ngày gửi/);
  assert.match(page, /Trạng thái/);
  assert.match(page, /Thao tác/);
  assert.match(page, /<colgroup>/);
  assert.match(page, /getStaffActionMeta/);
  assert.match(page, /<StaffTicketDrawer/);
  assert.match(page, /<Pagination/);
  assert.match(page, /ssc-mobile-cards/);
  assert.match(css, /table-layout:\s*fixed/);
  assert.match(css, /overflow-x:\s*hidden/);

  // StaffTicketDrawer: 640px width, workflow confirmation, resolution modal, sticky single-row composer, permission check
  assert.match(drawer, /canProcess/);
  assert.match(drawer, /Xác nhận tiếp nhận/);
  assert.match(drawer, /Hoàn tất xử lý/);
  assert.match(drawer, /Xác nhận hoàn tất xử lý/);
  assert.match(drawer, /Kết quả xử lý/);
  assert.match(drawer, /buildSupportTimeline/);
  assert.match(drawer, /groupSupportRepliesByDate/);
  assert.match(drawer, /ssc-composer-textarea/);
  assert.match(drawer, /ssc-composer-send/);
  assert.match(drawer, /actionInFlightRef/);

  // Synchronized with HostSupportPage via support-tickets-store
  assert.match(page, /support-tickets-store/);
  assert.match(hostPage, /support-tickets-store/);

  // Design tokens & responsive layout rules in CSS
  assert.match(css, /--ssc-primary:\s*#0f766e/i);
  assert.match(css, /grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /width:\s*640px/);
  assert.match(css, /height:\s*100dvh/);
  assert.match(css, /flex-direction:\s*row/);
  assert.match(css, /flex:\s*1 1 0%/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /safe-area-inset-bottom/);
});
