/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của người thuê qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «loadTsModule».
 * tenant-billing.test.ts · F01237 · docs/modules/M02.md.
 */
/// <reference types="node" />
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { test } from 'node:test';
import { runInNewContext } from 'node:vm';

const ts = createRequire(import.meta.url)('typescript');

/*
 * Điểm gọi chính gồm «ts.transpileModule», «readFileSync», «runInNewContext».
 * Nhận «relativePath: string» từ bên gọi.
 */
function loadTsModule<T>(relativePath: string): T {
  const url = new URL(relativePath, import.meta.url);
  const code = ts.transpileModule(readFileSync(url, 'utf8'), {
    fileName: url.pathname,
    compilerOptions: { module: ts.ModuleKind.CommonJS },
  }).outputText;
  const mod = { exports: {} as T };
  runInNewContext(code, { exports: mod.exports, module: mod, Intl, BigInt, Number });
  return mod.exports;
}

const fmt = loadTsModule<typeof import('../src/services/tenant-billing-format')>(
  '../src/services/tenant-billing-format.ts'
);

test('tenant billing formatters, status labels, and push notification billId parser work accurately', () => {
  assert.equal(fmt.formatTenantVnd('2450000'), '2.450.000 đ');
  assert.equal(fmt.formatTenantVnd('0'), '0 đ');
  assert.equal(fmt.formatTenantMonth('2026-11'), '11/2026');
  assert.equal(fmt.formatTenantDate('2026-11-25'), '25/11/2026');
  assert.equal(fmt.TENANT_BILL_STATUS_LABELS.UNPAID, 'Chưa thanh toán');
  assert.equal(fmt.TENANT_BILL_STATUS_LABELS.PARTIAL, 'Thu một phần');
  assert.equal(fmt.TENANT_BILL_STATUS_LABELS.PAID, 'Đã thanh toán');
  assert.equal(fmt.extractBillIdFromNotificationData({ billId: 42 }), 42);
  assert.equal(fmt.extractBillIdFromNotificationData({ billId: '108' }), 108);
  assert.equal(fmt.extractBillIdFromNotificationData({ billId: -1 }), null);
  assert.equal(fmt.extractBillIdFromNotificationData(null), null);
});
