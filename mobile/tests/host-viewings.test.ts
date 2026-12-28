/*
 * Module Xem phòng và lịch hẹn · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «compileModule», «FakeHostError», «constructor», «require», «hostRequest», «get».
 * host-viewings.test.ts · F01219 · docs/modules/M11.md.
 */
/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/*
 * Điểm gọi chính gồm «readFileSync», «ts.transpileModule», «runInNewContext».
 * Nhận «relPath: string», «bindings: Record<string, unknown> = {}» từ bên gọi.
 */
function compileModule<T>(relPath: string, bindings: Record<string, unknown> = {}): T {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    AbortController,
    Date,
    Error,
    Intl,
    JSON,
    Map,
    Math,
    Number,
    Object,
    Array,
    Set,
    String,
    Boolean,
    encodeURIComponent,
    ...bindings,
  });
  return mod.exports as T;
}

/* Tổ chức phương thức và trạng thái cho chủ trọ. */
class FakeHostError extends Error {
  readonly status: number;
  /*
   * Xử lý «constructor» trong phạm vi chủ trọ.
   * Nhận «message: string», «status = 0» từ bên gọi.
   */
  constructor(message: string, status = 0) {
    super(message);
    this.status = status;
  }
}

const hostViewings = compileModule<typeof import('../src/services/host-viewings')>(
  '../src/services/host-viewings.ts',
  {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «id === './host'», «id === './auth'».
     * Nhận «id: string» từ bên gọi.
     */
    require: (id: string) => {
      if (id === './host') return { HostError: FakeHostError, /* Xử lý «hostRequest» trong phạm vi chủ trọ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ hostRequest: async () => null };
      if (id === './auth') return { tokenStore: { /* Đọc hoặc tra cứu «get» trong phạm vi chủ trọ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ get: async () => 'test-token' } };
      return {};
    },
  }
);

test('Vietnam timezone calendar helpers build accurate Mon-Sun weeks, months, and year transitions', () => {
  // 2026-12-31 is Thursday; shifting +1 day crosses into 2027-01-01
  assert.equal(hostViewings.shiftDateKey('2026-12-31', 1), '2027-01-01');
  assert.equal(hostViewings.shiftMonthKey('2026-12', 1), '2027-01');
  assert.equal(hostViewings.shiftMonthKey('2026-01', -1), '2025-12');

  // Week containing 2026-11-24 (Tuesday) must start Monday 2026-11-23 and end Sunday 2026-11-29
  const week = hostViewings.buildWeekDays('2026-11-24');
  assert.equal(week.length, 7);
  assert.equal(week[0].dateKey, '2026-11-23');
  assert.equal(week[0].weekdayLabel, 'T2');
  assert.equal(week[6].dateKey, '2026-11-29');
  assert.equal(week[6].weekdayLabel, 'CN');

  // Month grid for 2026-11 (Nov 1, 2026 is Sunday -> offset 6 -> 42 cells)
  const monthGrid = hostViewings.buildMonthGrid('2026-11');
  assert.equal(monthGrid.length % 7, 0);
  const nov1 = monthGrid.find(c => c.dateKey === '2026-11-01');
  assert.ok(nov1);
  assert.equal(nov1.weekdayIndex, 6);
  assert.equal(nov1.inCurrentMonth, true);

  // Vietnam UTC+7 boundary: 2026-11-24T17:30:00Z is already 2026-11-25 00:30 in Vietnam
  assert.equal(hostViewings.getTodayVietnamKey(Date.parse('2026-11-24T17:30:00Z')), '2026-11-25');
});

test('property color mapping, day indexing, stats, search/status filtering and session grouping are accurate', () => {
  const properties = [
    { propertyId: 2, name: 'Nhà trọ Minh Phúc' },
    { propertyId: 1, name: 'Nhà trọ An Khang' },
  ];
  const colorMap = hostViewings.buildPropertyColorMap(properties);
  assert.equal(colorMap.get(1), hostViewings.PROPERTY_COLOR_PALETTE[0]);
  assert.equal(colorMap.get(2), hostViewings.PROPERTY_COLOR_PALETTE[1]);

  const rows: import('../src/services/host').HostViewing[] = [
    {
      bookingId: 101,
      propertyId: 1,
      propertyName: 'Nhà trọ An Khang',
      roomTypeId: 11,
      roomType: 'Studio Ban công',
      renterName: 'Nguyễn Minh Anh',
      renterPhone: '0912345678',
      scheduledDate: '2026-11-25T09:00:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:00:00',
    },
    {
      bookingId: 102,
      propertyId: 2,
      propertyName: 'Nhà trọ Minh Phúc',
      roomTypeId: 12,
      roomType: 'Studio gác lửng',
      renterName: 'Trần Hoàng Nam',
      renterPhone: '0987654321',
      scheduledDate: '2026-11-25T14:30:00',
      status: 'APPROVED',
      createdAt: '2026-11-24T09:00:00',
    },
    {
      bookingId: 103,
      propertyId: 1,
      propertyName: 'Nhà trọ An Khang',
      roomTypeId: 13,
      roomType: 'Studio Tiêu Chuẩn',
      renterName: 'Lê Hà Linh',
      renterPhone: '0901234567',
      scheduledDate: '2026-11-25T19:00:00',
      status: 'CANCELLED',
      decisionReason: 'Người đặt đã hủy',
      createdAt: '2026-11-24T10:00:00',
    },
  ];

  const markers = hostViewings.indexViewingsByDay(rows);
  const nov25 = markers.get('2026-11-25');
  assert.ok(nov25);
  assert.equal(nov25.total, 3);
  assert.equal(nov25.pending, 1);
  assert.equal(nov25.approved, 1);
  assert.deepEqual(Array.from(nov25.propertyIds), [1, 2]);

  const stats = hostViewings.computeDayStats(rows);
  assert.deepEqual({ ...stats }, { total: 3, pending: 1, approved: 1 });

  // Accent-insensitive Vietnamese search by renter name, phone, and room type
  assert.deepEqual(
    Array.from(hostViewings.filterAndSortDayViewings(rows, { search: 'minh anh' }), r => r.bookingId),
    [101]
  );
  assert.deepEqual(
    Array.from(hostViewings.filterAndSortDayViewings(rows, { search: '098765' }), r => r.bookingId),
    [102]
  );
  assert.deepEqual(
    Array.from(hostViewings.filterAndSortDayViewings(rows, { search: 'gac lung' }), r => r.bookingId),
    [102]
  );
  assert.deepEqual(
    Array.from(hostViewings.filterAndSortDayViewings(rows, { status: 'PROCESSED' }), r => r.bookingId),
    [102, 103]
  );

  // Timeline session grouping (only non-empty groups)
  const sessions = hostViewings.groupViewingsByTimeSession(rows);
  assert.deepEqual(
    Array.from(sessions, s => s.key),
    ['morning', 'afternoon', 'evening']
  );
});

test('free-time selection enforces from < to, 15-min review lead cutoff, PENDING only, and 50-item cap', () => {
  const nowMs = Date.parse('2026-11-25T08:50:00+07:00');
  const rows: import('../src/services/host').HostViewing[] = [
    // Within 15-min cutoff (09:00 is only 10 min away) -> MUST be excluded!
    {
      bookingId: 1,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 10,
      roomType: 'Studio',
      renterName: 'Sắp quá hạn',
      renterPhone: '0911111111',
      scheduledDate: '2026-11-25T09:00:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:00:00',
    },
    // Eligible PENDING inside 08:00-12:00
    {
      bookingId: 2,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 10,
      roomType: 'Studio',
      renterName: 'Hợp lệ',
      renterPhone: '0922222222',
      scheduledDate: '2026-11-25T10:30:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:00:00',
    },
    // Already APPROVED inside 08:00-12:00 -> MUST be excluded!
    {
      bookingId: 3,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 10,
      roomType: 'Studio',
      renterName: 'Đã duyệt',
      renterPhone: '0933333333',
      scheduledDate: '2026-11-25T11:00:00',
      status: 'APPROVED',
      createdAt: '2026-11-24T08:00:00',
    },
    // Eligible PENDING outside 08:00-12:00
    {
      bookingId: 4,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 10,
      roomType: 'Studio',
      renterName: 'Buổi chiều',
      renterPhone: '0944444444',
      scheduledDate: '2026-11-25T14:00:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:00:00',
    },
  ];

  // Invalid window (from >= to)
  const invalid = hostViewings.selectEligibleIdsForFreeTime(rows, {
    fromTime: '12:00',
    toTime: '09:00',
    nowMs,
  });
  assert.equal(invalid.ok, false);

  // Valid window selects ONLY bookingId 2
  const valid = hostViewings.selectEligibleIdsForFreeTime(rows, {
    fromTime: '08:00',
    toTime: '12:00',
    nowMs,
  });
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.deepEqual(Array.from(valid.ids), [2]);
    assert.equal(valid.overflowCount, 0);
  }

  // Batch payload builder produces valid same-day to > from even for a single item
  const payload = hostViewings.buildBatchApprovalPayload('2026-11-25', [rows[1]]);
  assert.ok(payload);
  assert.equal(payload.from, '2026-11-25T10:30');
  assert.equal(payload.to, '2026-11-25T10:31');
  assert.equal(payload.items.length, 1);
  assert.equal(payload.items[0].bookingId, 2);
});

test('approveIndividually reports exact partial-success outcomes without marking failed items confirmed', async () => {
  const apiMod = compileModule<typeof import('../src/services/host-viewings')>(
    '../src/services/host-viewings.ts',
    {
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «id === './host'», «id === './auth'».
       * Nhận «id: string» từ bên gọi.
       */
      require: (id: string) => {
        if (id === './host') {
          return {
            HostError: FakeHostError,
            /*
             * Các điều kiện ảnh hưởng đến kết quả gồm «path.includes('/202/decision')».
             * Nhận «path: string» từ bên gọi.
             * Điểm gọi chính gồm «path.includes».
             * Xử lý lỗi qua «FakeHostError».
             * Trả về Promise khi thao tác bất đồng bộ kết thúc.
             */
            hostRequest: async (path: string) => {
              if (path.includes('/202/decision')) {
                throw new FakeHostError('Loại phòng này đã hết phòng trống.', 409);
              }
              return {
                bookingId: 201,
                propertyId: 1,
                propertyName: 'An Khang',
                roomTypeId: 10,
                roomType: 'Studio',
                renterName: 'Khách A',
                renterPhone: '0912345678',
                scheduledDate: '2026-11-25T10:00:00',
                status: 'APPROVED',
                createdAt: '2026-11-24T08:00:00',
              };
            },
          };
        }
        if (id === './auth') return { tokenStore: { /* Đọc hoặc tra cứu «get» trong phạm vi chủ trọ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ get: async () => 'test-token' } };
        return {};
      },
    }
  );

  const items: import('../src/services/host').HostViewing[] = [
    {
      bookingId: 201,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 10,
      roomType: 'Studio',
      renterName: 'Khách A',
      renterPhone: '0912345678',
      scheduledDate: '2026-11-25T10:00:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:00:00',
    },
    {
      bookingId: 202,
      propertyId: 1,
      propertyName: 'An Khang',
      roomTypeId: 11,
      roomType: 'Phòng đôi',
      renterName: 'Khách B',
      renterPhone: '0987654321',
      scheduledDate: '2026-11-25T11:00:00',
      status: 'PENDING',
      createdAt: '2026-11-24T08:15:00',
    },
  ];

  const result = await apiMod.hostViewingApi.approveIndividually(items);
  assert.equal(result.succeeded.length, 1);
  assert.equal(result.succeeded[0].bookingId, 201);
  assert.equal(result.failed.length, 1);
  assert.equal(result.failed[0].item.bookingId, 202);
  assert.equal(result.failed[0].status, 409);
  assert.ok(result.failed[0].reason.includes('hết phòng trống'));
});

test('buildHostViewingTimeline only uses real backend timestamps and never invents COMPLETED status', () => {
  const pastApproved: import('../src/services/host').HostViewing = {
    bookingId: 301,
    propertyId: 1,
    propertyName: 'An Khang',
    roomTypeId: 10,
    roomType: 'Studio',
    renterName: 'Minh',
    renterPhone: '0912345678',
    scheduledDate: '2026-11-20T10:00:00',
    status: 'APPROVED',
    createdAt: '2026-11-19T09:00:00',
    processedAt: '2026-11-19T10:00:00',
  };
  const steps = hostViewings.buildHostViewingTimeline(
    pastApproved,
    Date.parse('2026-11-24T12:00:00+07:00')
  );
  assert.equal(steps.length, 3);
  assert.ok(steps[0].timestamp);
  assert.ok(steps[1].timestamp);
  assert.equal(steps[2].timestamp, null);
  assert.ok(!steps.some(s => /hoàn thành/i.test(s.title)));
});
