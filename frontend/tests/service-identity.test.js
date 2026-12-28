/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «service-registration.js».
 * Điểm đọc đầu tiên gồm «errors», «getItem».
 * service-identity.test.js · F00905 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { hasServiceIdentity, validateServiceRegistrationFields, serviceRegistrationApi as api } from '../src/services/service-registration.js';

const front = { documentId: 1, documentType: 'ID_CARD_FRONT' };
const back = { documentId: 2, documentType: 'ID_CARD_BACK' };
const photo = new File(['test'], 'cccd.png', { type: 'image/png' });
/*
 * Điểm gọi chính gồm «validateServiceRegistrationFields».
 * Nhận «options» từ bên gọi.
 */
const errors = options => validateServiceRegistrationFields({}, [], { identityRequired: true, ...options });

test('requires explicit front and back identity evidence, not generic documents or duplicate fronts', () => {
  assert.equal(hasServiceIdentity([{ name: 'CCCD.pdf' }]), false);
  assert.equal(hasServiceIdentity([front, front]), false);
  assert.equal(hasServiceIdentity([front, back]), true);
  assert.ok(errors({}).idCardFront);
  assert.ok(errors({ existingIdentity: [front] }).idCardBack);
  assert.equal(errors({ existingIdentity: [front, back] }).idCardFront, undefined);
  assert.equal(errors({ existingIdentity: [front], identity: { idCardBack: photo } }).idCardBack, undefined);
});

test('rejects empty, oversize and non-image identity uploads, including replacement of a retained side', () => {
  for (const file of [{ type: 'image/png', size: 0 }, { type: 'image/png', size: 5 * 1024 * 1024 + 1 }, { type: 'application/pdf', size: 10 }]) {
    assert.ok(errors({ existingIdentity: [front, back], identity: { idCardFront: file } }).idCardFront);
  }
});

test('sends identity as private multipart parts in submit, change and resubmit', async () => {
  const oldFetch = globalThis.fetch;
  const oldStorage = [globalThis.sessionStorage, globalThis.localStorage];
  globalThis.sessionStorage = globalThis.localStorage = { /* Đọc hoặc tra cứu «getItem» trong phạm vi dịch vụ. */ getItem: () => 'test-token' };
  globalThis.fetch = async (_url, options) => {
    assert.equal(options.body.get('idCardFront').name, 'cccd.png');
    assert.equal(options.body.get('idCardBack').name, 'cccd.png');
    assert.equal(options.body.getAll('image').length, 0);
    return new Response(JSON.stringify({ success: true, data: { registrationId: 7, serviceName: 'Test', status: 'PENDING', documents: [], targetServiceId: 3, operation: 'UPDATE', revision: 2 } }), { headers: { 'Content-Type': 'application/json' } });
  };
  try {
    const identity = { idCardFront: photo, idCardBack: photo };
    await api.submit({}, [], [], undefined, identity);
    await api.change(3, { operation: 'UPDATE' }, [], undefined, identity);
    await api.resubmit(7, { revision: 1 }, [], [], undefined, identity);
  } finally { globalThis.fetch = oldFetch; [globalThis.sessionStorage, globalThis.localStorage] = oldStorage; }
});
