/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · hóa đơn và công nợ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host-billing-helpers.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * host-billing-redesign.test.js · F00847 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildMonthCoverageTimeline,
  computeQuickFilterCounts,
  computeUtilityCompletion,
  countActiveAdvancedFilters,
  filterHostBillingRows,
  formatCycleShort,
  resolveRowPrimaryAction,
  resolveUtilityMissingDetail,
  shiftBillingMonth,
} from '../src/components/billing/host-billing-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('shiftBillingMonth, formatCycleShort, and buildMonthCoverageTimeline handle multi-month cycles cleanly', () => {
  assert.equal(shiftBillingMonth('2026-01', -1), '2025-12');
  assert.equal(shiftBillingMonth('2026-12', 1), '2027-01');
  assert.equal(shiftBillingMonth('2026-11', -1), '2026-10');

  assert.equal(formatCycleShort(1), 'Hằng tháng');
  assert.equal(formatCycleShort(2), '2 tháng/lần');
  assert.equal(formatCycleShort(3), '3 tháng/lần');
  assert.equal(formatCycleShort(6), '6 tháng/lần');
  assert.equal(formatCycleShort(12), '12 tháng/lần');

  const timeline = buildMonthCoverageTimeline('2026-10-01', '2026-12-31', '2026-11');
  assert.equal(timeline.length, 3);
  assert.deepEqual(
    timeline.map(t => ({ label: t.label, isCurrent: t.isCurrent })),
    [
      { label: 'T10/26', isCurrent: false },
      { label: 'T11/26', isCurrent: true },
      { label: 'T12/26', isCurrent: false },
    ]
  );
});

test('resolveRowPrimaryAction enforces all state-driven single-action rules across Rent and Utilities tabs', () => {
  const propId = 1;
  const month = '2026-11';

  // Rent tab actions
  assert.equal(
    resolveRowPrimaryAction({ roomId: 1, canSelectToCreate: true }, 'RENT_AND_SERVICE', propId, month).label,
    'Tạo & gửi'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 2, canSelectToCreate: true, canCreateServiceOnlyBill: true, rentPrepaid: true },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Lập HĐ dịch vụ'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 3, coveringBill: { id: 10, status: 'PAID', outstanding: '0' }, rentPrepaid: true },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Xem hóa đơn'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 4, preparationStatus: 'NOT_DUE', monthlyBillingStatus: 'NOT_DUE' },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Xem kỳ thu'
  );
  assert.equal(
    resolveRowPrimaryAction({ roomId: 5, bill: { id: 11, status: 'DRAFT' } }, 'RENT_AND_SERVICE', propId, month).label,
    'Mở bản nháp'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 5, candidate: { schedule: null, issue: null }, preparationStatus: 'MISSING_DATA' },
      'RENT_AND_SERVICE',
      propId,
      month
    ).key,
    'VIEW_PERIOD'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 6, bill: { id: 12, status: 'UNPAID', outstanding: '2000000', emailStatus: 'NOT_SENT' } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Gửi email'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 7, bill: { id: 13, status: 'UNPAID', outstanding: '2000000', emailStatus: 'SENT' } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Thu tiền'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 8, bill: { id: 14, status: 'UNPAID', outstanding: '2000000', emailStatus: 'FAILED' } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Gửi lại email'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 9, bill: { id: 15, status: 'PARTIAL', outstanding: '1000000', emailStatus: 'SENT' } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Thu tiền'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 10, bill: { id: 16, status: 'UNPAID', outstanding: '2000000', pendingProofCount: 1 } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Xác nhận'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 11, bill: { id: 17, status: 'PAID', outstanding: '0' } },
      'RENT_AND_SERVICE',
      propId,
      month
    ).label,
    'Xem hóa đơn'
  );

  // Multiple actionable obligations (new due obligation + prior debt on same room)
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 12, canSelectToCreate: true },
      'RENT_AND_SERVICE',
      propId,
      month,
      [{ id: 99, roomId: 12, outstanding: '1500000', overdue: true }]
    ).label,
    'Xem & xử lý'
  );

  // Utilities missing actions
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 20, candidate: { electricityStatus: 'UNRECORDED', waterStatus: 'FINALIZED' }, missingReasons: ['Thiếu chỉ số điện'] },
      'UTILITIES',
      propId,
      month
    ).label,
    'Ghi điện'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 21, candidate: { electricityStatus: 'FINALIZED', waterStatus: 'UNRECORDED' }, missingReasons: ['Thiếu chỉ số nước'] },
      'UTILITIES',
      propId,
      month
    ).label,
    'Ghi nước'
  );
  assert.equal(
    resolveRowPrimaryAction(
      { roomId: 22, candidate: { electricityStatus: 'UNRECORDED', waterStatus: 'SAVED' }, missingReasons: ['Thiếu chỉ số điện', 'Chưa chốt dữ liệu nước'] },
      'UTILITIES',
      propId,
      month
    ).label,
    'Bổ sung chỉ số'
  );
});

test('computeUtilityCompletion excludes NOT_APPLICABLE and FUTURE_LEASE rooms and counts exact progress', () => {
  const rows = [
    { roomId: 1, bill: { id: 101, status: 'UNPAID' }, preparationStatus: 'ALREADY_BILLED' },
    { roomId: 2, candidate: { electricityStatus: 'FINALIZED', waterStatus: 'FINALIZED' }, preparationStatus: 'READY' },
    { roomId: 3, candidate: { electricityStatus: 'UNRECORDED', waterStatus: 'FINALIZED' }, preparationStatus: 'MISSING_DATA' },
    { roomId: 4, candidate: { electricityStatus: 'NOT_APPLICABLE', waterStatus: 'NOT_APPLICABLE' }, preparationStatus: 'NOT_DUE' },
    { roomId: 5, candidate: { electricityStatus: 'FUTURE_LEASE', waterStatus: 'FUTURE_LEASE' }, preparationStatus: 'NOT_DUE' },
  ];
  const progress = computeUtilityCompletion(rows);
  assert.equal(progress.totalRequired, 3);
  assert.equal(progress.completedCount, 2);
  assert.equal(progress.missingCount, 1);
  assert.equal(progress.percent, 67);
});

test('resolveUtilityMissingDetail separates missing readings, unfinalized readings, and unconfigured water mode', () => {
  const unconfiguredWater = resolveUtilityMissingDetail(
    {
      roomId: 105,
      candidate: { electricityStatus: 'SAVED', waterStatus: 'UNRECORDED' },
      missingReasons: ['Chưa chốt chỉ số điện', 'Chưa cấu hình cách tính nước'],
    },
    7,
    '2026-11'
  );
  assert.equal(unconfiguredWater.missingBoth, true);
  assert.equal(unconfiguredWater.elecReason, 'Chưa chốt chỉ số điện');
  assert.equal(unconfiguredWater.waterReason, 'Thiếu thông tin nước trong hợp đồng');
  assert.match(unconfiguredWater.electricityUrl, /\/host\/utilities\/electricity\?propertyId=7&month=2026-11&roomId=105/);
  assert.match(unconfiguredWater.waterUrl, /\/host\/utilities\/water\?propertyId=7&month=2026-11&roomId=105/);
});

test('quick filter counts, advanced filter count, and priority sorting work accurately', () => {
  const rows = [
    { rowKey: 'r1', roomId: 1, roomNumber: '101', floor: '1', tenantName: 'An', billingCycleMonths: 3, bill: { id: 1, status: 'PAID', outstanding: '0' } },
    { rowKey: 'r2', roomId: 2, roomNumber: '102', floor: '1', tenantName: 'Bình', billingCycleMonths: 1, canSelectToCreate: true, preparationStatus: 'READY' },
    { rowKey: 'r3', roomId: 3, roomNumber: '201', floor: '2', tenantName: 'Chi', billingCycleMonths: 1, bill: { id: 3, status: 'UNPAID', overdue: true, outstanding: '2200000', emailStatus: 'FAILED', pendingProofCount: 0 } },
    { rowKey: 'r4', roomId: 4, roomNumber: '202', floor: '2', tenantName: 'Dũng', billingCycleMonths: 3, rentPrepaid: true, monthlyBillingStatus: 'PREPAID' },
  ];

  const counts = computeQuickFilterCounts(rows, 'RENT_AND_SERVICE', []);
  assert.equal(counts.ALL, 4);
  assert.equal(counts.READY, 1);
  assert.equal(counts.OVERDUE, 1);
  assert.equal(counts.PREPAID, 1);
  assert.equal(counts.PAID, 1);

  assert.equal(countActiveAdvancedFilters({ floorFilter: '2', emailStatus: 'FAILED' }), 2);

  const sortedAll = filterHostBillingRows(rows, { mode: 'RENT_AND_SERVICE' });
  assert.deepEqual(
    sortedAll.map(r => r.roomNumber),
    ['201', '102', '202', '101']
  );

  const byFloorAndEmail = filterHostBillingRows(rows, {
    mode: 'RENT_AND_SERVICE',
    floorFilter: '2',
    emailStatus: 'FAILED',
  });
  assert.equal(byFloorAndEmail.length, 1);
  assert.equal(byFloorAndEmail[0].roomNumber, '201');
});

test('host billing redesign CSS and components satisfy layout, accessibility, and responsive contracts', () => {
  const css = readSrc('src/styles/host-billing-redesign.css');
  const kpi = readSrc('src/components/billing/BillingKpiCards.jsx');
  const header = readSrc('src/components/billing/BillingPageHeader.jsx');
  const periodBar = readSrc('src/components/billing/BillingPeriodBanner.jsx');
  const progressBar = readSrc('src/components/billing/BillingUtilityProgressBar.jsx');
  const table = readSrc('src/components/billing/BillingSeparatedTable.jsx');

  assert.match(css, /grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /hb-mobile-cards/);
  assert.match(css, /hb-bulk-bar-sticky/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /font-variant-numeric:\s*tabular-nums/);

  // KPI order: Cần lập hóa đơn -> Phát hành trong tháng -> Thực thu trong tháng -> Công nợ phát sinh tháng
  const i1 = kpi.indexOf('Cần lập hóa đơn');
  const i2 = kpi.indexOf('Phát hành trong tháng');
  const i3 = kpi.indexOf('Thực thu trong tháng');
  const i4 = kpi.indexOf('Công nợ phát sinh tháng');
  assert.ok(i1 > -1 && i1 < i2 && i2 < i3 && i3 < i4, 'KPI cards must appear in exact Section 9 order');

  assert.doesNotMatch(header, /Tạo hóa đơn/, 'Header must not duplicate table-level create invoice button');
  assert.match(periodBar, /Chuyển sang tháng trước/);
  assert.match(periodBar, /Chuyển sang tháng sau/);
  assert.match(progressBar, /Xem phòng còn thiếu/);
  assert.match(table, /hb-mobile-cards/);
  assert.match(table, /hb-kebab-menu/);
});
