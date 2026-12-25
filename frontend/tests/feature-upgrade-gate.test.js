/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «feature-upgrade-gate» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «feature-gate-config.js», «subscription-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * feature-upgrade-gate.test.js · F00841 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildUpgradePlanUrl,
  FEATURE_GATE_CONFIGS,
  findPlansSupportingFeature,
  formatCurrentAccessBadge,
  HOST_PLAN_ROUTE,
  HOST_SUPPORT_ROUTE,
  resolveFeatureGateConfig,
} from '../src/components/subscription/feature-gate-config.js';
import {
  hasHostPlanFeature,
  hostFeatureForPath,
} from '../src/components/subscription/subscription-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('resolveFeatureGateConfig returns distinct icon, title, description, benefits, and exact featureKey for all 4 host screens', () => {
  const elec = resolveFeatureGateConfig({ path: '/host/utilities/electricity', feature: 'UTILITY_BILLING' });
  assert.equal(elec.screenKey, 'electricity');
  assert.equal(elec.featureKey, 'UTILITY_BILLING');
  assert.equal(elec.iconName, 'Zap');
  assert.equal(elec.title, 'Mở khóa quản lý điện');
  assert.equal(elec.benefits.length, 3);
  assert.deepEqual(elec.benefits.map(b => b.iconName), ['Gauge', 'Calculator', 'History']);

  // Electricity settings subroute also maps to electricity config
  assert.equal(
    resolveFeatureGateConfig({ path: '/host/utilities/electricity/settings', feature: 'UTILITY_BILLING' }).screenKey,
    'electricity'
  );

  const water = resolveFeatureGateConfig({ path: '/host/utilities/water', feature: 'UTILITY_BILLING' });
  assert.equal(water.screenKey, 'water');
  assert.equal(water.featureKey, 'UTILITY_BILLING');
  assert.equal(water.iconName, 'Droplets');
  assert.equal(water.title, 'Mở khóa quản lý nước');
  assert.equal(water.benefits.length, 3);
  assert.deepEqual(water.benefits.map(b => b.iconName), ['Droplets', 'Calculator', 'History']);

  const billing = resolveFeatureGateConfig({ path: '/host/billing', feature: 'E_INVOICE' });
  assert.equal(billing.screenKey, 'billing');
  assert.equal(billing.featureKey, 'E_INVOICE');
  assert.equal(billing.iconName, 'ReceiptText');
  assert.equal(billing.title, 'Mở khóa hóa đơn & công nợ');
  assert.equal(billing.benefits.length, 3);
  assert.deepEqual(billing.benefits.map(b => b.iconName), ['FileText', 'Wallet', 'Send']);

  const settings = resolveFeatureGateConfig({ path: '/host/billing/accounts', feature: 'E_INVOICE' });
  assert.equal(settings.screenKey, 'billingSettings');
  assert.equal(settings.featureKey, 'E_INVOICE');
  assert.equal(settings.iconName, 'Landmark');
  assert.equal(settings.title, 'Mở khóa tài khoản nhận tiền hóa đơn');
  assert.equal(settings.benefits.length, 3);
  assert.deepEqual(settings.benefits.map(b => b.iconName), ['Landmark', 'QrCode', 'Settings']);
  // Payment settings copy must NEVER conflate landlord payout setup with payOS plan purchase
  assert.doesNotMatch(settings.description + settings.benefits.map(b => b.description).join(' '), /payOS/i);

  // Route entitlement mapping preserves exact backend feature keys
  assert.equal(hostFeatureForPath('/host/utilities/electricity'), 'UTILITY_BILLING');
  assert.equal(hostFeatureForPath('/host/utilities/water'), 'UTILITY_BILLING');
  assert.equal(hostFeatureForPath('/host/billing'), 'E_INVOICE');
  assert.equal(hostFeatureForPath('/host/billing/accounts'), 'E_INVOICE');
  assert.equal(hostFeatureForPath('/host/billing/settings'), undefined);
  assert.equal(hostFeatureForPath('/host/room-sheet'), 'SHEET_SYNC');
  assert.equal(hostFeatureForPath('/host/rooms'), undefined);
});

test('formatCurrentAccessBadge accurately distinguishes FREE, LEGACY, active PAID, expired PAID, and null access without hardcoding Free', () => {
  const now = Date.parse('2026-12-08T10:00:00Z');

  assert.equal(formatCurrentAccessBadge(null, now), null);

  const free = formatCurrentAccessBadge({ name: 'Free', type: 'FREE', expiresAt: null, features: [] }, now);
  assert.equal(free.prefix, 'Gói hiện tại');
  assert.equal(free.name, 'Free');
  assert.equal(free.kind, 'FREE');
  assert.equal(free.expired, false);

  const legacy = formatCurrentAccessBadge(
    { name: 'Quyền chuyển tiếp', type: 'LEGACY', expiresAt: '2026-12-31T00:00:00Z', features: ['UTILITY_BILLING'] },
    now
  );
  assert.equal(legacy.prefix, 'Quyền hiện tại');
  assert.equal(legacy.name, 'Quyền chuyển tiếp');
  assert.equal(legacy.kind, 'LEGACY');
  assert.equal(legacy.expired, false);

  const activePaid = formatCurrentAccessBadge(
    { name: 'Plus', type: 'PAID', expiresAt: '2027-01-01T00:00:00Z', features: ['UTILITY_BILLING', 'E_INVOICE'] },
    now
  );
  assert.equal(activePaid.prefix, 'Gói hiện tại');
  assert.equal(activePaid.name, 'Plus');
  assert.equal(activePaid.suffix, null);
  assert.equal(activePaid.expired, false);

  const expiredPaid = formatCurrentAccessBadge(
    { name: 'Plus', type: 'PAID', expiresAt: '2026-12-01T00:00:00Z', features: ['UTILITY_BILLING', 'E_INVOICE'] },
    now
  );
  assert.equal(expiredPaid.name, 'Plus');
  assert.equal(expiredPaid.suffix, 'Đã hết hạn');
  assert.equal(expiredPaid.expired, true);

  // Entitlement helper denies expired paid access and grants active paid / legacy / admin
  assert.equal(hasHostPlanFeature({ type: 'PAID', expiresAt: '2026-12-01T00:00:00Z', features: ['E_INVOICE'] }, 'E_INVOICE', now), false);
  assert.equal(hasHostPlanFeature({ type: 'PAID', expiresAt: '2027-01-01T00:00:00Z', features: ['E_INVOICE'] }, 'E_INVOICE', now), true);
  assert.equal(hasHostPlanFeature({ type: 'LEGACY', expiresAt: null, features: ['UTILITY_BILLING'] }, 'UTILITY_BILLING', now), true);
  assert.equal(hasHostPlanFeature({ type: 'ADMIN', expiresAt: null, features: ['E_INVOICE'] }, 'E_INVOICE', now), true);
});

test('buildUpgradePlanUrl and findPlansSupportingFeature dynamically highlight only compatible active paid plans', () => {
  assert.equal(buildUpgradePlanUrl('UTILITY_BILLING', 'electricity'), `${HOST_PLAN_ROUTE}?unlock=UTILITY_BILLING&from=electricity`);
  assert.equal(buildUpgradePlanUrl('E_INVOICE', 'billingSettings'), `${HOST_PLAN_ROUTE}?unlock=E_INVOICE&from=billingSettings`);
  assert.equal(buildUpgradePlanUrl('UNKNOWN_KEY', 'invalid'), HOST_PLAN_ROUTE);
  assert.equal(HOST_SUPPORT_ROUTE, '/host/support');

  const catalog = [
    { id: 1, code: 'FREE_DEFAULT', name: 'Free', type: 'FREE', active: true, utilityBilling: false, einvoice: false, sheetSync: false, roomDeposit: false },
    { id: 3, name: 'Plus', type: 'PAID', active: true, price: 2000, utilityBilling: true, einvoice: true, sheetSync: false, roomDeposit: false },
    { id: 4, name: 'Pro', type: 'PAID', active: true, price: 5000, utilityBilling: true, einvoice: true, sheetSync: true, roomDeposit: true },
    { id: 5, name: 'Ngừng bán', type: 'PAID', active: false, price: 3000, utilityBilling: true, einvoice: true, sheetSync: true, roomDeposit: true },
  ];

  assert.deepEqual(findPlansSupportingFeature(catalog, 'UTILITY_BILLING').map(p => p.id), [3, 4]);
  assert.deepEqual(findPlansSupportingFeature(catalog, 'E_INVOICE').map(p => p.id), [3, 4]);
  assert.deepEqual(findPlansSupportingFeature(catalog, 'SHEET_SYNC').map(p => p.id), [4]);
  assert.deepEqual(findPlansSupportingFeature([catalog[0]], 'E_INVOICE'), []);
  assert.deepEqual(findPlansSupportingFeature(catalog, 'UNKNOWN'), []);
});

test('FeatureUpgradeGate, HostPlans, and CSS satisfy layout, entitlement separation, accessibility, and zero-hardcoding contracts', () => {
  const gate = read('src/components/subscription/FeatureUpgradeGate.jsx');
  const hostPlans = read('src/components/HostPlans.jsx');
  const card = read('src/components/subscription/SubscriptionPlanCard.jsx');
  const css = read('src/styles/feature-upgrade-gate.css');
  const hostNav = read('src/routing/host-navigation.js');
  const hostSidebar = read('src/components/layout/HostSidebar.jsx');

  // Shared FeatureUpgradeGate sections & accessible semantics
  assert.match(gate, /Tính năng nâng cao/);
  assert.match(gate, /Gói sử dụng hiện tại của bạn chưa bao gồm tính năng này\./);
  assert.match(gate, /Bạn có thể làm gì với tính năng này\?/);
  assert.match(gate, /Nâng cấp trải nghiệm quản lý/);
  assert.match(gate, /Xem gói và nâng cấp/);
  assert.match(gate, /Cần hỗ trợ\?/);
  assert.match(gate, /Liên hệ NestHub/);
  assert.match(gate, /aria-hidden="true"/);
  assert.match(gate, /export function FeatureGateSkeleton/);
  assert.match(gate, /export function FeatureGateError/);

  // Never hardcodes Plus badge, fake prices, or external illustration URLs
  assert.doesNotMatch(gate, /\bPlus\b/);
  assert.doesNotMatch(gate, /<img\s/i);
  assert.doesNotMatch(gate, /https?:\/\/(?!www\.w3\.org\/2000\/svg)/i);

  // HostFeatureGate preserves loading / error / authorized / locked separation without calling payment APIs
  assert.match(hostPlans, /if \(plan\.loading\) return <FeatureGateSkeleton \/>/);
  assert.match(hostPlans, /if \(plan\.error\) return <FeatureGateError/);
  assert.match(hostPlans, /if \(plan\.has\(feature\)\) return children/);
  assert.match(hostPlans, /<FeatureUpgradeGate/);
  assert.match(hostPlans, /highlightedFeatureLabel/);
  assert.match(hostPlans, /Chưa có gói đang cung cấp nào hỗ trợ/);

  // SubscriptionPlanCard renders dynamic highlight badge
  assert.match(card, /is-recommended-unlock/);
  assert.match(card, /Hỗ trợ \{highlightedFeatureLabel\}/);

  // Sidebar keeps all 4 menus accessible with optional lock indicator
  assert.match(hostNav, /\/host\/utilities\/electricity/);
  assert.match(hostNav, /\/host\/utilities\/water/);
  assert.match(hostNav, /\/host\/billing/);
  assert.match(hostNav, /\/host\/billing\/settings/);
  assert.match(hostSidebar, /hsb-lock-chip/);

  // Responsive max-width, 3 -> 2 -> 1 grid, reduced motion, no fixed viewport height trap
  assert.match(css, /max-width:\s*1000px/);
  assert.match(css, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*1fr/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.doesNotMatch(css, /height:\s*100vh/);

  // Sanity check every configured screen has 3 benefits
  for (const key of ['electricity', 'water', 'billing', 'billingSettings']) {
    assert.equal(FEATURE_GATE_CONFIGS[key].benefits.length, 3);
  }
});
