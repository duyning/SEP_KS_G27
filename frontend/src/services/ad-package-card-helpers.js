/*
 * Module Quảng cáo và Đẩy nổi bật · Web React (Admin Portal).
 * Các hàm thuần xác định theme cấp gói (từ displayStyle / priorityWeight, có fallback an toàn),
 * chuẩn hóa tên hiển thị trên thẻ, định dạng giá tiền / thời hạn và suy luận vị trí hiển thị.
 * Tách khỏi asset SVG để kiểm thử đơn vị trực tiếp trên Node mà không cần bundler.
 */
import { isPerDayPackage } from './ad-pricing.js';

export const AD_PACKAGE_TIER_THEMES = Object.freeze({
  TEAL: Object.freeze({
    style: 'TEAL',
    tierKey: 'basic',
    iconKey: 'Megaphone',
    iconColor: '#0D9488',
    headerGradient: 'linear-gradient(135deg, #F0FDFA 0%, #CCFBF1 100%)',
    badgeBg: '#CCFBF1',
    badgeColor: '#0F766E',
    borderColor: '#BEE8E3',
    cardModifier: 'is-tier-basic',
  }),
  PURPLE: Object.freeze({
    style: 'PURPLE',
    tierKey: 'featured',
    iconKey: 'Star',
    iconColor: '#7C3AED',
    headerGradient: 'linear-gradient(135deg, #F5F3FF 0%, #EDE9FE 100%)',
    badgeBg: '#EDE9FE',
    badgeColor: '#6D28D9',
    borderColor: '#DDD6FE',
    cardModifier: 'is-tier-featured',
  }),
  GOLD: Object.freeze({
    style: 'GOLD',
    tierKey: 'premium',
    iconKey: 'Crown',
    iconColor: '#D97706',
    headerGradient: 'linear-gradient(135deg, #FFFBEB 0%, #FEF3C7 100%)',
    badgeBg: '#FEF3C7',
    badgeColor: '#92400E',
    borderColor: '#FDE3B1',
    cardModifier: 'is-tier-premium',
  }),
  DEFAULT: Object.freeze({
    style: 'DEFAULT',
    tierKey: 'basic',
    iconKey: 'Megaphone',
    iconColor: '#0F766E',
    headerGradient: 'linear-gradient(135deg, #F8FAFC 0%, #E2E8F0 100%)',
    badgeBg: '#E2E8F0',
    badgeColor: '#334155',
    borderColor: '#CBD5E1',
    cardModifier: 'is-tier-custom',
  }),
});

/**
 * Xác định theme màu sắc và icon của thẻ gói dựa vào displayStyle hoặc priorityWeight từ API.
 * Luôn có fallback DEFAULT để xử lý an toàn khi Admin tạo gói tùy chỉnh mới.
 */
export function resolveAdminPackageTheme(pkg) {
  const rawStyle = String(pkg?.displayStyle || '').trim().toUpperCase();
  if (rawStyle === 'GOLD' || rawStyle === 'PURPLE' || rawStyle === 'TEAL') {
    return AD_PACKAGE_TIER_THEMES[rawStyle];
  }
  const priority = Number(pkg?.priorityWeight);
  if (Number.isFinite(priority) && priority > 0) {
    if (priority >= 300) return AD_PACKAGE_TIER_THEMES.GOLD;
    if (priority >= 200) return AD_PACKAGE_TIER_THEMES.PURPLE;
    return AD_PACKAGE_TIER_THEMES.TEAL;
  }
  return AD_PACKAGE_TIER_THEMES.DEFAULT;
}

const REDUNDANT_TARGET_PREFIX_RE =
  /^(?:nhà trọ\s*\/\s*phòng trọ|nhà trọ|phòng trọ|bài viết dịch vụ|dịch vụ|bài viết cộng đồng|cộng đồng)\s*[·•:\-–—]\s*/i;

/**
 * Chuẩn hóa tên gói hiển thị trên thẻ: loại bỏ tiền tố loại đối tượng lặp lại ("Nhà trọ · Cơ bản" -> "Cơ bản")
 * vì người dùng đã chọn loại đối tượng trên thanh tab phía trên; giữ nguyên tên tùy chỉnh khác.
 */
export function formatPackageDisplayTitle(pkg) {
  const raw = String(pkg?.name || '').trim();
  if (!raw) return 'Gói quảng cáo';
  const stripped = raw.replace(REDUNDANT_TARGET_PREFIX_RE, '').trim();
  return stripped || raw;
}

/**
 * Định dạng giá tiền gọn gàng theo chuẩn Việt Nam không có khoảng thừa trước chữ "đ" ("25.000đ").
 */
export function formatCompactVndPrice(amount) {
  const n = Math.round(Number(amount || 0));
  return `${n.toLocaleString('vi-VN')}đ`;
}

/**
 * Định dạng thời hạn gói ("1–60 ngày" cho gói linh hoạt theo ngày, hoặc "7 ngày" cho gói cố định).
 */
export function formatPackageDurationRange(pkg) {
  if (isPerDayPackage(pkg)) {
    const minDays = Math.max(1, Number(pkg?.minDays) || 1);
    const maxDays = Math.max(minDays, Number(pkg?.maxDays) || 60);
    return `${minDays}–${maxDays} ngày`;
  }
  const fixed = Math.max(1, Number(pkg?.durationDays) || 1);
  return `${fixed} ngày`;
}

/**
 * Suy luận nhãn vị trí hiển thị súc tích theo loại đối tượng, cấp ưu tiên và cấu hình placement thực tế từ backend.
 */
export function resolvePlacementSummary(pkg, placements = []) {
  if (pkg?.placementSummary && String(pkg.placementSummary).trim()) {
    return String(pkg.placementSummary).trim();
  }

  const targetType = pkg?.targetType;
  const theme = resolveAdminPackageTheme(pkg);
  const enabledCodes = new Set(
    (Array.isArray(placements) ? placements : [])
      .filter(p => p?.targetType === targetType && p?.enabled !== false)
      .map(p => String(p.code || '').toUpperCase())
  );

  if (targetType === 'PROPERTY') {
    if (theme.tierKey === 'premium') {
      return 'Đầu danh sách nhà trọ';
    }
    if (theme.tierKey === 'featured') {
      const labels = [];
      if (enabledCodes.size === 0 || enabledCodes.has('HOME_PROPERTY')) labels.push('Trang chủ');
      if (enabledCodes.size === 0 || enabledCodes.has('SEARCH_PROPERTY')) labels.push('Tìm phòng');
      if (enabledCodes.size === 0 || enabledCodes.has('MAP_PROPERTY')) labels.push('Bản đồ');
      return labels.length > 0 ? labels.join(', ') : 'Trang chủ, Tìm phòng, Bản đồ';
    }
    const labels = [];
    if (enabledCodes.size === 0 || enabledCodes.has('SEARCH_PROPERTY')) labels.push('Tìm phòng');
    if (enabledCodes.size === 0 || enabledCodes.has('MAP_PROPERTY')) labels.push('Bản đồ');
    return labels.length > 0 ? labels.join(', ') : 'Tìm phòng, Bản đồ';
  }

  if (targetType === 'SERVICE_POST') {
    if (theme.tierKey === 'premium') return 'Đầu danh sách';
    if (theme.tierKey === 'featured') return 'Nhóm nổi bật';
    return 'Trang dịch vụ';
  }

  if (targetType === 'COMMUNITY_POST') {
    if (theme.tierKey === 'premium') return 'Đầu bảng tin';
    if (theme.tierKey === 'featured') return 'Bảng tin nổi bật';
    return 'Bảng tin';
  }

  return 'Hiển thị ưu tiên';
}
