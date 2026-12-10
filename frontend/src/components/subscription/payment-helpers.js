import { formatDateVi } from './subscription-helpers.js';

export const PAYMENT_STATUS_META = {
  OPEN: { label: 'Chờ thanh toán', tone: 'warning' },
  PAID: { label: 'Đã thanh toán', tone: 'success' },
  CANCELLED: { label: 'Đã hủy', tone: 'danger' },
  EXPIRED: { label: 'Đã hết hạn', tone: 'warning' },
  REVIEW: { label: 'Cần đối soát', tone: 'danger' },
};

export function buildEmbeddedPayOsUrl(checkoutUrl, returnOrigin) {
  const match = /^https:\/\/pay\.payos\.vn\/web\/([a-zA-Z0-9_-]{1,80})\/?$/.exec(checkoutUrl ?? '');
  if (!match) return null;
  const url = new URL(`https://pay.payos.vn/embedded/${match[1]}`);
  url.searchParams.set('redirect_uri', new URL('/host/plan', returnOrigin).href);
  return url.href;
}

export function isOrderPendingAndValid(order, nowMs = Date.now()) {
  if (!order || order.status !== 'OPEN') return false;
  if (!order.expiresAt) return true;
  const expiresMs = Date.parse(order.expiresAt);
  return Number.isFinite(expiresMs) ? expiresMs > nowMs : true;
}

export function isCountdownElapsed(expiresAt, nowMs = Date.now()) {
  if (!expiresAt) return false;
  const expiresMs = Date.parse(expiresAt);
  return Number.isFinite(expiresMs) && expiresMs <= nowMs;
}

export function matchesPlanOrder(order, plan, storedPlanId = null) {
  if (!order || !plan) return false;
  if (storedPlanId != null && String(storedPlanId) === String(plan.id)) return true;
  if (order.planId != null && String(order.planId) === String(plan.id)) return true;
  if (order.planName && plan.name && order.planName.trim() === plan.name.trim()) return true;
  return false;
}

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

export function formatTimeVi(isoString) {
  if (!isoString) return null;
  const ms = Date.parse(isoString);
  if (!Number.isFinite(ms)) return null;
  const dt = new Date(ms);
  const time = dt.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
  const date = formatDateVi(isoString);
  return date ? `${time} · ${date}` : time;
}

export function formatRemainingCountdown(expiresAt, nowMs = Date.now()) {
  if (!expiresAt) return null;
  const ms = Date.parse(expiresAt);
  if (!Number.isFinite(ms)) return null;
  const diffSec = Math.floor((ms - nowMs) / 1000);
  if (diffSec <= 0) return '00:00';
  const mins = Math.floor(diffSec / 60);
  const secs = diffSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
