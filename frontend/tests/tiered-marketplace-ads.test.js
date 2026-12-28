/*
 * Kiểm thử đơn vị toàn diện cho bản thiết kế lại giao diện phân cấp 4 mức độ quảng cáo
 * trên trang Dịch vụ (/services) và trang Cộng đồng (/community):
 *   - PREMIUM (Cao cấp: Banner Hero ngang 55/45, tối đa 1 bài ở trang 1, không trùng trong grid)
 *   - FEATURED (Nổi bật: viền tím #A855F7, nền tím lavender, badge tím gradient + Star)
 *   - BASIC (Cơ bản: viền teal #0D9488, nền trắng, badge mint + Megaphone)
 *   - NORMAL (Thường: viền xám #E2E8F0, không badge tài trợ)
 *   - Phân quyền hành động chủ sở hữu vs người xem, luân phiên Hero, và đồng bộ realtime Backend.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  getOwnerAdActionMeta,
  resolveAdPresentation,
  splitHeroAndGridItems,
} from '../src/components/advertising/AdvertisementTierConfig.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('resolveAdPresentation classifies PREMIUM, FEATURED, BASIC, and NORMAL strictly from API tier/style/priority', () => {
  const prem = resolveAdPresentation({
    id: 48,
    isSponsored: true,
    advertisement: {
      campaignId: 10,
      tier: 'PREMIUM',
      priority: 300,
      displayStyle: 'GOLD',
      badgeLabel: 'Tài trợ · Cao cấp',
      isHero: true,
    },
  });
  assert.equal(prem.isSponsored, true);
  assert.equal(prem.tier, 'PREMIUM');
  assert.equal(prem.style, 'GOLD');
  assert.equal(prem.iconName, 'Crown');
  assert.equal(prem.isHero, true);
  assert.equal(prem.cardClass, 'nh-adcard--premium');

  const feat = resolveAdPresentation({
    id: 49,
    isSponsored: true,
    advertisement: {
      campaignId: 11,
      tier: 'FEATURED',
      priority: 200,
      displayStyle: 'PURPLE',
      badgeLabel: 'Tài trợ · Nổi bật',
      isHero: true, // Gói Nổi bật KHÔNG bao giờ được làm Hero dù dữ liệu lạ gửi true
    },
  });
  assert.equal(feat.tier, 'FEATURED');
  assert.equal(feat.iconName, 'Star');
  assert.equal(feat.isHero, false);

  const basic = resolveAdPresentation({
    id: 50,
    isSponsored: true,
    advertisement: {
      campaignId: 12,
      tier: 'BASIC',
      priority: 100,
      displayStyle: 'TEAL',
      badgeLabel: 'Tài trợ · Cơ bản',
      isHero: false,
    },
  });
  assert.equal(basic.tier, 'BASIC');
  assert.equal(basic.iconName, 'Megaphone');
  assert.equal(basic.isHero, false);

  const normal = resolveAdPresentation({ id: 51, isSponsored: false, advertisement: null });
  assert.equal(normal.isSponsored, false);
  assert.equal(normal.tier, 'NORMAL');
  assert.equal(normal.badgeLabel, null);
  assert.equal(normal.isHero, false);
});

test('splitHeroAndGridItems picks at most 1 PREMIUM hero without duplication and never promotes FEATURED/BASIC', () => {
  const prem1 = { id: 1, isSponsored: true, advertisement: { tier: 'PREMIUM', priority: 300, displayStyle: 'GOLD', isHero: true } };
  const prem2 = { id: 2, isSponsored: true, advertisement: { tier: 'PREMIUM', priority: 300, displayStyle: 'GOLD', isHero: false } };
  const feat = { id: 3, isSponsored: true, advertisement: { tier: 'FEATURED', priority: 200, displayStyle: 'PURPLE', isHero: false } };
  const basic = { id: 4, isSponsored: true, advertisement: { tier: 'BASIC', priority: 100, displayStyle: 'TEAL', isHero: false } };
  const normal = { id: 5, isSponsored: false, advertisement: null };

  // Có nhiều bài Cao cấp -> chỉ 1 bài làm Hero, bài Cao cấp còn lại đứng đầu grid trước Nổi bật, không trùng lặp
  const multiPrem = splitHeroAndGridItems([prem1, prem2, feat, basic, normal], { allowHero: true });
  assert.equal(multiPrem.heroItem.id, 1);
  assert.deepEqual(multiPrem.gridItems.map(x => x.id), [2, 3, 4, 5]);
  assert.ok(!multiPrem.gridItems.some(x => x.id === multiPrem.heroItem.id));

  // Trang 2+ (allowHero = false) -> không hiển thị Hero banner lặp lại
  const page2 = splitHeroAndGridItems([prem2, feat, normal], { allowHero: false });
  assert.equal(page2.heroItem, null);
  assert.deepEqual(page2.gridItems.map(x => x.id), [2, 3, 5]);

  // Không có bài Cao cấp -> KHÔNG bao giờ nâng bài Nổi bật hay Cơ bản lên Hero
  const noPrem = splitHeroAndGridItems([feat, basic, normal], { allowHero: true });
  assert.equal(noPrem.heroItem, null);
  assert.deepEqual(noPrem.gridItems.map(x => x.id), [3, 4, 5]);

  // Không có bài quảng cáo nào -> giữ nguyên danh sách thường
  const allNormal = splitHeroAndGridItems([normal], { allowHero: true });
  assert.equal(allNormal.heroItem, null);
  assert.deepEqual(allNormal.gridItems.map(x => x.id), [5]);
});

test('owners can renew every sponsored tier alongside the existing promotion actions', () => {
  assert.deepEqual(getOwnerAdActionMeta({ isSponsored: false }), { label: 'Quảng cáo bài viết', mode: 'buy', canRenew: false });
  assert.deepEqual(
    getOwnerAdActionMeta({ isSponsored: true, advertisement: { tier: 'BASIC', priority: 100, displayStyle: 'TEAL' } }),
    { label: 'Nâng cấp quảng cáo', mode: 'upgrade', canRenew: true }
  );
  assert.deepEqual(
    getOwnerAdActionMeta({ isSponsored: true, advertisement: { tier: 'FEATURED', priority: 200, displayStyle: 'PURPLE' } }),
    { label: 'Nâng cấp quảng cáo', mode: 'upgrade', canRenew: true }
  );
  assert.deepEqual(
    getOwnerAdActionMeta({ isSponsored: true, advertisement: { tier: 'PREMIUM', priority: 300, displayStyle: 'GOLD' } }),
    { label: 'Quản lý quảng cáo', mode: 'manage', canRenew: true }
  );
});

test('Shared advertising UI, Services page, Community page, and Backend enforce exact design & realtime sync contracts', () => {
  const sharedCss = readFrontend('src/styles/advertising-tiers.css');
  const servicesCatalog = readFrontend('src/components/ServicesCatalog.jsx');
  const servicePremium = readFrontend('src/components/services/ServicePremiumCard.jsx');
  const communityProto = readFrontend('src/components/CommunityPrototype.jsx');
  const communityPremium = readFrontend('src/components/community/CommunityPremiumPost.jsx');
  const communityCard = readFrontend('src/components/community/CommunityPostCard.jsx');
  const communitySidebar = readFrontend('src/components/CommunityPrototypeSidebar.jsx');
  const communityCss = readFrontend('src/styles/community-marketplace.css');
  const svcController = readBackend('src/main/java/org/hlrcs/controller/PublicServiceController.java');
  const commFeedSvc = readBackend('src/main/java/org/hlrcs/service/CommunityFeedService.java');
  const webhookSvc = readBackend('src/main/java/org/hlrcs/service/AdvertisementPaymentWebhookService.java');
  const lifecycleJob = readBackend('src/main/java/org/hlrcs/service/AdvertisementLifecycleJob.java');

  // Shared CSS tokens: Premium Hero 55/45, Navy-Gold badge, Featured Purple, Basic Teal, reduced-motion
  assert.match(sharedCss, /grid-template-columns:\s*minmax\(0,\s*55fr\)\s*minmax\(0,\s*45fr\)/);
  assert.match(sharedCss, /border:\s*2px solid #f59e0b/i);
  assert.match(sharedCss, /background:\s*#0f172a/i);
  assert.match(sharedCss, /color:\s*#fcd34d/i);
  assert.match(sharedCss, /border:\s*1\.5px solid #a855f7/i);
  assert.match(sharedCss, /#faf5ff/i);
  assert.match(sharedCss, /border:\s*1px solid #0d9488/i);
  assert.match(sharedCss, /prefers-reduced-motion:\s*reduce/);

  // Services page uses "Dịch vụ quanh bạn", ServicePremiumCard & splitHeroAndGridItems
  assert.match(servicesCatalog, /Dịch vụ quanh bạn/);
  assert.match(servicesCatalog, /ServicePremiumCard/);
  assert.match(servicesCatalog, /splitHeroAndGridItems/);
  assert.match(servicePremium, /PremiumHeroCard/);
  assert.match(servicePremium, /Xem chi tiết/);
  assert.match(servicePremium, /Liên hệ/);

  // Community page uses "Cộng đồng Hòa Lạc", 2-col layout, CommunityPremiumPost, 3-col CommunityPostCard, sticky sidebar
  assert.match(communityProto, /Cộng đồng Hòa Lạc/);
  assert.match(communityProto, /CommunityPremiumPost/);
  assert.match(communityProto, /CommunityPostCard/);
  assert.match(communityProto, /Bài viết được tài trợ được ưu tiên hiển thị\./);
  assert.match(communityPremium, /PremiumHeroCard/);
  assert.match(communityPremium, /Xem bài viết/);
  assert.match(communityCard, /SponsoredCard/);
  assert.match(communitySidebar, /Khu vực nổi bật/);
  assert.match(communitySidebar, /Quy tắc cộng đồng/);
  assert.match(communityCss, /grid-template-columns:\s*minmax\(0,\s*1fr\)\s*310px/);
  assert.match(communityCss, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);

  // Backend sets isHero for max 1 PREMIUM item on page 1 + broadcasts realtime on payment & expiry for both Service & Community
  assert.match(svcController, /markSinglePremiumHero/);
  assert.match(svcController, /boolean isHero/);
  assert.match(commFeedSvc, /offset == 0 && i == 0 && tier != null && tier\.isPremium\(\)/);
  assert.match(webhookSvc, /community\.post\.updated/);
  assert.match(webhookSvc, /service\.listing\.updated/);
  assert.match(lifecycleJob, /community\.post\.updated/);
  assert.match(lifecycleJob, /service\.listing\.updated/);
});
