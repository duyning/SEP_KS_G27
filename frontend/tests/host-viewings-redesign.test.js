import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('buildMonthCalendarCells builds Monday-Sunday 7-column grid with exact request counts, selected, today, and outside-month flags', async () => {
  const { CALENDAR_WEEKDAYS, buildMonthCalendarCells, shiftCalendarMonth } = await import(
    '../src/components/viewing/host-viewings-utils.js'
  );

  assert.deepEqual(
    CALENDAR_WEEKDAYS.map(w => [w.full, w.short]),
    [
      ['Thứ 2', 'T2'],
      ['Thứ 3', 'T3'],
      ['Thứ 4', 'T4'],
      ['Thứ 5', 'T5'],
      ['Thứ 6', 'T6'],
      ['Thứ 7', 'T7'],
      ['Chủ nhật', 'CN'],
    ]
  );

  // December 2026: Dec 1 is Tuesday -> 1 outside-month day before (Nov 30), 31 days -> 35 cells total
  const result = buildMonthCalendarCells(
    '2026-12',
    [
      { bookingId: 1, scheduledDate: '2026-12-22T09:00:00' },
      { bookingId: 2, scheduledDate: '2026-12-22T14:30:00' },
      { bookingId: 3, scheduledDate: '2026-12-25T10:00:00' },
    ],
    '2026-12-25',
    '2026-12-22'
  );

  assert.equal(result.monthLabel, 'Tháng 12/2026');
  assert.equal(result.cells.length % 7, 0);
  assert.equal(result.cells[0].key, '2026-11-30');
  assert.equal(result.cells[0].isOutsideMonth, true);

  const day22 = result.cells.find(c => c.key === '2026-12-22');
  assert.equal(day22.isToday, true);
  assert.equal(day22.isSelected, false);
  assert.equal(day22.count, 2);
  assert.equal(day22.hasRequests, true);

  const day25 = result.cells.find(c => c.key === '2026-12-25');
  assert.equal(day25.isToday, false);
  assert.equal(day25.isSelected, true);
  assert.equal(day25.count, 1);

  // Month shifting across year boundaries
  assert.deepEqual(shiftCalendarMonth('2026-12', 1), {
    month: '2027-01',
    firstDay: '2027-01-01',
  });
  assert.deepEqual(shiftCalendarMonth('2026-01', -1), {
    month: '2025-12',
    firstDay: '2025-12-01',
  });
});

test('validateAvailabilityWindow and resolveViewingEmptyState enforce time rules and distinct empty contexts', async () => {
  const { validateAvailabilityWindow, resolveViewingEmptyState } = await import(
    '../src/components/viewing/host-viewings-utils.js'
  );

  assert.equal(validateAvailabilityWindow('10:00', '').valid, false);
  assert.equal(validateAvailabilityWindow('', '12:00').valid, false);
  const inverted = validateAvailabilityWindow('14:00', '10:00');
  assert.equal(inverted.valid, false);
  assert.match(inverted.error, /Thời gian bắt đầu phải nhỏ hơn thời gian kết thúc/);

  const valid = validateAvailabilityWindow('09:00', '11:30', 5);
  assert.equal(valid.valid, true);
  assert.equal(valid.error, '');
  assert.equal(valid.limitError, '');

  const overLimit = validateAvailabilityWindow('09:00', '11:30', 101);
  assert.match(overLimit.limitError, /100/);

  assert.equal(
    resolveViewingEmptyState({ totalSystemRequests: 0, dailyCount: 0, filteredCount: 0, hasActiveFilter: false }).kind,
    'no-system-requests'
  );
  const filterMismatch = resolveViewingEmptyState({
    totalSystemRequests: 5,
    dailyCount: 2,
    filteredCount: 0,
    hasActiveFilter: true,
  });
  assert.equal(filterMismatch.kind, 'no-filter-match');
  assert.equal(filterMismatch.canResetFilter, true);

  assert.equal(
    resolveViewingEmptyState({ totalSystemRequests: 5, dailyCount: 0, filteredCount: 0, hasActiveFilter: false }).kind,
    'no-day-requests'
  );
  assert.equal(
    resolveViewingEmptyState({ totalSystemRequests: 5, dailyCount: 2, filteredCount: 2, hasActiveFilter: false }),
    null
  );
});

test('HostViewingRequestsPage and host-viewings-page.css meet seamless calendar, synced filters, dual availability actions, empty state, and responsive contracts', () => {
  const page = read('src/pages/host/HostViewingRequestsPage.jsx');
  const css = read('src/styles/host-viewings-page.css');

  // Card 1 Calendar: Header, synced property filter, navigation, legend
  assert.match(page, /Lịch xem phòng/);
  assert.match(page, /Quản lý lịch hẹn xem phòng theo ngày\./);
  assert.match(page, /handlePropertyChange/);
  assert.match(page, /handleGoToday/);
  assert.match(page, /Hôm nay/);
  assert.match(page, /Có yêu cầu xem phòng/);
  assert.match(page, /Ngày đang chọn/);
  assert.match(page, /Ngày ngoài tháng/);

  // Card 2 Requests: Header, search placeholder, synced property/status dropdowns, both availability buttons preserved
  assert.match(page, /Yêu cầu xem phòng/);
  assert.match(page, /Tìm khách hàng, số điện thoại, loại phòng\.\.\./);
  assert.match(page, /Chọn lịch phù hợp/);
  assert.match(page, /Áp dụng giờ rảnh \(/);
  assert.match(page, /viewingApi\.applyAvailability/);
  assert.match(page, /viewingApi\.decide/);

  // 7 data columns
  for (const col of [
    'Khách hàng',
    'Số điện thoại',
    'Nhà trọ',
    'Loại phòng',
    'Thời gian xem phòng',
    'Trạng thái',
    'Thao tác',
  ]) {
    assert.match(page, new RegExp(`>\\s*${col}\\s*<`), `Expected table column header: ${col}`);
  }

  // Modern Empty State + Skeleton Loading + Error State (no old .host-viewings-empty bar)
  assert.match(page, /<CalendarSearch/);
  assert.match(page, /HostViewingsSkeleton/);
  assert.match(page, /hvp-error-card/);
  assert.doesNotMatch(page, /className="host-viewings-empty"/);

  // CSS: seamless 1px calendar grid, 7 columns, 40px nav, 42px controls, 58px day cells, mobile cards
  assert.match(css, /grid-template-columns:\s*repeat\(7,\s*minmax\(0,\s*1fr\)\);/);
  assert.match(css, /\.hvp-cal-day\s*\{[^}]*min-height:\s*58px;/s);
  assert.match(css, /\.hvp-cal-day\.is-selected\s*\{[^}]*background:\s*var\(--hvp-primary\);/s);
  assert.match(css, /\.hvp-nav-btn\s*\{[^}]*height:\s*40px;/s);
  assert.match(css, /@media\s*\(max-width:\s*768px\)/);
});
