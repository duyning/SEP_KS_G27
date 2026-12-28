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

test('Shared ad presentation & Home roomType/sorting helpers obey 4-tier hierarchy and room-type targeting', async () => {
  const { resolveAdPresentation, splitHeroAndGridItems } = await import(
    '../src/components/advertising/AdvertisementTierConfig.js'
  );
  const { homeRoomType, sortHomeProperties } = await import('../src/services/public-properties.js');

  const premHero = {
    propertyId: 1,
    minPrice: 3_500_000,
    isSponsored: true,
    advertisement: {
      campaignId: 501,
      tier: 'PREMIUM',
      priority: 300,
      displayStyle: 'GOLD',
      badgeLabel: 'Tài trợ · Cao cấp',
      isHero: true,
      targetType: 'ROOM_TYPE',
      targetRoomTypeId: 102,
    },
    roomTypes: [
      { roomTypeId: 101, name: 'Thường', price: 1_800_000, area: 20, vacantRooms: 2 },
      { roomTypeId: 102, name: 'Studio ban công', price: 2_200_000, area: 25, vacantRooms: 1 },
    ],
  };
  const premSecond = {
    propertyId: 2,
    minPrice: 2_000_000,
    isSponsored: true,
    advertisement: {
      campaignId: 502,
      tier: 'PREMIUM',
      priority: 300,
      displayStyle: 'GOLD',
      badgeLabel: 'Tài trợ · Cao cấp',
      isHero: false,
      targetType: 'PROPERTY',
    },
    roomTypes: [{ roomTypeId: 201, name: 'Studio', price: 2_000_000, area: 24, vacantRooms: 1 }],
  };
  const featured = {
    propertyId: 3,
    minPrice: 1_950_000,
    isSponsored: true,
    advertisement: {
      campaignId: 503,
      tier: 'FEATURED',
      priority: 200,
      displayStyle: 'PURPLE',
      badgeLabel: 'Tài trợ · Nổi bật',
      isHero: false,
    },
    roomTypes: [{ roomTypeId: 301, name: 'Gác lửng', price: 1_950_000, area: 22, vacantRooms: 1 }],
  };
  const basic = {
    propertyId: 4,
    minPrice: 1_750_000,
    isSponsored: true,
    advertisement: {
      campaignId: 504,
      tier: 'BASIC',
      priority: 100,
      displayStyle: 'TEAL',
      badgeLabel: 'Tài trợ · Cơ bản',
      isHero: false,
    },
    roomTypes: [{ roomTypeId: 401, name: 'Khép kín', price: 1_750_000, area: 20, vacantRooms: 1 }],
  };
  const normalCheapest = {
    propertyId: 5,
    minPrice: 1_250_000,
    isSponsored: false,
    advertisement: null,
    roomTypes: [{ roomTypeId: 501, name: 'Đơn', price: 1_250_000, area: 18, vacantRooms: 3 }],
  };

  // Khi nhà trọ quảng cáo riêng loại phòng Studio (102), Trang chủ ưu tiên hiển thị & link đúng loại phòng 102
  assert.equal(homeRoomType(premHero).roomTypeId, 102);

  // Sắp xếp theo giá tăng dần trên Trang chủ vẫn bảo toàn tuyệt đối thứ tự PREMIUM > FEATURED > BASIC > NORMAL
  const sortedAsc = sortHomeProperties([normalCheapest, basic, featured, premHero, premSecond], 'price-asc');
  assert.deepEqual(
    sortedAsc.map(p => p.propertyId),
    [2, 1, 3, 4, 5]
  );

  // Tách tối đa 1 Hero Banner (isHero = true) và KHÔNG nhân bản ở grid bên dưới
  const { heroItem, gridItems } = splitHeroAndGridItems([premHero, premSecond, featured, basic, normalCheapest]);
  assert.equal(heroItem.propertyId, 1);
  assert.deepEqual(
    gridItems.map(p => p.propertyId),
    [2, 3, 4, 5]
  );
  assert.equal(resolveAdPresentation(premSecond).tier, 'PREMIUM');

  // Khi không có gói PREMIUM: heroItem = null (KHÔNG nâng nhầm FEATURED lên banner Cao cấp)
  const noPrem = splitHeroAndGridItems([featured, basic, normalCheapest]);
  assert.equal(noPrem.heroItem, null);
  assert.equal(noPrem.gridItems.length, 3);
});

test('Backend prioritizes Property & Room ads BEFORE pagination, handles Home & Search placements, and broadcasts realtime', () => {
  const accomSvc = readBackend('src/main/java/org/hlrcs/service/AccommodationService.java');
  const pubPropSvc = readBackend('src/main/java/org/hlrcs/service/PublicPropertyService.java');
  const policySvc = readBackend('src/main/java/org/hlrcs/service/PropertyAdTierPolicy.java');
  const webhookSvc = readBackend('src/main/java/org/hlrcs/service/AdvertisementPaymentWebhookService.java');
  const summaryDto = readBackend('src/main/java/org/hlrcs/dto/response/AccommodationSummary.java');

  // Trang Tìm phòng: lấy toàn bộ khớp bộ lọc -> ánh xạ QC -> sắp xếp theo priority -> MỚI phân trang (subList)
  assert.match(accomSvc, /roomTypes\.findAll\(filter,\s*Pageable\.unpaged\(\)\)/);
  assert.match(accomSvc, /PropertyAdTierPolicy\.resolveSearchRoomTypeCampaigns/);
  assert.match(accomSvc, /PropertyAdTierPolicy\.buildSearchComparator/);
  assert.match(accomSvc, /ordered\.subList\(start,\s*end\)/);
  assert.match(accomSvc, /page == 0 \? heroRoomTypeId : null/);
  assert.match(accomSvc, /galleryImagesByRoomType/);

  // DTO trả về imageUrls, isSponsored và advertisement metadata (tier/priority/displayStyle/badgeLabel/isHero)
  assert.match(summaryDto, /List<String> imageUrls/);
  assert.match(summaryDto, /@JsonProperty\("isSponsored"\)/);
  assert.match(summaryDto, /PropertyAdView advertisement/);

  // Trang Chủ: tích hợp HOME_PROPERTY + sắp xếp priority + luân phiên 30 phút + 1 Hero duy nhất
  assert.match(pubPropSvc, /activePropertyCampaigns\("HOME_PROPERTY"\)/);
  assert.match(pubPropSvc, /selectBestCampaignByProperty/);
  assert.match(pubPropSvc, /buildHomePropertyComparator/);
  assert.match(pubPropSvc, /@JsonProperty\("isSponsored"\)/);

  // Chính sách 4 cấp độ & 1 loại phòng đại diện khi quảng cáo toàn nhà trọ
  assert.match(policySvc, /resolveSearchRoomTypeCampaigns/);
  assert.match(policySvc, /SCOPE_PROPERTY/);
  assert.match(policySvc, /SCOPE_ROOM_TYPE/);

  // Webhook phát realtime công khai cho PROPERTY khi thanh toán thành công
  assert.match(webhookSvc, /property\.ad\.updated/);
});

test('Home & Search UI implement 4-tier cards, Hero banners without duplication, realtime refresh, and responsive grid CSS', () => {
  const homePage = readFrontend('src/pages/public/HomeLandingPage.jsx');
  const homeProto = readFrontend('src/pages/public/HomePrototype.jsx');
  const propBanner = readFrontend('src/components/property/PropertyPremiumBanner.jsx');
  const propCard = readFrontend('src/components/property/PropertyTierCard.jsx');
  const searchPage = readFrontend('src/pages/public/SearchPage.jsx');
  const roomBanner = readFrontend('src/components/room/RoomPremiumBanner.jsx');
  const roomCard = readFrontend('src/components/SearchPrototypeCard.jsx');
  const helpers = readFrontend('src/components/property/property-display-helpers.jsx');
  const css = readFrontend('src/styles/property-room-ads.css');

  // Trang chủ: Nhà trọ nổi bật + Xem tất cả + PropertyPremiumBanner + PropertyTierCard + useRealtime
  assert.match(homeProto, /Nhà trọ nổi bật/);
  assert.match(homeProto, /Xem tất cả/);
  assert.match(homePage, /PropertyPremiumBanner/);
  assert.match(homePage, /PropertyTierCard/);
  assert.match(homePage, /splitHeroAndGridItems/);
  assert.match(homePage, /useRealtime/);
  assert.match(propBanner, /HOME_PROPERTY/);
  assert.match(propBanner, /PremiumGoldDecoration/);
  assert.match(propBanner, /SponsoredTierBadge/);
  assert.match(propBanner, /Xem nhà trọ/);
  assert.match(propCard, /HOME_PROPERTY/);
  assert.match(propCard, /SponsoredTierBadge/);

  // Trang Tìm phòng: RoomPremiumBanner (chỉ page 1) + SearchPrototypeCard (4 cấp độ) + chú thích ưu tiên
  assert.match(searchPage, /RoomPremiumBanner/);
  assert.match(searchPage, /splitHeroAndGridItems\(listItems,\s*\{\s*allowHero:\s*!mapView && filters\.page === 1\s*\}\)/);
  assert.match(searchPage, /Tin tài trợ phù hợp được ưu tiên hiển thị\./);
  assert.match(roomBanner, /SEARCH_PROPERTY/);
  assert.match(roomBanner, /PremiumGoldDecoration/);
  assert.match(roomBanner, /SponsoredTierBadge/);
  assert.match(roomBanner, /nh-admedia-count/);
  assert.match(roomCard, /SponsoredTierBadge/);
  assert.match(roomCard, /resolveUnifiedAvailability/);
  assert.match(helpers, /Chưa xác nhận tình trạng phòng trống/);
  assert.match(helpers, /normalizeUniquePhotos/);

  // CSS: 3 cột desktop, 2 cột tablet (1024px), 1 cột mobile (680px)
  assert.match(css, /\.nh-prop-hero[\s\S]*grid-template-columns:\s*minmax\(0,\s*60fr\)\s+minmax\(0,\s*40fr\)/);
  assert.match(css, /\.nh-room-hero[\s\S]*grid-template-columns:\s*minmax\(0,\s*52fr\)\s+minmax\(0,\s*48fr\)/);
  assert.match(css, /\.nh-prop-grid[\s\S]*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /@media \(max-width: 1024px\)/);
  assert.match(css, /@media \(max-width: 680px\)/);
});
