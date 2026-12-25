/*
 * Kiểm thử đơn vị cho bản Redesign màn hình Admin Portal -> Quản lý quảng cáo -> Gói quảng cáo:
 *   - 9 file minh họa SVG tồn tại đúng thư mục cho 3 loại đối tượng × 3 cấp gói.
 *   - Logic phân loại theme theo displayStyle/priorityWeight (không hardcode giá/ID, có fallback).
 *   - Chuẩn hóa tên gói, thời hạn, vị trí hiển thị và thứ tự tăng dần Cơ bản -> Nổi bật -> Cao cấp.
 *   - Kiến trúc component tách biệt (AdvertisingTypeTabs, AdvertisingPackageCard)
 *     và stylesheet scoped có đầy đủ responsive breakpoints.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { filterAndSortPackages } from '../src/services/ad-packages-view.js';
import {
  formatCompactVndPrice,
  formatPackageDisplayTitle,
  formatPackageDurationRange,
  resolveAdminPackageTheme,
  resolvePlacementSummary,
} from '../src/services/ad-package-card-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('All 9 distinct vector SVG illustrations exist for Property, Service, and Community tiers', () => {
  const expectedAssets = [
    'src/assets/advertising/property/basic.svg',
    'src/assets/advertising/property/featured.svg',
    'src/assets/advertising/property/premium.svg',
    'src/assets/advertising/service/basic.svg',
    'src/assets/advertising/service/featured.svg',
    'src/assets/advertising/service/premium.svg',
    'src/assets/advertising/community/basic.svg',
    'src/assets/advertising/community/featured.svg',
    'src/assets/advertising/community/premium.svg',
  ];

  const uniqueContents = new Set();
  for (const rel of expectedAssets) {
    const abs = path.join(root, rel);
    assert.ok(fs.existsSync(abs), `Missing SVG asset: ${rel}`);
    const content = fs.readFileSync(abs, 'utf8');
    assert.match(content, /<svg\b[^>]*viewBox=/, `Invalid SVG root in ${rel}`);
    uniqueContents.add(content.trim());
  }
  assert.equal(uniqueContents.size, 9, 'All 9 SVG illustrations must be distinct');
});

test('Admin packages sort ascending by priorityWeight (Cơ bản -> Nổi bật -> Cao cấp) regardless of price', () => {
  const packages = [
    { packageId: 9, targetType: 'PROPERTY', name: 'Nhà trọ · Cao cấp', priorityWeight: 300, durationDays: 1, price: 75000 },
    { packageId: 7, targetType: 'PROPERTY', name: 'Nhà trọ · Cơ bản', priorityWeight: 100, durationDays: 1, price: 99000 },
    { packageId: 8, targetType: 'PROPERTY', name: 'Nhà trọ · Nổi bật', priorityWeight: 200, durationDays: 1, price: 45000 },
    { packageId: 10, targetType: 'SERVICE_POST', name: 'Dịch vụ · Cao cấp', priorityWeight: 300, durationDays: 1, price: 49000 },
  ];

  const sorted = filterAndSortPackages(packages, 'PROPERTY');
  assert.deepEqual(
    sorted.map(p => p.priorityWeight),
    [100, 200, 300]
  );
  assert.equal(sorted.length, 3);
});

test('Pure card helpers resolve themes, display titles, durations, and placement summaries cleanly with fallback', () => {
  // Theme driven by displayStyle & priorityWeight, never by price or packageId
  assert.equal(resolveAdminPackageTheme({ displayStyle: 'TEAL', price: 999000 }).tierKey, 'basic');
  assert.equal(resolveAdminPackageTheme({ displayStyle: 'PURPLE', price: 1000 }).tierKey, 'featured');
  assert.equal(resolveAdminPackageTheme({ displayStyle: 'GOLD', price: 1000 }).tierKey, 'premium');
  assert.equal(resolveAdminPackageTheme({ priorityWeight: 300 }).style, 'GOLD');
  assert.equal(resolveAdminPackageTheme({ priorityWeight: 200 }).style, 'PURPLE');
  assert.equal(resolveAdminPackageTheme({ priorityWeight: 100 }).style, 'TEAL');
  assert.equal(resolveAdminPackageTheme({ displayStyle: 'UNKNOWN', priorityWeight: 0 }).style, 'DEFAULT');

  // Redundant category prefix stripped while preserving custom names
  assert.equal(formatPackageDisplayTitle({ name: 'Nhà trọ · Cơ bản' }), 'Cơ bản');
  assert.equal(formatPackageDisplayTitle({ name: 'Dịch vụ · Nổi bật' }), 'Nổi bật');
  assert.equal(formatPackageDisplayTitle({ name: 'Cộng đồng · Cao cấp' }), 'Cao cấp');
  assert.equal(formatPackageDisplayTitle({ name: 'Gói Siêu Tốc Cuối Tuần' }), 'Gói Siêu Tốc Cuối Tuần');

  // Compact VND & duration range
  assert.match(formatCompactVndPrice(25000), /^25[.,]000đ$/);
  assert.equal(formatPackageDurationRange({ billingMode: 'PER_DAY', minDays: 1, maxDays: 60 }), '1–60 ngày');
  assert.equal(formatPackageDurationRange({ billingMode: 'FIXED', durationDays: 7 }), '7 ngày');

  // Placement summaries across all 3 target types × 3 tiers
  assert.equal(resolvePlacementSummary({ targetType: 'PROPERTY', displayStyle: 'TEAL' }), 'Tìm phòng, Bản đồ');
  assert.equal(resolvePlacementSummary({ targetType: 'PROPERTY', displayStyle: 'PURPLE' }), 'Trang chủ, Tìm phòng, Bản đồ');
  assert.equal(resolvePlacementSummary({ targetType: 'PROPERTY', displayStyle: 'GOLD' }), 'Đầu danh sách nhà trọ');
  assert.equal(resolvePlacementSummary({ targetType: 'SERVICE_POST', displayStyle: 'TEAL' }), 'Trang dịch vụ');
  assert.equal(resolvePlacementSummary({ targetType: 'SERVICE_POST', displayStyle: 'PURPLE' }), 'Nhóm nổi bật');
  assert.equal(resolvePlacementSummary({ targetType: 'SERVICE_POST', displayStyle: 'GOLD' }), 'Đầu danh sách');
  assert.equal(resolvePlacementSummary({ targetType: 'COMMUNITY_POST', displayStyle: 'TEAL' }), 'Bảng tin');
  assert.equal(resolvePlacementSummary({ targetType: 'COMMUNITY_POST', displayStyle: 'PURPLE' }), 'Bảng tin nổi bật');
  assert.equal(resolvePlacementSummary({ targetType: 'COMMUNITY_POST', displayStyle: 'GOLD' }), 'Đầu bảng tin');

  // Reflects disabled backend placements dynamically
  assert.equal(
    resolvePlacementSummary(
      { targetType: 'PROPERTY', displayStyle: 'TEAL' },
      [
        { code: 'SEARCH_PROPERTY', targetType: 'PROPERTY', enabled: true },
        { code: 'MAP_PROPERTY', targetType: 'PROPERTY', enabled: false },
      ]
    ),
    'Tìm phòng'
  );
});

test('ad-package-card-config imports all 9 SVG illustrations via static ES imports', () => {
  const cfgSrc = readFrontend('src/components/admin/ads/ad-package-card-config.js');
  for (const seg of [
    'property/basic.svg',
    'property/featured.svg',
    'property/premium.svg',
    'service/basic.svg',
    'service/featured.svg',
    'service/premium.svg',
    'community/basic.svg',
    'community/featured.svg',
    'community/premium.svg',
  ]) {
    assert.ok(cfgSrc.includes(seg), `Missing import for ${seg}`);
  }
});

test('Scoped stylesheet and modular components satisfy layout, accessibility, and responsive contracts', () => {
  const navCss = readFrontend('src/styles/admin-ad-packages.css');
  const cardSrc = readFrontend('src/components/admin/ads/AdvertisingPackageCard.jsx');
  const tabsSrc = readFrontend('src/components/admin/ads/AdvertisingTypeTabs.jsx');
  const portalLayout = readFrontend('src/layouts/PortalLayout.jsx');

  // Topbar keeps "Quản lý quảng cáo" across all /admin/advertisements/* routes
  assert.match(portalLayout, /startsWith\('\/admin\/advertisements'\)\s*\?\s*'Quản lý quảng cáo'/);

  // Card displays only the 3 required info rows + toggle + Chỉnh sửa button (no code/ID/moderation/description)
  assert.match(cardSrc, /Độ ưu tiên/);
  assert.match(cardSrc, /Thời hạn/);
  assert.match(cardSrc, /Vị trí hiển thị/);
  assert.match(cardSrc, /Đang bật/);
  assert.match(cardSrc, /Đang tắt/);
  assert.match(cardSrc, /Chỉnh sửa/);
  assert.match(cardSrc, /alt=""/);
  assert.match(cardSrc, /aria-hidden="true"/);

  // Segmented tabs accessibility & labels
  assert.match(tabsSrc, /role="tablist"/);
  assert.match(tabsSrc, /role="tab"/);
  assert.match(tabsSrc, /aria-selected/);

  assert.doesNotMatch(navCss, /nh-adpkg-discount/);

  // Scoped responsive CSS rules for desktop, laptop, tablet, mobile
  assert.match(navCss, /\.nh-ad-admin-nav-tab\.is-active[\s\S]*border-bottom-color:\s*#0f766e/);
  assert.match(navCss, /@media \(max-width:\s*1380px\)/);
  assert.match(navCss, /@media \(max-width:\s*1120px\)/);
  assert.match(navCss, /@media \(max-width:\s*720px\)/);
  assert.match(navCss, /translateY\(-3px\)/);
});
