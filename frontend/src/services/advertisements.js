/*
 * Module Quảng cáo và Đẩy nổi bật · Web React.
 * Service gọi toàn bộ REST API của hệ thống Quảng cáo tập trung (Host / Người dùng, Staff, Admin, Public Tracking):
 *   - Public: GET /api/advertisements/packages, GET /api/advertisements/active, POST /api/advertisements/events
 *   - Chủ sở hữu: /api/advertisements/my/*, /api/advertisements/campaigns/*, /api/advertisements/orders/{code}
 *   - Admin quản trị: /api/admin/advertisements/*
 * Tuyệt đối không hardcode bảng giá — mọi giá gói đều lấy động từ database qua API.
 */
import { request } from './auth.js';

const ADS_BASE = '/api/advertisements';
const ADMIN_ADS_BASE = '/api/admin/advertisements';

const SESSION_KEY_STORAGE = 'nesthub.ads.session_key';

/**
 * Sinh hoặc lấy mã phiên ẩn danh cục bộ dùng để chống ghi nhận trùng impression/click liên tục.
 */
export function getAdSessionKey() {
  try {
    let key = window.sessionStorage.getItem(SESSION_KEY_STORAGE);
    if (!key) {
      key = `ads_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
      window.sessionStorage.setItem(SESSION_KEY_STORAGE, key);
    }
    return key;
  } catch {
    return 'ads_session_default';
  }
}

export const AD_TARGET_TYPE_LABELS = {
  PROPERTY: 'Nhà trọ / Phòng trọ',
  SERVICE_POST: 'Bài viết dịch vụ',
  COMMUNITY_POST: 'Bài viết cộng đồng',
};

export const AD_STATUS_META = {
  DRAFT: { label: 'Bản nháp', tone: 'neutral' },
  REJECTED: { label: 'Bị từ chối', tone: 'danger' },
  PENDING_PAYMENT: { label: 'Chờ thanh toán', tone: 'info' },
  ACTIVE: { label: 'Đang hoạt động', tone: 'success' },
  PAUSED: { label: 'Tạm dừng', tone: 'neutral' },
  EXPIRED: { label: 'Đã hết hạn', tone: 'muted' },
  CANCELLED: { label: 'Đã hủy', tone: 'muted' },
  SUSPENDED: { label: 'Bị đình chỉ', tone: 'danger' },
};

export const AD_PAYMENT_STATUS_META = {
  UNPAID: { label: 'Chưa thanh toán', tone: 'neutral' },
  PENDING: { label: 'Chờ chuyển khoản', tone: 'warning' },
  PAID: { label: 'Đã thanh toán', tone: 'success' },
  FAILED: { label: 'Thất bại', tone: 'danger' },
  EXPIRED: { label: 'Hết hạn thanh toán', tone: 'muted' },
  PARTIALLY_PAID: { label: 'Thiếu tiền (cần đối soát)', tone: 'danger' },
  OVERPAID: { label: 'Thừa tiền (chờ đối soát)', tone: 'warning' },
  REFUND_REQUESTED: { label: 'Chờ xử lý hoàn tiền', tone: 'warning' },
  REFUNDED: { label: 'Đã hoàn tiền', tone: 'info' },
};

export function formatAdMoney(value) {
  const num = Number(value || 0);
  if (!Number.isFinite(num)) return '0đ';
  return `${Math.round(num).toLocaleString('vi-VN')}đ`;
}

export function formatAdDateTime(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

export function formatRemainingDuration(remainingSeconds) {
  if (remainingSeconds == null || remainingSeconds <= 0) return 'Đã hết hạn';
  const days = Math.floor(remainingSeconds / 86400);
  const hours = Math.floor((remainingSeconds % 86400) / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  if (days > 0) return `Còn ${days} ngày ${hours} giờ`;
  if (hours > 0) return `Còn ${hours} giờ ${minutes} phút`;
  return `Còn ${Math.max(1, minutes)} phút`;
}

export const advertisementApi = {
  // ===== PUBLIC & TRACKING =====
  listPackages(targetType, signal) {
    const query = targetType ? `?targetType=${encodeURIComponent(targetType)}` : '';
    return request(`/packages${query}`, { basePath: ADS_BASE, signal });
  },

  listActive(targetType, placementCode, signal) {
    const params = new URLSearchParams({ targetType, placementCode });
    return request(`/active?${params}`, { basePath: ADS_BASE, signal });
  },

  /**
   * Ghi nhận sự kiện thực tế (IMPRESSION chỉ gửi khi thẻ xuất hiện >= 50% trong viewport; CLICK / DETAIL_VIEW / CONTACT / BOOKING).
   * Lỗi mạng khi tracking không bao giờ làm gián đoạn trải nghiệm người dùng.
   */
  trackEvent({ campaignId, eventType, placementCode }) {
    if (!campaignId || !eventType) return Promise.resolve({ recorded: false });
    return request('/events', {
      basePath: ADS_BASE,
      method: 'POST',
      body: {
        campaignId,
        eventType,
        placementCode: placementCode || null,
        sessionKey: getAdSessionKey(),
      },
    }).catch(() => ({ recorded: false }));
  },

  // ===== CHỦ SỞ HỮU (HOST / DỊCH VỤ / CỘNG ĐỒNG) =====
  listMyEligibleTargets(targetType, signal) {
    const query = targetType ? `?targetType=${encodeURIComponent(targetType)}` : '';
    return request(`/my/eligible-targets${query}`, { basePath: ADS_BASE, signal });
  },

  listMyCampaigns(targetType, signal) {
    const query = targetType ? `?targetType=${encodeURIComponent(targetType)}` : '';
    return request(`/my/campaigns${query}`, { basePath: ADS_BASE, signal });
  },

  getMyCampaignDetail(campaignId, signal) {
    return request(`/my/campaigns/${campaignId}`, { basePath: ADS_BASE, signal });
  },

  startCheckout(payload) {
    return request('/checkouts', { basePath: ADS_BASE, method: 'POST', body: payload });
  },

  async checkPayment(orderCode, signal) {
    const status = await request(`/checkouts/${encodeURIComponent(orderCode)}/status`, {
      basePath: ADS_BASE, method: 'POST', signal,
    });
    return { orderCode, ...status };
  },

  pauseCampaign(campaignId, reason = '') {
    return request(`/campaigns/${campaignId}/pause`, {
      basePath: ADS_BASE,
      method: 'POST',
      body: { reason },
    });
  },

  resumeCampaign(campaignId) {
    return request(`/campaigns/${campaignId}/resume`, { basePath: ADS_BASE, method: 'POST' });
  },

  cancelCampaign(campaignId, { reason = '', requestRefund = false } = {}) {
    return request(`/campaigns/${campaignId}/cancel`, {
      basePath: ADS_BASE,
      method: 'POST',
      body: { reason, requestRefund },
    });
  },

  listMyOrders(signal) {
    return request('/my/orders', { basePath: ADS_BASE, signal });
  },

  checkoutOrder(orderCode, signal) {
    return request(`/orders/${encodeURIComponent(orderCode)}/checkout`, { basePath: ADS_BASE, method: 'POST', signal });
  },

  getOrderByCode(orderCode, signal) {
    return request(`/orders/${encodeURIComponent(orderCode)}`, { basePath: ADS_BASE, signal });
  },

  // ===== ADMIN QUẢN TRỊ QUẢNG CÁO =====
  adminOverview(days = 14, signal) {
    return request(`/overview?days=${days}`, { basePath: ADMIN_ADS_BASE, signal });
  },

  adminPackages(signal) {
    return request('/packages', { basePath: ADMIN_ADS_BASE, signal });
  },

  adminCreatePackage(payload) {
    return request('/packages', { basePath: ADMIN_ADS_BASE, method: 'POST', body: payload });
  },

  adminUpdatePackage(packageId, payload) {
    return request(`/packages/${packageId}`, { basePath: ADMIN_ADS_BASE, method: 'PUT', body: payload });
  },

  adminTogglePackage(packageId, active) {
    return request(`/packages/${packageId}/active`, {
      basePath: ADMIN_ADS_BASE,
      method: 'PATCH',
      body: { active },
    });
  },

  adminCampaigns({ targetType = '', status = '' } = {}, signal) {
    const params = new URLSearchParams();
    if (targetType) params.set('targetType', targetType);
    if (status) params.set('status', status);
    const qs = params.toString();
    return request(`/campaigns${qs ? `?${qs}` : ''}`, { basePath: ADMIN_ADS_BASE, signal });
  },

  adminCampaignDetail(campaignId, signal) {
    return request(`/campaigns/${campaignId}`, { basePath: ADMIN_ADS_BASE, signal });
  },

  adminSuspendCampaign(campaignId, reason) {
    return request(`/campaigns/${campaignId}/suspend`, {
      basePath: ADMIN_ADS_BASE,
      method: 'POST',
      body: { reason },
    });
  },

  adminPlacements(signal) {
    return request('/placements', { basePath: ADMIN_ADS_BASE, signal });
  },

  adminUpdatePlacement(placementId, payload) {
    return request(`/placements/${placementId}`, {
      basePath: ADMIN_ADS_BASE,
      method: 'PUT',
      body: payload,
    });
  },

  adminTransactions(status = '', signal) {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    return request(`/transactions${query}`, { basePath: ADMIN_ADS_BASE, signal });
  },

  adminConfirmRefund(orderId, { bankReference, note = '' }) {
    return request(`/transactions/${orderId}/confirm-refund`, {
      basePath: ADMIN_ADS_BASE,
      method: 'POST',
      body: { bankReference, note },
    });
  },

  adminGetSettings(signal) {
    return request('/settings', { basePath: ADMIN_ADS_BASE, signal });
  },

  adminUpdateSettings(payload) {
    return request('/settings', { basePath: ADMIN_ADS_BASE, method: 'PUT', body: payload });
  },

  adminAuditLogs(signal) {
    return request('/audit-logs', { basePath: ADMIN_ADS_BASE, signal });
  },
};
