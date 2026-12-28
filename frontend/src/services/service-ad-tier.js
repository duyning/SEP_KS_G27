/*
 * Module Dịch vụ · Helper thuần xác định cấu hình hiển thị thẻ quảng cáo theo cấp độ gói từ Backend.
 * Nguyên tắc:
 *   - Chỉ đọc dữ liệu thực tế từ API (isSponsored / sponsored + advertisement.displayStyle / priority / badgeLabel).
 *   - TUYỆT ĐỐI không dựa vào tên gói, ID gói hay giá tiền để suy luận cấp độ ưu tiên.
 */

export const SERVICE_AD_TIER_CONFIG = {
  GOLD: {
    style: 'GOLD',
    cardClass: 'sv-card--ad-gold',
    badgeClass: 'sv-ad-badge--gold',
    iconName: 'Crown',
    defaultBadgeLabel: 'Tài trợ · Cao cấp',
  },
  PURPLE: {
    style: 'PURPLE',
    cardClass: 'sv-card--ad-purple',
    badgeClass: 'sv-ad-badge--purple',
    iconName: 'Star',
    defaultBadgeLabel: 'Tài trợ · Nổi bật',
  },
  TEAL: {
    style: 'TEAL',
    cardClass: 'sv-card--ad-teal',
    badgeClass: 'sv-ad-badge--teal',
    iconName: 'Megaphone',
    defaultBadgeLabel: 'Tài trợ · Cơ bản',
  },
};

/**
 * Lấy điểm ưu tiên quảng cáo hiệu lực của một bản ghi dịch vụ (0 nếu là dịch vụ thông thường).
 */
export function getEffectiveAdPriority(row) {
  if (!row) return 0;
  const sponsored = Boolean(row.isSponsored ?? row.sponsored);
  if (!sponsored) return 0;
  const rawPriority = Number(row.advertisement?.priority);
  if (Number.isFinite(rawPriority) && rawPriority > 0) return rawPriority;
  return 100;
}

/**
 * Trả về cấu hình hiển thị thẻ tương ứng (GOLD / PURPLE / TEAL) hoặc null nếu là dịch vụ thường.
 */
export function resolveServiceAdTier(row) {
  if (!row) return null;
  const sponsored = Boolean(row.isSponsored ?? row.sponsored);
  if (!sponsored) return null;

  const ad = row.advertisement || null;
  const priority = getEffectiveAdPriority(row);
  if (priority <= 0) return null;

  const rawStyle = String(ad?.displayStyle || '').trim().toUpperCase();
  let style = SERVICE_AD_TIER_CONFIG[rawStyle] ? rawStyle : null;
  if (!style) {
    if (priority >= 300) style = 'GOLD';
    else if (priority >= 200) style = 'PURPLE';
    else style = 'TEAL';
  }

  const preset = SERVICE_AD_TIER_CONFIG[style];
  return {
    style: preset.style,
    cardClass: preset.cardClass,
    badgeClass: preset.badgeClass,
    iconName: preset.iconName,
    priority,
    campaignId: ad?.campaignId ?? row.adCampaignId ?? null,
    packageName: ad?.packageName || null,
    badgeLabel: ad?.badgeLabel || row.adLabel || preset.defaultBadgeLabel,
  };
}
