/*
 * Kiểm thử đơn vị cho mô hình Quảng cáo 3 cấp gói (Cơ bản / Nổi bật / Cao cấp) × Chọn số ngày linh hoạt (1–60 ngày)
 * áp dụng đồng bộ cho cả 3 loại: Nhà trọ (PROPERTY), Dịch vụ (SERVICE_POST) và Cộng đồng (COMMUNITY_POST).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  clampPackageDays,
  findActiveAdCampaign,
  computeAdQuote,
  isPerDayPackage,
  resolvePackageTierVisual,
} from '../src/services/ad-pricing.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('computeAdQuote uses the full daily rate for every duration and preserves fixed prices', () => {
  const basicSvc = {
    packageId: 1,
    billingMode: 'PER_DAY',
    minDays: 1,
    maxDays: 60,
    price: 15000,
    priorityWeight: 100,
    displayStyle: 'TEAL',
  };
  const premiumSvc = {
    packageId: 3,
    billingMode: 'PER_DAY',
    minDays: 1,
    maxDays: 60,
    price: 49000,
    priorityWeight: 300,
    displayStyle: 'GOLD',
  };

  assert.equal(isPerDayPackage(basicSvc), true);
  for (const pkg of [basicSvc, premiumSvc, { ...basicSvc, price: 15125 }]) {
    for (let days = 1; days <= 60; days++) {
      const quote = computeAdQuote(pkg, days);
      assert.equal(quote.durationDays, days);
      assert.equal(quote.finalAmount, pkg.price * days);
    }
  }
  assert.equal(computeAdQuote(basicSvc).finalAmount, 105000);
  const fixed = { billingMode: 'FIXED', price: 99000, durationDays: 7 };
  assert.equal(computeAdQuote(fixed, 30).finalAmount, 99000);

  // Giới hạn min/max 1–60 ngày
  assert.equal(clampPackageDays(basicSvc, 0), 1);
  assert.equal(clampPackageDays(basicSvc, 99), 60);

  // Nhận diện giao diện cấp gói từ displayStyle / priorityWeight (không dựa vào tên gói hay giá)
  assert.equal(resolvePackageTierVisual(basicSvc).style, 'TEAL');
  assert.equal(resolvePackageTierVisual(premiumSvc).style, 'GOLD');
  assert.equal(resolvePackageTierVisual({ priorityWeight: 200, displayStyle: 'PURPLE' }).popular, true);
});

test('Purchase modal, Admin panel, and Backend seed implement 3 tiers x 1-60 days across Property, Service, and Community', () => {
  const modal = readFrontend('src/components/ads/AdvertisementPurchaseModal.jsx');
  const adminPanel = readFrontend('src/pages/admin/AdminAdPackagesPanel.jsx');
  const init = readBackend('src/main/java/org/hlrcs/configuration/AdvertisementDataInitializer.java');
  const adService = readBackend('src/main/java/org/hlrcs/service/AdvertisementService.java');
  const migration = readBackend('docs/migrations/2026-12-23-ad-flexible-tiers.sql');

  // 9 gói cấp độ chuẩn (3 cấp × 3 loại đối tượng) với đơn giá/ngày
  for (const code of [
    'PROP_BASIC', 'PROP_FEATURED', 'PROP_PREMIUM',
    'SVC_BASIC', 'SVC_FEATURED', 'SVC_PREMIUM',
    'COMM_BASIC', 'COMM_FEATURED', 'COMM_PREMIUM',
  ]) {
    assert.ok(init.includes(`"${code}"`), `Missing seeded tier package: ${code}`);
  }
  assert.match(init, /LEGACY_FIXED_PACKAGE_CODES/);

  assert.match(adService, /AdPricingCalculator\.computeQuote/);


  // Modal mua có chọn cấp gói + chọn nhanh ngày + nhập số ngày tùy chọn 1–60
  assert.match(modal, /1\. Chọn cấp độ quảng cáo/);
  assert.match(modal, /2\. Chọn số ngày chạy quảng cáo/);
  assert.match(modal, /nhAdCustomDays/);
  assert.doesNotMatch(modal, /Ưu đãi dài ngày|nh-ad-day-disc|Giá sau ưu đãi|tối đa giảm/);
  assert.match(modal, /durationDays:/);

  // Admin cấu hình đơn giá/ngày, số ngày tối đa, độ ưu tiên và kiểu thẻ cho cả 3 loại
  assert.match(adminPanel, /Đơn giá \/ ngày/);
  assert.match(adminPanel, /Số ngày tối đa cho phép/);
  assert.match(adminPanel, /billingMode/);

  // Migration SQL bổ sung billing_mode, min_days, max_days
  assert.match(migration, /billing_mode/);
  assert.match(migration, /min_days/);
  assert.match(migration, /max_days/);
});

test('only paid ads for the exact target can be extended by the direct checkout', () => {
  const paid = { targetId: 2, targetType: 'PROPERTY', paymentStatus: 'PAID', status: 'ACTIVE', remainingSeconds: 4000 };
  const room = { ...paid, targetSubId: 4 };
  const rows = [paid, room, { ...paid, targetType: 'COMMUNITY_POST', paymentStatus: 'PENDING' }];
  assert.equal(findActiveAdCampaign(rows, 'PROPERTY', 2, 4), room);
  assert.equal(findActiveAdCampaign(rows, 'PROPERTY', 2), paid);
  assert.equal(findActiveAdCampaign(rows, 'PROPERTY', 2, 5), null);
  assert.equal(findActiveAdCampaign(rows, 'COMMUNITY_POST', 2), null);
  assert.equal(findActiveAdCampaign(rows, 'SERVICE_POST', 2), null);
});


test('Community feed prioritizes sponsored posts by tier before pagination and renders GOLD/PURPLE/TEAL card styles', () => {
  const commCard = readFrontend('src/components/CommunityFeedCard.jsx');
  const commCss = readFrontend('src/styles/community-feed.css');
  const feedSvc = readBackend('src/main/java/org/hlrcs/service/CommunityFeedService.java');
  const postResp = readBackend('src/main/java/org/hlrcs/dto/response/CommunityPostResponse.java');

  assert.match(commCard, /resolveServiceAdTier/);
  assert.match(commCard, /community-feed-card--ad-gold/);
  assert.match(commCard, /community-feed-card--ad-purple/);
  assert.match(commCard, /community-feed-card--ad-teal/);
  assert.match(commCard, /Crown/);
  assert.match(commCard, /Star/);
  assert.match(commCard, /Megaphone/);

  assert.match(commCss, /\.community-feed-card--ad-gold[\s\S]*2px solid #f59e0b/i);
  assert.match(commCss, /\.community-feed-card--ad-purple[\s\S]*1\.5px solid #9333ea/i);
  assert.match(commCss, /\.community-feed-card--ad-teal[\s\S]*1\.5px solid #0d9488/i);

  assert.match(feedSvc, /activeCommunityTiersByPostId/);
  assert.match(feedSvc, /prioritizedPublicPage/);
  assert.match(feedSvc, /Integer\.compare\(prioB, prioA\)/);
  assert.match(postResp, /@JsonProperty\("isSponsored"\)/);
  assert.match(postResp, /AdvertisementBadgeView advertisement/);
});
