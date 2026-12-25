import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('Advertisement formatting and metadata helpers work accurately', async () => {
  const {
    AD_TARGET_TYPE_LABELS,
    AD_STATUS_META,
    AD_PAYMENT_STATUS_META,
    formatAdMoney,
    formatRemainingDuration,
  } = await import('../src/services/advertisements.js');

  assert.deepEqual(Object.keys(AD_TARGET_TYPE_LABELS), [
    'PROPERTY',
    'SERVICE_POST',
    'COMMUNITY_POST',
  ]);
  for (const status of [
    'DRAFT',
    'REJECTED',
    'PENDING_PAYMENT',
    'ACTIVE',
    'PAUSED',
    'EXPIRED',
    'CANCELLED',
    'SUSPENDED',
  ]) {
    assert.ok(AD_STATUS_META[status], `Missing lifecycle status meta: ${status}`);
  }
  assert.ok(AD_PAYMENT_STATUS_META.PAID);
  assert.ok(AD_PAYMENT_STATUS_META.PARTIALLY_PAID);
  assert.ok(AD_PAYMENT_STATUS_META.OVERPAID);
  assert.ok(AD_PAYMENT_STATUS_META.REFUND_REQUESTED);

  assert.match(formatAdMoney(129000), /129[.,]000đ/);
  assert.equal(formatRemainingDuration(0), 'Đã hết hạn');
  assert.equal(formatRemainingDuration(90000), 'Còn 1 ngày 1 giờ');
});

test('Advertisement frontend routes and role guards match Host, Member, Staff, and Admin permissions', async () => {
  const { screens, canAccess } = await import('../src/routing/screens.js');

  const requiredRoutes = [
    ['/host/advertisements', 'host'],
    ['/my-advertisements', 'member'],
    ['/admin/advertisements', 'admin'],
    ['/admin/advertisements/packages', 'admin'],
    ['/admin/advertisements/campaigns', 'admin'],
    ['/admin/advertisements/placements', 'admin'],
    ['/admin/advertisements/transactions', 'admin'],
  ];

  for (const [routePath, expectedPortal] of requiredRoutes) {
    const found = screens.find(s => s.path === routePath);
    assert.ok(found, `Missing route: ${routePath}`);
    assert.equal(found.portal, expectedPortal, `Wrong portal for ${routePath}`);
  }

  assert.ok(!screens.some(s => s.path === '/staff/ad-moderation'));
  // No duplicate route paths across entire screen registry
  assert.equal(new Set(screens.map(s => s.path)).size, screens.length);

  // Strict role enforcement
  assert.equal(canAccess('admin', { role: 'STAFF' }), false);
  assert.equal(canAccess('admin', { role: 'ROOM_HOST' }), false);
  assert.equal(canAccess('admin', { role: 'ADMIN' }), true);
  assert.equal(canAccess('staff', { role: 'STAFF' }), true);
  assert.equal(canAccess('staff', { role: 'ROOM_HOST' }), false);
  assert.equal(canAccess('host', { role: 'ROOM_HOST' }), true);
  assert.equal(canAccess('host', { role: 'USER' }), false);
});

test('Advertisement UI components satisfy SponsoredBadge, IntersectionObserver impression, purchase modal, and boost trigger contracts', () => {
  const sponsored = readFrontend('src/components/ads/SponsoredBadge.jsx');
  const modal = readFrontend('src/components/ads/AdvertisementPurchaseModal.jsx');
  const hostProp = readFrontend('src/pages/host/HostPropertyPage.jsx');
  const svcCard = readFrontend('src/components/services/ServiceCard.jsx');
  const svcDetail = readFrontend('src/components/services/ServiceDetailView.jsx');
  const svcMgmt = readFrontend('src/components/ServiceManagement.jsx');
  const commCard = readFrontend('src/components/CommunityFeedCard.jsx');
  const commFooter = readFrontend('src/components/CommunityPostFooter.jsx');
  const searchCard = readFrontend('src/components/SearchPrototypeCard.jsx');
  const adminPage = readFrontend('src/pages/admin/AdminAdvertisementsPage.jsx');

  // Viewport impression via IntersectionObserver (never raw fetch counting)
  assert.match(sponsored, /IntersectionObserver/);
  assert.match(sponsored, /intersectionRatio >= 0\.5/);
  assert.match(sponsored, /Được tài trợ/);

  // Purchase modal fetches prices dynamically via API, uses React Portal, shows SePay VietQR & ADS code
  assert.match(modal, /createPortal/);
  assert.match(modal, /listPackages/);
  assert.match(modal, /nh-ad-modal-footer/);
  assert.match(modal, /SePay|payOS/);

  // Boost / Promote triggers & Sponsored badges across all 3 targets
  assert.match(hostProp, /PropertyAdvertisingCheckoutModal|AdvertisementPurchaseModal/);
  assert.match(hostProp, /Quảng cáo/);
  assert.match(svcCard, /SponsoredBadge/);
  assert.match(svcCard, /useAdImpression/);
  assert.doesNotMatch(svcDetail, /AdvertisementPurchaseModal/);
  assert.match(svcMgmt, /Quảng cáo dịch vụ/);
  assert.match(svcMgmt, /SERVICE_POST/);
  assert.match(commCard, /SponsoredBadge/);
  assert.match(commCard, /useAdImpression/);
  assert.match(commFooter, /Quảng cáo bài viết/);
  assert.match(commFooter, /COMMUNITY_POST/);
  assert.match(searchCard, /SponsoredBadge/);
  assert.match(searchCard, /useAdImpression/);

  assert.match(modal, /advertisementApi\.startCheckout/);
  assert.doesNotMatch(modal, /requiresModeration|PENDING_REVIEW/);

  // Admin portal manages overview, packages, campaigns, placements, transactions
  assert.match(adminPage, /adminOverview/);
  assert.match(adminPage, /adminPackages/);
  assert.match(adminPage, /adminPlacements/);
  assert.match(adminPage, /adminTransactions/);
  assert.match(adminPage, /AdminAdPackagesPanel/);
  assert.match(adminPage, /nh-ad-admin-nav/);
  assert.doesNotMatch(adminPage, /Quản lý quảng cáo NestHub/);
  assert.doesNotMatch(adminPage, /Điều phối bảng giá gói quảng cáo động/);
});

test('Redesigned AdminAdPackagesPanel separates 3 categories, uses segmented tabs + 3-column visual cards, toggle switch, and hides package codes & moderation columns', async () => {
  const {
    AD_PACKAGE_CATEGORY_META,
    filterAndSortPackages,
    computeCategoryPackageStats,
  } = await import('../src/services/ad-packages-view.js');
  const panelSrc = readFrontend('src/pages/admin/AdminAdPackagesPanel.jsx');
  const tabsSrc = readFrontend('src/components/admin/ads/AdvertisingTypeTabs.jsx');
  const cardSrc = readFrontend('src/components/admin/ads/AdvertisingPackageCard.jsx');
  const css = readFrontend('src/styles/admin-ad-packages.css');
  const adService = readBackend('src/main/java/org/hlrcs/service/AdvertisementService.java');

  // 3 category segments mapped to backend enums
  assert.deepEqual(
    AD_PACKAGE_CATEGORY_META.map(c => [c.targetType, c.label]),
    [
      ['PROPERTY', 'Nhà trọ / Phòng trọ'],
      ['SERVICE_POST', 'Bài viết dịch vụ'],
      ['COMMUNITY_POST', 'Bài viết cộng đồng'],
    ]
  );

  const sample = [
    { packageId: 1, targetType: 'PROPERTY', durationDays: 7, price: 129000, active: true },
    { packageId: 2, targetType: 'PROPERTY', durationDays: 1, price: 29000, active: false },
    { packageId: 3, targetType: 'SERVICE_POST', durationDays: 3, price: 49000, active: true },
    { packageId: 4, targetType: 'COMMUNITY_POST', durationDays: 1, price: 9000, active: true },
  ];

  // Filters strictly by selected type & sorts ascending by priorityWeight -> durationDays
  const propSorted = filterAndSortPackages(sample, 'PROPERTY');
  assert.deepEqual(propSorted.map(p => p.durationDays), [1, 7]);
  assert.equal(filterAndSortPackages(sample, 'SERVICE_POST').length, 1);
  assert.equal(filterAndSortPackages(sample, 'COMMUNITY_POST').length, 1);

  // Category segment counts
  const stats = computeCategoryPackageStats(sample);
  assert.deepEqual(stats.PROPERTY, { total: 2, active: 1 });
  assert.deepEqual(stats.SERVICE_POST, { total: 1, active: 1 });
  assert.deepEqual(stats.COMMUNITY_POST, { total: 1, active: 1 });

  // UI contracts: default PROPERTY, segmented control, visual cards, toggle switch, no table/code/moderation
  assert.match(panelSrc, /useState\('PROPERTY'\)/);
  assert.match(panelSrc, /AdvertisingTypeTabs/);
  assert.match(panelSrc, /AdvertisingPackageCard/);
  assert.doesNotMatch(panelSrc, /AdvertisingDiscountPolicy|Ưu đãi theo thời hạn/);
  assert.doesNotMatch(panelSrc, /<table\b/);
  assert.match(tabsSrc, /House/);
  assert.match(tabsSrc, /BriefcaseBusiness/);
  assert.match(tabsSrc, /UsersRound/);
  assert.match(cardSrc, /role="switch"/);
  assert.match(cardSrc, /Chỉnh sửa/);
  assert.match(panelSrc, /Chưa có gói quảng cáo nào/);
  assert.match(panelSrc, /Thêm gói đầu tiên/);
  assert.match(panelSrc, /Thử lại/);
  assert.match(panelSrc, /Thay đổi giá chỉ áp dụng cho đơn hàng mới, không ảnh hưởng đến chiến dịch đã[\s\S]*thanh toán\./);
  const panelCodeWithoutComments = (panelSrc + '\n' + cardSrc).replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(panelCodeWithoutComments, /Mã gói|Loại đối tượng|Qua Staff duyệt|Thanh toán ngay|Hình thức kiểm duyệt/);

  // Backend auto-generates unique package code & keeps targetType immutable on update
  assert.match(adService, /generateUniquePackageCode/);
  assert.match(adService, /Không thể thay đổi loại đối tượng của gói quảng cáo đã tồn tại/);

  // CSS tokens for active segmented control (#0f766e), 3-col grid & 46x26px toggle switch (#0d9488)
  assert.match(css, /\.nh-adpkg-seg-item\.is-active[\s\S]*#0f766e/);
  assert.match(css, /\.nh-adpkg-grid[\s\S]*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.nh-adpkg-switch[\s\S]*width:\s*46px[\s\S]*height:\s*26px/);
  assert.match(css, /\.nh-adpkg-switch\.is-on[\s\S]*#0d9488/);
});

test('Backend Advertisement services enforce 9 tiered daily-rate packages, ADS prefix, idempotent SePay webhook, state machine, and SQL migration', () => {
  const init = readBackend('src/main/java/org/hlrcs/configuration/AdvertisementDataInitializer.java');
  const webhook = readBackend('src/main/java/org/hlrcs/service/AdvertisementPaymentWebhookService.java');
  const adService = readBackend('src/main/java/org/hlrcs/service/AdvertisementService.java');
  const scheduler = readBackend('src/main/java/org/hlrcs/service/AdvertisementLifecycleJob.java');
  const migration = readBackend('docs/migrations/2026-12-22-advertisement-module.sql');

  // Exact seeded initial daily rates for Property (25k/45k/75k), Service (15k/29k/49k), Community (9k/19k/35k)
  for (const price of ['25000', '45000', '75000', '15000', '29000', '49000', '9000', '19000', '35000']) {
    assert.ok(init.includes(price), `Missing default tier daily price: ${price}`);
  }

  // Webhook security: constant-time secret check, ADS prefix, idempotency, underpaid/overpaid handling
  assert.match(webhook, /MessageDigest\.isEqual/);
  assert.match(webhook, /ADS\[A-Z0-9\]/);
  assert.match(webhook, /findBySepayTransactionId/);
  assert.match(webhook, /PARTIALLY_PAID/);
  assert.match(webhook, /OVERPAID/);

  // State transition map & IDOR ownership checks
  assert.match(adService, /ALLOWED_TRANSITIONS/);
  const checkout = readBackend('src/main/java/org/hlrcs/entity/AdCheckout.java');
  assert.match(checkout, /PaymentPurpose\.ADVERTISEMENT/);
  assert.match(adService, /validateOwnershipAndEligibility/);

  // Scheduler handles expiry & non-duplicate notifications
  assert.match(scheduler, /@Scheduled/);
  assert.match(scheduler, /AD_EXPIRED/);
  assert.match(scheduler, /AD_EXPIRING_SOON/);

  // Additive SQL migration includes all 8 tables
  for (const tbl of [
    'advertisement_packages',
    'advertisement_placements',
    'advertisement_campaigns',
    'advertisement_orders',
    'advertisement_events',
    'advertisement_daily_stats',
    'advertisement_audit_logs',
    'advertisement_platform_settings',
  ]) {
    assert.ok(migration.includes(`CREATE TABLE IF NOT EXISTS ${tbl}`), `Missing table in migration: ${tbl}`);
  }
});
