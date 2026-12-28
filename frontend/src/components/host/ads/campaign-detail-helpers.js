/*
 * Module Chi tiết Chiến dịch Quảng cáo (Host Portal) · Các hàm thuần hỗ trợ:
 *   - Tách tiêu đề nhà trọ / loại phòng mà không hiển thị mã kỹ thuật.
 *   - Ánh xạ chủ đề quyền lợi gói theo cấp độ thực tế (PREMIUM / FEATURED / BASIC).
 *   - Format mốc thời gian chạy chuẩn Việt Nam (HH:mm · dd/MM/yyyy), không bao giờ trả Invalid Date.
 *   - Tính tổng tiền đã thanh toán chỉ từ các giao dịch hợp lệ đã xác nhận PAID.
 *   - Phân tách nội dung chính sách dừng & hoàn tiền từ Backend thành từng mục dễ đọc (giữ nguyên nguyên văn).
 */
import {
  formatExpiryClockAndDate,
  parseVnDateTimeMs,
  resolveCampaignTierBadge,
} from './host-ad-dashboard-helpers.js';

export const DETAIL_TIER_THEMES = Object.freeze({
  PREMIUM: Object.freeze({
    tier: 'PREMIUM',
    benefitsTitle: 'Quyền lợi gói Cao cấp',
    cardClass: 'is-tier-premium',
    iconName: 'Crown',
  }),
  FEATURED: Object.freeze({
    tier: 'FEATURED',
    benefitsTitle: 'Quyền lợi gói Nổi bật',
    cardClass: 'is-tier-featured',
    iconName: 'Star',
  }),
  BASIC: Object.freeze({
    tier: 'BASIC',
    benefitsTitle: 'Quyền lợi gói Cơ bản',
    cardClass: 'is-tier-basic',
    iconName: 'Megaphone',
  }),
});

/** Lấy cấu hình giao diện quyền lợi & huy hiệu gói dựa vào displayStyle thực tế từ Backend. */
export function resolveCampaignDetailTheme(campaign) {
  const badge = resolveCampaignTierBadge(campaign);
  const theme = DETAIL_TIER_THEMES[badge.tier] || DETAIL_TIER_THEMES.BASIC;
  return {
    ...badge,
    ...theme,
  };
}

/**
 * Tách tên hiển thị cho chiến dịch quảng cáo Nhà trọ hoặc Loại phòng:
 *   - Quảng cáo loại phòng ("Nhà trọ An Khang — Studio ban công"): tiêu đề chính là "Studio ban công", phụ là "Nhà trọ An Khang".
 *   - Quảng cáo nhà trọ: tiêu đề chính là "Nhà trọ An Khang", không có dòng phụ thừa.
 */
export function splitCampaignDisplayTitle(campaign) {
  const raw = String(campaign?.targetTitle || '').trim() || 'Nhà trọ của bạn';
  if (campaign?.targetSubId != null) {
    const sepIndex = raw.indexOf(' — ');
    if (sepIndex > 0) {
      return {
        primaryTitle: raw.slice(sepIndex + 3).trim() || raw,
        parentPropertyName: raw.slice(0, sepIndex).trim(),
      };
    }
  }
  return {
    primaryTitle: raw,
    parentPropertyName: '',
  };
}

/** Format mốc thời gian chạy dạng "HH:mm · dd/MM/yyyy" theo múi giờ Asia/Ho_Chi_Minh. */
export function formatCampaignSchedulePoint(raw, fallback = 'Chưa xác định') {
  const ms = parseVnDateTimeMs(raw);
  if (ms == null) return fallback;
  return formatExpiryClockAndDate(ms);
}

/**
 * Tính tổng tiền thực tế đã thanh toán cho chiến dịch:
 *   - Chỉ cộng các giao dịch có trạng thái PAID trong danh sách orders (không cộng PENDING, FAILED, EXPIRED, CANCELLED, REFUNDED).
 *   - Nếu API không kèm mảng orders nhưng có totalSpent hợp lệ > 0 thì dùng totalSpent làm dự phòng.
 */
export function computeCampaignPaidTotal(orders, fallbackTotalSpent = 0) {
  if (Array.isArray(orders)) {
    return orders
      .filter(o => String(o?.paymentStatus || '').toUpperCase() === 'PAID')
      .reduce((sum, o) => sum + Math.max(0, Number(o?.expectedAmount || 0)), 0);
  }
  const num = Number(fallbackTotalSpent);
  return Number.isFinite(num) && num > 0 ? num : 0;
}

/** Chuẩn hóa trạng thái thanh toán tiếng Việt & tông màu badge cho từng giao dịch. */
export function resolveOrderPaymentBadge(paymentStatus) {
  const key = String(paymentStatus || '').toUpperCase();
  switch (key) {
    case 'PAID':
      return { key, label: 'Đã thanh toán', cls: 'is-paid', icon: 'check' };
    case 'PENDING':
      return { key, label: 'Chờ thanh toán', cls: 'is-pending', icon: 'clock' };
    case 'FAILED':
    case 'PARTIALLY_PAID':
      return { key, label: 'Thanh toán thất bại', cls: 'is-failed', icon: 'alert' };
    case 'OVERPAID':
    case 'REFUND_REQUESTED':
      return { key, label: 'Đang đối soát', cls: 'is-pending', icon: 'clock' };
    case 'REFUNDED':
      return { key, label: 'Đã hoàn tiền', cls: 'is-refunded', icon: 'check' };
    case 'EXPIRED':
      return { key, label: 'Hết hạn', cls: 'is-muted', icon: 'clock' };
    default:
      return { key, label: 'Đã hủy', cls: 'is-muted', icon: 'clock' };
  }
}

/**
 * Phân tách chuỗi chính sách dừng & hoàn tiền từ Backend thành danh sách mục { heading, body }
 * để trình bày rõ ràng, dễ đọc mà không thay đổi bất kỳ nội dung quy định nào.
 */
export function parseRefundPolicyItems(rawText) {
  if (!rawText || typeof rawText !== 'string') return [];
  return rawText
    .split(/\r?\n+/)
    .map(line => line.trim())
    .filter(Boolean)
    .map(line => {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0 && colonIdx < 70) {
        return {
          heading: line.slice(0, colonIdx).trim(),
          body: line.slice(colonIdx + 1).trim(),
        };
      }
      return { heading: '', body: line };
    });
}
