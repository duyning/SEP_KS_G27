/*
 * Module Quảng cáo · Cấu hình nhận diện phân cấp dùng chung cho Dịch vụ và Cộng đồng
 * (có thể mở rộng sang Nhà trọ / Phòng trọ trong tương lai).
 *
 * Nguyên tắc bắt buộc:
 *   - Chỉ đọc dữ liệu cấp độ thực tế từ API (isSponsored + advertisement.tier / displayStyle / priority / isHero).
 *   - TUYỆT ĐỐI không hardcode ID, tên gói hay giá tiền để suy luận cấp độ quảng cáo.
 *   - Không bao giờ tự nâng gói Nổi bật / Cơ bản lên giao diện Banner Cao cấp khi không có bài Cao cấp.
 */

export const AD_TIER_CONFIG = Object.freeze({
  PREMIUM: Object.freeze({
    tier: 'PREMIUM',
    style: 'GOLD',
    iconName: 'Crown',
    defaultBadgeLabel: 'Tài trợ · Cao cấp',
    heroEligible: true,
    cardClass: 'nh-adcard--premium',
    badgeClass: 'nh-adbadge--premium',
  }),
  FEATURED: Object.freeze({
    tier: 'FEATURED',
    style: 'PURPLE',
    iconName: 'Star',
    defaultBadgeLabel: 'Tài trợ · Nổi bật',
    heroEligible: false,
    cardClass: 'nh-adcard--featured',
    badgeClass: 'nh-adbadge--featured',
  }),
  BASIC: Object.freeze({
    tier: 'BASIC',
    style: 'TEAL',
    iconName: 'Megaphone',
    defaultBadgeLabel: 'Tài trợ · Cơ bản',
    heroEligible: false,
    cardClass: 'nh-adcard--basic',
    badgeClass: 'nh-adbadge--basic',
  }),
  NORMAL: Object.freeze({
    tier: 'NORMAL',
    style: 'DEFAULT',
    iconName: null,
    defaultBadgeLabel: null,
    heroEligible: false,
    cardClass: 'nh-adcard--normal',
    badgeClass: '',
  }),
});

/**
 * Xác định trạng thái và cấu hình hiển thị quảng cáo cho một bài Dịch vụ hoặc bài Cộng đồng.
 * Trả về cấu hình NORMAL (isSponsored: false) nếu bài viết không quảng cáo hoặc quảng cáo đã hết hạn.
 */
export function resolveAdPresentation(item) {
  if (!item) {
    return {
      ...AD_TIER_CONFIG.NORMAL,
      isSponsored: false,
      isHero: false,
      priority: 0,
      campaignId: null,
      packageName: null,
      badgeLabel: null,
    };
  }

  const sponsored = Boolean(item.isSponsored ?? item.sponsored);
  const ad = item.advertisement || null;
  const rawPriority = Number(ad?.priority);
  const priority = sponsored
    ? Number.isFinite(rawPriority) && rawPriority > 0
      ? rawPriority
      : 100
    : 0;

  if (!sponsored || priority <= 0) {
    return {
      ...AD_TIER_CONFIG.NORMAL,
      isSponsored: false,
      isHero: false,
      priority: 0,
      campaignId: null,
      packageName: null,
      badgeLabel: null,
    };
  }

  const rawTier = String(ad?.tier || '').trim().toUpperCase();
  const rawStyle = String(ad?.displayStyle || '').trim().toUpperCase();

  let tierKey = null;
  if (rawTier === 'PREMIUM' || rawStyle === 'GOLD') tierKey = 'PREMIUM';
  else if (rawTier === 'FEATURED' || rawStyle === 'PURPLE') tierKey = 'FEATURED';
  else if (rawTier === 'BASIC' || rawStyle === 'TEAL') tierKey = 'BASIC';
  else if (priority >= 300) tierKey = 'PREMIUM';
  else if (priority >= 200) tierKey = 'FEATURED';
  else tierKey = 'BASIC';

  const preset = AD_TIER_CONFIG[tierKey];
  const isHero = Boolean(preset.heroEligible && ad?.isHero === true);

  return {
    ...preset,
    isSponsored: true,
    isHero,
    priority,
    campaignId: ad?.campaignId ?? item.adCampaignId ?? null,
    packageName: ad?.packageName || null,
    badgeLabel: ad?.badgeLabel || item.adLabel || preset.defaultBadgeLabel,
    targetType: ad?.targetType || null,
    targetRoomTypeId: ad?.targetRoomTypeId ?? null,
  };
}

/**
 * Tách tối đa 1 bài Cao cấp (PREMIUM) làm Banner Hero lớn phía trên và danh sách bài còn lại cho grid 3 cột:
 *   - Ưu tiên bài có advertisement.isHero === true từ Backend (đã đồng bộ luân phiên 30 phút).
 *   - Không bao giờ nhân bản bài đã nằm ở Hero trong grid bên dưới.
 *   - Các bài Cao cấp còn lại vẫn nằm đầu grid với viền vàng & huy hiệu vương miện, đứng trước Nổi bật.
 *   - Nếu không có bài Cao cấp nào -> heroItem = null (không nâng nhầm Nổi bật/Cơ bản thành Hero).
 */
export function splitHeroAndGridItems(items, { allowHero = true } = {}) {
  const list = Array.isArray(items) ? items : [];
  if (!allowHero || list.length === 0) {
    return { heroItem: null, gridItems: list };
  }

  let heroIndex = list.findIndex(item => {
    const ad = resolveAdPresentation(item);
    return ad.isSponsored && ad.tier === 'PREMIUM' && ad.isHero;
  });

  // Dự phòng tương thích nếu endpoint chưa gắn cờ isHero nhưng bài đứng đầu trang 1 là PREMIUM
  if (heroIndex === -1) {
    const firstAd = resolveAdPresentation(list[0]);
    if (firstAd.isSponsored && firstAd.tier === 'PREMIUM') {
      heroIndex = 0;
    }
  }

  if (heroIndex === -1) {
    return { heroItem: null, gridItems: list };
  }

  return {
    heroItem: list[heroIndex],
    gridItems: list.filter((_, idx) => idx !== heroIndex),
  };
}

/**
 * Xác định nhãn hành động quảng cáo dành riêng cho chủ sở hữu bài viết (theo cấp gói đang hiệu lực).
 */
export function getOwnerAdActionMeta(item) {
  const ad = resolveAdPresentation(item);
  if (!ad.isSponsored) {
    return { label: 'Quảng cáo bài viết', mode: 'buy', canRenew: false };
  }
  if (ad.tier === 'PREMIUM') {
    return { label: 'Quản lý quảng cáo', mode: 'manage', canRenew: true };
  }
  return { label: 'Nâng cấp quảng cáo', mode: 'upgrade', canRenew: true };
}
