/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · hỗ trợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «support-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * host-support-center.test.js · F00856 · docs/modules/M13.md.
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

test('support-helpers computes stats, filters, sorts, groups chat by date, validates, and builds 4-step honest timelines', async () => {
  const {
    computeSupportStats,
    filterAndSortSupportRequests,
    buildSupportTimeline,
    groupSupportRepliesByDate,
    validateSupportTicketForm,
    isSupportTicketClosed,
  } = await import('../src/components/support/support-helpers.js');

  const items = [
    {
      id: '1',
      ticketCode: 'SP-1001',
      subject: 'Xác minh PCCC',
      category: 'VERIFICATION',
      content: 'Đã bổ sung hồ sơ PCCC.',
      status: 'PENDING',
      createdAt: '2026-10-20T10:00:00Z',
      assignedStaff: 'Nguyễn Văn An',
    },
    {
      id: '2',
      ticketCode: 'SP-1002',
      subject: 'Cập nhật biểu phí nước',
      category: 'ROOMS_AVAILABILITY',
      content: 'Cần cập nhật biểu phí nước.',
      status: 'WAITING_FOR_HOST',
      createdAt: '2026-10-22T09:00:00Z',
    },
    {
      id: '3',
      ticketCode: 'SP-1003',
      subject: 'Đổi số điện thoại liên hệ',
      category: 'ACCOUNT',
      content: 'Đổi số hotline hiển thị.',
      status: 'RESOLVED',
      createdAt: '2026-10-15T08:00:00Z',
      completedAt: '2026-10-16T11:00:00Z',
      assignedStaff: 'Lê Thanh Thảo',
    },
  ];

  // Dynamic stats computation (WAITING_FOR_HOST counts in inProgress)
  assert.deepEqual(computeSupportStats(items), {
    total: 3,
    pending: 1,
    inProgress: 1,
    resolved: 1,
  });

  // IN_PROGRESS filter matches WAITING_FOR_HOST too (synced with KPI card)
  assert.deepEqual(
    filterAndSortSupportRequests(items, { statusFilter: 'IN_PROGRESS' }).map(i => i.id),
    ['2']
  );

  // Search matches title, content, staff
  assert.deepEqual(
    filterAndSortSupportRequests(items, { search: 'thanh thảo' }).map(i => i.id),
    ['3']
  );

  // Sorting NEWEST vs OLDEST
  assert.deepEqual(
    filterAndSortSupportRequests(items, { sortOrder: 'NEWEST' }).map(i => i.id),
    ['2', '1', '3']
  );
  assert.deepEqual(
    filterAndSortSupportRequests(items, { sortOrder: 'OLDEST' }).map(i => i.id),
    ['3', '1', '2']
  );

  // 4-step honest timeline uses real state only
  const pendingTl = buildSupportTimeline(items[0]);
  assert.equal(pendingTl.length, 4);
  assert.equal(pendingTl[0].state, 'done');
  assert.equal(pendingTl[1].state, 'current');
  assert.equal(pendingTl[1].tone, 'warning');
  assert.match(pendingTl[1].detail, /Nguyễn Văn An/);
  assert.equal(pendingTl[2].state, 'upcoming');
  assert.equal(pendingTl[3].state, 'upcoming');

  const inProgressTl = buildSupportTimeline(items[1]);
  assert.equal(inProgressTl[1].state, 'done');
  assert.equal(inProgressTl[2].state, 'current');
  assert.equal(inProgressTl[2].tone, 'processing');

  const resolvedTl = buildSupportTimeline(items[2]);
  assert.equal(resolvedTl[3].state, 'done');
  assert.equal(resolvedTl[3].tone, 'teal');
  assert.equal(isSupportTicketClosed('RESOLVED'), true);
  assert.equal(isSupportTicketClosed('COMPLETED'), true);
  assert.equal(isSupportTicketClosed('PENDING'), false);

  // Date grouping formats cleanly without raw ISO strings
  const now = new Date(2026, 9, 21, 15, 0, 0);
  const grouped = groupSupportRepliesByDate(
    [
      { id: 1, author: 'Host', role: 'HOST', time: '2026-10-20 10:15', text: 'A' },
      { id: 2, author: 'Staff', role: 'STAFF', createdAt: new Date(2026, 9, 21, 9, 30).toISOString(), text: 'B' },
    ],
    now
  );
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].label, 'Hôm qua');
  assert.equal(grouped[0].items[0].formattedTime, '10:15');
  assert.equal(grouped[1].label, 'Hôm nay');
  assert.doesNotMatch(grouped[1].items[0].formattedTime, /T\d{2}:\d{2}/);

  // Validation catches missing/short required fields
  const emptyErrs = validateSupportTicketForm({ category: '', subject: '', content: '' });
  assert.ok(emptyErrs.category && emptyErrs.subject && emptyErrs.content);
  const okErrs = validateSupportTicketForm({
    category: 'VERIFICATION',
    subject: 'Kiểm tra hồ sơ PCCC',
    content: 'Tôi đã tải đầy đủ biên bản nghiệm thu PCCC.',
  });
  assert.deepEqual(okErrs, {});
});

test('HostSupportPage, CreateSupportTicketModal, TicketDetailDrawer, and CSS satisfy Helpdesk & Drawer redesign spec', () => {
  const page = read('src/pages/host/HostSupportPage.jsx');
  const modal = read('src/components/support/CreateSupportTicketModal.jsx');
  const drawer = read('src/components/support/TicketDetailDrawer.jsx');
  const css = read('src/styles/host-support-center.css');

  // No duplicate <h1>, no emoji icons, no refresh button, no prototype badge, no Mã phiếu
  assert.doesNotMatch(page, /<h1[\s>]/);
  assert.doesNotMatch(page, /ℹ️|💬|🔒/);
  assert.doesNotMatch(page, /RotateCcw|Làm mới/);
  assert.doesNotMatch(page, /Môi trường thử nghiệm/);
  assert.doesNotMatch(page, /<th>Mã phiếu<\/th>/);
  assert.doesNotMatch(page, /hsc-code/);
  assert.doesNotMatch(drawer, /hsc-code/);
  assert.doesNotMatch(modal, /🔒/);

  // Defaults to PENDING ("Chờ tiếp nhận") on initial entry
  assert.match(page, /useState\('PENDING'\)/);

  // Compact Support Information Banner
  assert.match(page, /<Headset/);
  assert.match(page, /Đội ngũ hỗ trợ NestHub/);
  assert.match(page, /08:00–18:00, Thứ 2–Thứ 7/);

  // 4 synchronized KPI cards + underline tabs + NO duplicate status select dropdown
  assert.match(page, /Tổng yêu cầu/);
  assert.match(page, /Chờ tiếp nhận/);
  assert.match(page, /Đang xử lý/);
  assert.match(page, /Đã hoàn tất/);
  assert.match(page, /role="tablist"/);
  assert.doesNotMatch(page, /Tất cả trạng thái/);

  // Redesigned 600px TicketDetailDrawer: Header, 2 Info Cards, Content, Timeline, Chat, Sticky Composer
  assert.match(drawer, /Chi tiết yêu cầu hỗ trợ/);
  assert.match(drawer, /<ShieldCheck/);
  assert.match(drawer, /Staff NestHub/);
  assert.match(drawer, /<FileText/);
  assert.match(drawer, /Nội dung yêu cầu/);
  assert.match(drawer, /buildSupportTimeline/);
  assert.match(drawer, /Tiến độ xử lý/);
  assert.match(drawer, /groupSupportRepliesByDate/);
  assert.match(drawer, /Trao đổi với Staff/);
  assert.match(drawer, /hsc-composer-textarea/);
  assert.match(drawer, /hsc-composer-send/);
  assert.match(drawer, /setReplyError/);
  assert.doesNotMatch(drawer, /setStatus|updateStatus/);

  // CSS layout guarantees: 600px drawer, 3 flex zones, single-row composer with flex: 1 textarea & 44px send button
  assert.match(css, /--hsc-primary:\s*#0f766e/i);
  assert.match(css, /width:\s*600px/);
  assert.match(css, /height:\s*100dvh/);
  assert.match(css, /flex-direction:\s*row/);
  assert.match(css, /align-items:\s*flex-end/);
  assert.match(css, /flex:\s*1 1 0%/);
  assert.match(css, /min-height:\s*44px/);
  assert.match(css, /max-height:\s*120px/);
  assert.match(css, /flex-shrink:\s*0/);
  assert.match(css, /safe-area-inset-bottom/);
});
