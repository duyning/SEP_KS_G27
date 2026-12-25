/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «service-registration.js», «service-review.js».
 * Điểm đọc đầu tiên gồm «getItem», «response», «json».
 * service-cancellation.test.js · F00900 · docs/modules/M04.md.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { serviceRegistrationApi } from '../src/services/service-registration.js';
import { serviceReviewApi } from '../src/services/service-review.js';

test('cancellation uses the revision and validates confirmed state; both lists accept cancelled history', async () => {
  const original = { fetch: globalThis.fetch, sessionStorage: globalThis.sessionStorage, localStorage: globalThis.localStorage };
  globalThis.sessionStorage = globalThis.localStorage = { /* Đọc hoặc tra cứu «getItem» trong phạm vi dịch vụ. */ getItem: () => 'test-token' };
  const row = { registrationId: 42, serviceName: 'Giặt là', status: 'CANCELLED', revision: 3, documents: [] };
  /*
   * Xử lý «response» trong phạm vi phản hồi.
   * Nhận «data» từ bên gọi.
   */
  const response = data => ({ ok: true, status: 200, /* Xử lý «json» trong phạm vi dịch vụ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ json: async () => ({ success: true, data }) });
  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, '/api/service-registrations/42/cancel');
      assert.equal(options.method, 'POST');
      assert.equal(options.headers.Authorization, 'Bearer test-token');
      assert.deepEqual(JSON.parse(options.body), { revision: 2 });
      return response(row);
    };
    assert.deepEqual(await serviceRegistrationApi.cancel(42, 2), row);
    for (const invalid of [{ ...row, status: 'PENDING' }, { ...row, revision: 2 }, { ...row, registrationId: 43 }]) {
      globalThis.fetch = async () => response(invalid);
      await assert.rejects(serviceRegistrationApi.cancel(42, 2), error => error.status === 502);
    }
    globalThis.fetch = async () => response([row]);
    assert.deepEqual(await serviceRegistrationApi.mine(), [row]);
    assert.deepEqual(await serviceReviewApi.list(), [row]);
    globalThis.fetch = async () => ({ ok: false, status: 409, /* Xử lý «json» trong phạm vi dịch vụ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ json: async () => ({ message: 'Hồ sơ đã được xử lý.' }) });
    await assert.rejects(serviceRegistrationApi.cancel(42, 2), error => error.status === 409);
  } finally {
    Object.assign(globalThis, original);
  }
});
