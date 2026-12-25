/*
 * Module Thanh toán quảng cáo payOS · Hàm thuần xử lý trạng thái, dữ liệu VietQR và mô tả đối tượng.
 * Tách riêng khỏi JSX để dễ kiểm thử đơn vị và đồng bộ hoàn toàn với quy chuẩn của Modal mua gói chủ trọ.
 */
import { isCountdownElapsed } from '../subscription/payment-helpers.js';

export const AD_TERMINAL_PAYMENT_STATUSES = new Set([
  'PAID',
  'EXPIRED',
  'FAILED',
  'PARTIALLY_PAID',
  'OVERPAID',
  'REFUND_REQUESTED',
  'REFUNDED',
]);

export const AD_TARGET_CARD_TITLES = {
  PROPERTY: 'Nhà trọ quảng cáo',
  SERVICE_POST: 'Dịch vụ quảng cáo',
  COMMUNITY_POST: 'Bài viết quảng cáo',
};

export const AD_TARGET_SUBTITLE_HEADERS = {
  PROPERTY: 'Quảng cáo nhà trọ / phòng trọ',
  SERVICE_POST: 'Quảng cáo bài viết dịch vụ',
  COMMUNITY_POST: 'Quảng cáo bài viết cộng đồng',
};

/**
 * Kiểm tra trạng thái đơn quảng cáo đã kết thúc hay chưa (dùng để dừng polling tự động và ẩn mã QR).
 */
export function isAdOrderTerminal(orderView) {
  if (!orderView?.paymentStatus) return false;
  return AD_TERMINAL_PAYMENT_STATUSES.has(orderView.paymentStatus);
}

/**
 * Xác định bước hiển thị chính xác của khu vực thanh toán dựa hoàn toàn vào dữ liệu thật từ backend.
 * Quy tắc: khi đồng hồ chạm 00:00 mà backend vẫn trả PENDING -> chuyển sang 'verifying_expiry' để đối chiếu
 * với backend, tuyệt đối không tự kết luận EXPIRED chỉ từ đồng hồ client.
 */
export function resolveAdPaymentPhase({
  orderView,
  initializingQr = false,
  qrInitError = '',
  nowMs = Date.now(),
}) {
  if (!orderView) {
    return initializingQr ? 'initializing' : 'error';
  }
  const status = orderView.paymentStatus;
  if (status === 'PAID') return 'paid';
  if (status === 'EXPIRED') return 'expired';
  if (status === 'FAILED') return 'failed';
  if (status === 'PARTIALLY_PAID' || status === 'OVERPAID' || status === 'REFUND_REQUESTED' || status === 'REFUNDED') {
    return 'mismatch';
  }
  if (status === 'PENDING') {
    if (isCountdownElapsed(orderView.expiresAt, nowMs)) return 'verifying_expiry';
    if (initializingQr && !hasDirectAdQr(orderView) && !orderView.checkoutUrl) return 'initializing';
    if (qrInitError && !hasDirectAdQr(orderView) && !orderView.checkoutUrl) return 'error';
    return 'pending';
  }
  return 'pending';
}

/**
 * Kiểm tra đơn hàng đã có đủ dữ liệu để hiển thị VietQR trực tiếp ngay trong modal hay chưa.
 */
export function hasDirectAdQr(orderView) {
  if (!orderView) return false;
  return Boolean(orderView.qrPayload || orderView.qrDataUrl);
}

/**
 * Chuyển đổi OrderPaymentView của quảng cáo sang cấu trúc `transfer` dùng chung với `PlanBankTransfer`.
 */
export function buildAdTransferProps(orderView) {
  if (!orderView || !hasDirectAdQr(orderView)) return null;
  return {
    bankBin: orderView.bankBin || '',
    bankName: orderView.bankCode || '',
    accountNumber: orderView.accountNumber || '',
    accountName: orderView.accountName || '',
    description: orderView.transferContent || orderView.orderCode || '',
    qrPayload: orderView.qrPayload || '',
    qrDataUrl: orderView.qrDataUrl || null,
  };
}

/**
 * Trả về thông điệp trạng thái chiến dịch thật sau khi thanh toán quảng cáo thành công.
 */
export function resolveAdSuccessDescription(orderView) {
  if (orderView?.orderType === 'RENEWAL') {
    return 'Chiến dịch quảng cáo của bạn đã được gia hạn thành công.';
  }
  return 'Chiến dịch quảng cáo của bạn đã được kích hoạt.';
}
