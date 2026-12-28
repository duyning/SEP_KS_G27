/*
 * Kiểm thử đơn vị cho giao diện phân cấp dịch vụ quảng cáo (Cao cấp / Nổi bật / Cơ bản / Thường),
 * lọc danh mục/từ khóa, sắp xếp ưu tiên tại Backend và đồng bộ realtime sau thanh toán.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getEffectiveAdPriority, resolveServiceAdTier } from '../src/services/service-ad-tier.js';
import { discoverServices } from '../src/services/service-discovery.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('resolveServiceAdTier resolves GOLD, PURPLE, TEAL, and normal services purely from API metadata', () => {
  const gold = resolveServiceAdTier({
    serviceId: 48,
    isSponsored: true,
    advertisement: {
      campaignId: 101,
      packageName: 'Gói bất kỳ không cần chữ Cao cấp',
      priority: 300,
      displayStyle: 'GOLD',
      badgeLabel: 'Tài trợ · Cao cấp',
    },
  });
  assert.equal(gold.style, 'GOLD');
  assert.equal(gold.cardClass, 'sv-card--ad-gold');
  assert.equal(gold.badgeClass, 'sv-ad-badge--gold');
  assert.equal(gold.iconName, 'Crown');
  assert.equal(gold.badgeLabel, 'Tài trợ · Cao cấp');
  assert.equal(gold.priority, 300);

  const purple = resolveServiceAdTier({
    serviceId: 49,
    isSponsored: true,
    advertisement: {
      campaignId: 102,
      priority: 200,
      displayStyle: 'PURPLE',
      badgeLabel: 'Tài trợ · Nổi bật',
    },
  });
  assert.equal(purple.style, 'PURPLE');
  assert.equal(purple.cardClass, 'sv-card--ad-purple');
  assert.equal(purple.iconName, 'Star');

  const teal = resolveServiceAdTier({
    serviceId: 50,
    isSponsored: true,
    advertisement: {
      campaignId: 103,
      priority: 100,
      displayStyle: 'TEAL',
      badgeLabel: 'Tài trợ · Cơ bản',
    },
  });
  assert.equal(teal.style, 'TEAL');
  assert.equal(teal.cardClass, 'sv-card--ad-teal');
  assert.equal(teal.iconName, 'Megaphone');

  // Dịch vụ thông thường hoặc hết hạn (isSponsored: false, advertisement: null)
  assert.equal(resolveServiceAdTier({ serviceId: 51, isSponsored: false, advertisement: null }), null);
  assert.equal(getEffectiveAdPriority({ serviceId: 51, isSponsored: false, advertisement: null }), 0);
});

test('discoverServices keeps GOLD > PURPLE > TEAL > NORMAL while applying category filter and in-tier price sort', () => {
  const rows = [
    { serviceId: 1, categoryId: 8, serviceName: 'Giặt là thường giá rẻ', price: 15000, pricingType: 'FIXED', isSponsored: false, advertisement: null },
    { serviceId: 2, categoryId: 8, serviceName: 'Giặt là Cơ bản', price: 35000, pricingType: 'FIXED', isSponsored: true, advertisement: { priority: 100, displayStyle: 'TEAL' } },
    { serviceId: 3, categoryId: 8, serviceName: 'Giặt là Nổi bật', price: 45000, pricingType: 'FIXED', isSponsored: true, advertisement: { priority: 200, displayStyle: 'PURPLE' } },
    { serviceId: 4, categoryId: 8, serviceName: 'Giặt là Cao cấp', price: 80000, pricingType: 'FIXED', isSponsored: true, advertisement: { priority: 300, displayStyle: 'GOLD' } },
    { serviceId: 5, categoryId: 15, serviceName: 'Điện lạnh Cao cấp khác danh mục', price: 150000, pricingType: 'FIXED', isSponsored: true, advertisement: { priority: 300, displayStyle: 'GOLD' } },
  ];

  // Lọc danh mục Giặt là (categoryId=8) -> KHÔNG chèn quảng cáo Điện lạnh (categoryId=15)
  const laundryOnly = discoverServices(rows, { category: '8', sort: 'price-asc' });
  assert.deepEqual(laundryOnly.map(r => r.serviceId), [4, 3, 2, 1]);
});

test('ServiceCard places single tier overlay badge on image, removes duplicate body badge, and applies tier styles', () => {
  const card = readFrontend('src/components/services/ServiceCard.jsx');
  const catalog = readFrontend('src/components/ServicesCatalog.jsx');
  const css = readFrontend('src/styles/services-redesign.css');
  const adminPanel = readFrontend('src/pages/admin/AdminAdPackagesPanel.jsx');

  // Overlay badge trên ảnh với 3 icon Crown / Star / Megaphone, không còn <SponsoredBadge trong thân thẻ
  assert.match(card, /resolveServiceAdTier/);
  assert.match(card, /sv-ad-badge/);
  assert.match(card, /Crown/);
  assert.match(card, /Star/);
  assert.match(card, /Megaphone/);
  assert.doesNotMatch(card, /<SponsoredBadge/);

  // Trang Dịch vụ gọi API catalog phân trang tại Backend + chú thích ưu tiên tài trợ
  assert.match(catalog, /api\.catalog\(/);
  assert.match(catalog, /Dịch vụ được tài trợ được ưu tiên hiển thị\./);

  // CSS đủ 3 cấp độ màu theo đúng thiết kế (#F59E0B, #9333EA, #0D9488) và viền thường #E5E7EB
  assert.match(css, /\.sv-card--ad-gold[\s\S]*2px solid #f59e0b/i);
  assert.match(css, /#fffbeb/i);
  assert.match(css, /translateY\(-4px\)/);
  assert.match(css, /\.sv-card--ad-purple[\s\S]*1\.5px solid #9333ea/i);
  assert.match(css, /\.sv-card--ad-teal[\s\S]*1px solid #0d9488/i);
  assert.match(css, /border:\s*1px solid #e5e7eb/i);

  // Admin cho phép cấu hình độ ưu tiên và kiểu hiển thị thẻ của gói dịch vụ
  assert.match(adminPanel, /Độ ưu tiên hiển thị/);
  assert.match(adminPanel, /Kiểu hiển thị thẻ/);
  assert.match(adminPanel, /priorityWeight/);
  assert.match(adminPanel, /displayStyle/);
});

test('Backend enforces PAID+ACTIVE+time-window eligibility, server pagination after sorting, public catalog sync, and SQL migration', () => {
  const repo = readBackend('src/main/java/org/hlrcs/repository/AdvertisementCampaignRepository.java');
  const controller = readBackend('src/main/java/org/hlrcs/controller/PublicServiceController.java');
  const webhook = readBackend('src/main/java/org/hlrcs/service/AdvertisementPaymentWebhookService.java');
  const migration = readBackend('docs/migrations/2026-12-23-service-ad-tiers.sql');

  // Truy vấn quảng cáo hiệu lực kiểm tra trực tiếp PAID, ACTIVE, startAt <= now < endAt (không lệ thuộc scheduler)
  assert.match(repo, /c\.paymentStatus = org\.hlrcs\.entity\.enums\.AdPaymentStatus\.PAID/);
  assert.match(repo, /c\.startAt <= :now/);
  assert.match(repo, /c\.endAt > :now/);

  // Controller công khai trả isSponsored + advertisement, không lộ thông tin ngân hàng/thanh toán
  assert.match(controller, /@GetMapping\("\/catalog"\)/);
  assert.match(controller, /@JsonProperty\("isSponsored"\)/);
  assert.match(controller, /AdvertisementBadgeView advertisement/);
  assert.match(controller, /ServiceAdTierPolicy\.buildServiceComparator/);
  assert.doesNotMatch(controller, /accountNumber|bankBin|payOsLinkId|sepayTransactionId/);

  // Webhook phát realtime service.listing.updated khi quảng cáo dịch vụ được xác nhận PAID
  assert.match(webhook, /service\.listing\.updated/);

  // Migration SQL bổ sung display_style & display_style_snapshot
  assert.match(migration, /display_style/);
  assert.match(migration, /display_style_snapshot/);
});
