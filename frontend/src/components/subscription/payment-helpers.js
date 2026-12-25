/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý thanh toán.
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «HostPlanCheckout.jsx», «PlanPaymentModal.jsx», «host-plan-payment.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «buildEmbeddedPayOsUrl», «isOrderPendingAndValid», «isCountdownElapsed», «matchesPlanOrder», «resolvePaymentStep», «formatTimeVi», «formatRemainingCountdown».
 * payment-helpers.js · F00409 · docs/modules/M02.md.
 */
import { formatDateVi } from './subscription-helpers.js';

export const PAYMENT_STATUS_META = {
  OPEN: { label: 'Chờ thanh toán', tone: 'warning' },
  PAID: { label: 'Đã thanh toán', tone: 'success' },
  CANCELLED: { label: 'Đã hủy', tone: 'danger' },
  EXPIRED: { label: 'Đã hết hạn', tone: 'warning' },
  REVIEW: { label: 'Cần đối soát', tone: 'danger' },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!match».
 * Nhận «checkoutUrl», «returnOrigin» từ bên gọi.
 * Điểm gọi chính gồm «exec», «url.searchParams.set».
 * H01769 được tham chiếu từ PlanPaymentModal.
 */
export function buildEmbeddedPayOsUrl(checkoutUrl, returnOrigin, returnPath = '/host/plan') {
  const match = /^https:\/\/pay\.payos\.vn\/web\/([a-zA-Z0-9_-]{1,80})\/?$/.exec(checkoutUrl ?? '');
  if (!match) return null;
  const url = new URL(`https://pay.payos.vn/embedded/${match[1]}`);
  const safePath = typeof returnPath === 'string' && returnPath.startsWith('/') ? returnPath : '/host/plan';
  url.searchParams.set('redirect_uri', new URL(safePath, returnOrigin).href);
  return url.href;
}

/**
 * Chuẩn hóa timestamp từ backend về epoch milliseconds.
 * Hỗ trợ cả ISO-8601 có múi giờ (Instant: ...Z / +07:00) và LocalDateTime Việt Nam (không có hậu tố offset).
 */
export function parseServerTimestampMs(value) {
  if (!value) return NaN;
  if (typeof value === 'number') return Number.isFinite(value) ? value : NaN;
  const text = String(value).trim();
  if (!text) return NaN;
  const hasOffset = /(?:Z|[+-]\d{2}:?\d{2})$/i.test(text);
  const normalized = !hasOffset && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(text)
    ? `${text}+07:00`
    : text;
  return Date.parse(normalized);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!order || order.status !== 'OPEN'», «!order.expiresAt», «Number.isFinite(expiresMs)».
 * Nhận «order», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseServerTimestampMs».
 * Điểm gọi trong mã gồm «resolvePaymentStep».
 * H01770 được tham chiếu từ useHostPlanCheckout, HostPlanCheckout.
 */
export function isOrderPendingAndValid(order, nowMs = Date.now()) {
  if (!order || order.status !== 'OPEN') return false;
  if (!order.expiresAt) return true;
  const expiresMs = parseServerTimestampMs(order.expiresAt);
  return Number.isFinite(expiresMs) ? expiresMs > nowMs : true;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!expiresAt».
 * Nhận «expiresAt», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseServerTimestampMs».
 * Điểm gọi trong mã gồm «resolvePaymentStep».
 * H01771 được tham chiếu từ resolvePaymentStep.
 */
export function isCountdownElapsed(expiresAt, nowMs = Date.now()) {
  if (!expiresAt) return false;
  const expiresMs = parseServerTimestampMs(expiresAt);
  return Number.isFinite(expiresMs) && expiresMs <= nowMs;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!order || !plan», «storedPlanId != null && String(storedPlanId) === String(plan.id)», «order.planId != null && String(order.planId) === String(plan.id)».
 * Nhận «order», «plan», «storedPlanId = null» từ bên gọi.
 * Điểm gọi chính gồm «String», «order.planName.trim», «plan.name.trim».
 * H01772 được tham chiếu từ useHostPlanCheckout.
 */
export function matchesPlanOrder(order, plan, storedPlanId = null) {
  if (!order || !plan) return false;
  if (storedPlanId != null && String(storedPlanId) === String(plan.id)) return true;
  if (order.planId != null && String(order.planId) === String(plan.id)) return true;
  if (order.planName && plan.name && order.planName.trim() === plan.name.trim()) return true;
  return false;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «creating», «pendingOtherOrder && isOrderPendingAndValid(pendingOtherOrder, nowMs) && !order», «order».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «isOrderPendingAndValid», «isCountdownElapsed».
 * H01773 được tham chiếu từ PlanPaymentModal.
 */
export function resolvePaymentStep({
  order,
  selectedPlan,
  pendingOtherOrder = null,
  checking = false,
  creating = false,
  error = '',
  nowMs = Date.now(),
}) {
  if (creating) return 'initializing';
  if (pendingOtherOrder && isOrderPendingAndValid(pendingOtherOrder, nowMs) && !order) {
    return 'conflict';
  }
  if (order) {
    if (order.status === 'PAID') return 'success';
    if (order.status === 'EXPIRED') return 'expired';
    if (order.status === 'CANCELLED') return 'cancelled';
    if (order.status === 'REVIEW') return 'review';
    if (order.status === 'OPEN') {
      // Do NOT mark an OPEN order as EXPIRED on frontend alone without backend confirmation.
      if (isCountdownElapsed(order.expiresAt, nowMs)) return 'verifying_expiry';
      return 'processing';
    }
  }
  if (checking && !order) return 'loading';
  if (error && !order) return 'failed';
  if (selectedPlan) return 'confirm';
  return 'loading';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isoString», «!Number.isFinite(ms)», «date».
 * Nhận «isoString» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «dt.toLocaleTimeString», «formatDateVi».
 * H01774 được tham chiếu từ PlanPaymentModal.
 */
export function formatTimeVi(isoString) {
  if (!isoString) return null;
  const ms = parseServerTimestampMs(isoString);
  if (!Number.isFinite(ms)) return null;
  const dt = new Date(ms);
  const time = dt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = formatDateVi(isoString);
  return date ? `${time} · ${date}` : time;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!expiresAt», «!Number.isFinite(ms)», «diffSec <= 0».
 * Nhận «expiresAt», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseServerTimestampMs», «padStart», «String».
 * H01775 được tham chiếu từ PlanPaymentModal.
 */
export function formatRemainingCountdown(expiresAt, nowMs = Date.now()) {
  if (!expiresAt) return null;
  const ms = parseServerTimestampMs(expiresAt);
  if (!Number.isFinite(ms)) return null;
  const diffSec = Math.floor((ms - nowMs) / 1000);
  if (diffSec <= 0) return '00:00';
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
