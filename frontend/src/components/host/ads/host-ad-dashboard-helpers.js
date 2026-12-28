/*
 * Module Quản lý Quảng cáo Nhà trọ (Host Portal) · Các hàm thuần hỗ trợ:
 *   - Phân tích ngày giờ từ Backend theo múi giờ Việt Nam (Asia/Ho_Chi_Minh).
 *   - Tính thời gian còn lại, phần trăm thanh tiến trình và màu sắc cảnh báo (không NaN/Infinity/âm).
 *   - Tính tổng chi phí thực tế (chỉ tính giao dịch PAID, không tính PENDING/EXPIRED/FAILED/CANCELLED/REFUNDED).
 *   - Tính CTR chuẩn (Tổng lượt nhấp / Tổng lượt hiển thị × 100%, bằng 0 khi hiển thị = 0).
 *   - Nhận diện cấp độ gói (Cao cấp / Nổi bật / Cơ bản) theo displayStyle thực tế, không hardcode ID hay giá.
 *   - Sắp xếp chiến dịch theo ưu tiên quản lý & phân quyền nút thao tác theo trạng thái.
 */

const VN_TZ = 'Asia/Ho_Chi_Minh';
const VND_FMT = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 0 });
const CTR_FMT = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });

/** Chuyển chuỗi LocalDateTime từ Backend (múi giờ VN) sang epoch ms chính xác. */
export function parseVnDateTimeMs(raw) {
  if (!raw) return null;
  if (typeof raw === 'number' && Number.isFinite(raw)) return raw;
  const text = String(raw).trim();
  if (!text) return null;
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/.test(text);
  const normalized = hasOffset ? text : `${text}+07:00`;
  const parsed = Date.parse(normalized);
  return Number.isFinite(parsed) ? parsed : null;
}

/** Format số tiền VND bằng Intl.NumberFormat("vi-VN"). */
export function formatVndAmount(value) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) return '0đ';
  return `${VND_FMT.format(Math.round(num))}đ`;
}

/** Tính CTR tổng hoặc CTR chiến dịch (tối đa 2 chữ số thập phân, không bao giờ NaN/Infinity). */
export function computeCtrValue(clicks, impressions) {
  const c = Number(clicks);
  const i = Number(impressions);
  if (!Number.isFinite(c) || !Number.isFinite(i) || i <= 0 || c <= 0) return 0;
  return Math.round((c * 10000) / i) / 100;
}

/** Format chuỗi CTR đẹp (ví dụ "0%", "4,25%"). */
export function formatCtrLabel(clicks, impressions) {
  const val = computeCtrValue(clicks, impressions);
  return `${CTR_FMT.format(val)}%`;
}

/** Format thời điểm hết hạn kiểu "HH:mm · DD/MM/YYYY" theo múi giờ Việt Nam. */
export function formatExpiryClockAndDate(raw) {
  const ms = parseVnDateTimeMs(raw);
  if (ms == null) return '—';
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: VN_TZ,
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour12: false,
  }).formatToParts(new Date(ms));
  const get = type => parts.find(p => p.type === type)?.value || '00';
  return `${get('hour')}:${get('minute')} · ${get('day')}/${get('month')}/${get('year')}`;
}

/** Format thời gian còn lại theo chuẩn tiếng Việt. */
export function formatRemainingTimeText(remainingMs) {
  if (!Number.isFinite(remainingMs) || remainingMs <= 0) return 'Đã hết hạn';
  const totalMinutes = Math.floor(remainingMs / 60_000);
  if (totalMinutes < 1) return 'Còn dưới 1 phút';
  const totalHours = Math.floor(totalMinutes / 60);
  if (totalHours >= 24) {
    const days = Math.floor(totalHours / 24);
    const hours = totalHours % 24;
    return hours > 0 ? `Còn ${days} ngày ${hours} giờ` : `Còn ${days} ngày`;
  }
  if (totalHours >= 1) {
    const mins = totalMinutes % 60;
    return mins > 0 ? `Còn ${totalHours} giờ ${mins} phút` : `Còn ${totalHours} giờ`;
  }
  return `Còn ${totalMinutes} phút`;
}

/**
 * Tính thời gian còn lại, phần trăm thanh tiến trình (0..100%) và tông màu cảnh báo cho 1 chiến dịch:
 *   - > 30%: xanh teal (healthy)
 *   - 10%..30%: cam (warning)
 *   - < 10%: đỏ (critical + cảnh báo Sắp hết hạn)
 *   - 0% / hết hạn: xám (expired)
 */
export function computeCampaignTimeMetrics(campaign, nowMs = Date.now()) {
  const startMs = parseVnDateTimeMs(campaign?.startAt);
  const endMs = parseVnDateTimeMs(campaign?.endAt);
  const status = String(campaign?.status || '').toUpperCase();

  if (status === 'CANCELLED' || status === 'REJECTED') {
    return {
      remainingMs: 0,
      remainingPercent: 0,
      remainingText: status === 'CANCELLED' ? 'Đã hủy' : 'Đã từ chối',
      expiryText: endMs != null ? `Kết thúc lúc ${formatExpiryClockAndDate(endMs)}` : 'Chưa kích hoạt',
      tone: 'muted',
      isExpiringSoon: false,
      isExpiredByClock: false,
      isScheduled: false,
    };
  }

  if (startMs != null && nowMs < startMs && status === 'ACTIVE') {
    return {
      remainingMs: endMs != null ? Math.max(0, endMs - startMs) : 0,
      remainingPercent: 100,
      remainingText: `Bắt đầu lúc ${formatExpiryClockAndDate(startMs)}`,
      expiryText: endMs != null ? `Hết hạn lúc ${formatExpiryClockAndDate(endMs)}` : '',
      tone: 'scheduled',
      isExpiringSoon: false,
      isExpiredByClock: false,
      isScheduled: true,
    };
  }

  if (endMs == null) {
    return {
      remainingMs: 0,
      remainingPercent: 0,
      remainingText: status === 'EXPIRED' ? 'Đã hết hạn' : 'Chưa kích hoạt',
      expiryText: 'Chưa có mốc thời gian',
      tone: 'muted',
      isExpiringSoon: false,
      isExpiredByClock: status === 'EXPIRED',
      isScheduled: false,
    };
  }

  const remainingMs = Math.max(0, endMs - nowMs);
  const totalMs =
    startMs != null && endMs > startMs
      ? endMs - startMs
      : Math.max(1, Number(campaign?.durationDaysSnapshot || 1) * 86_400_000);

  const isExpiredByClock = remainingMs <= 0 || status === 'EXPIRED';
  const rawPercent = isExpiredByClock ? 0 : (remainingMs / totalMs) * 100;
  const remainingPercent = Number.isFinite(rawPercent)
    ? Math.min(100, Math.max(0, Math.round(rawPercent)))
    : 0;

  let tone = 'healthy';
  let isExpiringSoon = false;
  if (isExpiredByClock) {
    tone = 'expired';
  } else if (status === 'PAUSED' || status === 'SUSPENDED') {
    tone = 'paused';
  } else if (remainingPercent < 10) {
    tone = 'critical';
    isExpiringSoon = true;
  } else if (remainingPercent <= 30) {
    tone = 'warning';
  }

  return {
    remainingMs,
    remainingPercent,
    remainingText: isExpiredByClock ? 'Đã hết hạn' : formatRemainingTimeText(remainingMs),
    expiryText: isExpiredByClock
      ? `Hết hạn lúc ${formatExpiryClockAndDate(endMs)}`
      : `Hết hạn lúc ${formatExpiryClockAndDate(endMs)}`,
    tone,
    isExpiringSoon,
    isExpiredByClock,
    isScheduled: false,
  };
}

/** Xác định trạng thái hiển thị chuẩn tiếng Việt của chiến dịch. */
export function resolveEffectiveCampaignStatus(campaign, nowMs = Date.now()) {
  const raw = String(campaign?.status || '').toUpperCase();
  const time = computeCampaignTimeMetrics(campaign, nowMs);

  if (raw === 'CANCELLED') {
    return { key: 'CANCELLED', label: 'Đã hủy', badgeClass: 'is-cancelled' };
  }
  if (raw === 'SUSPENDED') {
    return { key: 'SUSPENDED', label: 'Đình chỉ', badgeClass: 'is-expired' };
  }
  if (raw === 'PAUSED') {
    if (time.isExpiredByClock) {
      return { key: 'EXPIRED', label: 'Đã hết hạn', badgeClass: 'is-expired' };
    }
    return { key: 'PAUSED', label: 'Tạm dừng', badgeClass: 'is-paused' };
  }
  if (raw === 'EXPIRED' || (raw === 'ACTIVE' && time.isExpiredByClock)) {
    return { key: 'EXPIRED', label: 'Đã hết hạn', badgeClass: 'is-expired' };
  }
  if (raw === 'ACTIVE' && time.isScheduled) {
    return { key: 'SCHEDULED', label: 'Chờ bắt đầu', badgeClass: 'is-scheduled' };
  }
  if (raw === 'ACTIVE' && time.isExpiringSoon) {
    return { key: 'EXPIRING_SOON', label: 'Sắp hết hạn', badgeClass: 'is-expiring' };
  }
  if (raw === 'ACTIVE') {
    return { key: 'ACTIVE', label: 'Đang hoạt động', badgeClass: 'is-active' };
  }
  return { key: 'PENDING', label: 'Chờ kích hoạt', badgeClass: 'is-scheduled' };
}

/**
 * Nhận diện cấp độ gói quảng cáo trên ảnh chiến dịch (Cao cấp / Nổi bật / Cơ bản)
 * hoàn toàn dựa vào displayStyle thực tế từ Backend (không hardcode ID, giá hay chuỗi tên).
 */
export function resolveCampaignTierBadge(campaign) {
  const style = String(campaign?.displayStyle || '').trim().toUpperCase();
  if (style === 'GOLD') {
    return { tier: 'PREMIUM', label: 'Cao cấp', iconName: 'Crown', badgeClass: 'is-premium' };
  }
  if (style === 'PURPLE') {
    return { tier: 'FEATURED', label: 'Nổi bật', iconName: 'Star', badgeClass: 'is-featured' };
  }
  return { tier: 'BASIC', label: 'Cơ bản', iconName: 'Megaphone', badgeClass: 'is-basic' };
}

/**
 * Tính 4 chỉ số thống kê tổng quan chính xác từ dữ liệu Backend:
 *   - Đang hoạt động: chỉ đếm chiến dịch thực sự đang chạy (ACTIVE / EXPIRING_SOON trong hiệu lực).
 *   - Lượt hiển thị: tổng impressions.
 *   - Lượt nhấp & CTR: tổng clicks & (tổng clicks / tổng impressions × 100%).
 *   - Tổng chi phí: chỉ tính tổng số tiền đã xác nhận thanh toán PAID (không tính PENDING/EXPIRED/FAILED/CANCELLED/REFUNDED).
 */
export function computeHostAdStatistics(campaigns, propertyOrders, nowMs = Date.now()) {
  const campList = Array.isArray(campaigns) ? campaigns : [];
  const orderList = Array.isArray(propertyOrders) ? propertyOrders : [];

  let activeCount = 0;
  let totalImpressions = 0;
  let totalClicks = 0;

  for (const c of campList) {
    const st = resolveEffectiveCampaignStatus(c, nowMs).key;
    if (st === 'ACTIVE' || st === 'EXPIRING_SOON') {
      activeCount += 1;
    }
    totalImpressions += Math.max(0, Number(c.impressions || 0));
    totalClicks += Math.max(0, Number(c.clicks || 0));
  }

  // Tổng chi phí chỉ cộng các đơn giao dịch đã xác nhận thanh toán PAID (không cộng đơn chưa trả/hết hạn/hủy/hoàn tiền)
  const totalSpent = orderList
    .filter(o => String(o?.paymentStatus || '').toUpperCase() === 'PAID')
    .reduce((sum, o) => sum + Math.max(0, Number(o.expectedAmount || 0)), 0);

  return {
    activeCount,
    totalImpressions,
    totalClicks,
    overallCtrPercent: computeCtrValue(totalClicks, totalImpressions),
    overallCtrText: formatCtrLabel(totalClicks, totalImpressions),
    totalSpent,
  };
}

/**
 * Sắp xếp danh sách chiến dịch cho màn quản lý chủ trọ:
 *   1. Đang hoạt động & Sắp hết hạn -> 2. Đang hoạt động -> 3. Tạm dừng -> 4. Chờ bắt đầu -> 5. Đã hết hạn -> 6. Đã hủy/Đình chỉ.
 */
export function sortHostCampaigns(campaigns, nowMs = Date.now()) {
  const rank = {
    EXPIRING_SOON: 1,
    ACTIVE: 2,
    PAUSED: 3,
    SCHEDULED: 4,
    PENDING: 4,
    EXPIRED: 5,
    CANCELLED: 6,
    SUSPENDED: 6,
  };
  return [...(Array.isArray(campaigns) ? campaigns : [])].sort((a, b) => {
    const stA = resolveEffectiveCampaignStatus(a, nowMs).key;
    const stB = resolveEffectiveCampaignStatus(b, nowMs).key;
    const diff = (rank[stA] || 9) - (rank[stB] || 9);
    if (diff !== 0) return diff;
    const endA = parseVnDateTimeMs(a.endAt) ?? 0;
    const endB = parseVnDateTimeMs(b.endAt) ?? 0;
    if (stA === 'EXPIRING_SOON' || stA === 'ACTIVE') {
      return endA - endB; // Sắp hết hạn hơn hiển thị trước để chủ trọ dễ theo dõi
    }
    return endB - endA || Number(b.campaignId || 0) - Number(a.campaignId || 0);
  });
}

/** Xác định chính xác tập nút thao tác hợp lệ theo trạng thái chiến dịch (không hiển thị nút bị Backend từ chối). */
export function resolveCampaignActions(campaign, effectiveStatusKey) {
  const hasPublicTarget = Boolean(campaign?.targetId);
  return {
    canViewListing: hasPublicTarget && effectiveStatusKey !== 'CANCELLED',
    canPause: effectiveStatusKey === 'ACTIVE' || effectiveStatusKey === 'EXPIRING_SOON',
    canResume: effectiveStatusKey === 'PAUSED',
    canRenew:
      effectiveStatusKey === 'ACTIVE' ||
      effectiveStatusKey === 'EXPIRING_SOON' ||
      effectiveStatusKey === 'EXPIRED',
    canReAdvertise: effectiveStatusKey === 'CANCELLED',
  };
}

/** Kiểm tra đơn hàng đang chờ thanh toán có còn hiệu lực (chưa hết hạn QR) để cho phép "Tiếp tục thanh toán". */
export function isOrderResumablePending(order, nowMs = Date.now()) {
  if (!order || String(order.paymentStatus || '').toUpperCase() !== 'PENDING') return false;
  const expMs = parseVnDateTimeMs(order.expiresAt);
  return expMs != null && expMs > nowMs + 15_000;
}

export const CAMPAIGN_STATUS_FILTER_OPTIONS = [
  ['ALL', 'Tất cả trạng thái'],
  ['ACTIVE', 'Đang hoạt động'],
  ['EXPIRING_SOON', 'Sắp hết hạn'],
  ['PAUSED', 'Tạm dừng'],
  ['SCHEDULED', 'Chờ bắt đầu'],
  ['EXPIRED', 'Đã hết hạn'],
  ['CANCELLED', 'Đã hủy'],
];

export const ORDER_STATUS_FILTER_OPTIONS = [
  ['ALL', 'Tất cả trạng thái'],
  ['PAID', 'Đã thanh toán'],
  ['PENDING', 'Chờ thanh toán'],
  ['EXPIRED', 'Hết hạn'],
  ['FAILED', 'Thất bại'],
  ['REFUNDED', 'Đã hoàn tiền'],
];
