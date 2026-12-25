/*
 * Module Quảng cáo Nhà trọ · Các hàm thuần hỗ trợ Modal Checkout 1 màn hình:
 *   - Nhóm & chọn đối tượng nhà trọ / loại phòng hợp lệ của chủ trọ.
 *   - Ánh xạ theme 3 cấp gói (Cơ bản / Nổi bật / Cao cấp) từ displayStyle / priorityWeight (không hardcode giá/ID).
 *   - Kiểm tra hợp lệ số ngày nhập thủ công (chỉ số nguyên trong [minDays, maxDays]).
 *   - Sinh khóa chữ ký cấu hình (checkoutSignature) chống tạo đơn trùng & chống race condition.
 */
import { formatPackageDisplayTitle } from '../../../services/ad-package-card-helpers.js';

export const PROPERTY_PACKAGE_TIER_META = Object.freeze({
  TEAL: Object.freeze({
    style: 'TEAL',
    tierKey: 'basic',
    iconName: 'Megaphone',
    accent: '#0D9488',
    tagline: 'Trên tin thường',
    benefitLine: 'Huy hiệu xanh · Ưu tiên trên tin thường',
    cardClass: 'is-tier-basic',
  }),
  PURPLE: Object.freeze({
    style: 'PURPLE',
    tierKey: 'featured',
    iconName: 'Star',
    accent: '#9333EA',
    tagline: 'Ưu tiên cao',
    benefitLine: 'Huy hiệu tím · Ưu tiên trên gói Cơ bản',
    cardClass: 'is-tier-featured',
  }),
  GOLD: Object.freeze({
    style: 'GOLD',
    tierKey: 'premium',
    iconName: 'Crown',
    accent: '#D97706',
    tagline: 'Ưu tiên cao nhất',
    benefitLine: 'Huy hiệu vàng · Ưu tiên đầu danh sách',
    cardClass: 'is-tier-premium',
  }),
});

/** Khóa định danh duy nhất cho một Nhà trọ (targetSubId = null) hoặc Loại phòng (targetSubId != null). */
export function buildPropertyTargetKey(target) {
  if (!target || target.targetId == null) return '';
  return `${target.targetId}:${target.targetSubId ?? 'root'}`;
}

/**
 * Phân nhóm các đối tượng nhà trọ / loại phòng đủ điều kiện quảng cáo và chọn đối tượng mặc định thông minh:
 *   - Chỉ cho chọn nội dung eligible === true (không cho chọn nội dung bị ẩn/khóa/chưa duyệt).
 *   - Ưu tiên đối tượng truyền từ màn trước (initialTargetId / initialTargetSubId).
 *   - Nếu không truyền sẵn: chọn đối tượng hợp lệ đầu tiên (ưu tiên chưa chạy chiến dịch nếu mua mới).
 */
export function groupEligiblePropertyTargets(targets, { initialTargetId = null, initialTargetSubId = null } = {}) {
  const list = (Array.isArray(targets) ? targets : []).filter(
    t => t && t.targetType === 'PROPERTY' && Boolean(t.eligible)
  );
  const properties = list.filter(t => t.targetSubId == null);
  const roomTypes = list.filter(t => t.targetSubId != null);

  let defaultTarget = null;
  if (initialTargetId != null) {
    defaultTarget =
      list.find(
        t =>
          String(t.targetId) === String(initialTargetId) &&
          String(t.targetSubId ?? '') === String(initialTargetSubId ?? '')
      ) || null;
  }
  if (!defaultTarget && list.length > 0) {
    defaultTarget = list.find(t => !t.activeCampaignId) || list[0];
  }

  return {
    properties,
    roomTypes,
    eligibleList: list,
    defaultTarget,
  };
}

/**
 * Xác định phong cách & mô tả quyền lợi gọn của từng gói nhà trọ dựa vào displayStyle / priorityWeight.
 */
export function getPropertyCoverIds(records, eligibleTargets) {
  const ids = new Set(eligibleTargets.map(target => target.targetId));
  const covers = new Map();
  for (const { propertyId, photos } of records) {
    const documentId = photos[0]?.documentId;
    if (ids.has(propertyId) && Number.isInteger(documentId) && documentId > 0) {
      covers.set(propertyId, documentId);
    }
  }
  return covers;
}

export function resolvePropertyPackageCardMeta(pkg) {
  const rawStyle = String(pkg?.displayStyle || '').trim().toUpperCase();
  const priority = Number(pkg?.priorityWeight) || 0;
  let style = PROPERTY_PACKAGE_TIER_META[rawStyle] ? rawStyle : null;
  if (!style) {
    if (priority >= 300) style = 'GOLD';
    else if (priority >= 200) style = 'PURPLE';
    else style = 'TEAL';
  }
  const preset = PROPERTY_PACKAGE_TIER_META[style];
  const displayTitle = formatPackageDisplayTitle(pkg);
  return {
    ...preset,
    displayTitle,
  };
}

/**
 * Kiểm tra giá trị nhập số ngày trực tiếp: chỉ chấp nhận số nguyên dương trong [minDays, maxDays].
 * Trả về { isValid, value } để không bao giờ gọi API tạo QR khi người dùng đang gõ số chưa hợp lệ.
 */
export function validateDurationInput(raw, minDays = 1, maxDays = 60) {
  const trimmed = String(raw ?? '').trim();
  if (!/^\d+$/.test(trimmed)) {
    return { isValid: false, value: null };
  }
  const num = Number.parseInt(trimmed, 10);
  if (!Number.isSafeInteger(num) || num < minDays || num > maxDays) {
    return { isValid: false, value: num };
  }
  return { isValid: true, value: num };
}

/**
 * Tạo chữ ký định danh cấu hình thanh toán hiện tại để debounce và tái sử dụng đơn hợp lệ cùng cấu hình.
 */
export function buildCheckoutSignature({ targetId, targetSubId = null, packageId, durationDays, renewalId = null }) {
  if (!targetId || !packageId || !durationDays) return '';
  return [
    'PROPERTY',
    String(targetId),
    targetSubId == null ? 'root' : String(targetSubId),
    String(packageId),
    String(durationDays),
    renewalId == null ? 'new' : String(renewalId),
  ].join('|');
}
