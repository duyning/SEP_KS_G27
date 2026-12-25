/*
 * Module Gói chủ trọ và quản trị · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «subscription-helpers.js», «room-types.js».
 * Điểm đọc đầu tiên gồm «read», «mkFile».
 * host-subscription.test.js · F00855 · docs/modules/M07.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildPlanQuotas,
  extractPlanFeatures,
  formatPlanCycle,
  formatVndPrice,
  hasHostPlanFeature,
  hostFeatureForPath,
  isFreePlan,
  isPlanCurrentForAccess,
  remainingHostQuota,
  resolveAccessSummary,
  shouldShowConsultationCard,
} from '../src/components/subscription/subscription-helpers.js';
import { validateRoomPhotos } from '../src/services/room-types.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('creation quota uses account-wide usage and never gives a negative number of slots', () => {
  const access = { maxProperties: 1, maxRooms: 20, usage: { properties: 1, rooms: 19 } };
  assert.equal(remainingHostQuota(access, 'properties'), 0);
  assert.equal(remainingHostQuota(access, 'rooms'), 1);
  assert.equal(remainingHostQuota({ ...access, usage: { rooms: 24 } }, 'rooms'), 0);
  assert.equal(remainingHostQuota({ ...access, maxRooms: null }, 'rooms'), null);
  assert.equal(remainingHostQuota({ maxRooms: 20 }, 'rooms'), null);
});

const freePlan = {
  id: 1,
  code: 'FREE_DEFAULT',
  name: 'Free',
  type: 'FREE',
  price: 0,
  durationDays: 0,
  active: true,
  maxProperties: 1,
  maxRooms: 20,
  maxImages: 5,
  sheetSync: false,
  utilityBilling: false,
  eInvoice: false,
  roomDeposit: false,
};

const paidPlan = {
  id: 2,
  code: null,
  name: 'Gói Vận Hành 30 ngày',
  type: 'PAID',
  price: 199000,
  durationDays: 30,
  active: true,
  maxProperties: null,
  maxRooms: 100,
  maxImages: 10,
  sheetSync: true,
  utilityBilling: true,
  einvoice: true,
  roomDeposit: false,
};

test('distinguishes LEGACY transition access, FREE default plan, PAID active plan, and ADMIN access', () => {
  const freeAccess = { planId: 1, name: 'Free', type: 'FREE', expiresAt: null, features: [] };
  const legacyAccess = {
    planId: null,
    name: 'Quyền chuyển tiếp',
    type: 'LEGACY',
    expiresAt: '2026-12-31T00:00:00Z',
    features: ['SHEET_SYNC', 'UTILITY_BILLING', 'E_INVOICE'],
    description: 'Giữ quyền hóa đơn, điện nước và đồng bộ Google Sheets cho chủ trọ hiện tại.',
  };
  const paidAccess = {
    planId: 2,
    name: 'Gói Vận Hành 30 ngày',
    type: 'PAID',
    startsAt: '2026-12-01T00:00:00Z',
    expiresAt: '2026-12-31T00:00:00Z',
    features: ['SHEET_SYNC', 'UTILITY_BILLING', 'E_INVOICE'],
  };
  const adminAccess = {
    planId: null,
    name: 'Quản trị hệ thống',
    type: 'ADMIN',
    expiresAt: null,
    features: ['SHEET_SYNC', 'UTILITY_BILLING', 'E_INVOICE', 'ROOM_DEPOSIT'],
  };

  // Legacy and Admin MUST NOT be conflated with Free default
  assert.equal(isPlanCurrentForAccess(freePlan, freeAccess), true);
  assert.equal(isPlanCurrentForAccess(freePlan, legacyAccess), false);
  assert.equal(isPlanCurrentForAccess(freePlan, adminAccess), false);
  assert.equal(isPlanCurrentForAccess(freePlan, paidAccess), false);
  assert.equal(isPlanCurrentForAccess(paidPlan, paidAccess), true);

  const now = Date.parse('2026-12-10T00:00:00Z');
  assert.equal(hasHostPlanFeature(freeAccess, 'SHEET_SYNC', now), false);
  assert.equal(hasHostPlanFeature(legacyAccess, 'UTILITY_BILLING', now), true);
  assert.equal(hasHostPlanFeature(legacyAccess, 'ROOM_DEPOSIT', now), false);
  assert.equal(hasHostPlanFeature({ ...paidAccess, features: ['E_INVOICE'] }, 'UTILITY_BILLING', now), false);
  assert.equal(hasHostPlanFeature({ ...paidAccess, features: ['E_INVOICE'] }, 'E_INVOICE', now), true);
  assert.equal(hasHostPlanFeature(paidAccess, 'E_INVOICE', Date.parse(paidAccess.expiresAt)), false);
  assert.equal(hasHostPlanFeature(adminAccess, 'ROOM_DEPOSIT', now), true);
  const legacySummary = resolveAccessSummary(legacyAccess, now);
  assert.equal(legacySummary.kind, 'LEGACY');
  assert.equal(legacySummary.badgeLabel, 'Quyền chuyển tiếp');
  assert.equal(legacySummary.remainingDays, 21);

  const paidSummary = resolveAccessSummary(paidAccess, now);
  assert.equal(paidSummary.kind, 'PAID');
  assert.equal(paidSummary.statusLabel, 'Đang hoạt động');
  assert.equal(paidSummary.remainingDays, 21);

  const expiredPaidSummary = resolveAccessSummary(paidAccess, Date.parse('2027-01-05T00:00:00Z'));
  assert.equal(expiredPaidSummary.expired, true);
  assert.equal(expiredPaidSummary.statusLabel, 'Đã hết hạn');

  const freeSummary = resolveAccessSummary(freeAccess, now);
  assert.equal(freeSummary.kind, 'FREE');
  assert.equal(freeSummary.durationText, 'Không thời hạn');
});

test('advanced host routes match only their feature and its subroutes', () => {
  assert.equal(hostFeatureForPath('/host/room-sheet'), 'SHEET_SYNC');
  assert.equal(hostFeatureForPath('/host/utilities/water/settings'), 'UTILITY_BILLING');
  assert.equal(hostFeatureForPath('/host/billing/accounts'), 'E_INVOICE');
  assert.equal(hostFeatureForPath('/host/billing/settings'), undefined);
  assert.equal(hostFeatureForPath('/host/billing-other'), undefined);
  assert.equal(hostFeatureForPath('/host/rooms'), undefined);
});

test('extractPlanFeatures handles both einvoice and eInvoice fields, quotas, and vi-VN pricing', () => {
  assert.deepEqual(extractPlanFeatures(freePlan), []);
  assert.deepEqual(extractPlanFeatures(paidPlan), ['SHEET_SYNC', 'UTILITY_BILLING', 'E_INVOICE']);
  assert.deepEqual(extractPlanFeatures({ ...freePlan, eInvoice: true, roomDeposit: true }), ['E_INVOICE', 'ROOM_DEPOSIT']);

  assert.equal(formatVndPrice(0), '0');
  assert.equal(formatVndPrice(199000), '199.000');
  assert.equal(formatPlanCycle(freePlan), 'Miễn phí · Không thời hạn');
  assert.equal(formatPlanCycle(paidPlan), '/ 30 ngày');
  assert.equal(isFreePlan(freePlan), true);
  assert.equal(isFreePlan(paidPlan), false);

  const quotas = buildPlanQuotas(paidPlan);
  assert.equal(quotas.length, 3);
  assert.equal(quotas[0].value, 'Không giới hạn');
  assert.equal(quotas[0].unlimited, true);
  assert.equal(quotas[1].value, '100');
  assert.equal(quotas[2].value, '10');
});

test('shouldShowConsultationCard shows only when a single Free plan is available', () => {
  assert.equal(shouldShowConsultationCard([freePlan]), true);
  assert.equal(shouldShowConsultationCard([freePlan, paidPlan]), false);
  assert.equal(shouldShowConsultationCard([paidPlan]), false);
  assert.equal(shouldShowConsultationCard([]), false);
});

test('Host Subscription components and CSS preserve required business copy, exports, and responsive contracts', () => {
  const hostPlans = read('src/components/HostPlans.jsx');
  const notice = read('src/components/subscription/SubscriptionInfoNotice.jsx');
  const consult = read('src/components/subscription/UpgradeConsultationCard.jsx');
  const features = read('src/components/subscription/PlanFeatureList.jsx');
  const css = read('src/styles/host-subscription.css');

  // Preserve all existing exports used by PortalLayout, PortalScreens, RoomDepositTools, AdminHostPlansPage
  assert.match(hostPlans, /export const featureNames/);
  assert.match(hostPlans, /export const planApi/);
  assert.match(hostPlans, /export function HostPlanProvider/);
  assert.match(hostPlans, /export const useHostPlan/);
  assert.match(hostPlans, /export function HostFeatureGate/);
  assert.match(hostPlans, /export function HostPlanRouteGate/);
  assert.match(hostPlans, /export function HostPlanPage/);

  // Required copy & no fabricated paid tiers
  assert.match(hostPlans, /Các gói dịch vụ/);
  assert.match(notice, /Các gói được quản trị viên cấp sau khi trao đổi với chủ trọ\. Không tự động phát sinh thanh toán khi chọn gói\./);
  assert.match(consult, /Mở rộng tiện ích/);
  assert.match(consult, /Liên hệ nâng cấp/);
  assert.doesNotMatch(consult, /\b(Pro|Premium|Enterprise)\b/);
  assert.match(features, /Có hỗ trợ/);
  assert.match(features, /Chưa gồm/);

  // Responsive 3/2/1 grid and single-card cap
  assert.match(css, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.hs-plans-grid--single[\s\S]*max-width:\s*460px/);
});

test('validateRoomPhotos enforces plan maxImages while preserving existing images on downgrade', () => {
  /*
   * Xử lý «mkFile» trong phạm vi chủ trọ.
   * Nhận «i» từ bên gọi.
   */
  const mkFile = i => ({ name: `p${i}.jpg`, type: 'image/jpeg', size: 1024 });
  assert.equal(validateRoomPhotos([mkFile(1), mkFile(2), mkFile(3), mkFile(4), mkFile(5)], [], { maxImages: 5 }), '');
  assert.match(
    validateRoomPhotos([mkFile(1), mkFile(2), mkFile(3), mkFile(4), mkFile(5), mkFile(6)], [], { maxImages: 5 }),
    /Gói hiện tại cho phép tối đa 5 ảnh/
  );
  // Downgrade case: had 8 existing photos, now on Free (5) -> keeping/replacing <= 8 is allowed, increasing to 9 is blocked
  const retained7 = Array.from({ length: 7 }, (_, i) => ({ imageId: i + 1 }));
  assert.equal(validateRoomPhotos([mkFile(1)], retained7, { maxImages: 5, existingCount: 8 }), '');
  assert.match(
    validateRoomPhotos([mkFile(1), mkFile(2)], retained7, { maxImages: 5, existingCount: 8 }),
    /Gói hiện tại cho phép tối đa 5 ảnh/
  );
});
