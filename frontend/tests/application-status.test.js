/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «application-status» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «application-status.js».
 * application-status.test.js · F00821 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildReviewSteps,
  extractFeedbackSummary,
  findApplicationById,
  formatApplicationCode,
  formatApplicationDate,
  getApplicationStatusMeta,
  mergeApplicationRecord,
  normalizeApplicationStatus,
} from '../src/services/application-status.js';

test('PENDING status reflects waiting for review without claiming staff started or fabricating ETA', () => {
  const record = { registrationId: 42, name: 'Nhà trọ Eco Houtel', status: 'PENDING', createdAt: '2026-11-25T08:30:00Z' };
  const meta = getApplicationStatusMeta(record);
  assert.equal(normalizeApplicationStatus(record), 'PENDING');
  assert.equal(meta.label, 'Chờ thẩm định');
  assert.equal(meta.canEdit, false);
  assert.equal(meta.canManageProperty, false);
  assert.match(meta.describe(record.name), /Nhà trọ Eco Houtel/);

  const steps = buildReviewSteps(record);
  assert.equal(steps.length, 3);
  assert.equal(steps[0].state, 'completed');
  assert.equal(steps[1].title, 'Chờ nhân viên kiểm tra');
  assert.equal(steps[1].state, 'current');
  assert.equal(steps[2].state, 'upcoming');
});

test('all backend status enums map accurately to labels, permissions, and timeline states', () => {
  const supplement = { registrationId: 11, name: 'Cơ sở B', displayStatus: 'NEEDS_SUPPLEMENT', reasonNote: 'Thiếu ảnh PCCC' };
  assert.equal(getApplicationStatusMeta(supplement).canEdit, true);
  assert.equal(buildReviewSteps(supplement)[1].state, 'warning');
  assert.equal(extractFeedbackSummary(supplement).hasFeedback, true);
  assert.equal(extractFeedbackSummary(supplement).generalNote, 'Thiếu ảnh PCCC');

  const approved = { registrationId: 12, propertyId: 5, name: 'Cơ sở C', displayStatus: 'APPROVED' };
  assert.equal(getApplicationStatusMeta(approved).canManageProperty, true);
  assert.equal(getApplicationStatusMeta(approved).canEdit, false);
  assert.ok(buildReviewSteps(approved).every((s) => s.state === 'completed'));

  const visible = { registrationId: 13, propertyId: 6, name: 'Cơ sở D', displayStatus: 'VISIBLE' };
  assert.equal(getApplicationStatusMeta(visible).canManageProperty, true);
  assert.equal(buildReviewSteps(visible)[2].state, 'completed');

  const rejected = { registrationId: 14, name: 'Cơ sở E', displayStatus: 'REJECTED', reasonNote: 'Giấy tờ không hợp lệ' };
  assert.equal(getApplicationStatusMeta(rejected).canEdit, true);
  assert.equal(buildReviewSteps(rejected)[2].state, 'error');
  assert.equal(extractFeedbackSummary(rejected).generalNote, 'Giấy tờ không hợp lệ');

  const inReview = { registrationId: 15, name: 'Cơ sở F', status: 'IN_REVIEW' };
  assert.equal(getApplicationStatusMeta(inReview).label, 'Đang thẩm định');
  assert.equal(buildReviewSteps(inReview)[1].state, 'current-info');
});

test('formatting and multi-application helpers handle valid and missing values safely', () => {
  assert.equal(formatApplicationCode(81), 'HS-00081');
  assert.equal(formatApplicationCode(null), null);
  assert.equal(formatApplicationCode(-1), null);
  assert.equal(formatApplicationDate(null), null);
  assert.equal(formatApplicationDate('invalid-date'), null);
  assert.ok(formatApplicationDate('2026-11-25T08:30:00Z'));

  const records = [
    { registrationId: 80, name: 'Nhà trọ A', displayStatus: 'PENDING' },
    { registrationId: 81, name: 'Nhà trọ Eco Houtel', displayStatus: 'APPROVED', propertyId: 9 },
  ];
  assert.equal(findApplicationById(records, '81')?.name, 'Nhà trọ Eco Houtel');
  assert.equal(findApplicationById(records, 999), null);

  const merged = mergeApplicationRecord(
    { registrationId: 81, name: 'Nhà trọ Eco Houtel', status: 'PENDING' },
    { registrationId: 81, name: 'Nhà trọ Eco Houtel', displayStatus: 'APPROVED', propertyId: 9, address: 'Tân Xã' }
  );
  assert.equal(merged.displayStatus, 'APPROVED');
  assert.equal(merged.address, 'Tân Xã');
  assert.equal(merged.propertyId, 9);
});
