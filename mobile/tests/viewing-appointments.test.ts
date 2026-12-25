/*
 * Module Xem phòng và lịch hẹn · Kiểm thử.
 * Bao phủ các hành vi của lịch xem phòng qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «loadTs», «require», «createViewingModule», «getApiBase», «get», «requestJson».
 * viewing-appointments.test.ts · F01239 · docs/modules/M11.md.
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
 * Nhận «relPath: string», «mocks: Record<string, unknown> = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «createViewingModule».
 * H05990 được tham chiếu từ createViewingModule.
 */
function loadTs<T>(relPath: string, mocks: Record<string, unknown> = {}): T {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «id in mocks».
     * Nhận «id: string» từ bên gọi.
     * Xử lý lỗi qua «Error».
     */
    require: (id: string) => {
      if (id in mocks) return mocks[id];
      throw new Error(`Unexpected require: ${id}`);
    },
    URL,
    URLSearchParams,
    Intl,
    Math,
    Number,
    Object,
    Array,
    Map,
    Set,
    JSON,
    String,
    Boolean,
    Date,
    Error,
    AbortController,
    Response,
    setTimeout,
    clearTimeout,
  });
  return mod.exports as T;
}

/*
 * Điểm gọi chính gồm «loadTs».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 */
function createViewingModule(options: {
  token?: string | null;
  requestJson?: (url: string, init: RequestInit) => Promise<{ response: Response; result: unknown }>;
} = {}) {
  return loadTs<typeof import('../src/services/viewing-appointments')>(
    '../src/services/viewing-appointments.ts',
    {
      './accommodations': {
        /* Đọc hoặc tra cứu «getApiBase» trong phạm vi lịch xem phòng. */
        getApiBase: () => 'https://api.nesthub.test',
        requestJson:
          options.requestJson ??
          (async () => {
            throw new Error('Unexpected HTTP');
          }),
      },
      './auth': {
        tokenStore: {
          /*
           * Các điều kiện ảnh hưởng đến kết quả gồm «options.token === undefined».
           * Trả về Promise khi thao tác bất đồng bộ kết thúc.
           */
          get: async () => (options.token === undefined ? 'jwt-renter' : options.token),
        },
      },
    }
  );
}

test('Vietnam timezone slot rules enforce >= 30 min lead time and <= 30 days max horizon', () => {
  const mod = createViewingModule();
  // Fixed instant: 2026-11-24 10:00:00 +07:00
  const nowMs = Date.parse('2026-11-24T10:00:00+07:00');

  assert.equal(mod.isValidDateTimeSlot('2026-11-24', '09:30', nowMs), false); // past
  assert.equal(mod.isValidDateTimeSlot('2026-11-24', '10:29', nowMs), false); // < 30 min lead
  assert.equal(mod.isValidDateTimeSlot('2026-11-24', '10:30', nowMs), true); // exactly 30 min lead
  assert.equal(mod.isValidDateTimeSlot('2026-12-24', '15:00', nowMs), true); // exactly +30 days
  assert.equal(mod.isValidDateTimeSlot('2026-12-25', '09:00', nowMs), false); // +31 days
  assert.equal(mod.isValidDateTimeSlot('2026-02-30', '09:00', nowMs), false); // invalid calendar date

  const dates = mod.buildSelectableDates(nowMs, 30);
  assert.equal(dates.length, 31);
  assert.equal(dates[0].dateStr, '2026-11-24');
  assert.equal(dates[0].isToday, true);
  assert.equal(dates[30].dateStr, '2026-12-24');
});

test('validateViewingForm normalizes +84 Vietnam phone and validates required fields', () => {
  const mod = createViewingModule();
  const nowMs = Date.parse('2026-11-24T08:00:00+07:00');

  const badPhone = mod.validateViewingForm(
    {
      date: '2026-11-25',
      time: '09:00',
      contactName: 'Nguyễn Minh',
      contactPhone: '012345',
    },
    nowMs
  );
  assert.equal(badPhone.ok, false);

  const valid = mod.validateViewingForm(
    {
      date: '2026-11-25',
      time: '09:00',
      contactName: '  Nguyễn Minh  ',
      contactPhone: '+84 912-345-678',
      note: '  Đi xem cùng 1 bạn  ',
    },
    nowMs
  );
  assert.equal(valid.ok, true);
  if (valid.ok) {
    assert.equal(valid.scheduledDate, '2026-11-25T09:00:00');
    assert.equal(valid.contactName, 'Nguyễn Minh');
    assert.equal(valid.contactPhone, '0912345678');
    assert.equal(valid.note, 'Đi xem cùng 1 bạn');
  }
});

test('canModifyPendingViewing and groupAppointments match exact backend rules', () => {
  const mod = createViewingModule();
  const nowMs = Date.parse('2026-11-24T10:00:00+07:00');

  const pendingSoon = {
    bookingId: 1,
    propertyId: 10,
    propertyName: 'Trọ A',
    roomTypeId: 100,
    roomType: 'Studio',
    renterName: 'Minh',
    renterPhone: '0912345678',
    scheduledDate: '2026-11-24T10:15:00', // exactly 15 min -> past review cutoff!
    status: 'PENDING' as const,
  };
  const pendingLater = { ...pendingSoon, bookingId: 2, scheduledDate: '2026-11-24T10:30:00' };
  const approvedFuture = {
    ...pendingSoon,
    bookingId: 3,
    status: 'APPROVED' as const,
    scheduledDate: '2026-11-26T09:00:00',
  };
  const approvedPast = {
    ...pendingSoon,
    bookingId: 4,
    status: 'APPROVED' as const,
    scheduledDate: '2026-11-20T09:00:00',
  };
  const cancelledFuture = {
    ...pendingSoon,
    bookingId: 5,
    status: 'CANCELLED' as const,
    scheduledDate: '2026-11-28T09:00:00',
  };
  const rejectedFuture = {
    ...pendingSoon,
    bookingId: 6,
    status: 'REJECTED' as const,
    scheduledDate: '2026-11-28T09:00:00',
  };

  // Only PENDING with > 15 min remaining can be updated/cancelled
  assert.equal(mod.canModifyPendingViewing(pendingSoon, nowMs), false);
  assert.equal(mod.canModifyPendingViewing(pendingLater, nowMs), true);
  assert.equal(mod.canModifyPendingViewing(approvedFuture, nowMs), false);
  assert.equal(mod.canModifyPendingViewing(cancelledFuture, nowMs), false);

  // Cancelled & rejected NEVER appear in upcoming even if scheduledDate is in the future
  const grouped = mod.groupAppointments(
    [pendingLater, approvedFuture, approvedPast, cancelledFuture, rejectedFuture],
    nowMs
  );
  assert.deepEqual(
    Array.from(grouped.upcoming, i => i.bookingId),
    [2, 3]
  );
  assert.deepEqual(
    Array.from(grouped.history, i => i.bookingId),
    [4, 5, 6]
  );
});

test('viewingApi calls exact Spring Boot endpoints for create, update, cancel, pending, and list', async () => {
  const calls: { url: string; method?: string; body?: string }[] = [];
  const mod = createViewingModule({
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «url.includes('/cancel')», «url.includes('?page=')».
     * Nhận «url» · địa chỉ, «init» từ bên gọi.
     * Điểm gọi chính gồm «calls.push», «url.includes».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    requestJson: async (url, init) => {
      calls.push({ url, method: init.method, body: init.body as string | undefined });
      if (url.includes('/cancel')) {
        return {
          response: new Response(null, { status: 200 }),
          result: { success: true, data: { bookingId: 42, status: 'CANCELLED' } },
        };
      }
      if (url.includes('?page=')) {
        return {
          response: new Response(null, { status: 200 }),
          result: {
            success: true,
            data: {
              items: [{ bookingId: 42, status: 'PENDING', scheduledDate: '2026-11-25T09:00:00' }],
              hasNext: false,
              coverImages: { 99: '/img.jpg' },
              rooms: { 99: { price: 2500000, areaSqm: 22, address: 'Tân Xã' } },
              summary: { counts: { PENDING: 1 }, upcoming: 0, ended: 0 },
            },
          },
        };
      }
      return {
        response: new Response(null, { status: 200 }),
        result: { success: true, data: { bookingId: 42, status: 'PENDING' } },
      };
    },
  });

  await mod.viewingApi.create({
    propertyId: 7,
    roomTypeId: 99,
    scheduledDate: '2026-11-25T09:00:00',
    contactName: 'Minh',
    contactPhone: '0912345678',
    note: 'Xem cùng bạn',
  });
  await mod.viewingApi.update(42, {
    propertyId: 7,
    roomTypeId: 99,
    scheduledDate: '2026-11-26T14:00:00',
    contactName: 'Minh',
    contactPhone: '0912345678',
  });
  await mod.viewingApi.cancel(42, 'Không sắp xếp được thời gian');
  const page = await mod.viewingApi.list({ status: 'PENDING', page: 0, q: 'An Khang', sort: 'appointment' });

  assert.equal(calls[0].url, 'https://api.nesthub.test/api/viewings');
  assert.equal(calls[0].method, 'POST');
  assert.equal(calls[1].url, 'https://api.nesthub.test/api/viewings/42');
  assert.equal(calls[1].method, 'PUT');
  assert.equal(calls[2].url, 'https://api.nesthub.test/api/viewings/42/cancel');
  assert.equal(calls[2].method, 'POST');
  assert.ok(calls[3].url.includes('status=PENDING'));
  assert.ok(calls[3].url.includes('sort=appointment'));
  assert.equal(page.summary.counts.PENDING, 1);
  assert.equal(page.rooms[99].price, 2500000);
});
