/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · gói sử dụng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «payment-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * host-plan-payment.test.js · F00851 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildEmbeddedPayOsUrl,
  formatRemainingCountdown,
  formatTimeVi,
  isCountdownElapsed,
  isOrderPendingAndValid,
  matchesPlanOrder,
  PAYMENT_STATUS_META,
  resolvePaymentStep,
} from '../src/components/subscription/payment-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

const plusPlan = {
  id: 3,
  name: 'Plus',
  type: 'PAID',
  price: 2000,
  durationDays: 30,
  revision: 1,
  sheetSync: false,
  utilityBilling: true,
  eInvoice: true,
  roomDeposit: false,
};

const proPlan = {
  id: 4,
  name: 'Pro',
  type: 'PAID',
  price: 5000,
  durationDays: 30,
  revision: 1,
  sheetSync: true,
  utilityBilling: true,
  eInvoice: true,
  roomDeposit: true,
};

test('isOrderPendingAndValid and isCountdownElapsed check OPEN status and expiresAt accurately', () => {
  const now = Date.parse('2026-12-10T10:00:00Z');
  assert.equal(isOrderPendingAndValid(null, now), false);
  assert.equal(isOrderPendingAndValid({ status: 'PAID', expiresAt: '2026-12-10T10:15:00Z' }, now), false);
  assert.equal(isOrderPendingAndValid({ status: 'EXPIRED', expiresAt: '2026-12-10T10:15:00Z' }, now), false);
  assert.equal(isOrderPendingAndValid({ status: 'CANCELLED', expiresAt: '2026-12-10T10:15:00Z' }, now), false);
  assert.equal(isOrderPendingAndValid({ status: 'REVIEW', expiresAt: '2026-12-10T10:15:00Z' }, now), false);

  assert.equal(isOrderPendingAndValid({ status: 'OPEN', expiresAt: '2026-12-10T10:15:00Z' }, now), true);
  assert.equal(isOrderPendingAndValid({ status: 'OPEN', expiresAt: '2026-12-10T10:00:00Z' }, now), false);
  assert.equal(isOrderPendingAndValid({ status: 'OPEN', expiresAt: null }, now), true);

  assert.equal(isCountdownElapsed('2026-12-10T10:15:00Z', now), false);
  assert.equal(isCountdownElapsed('2026-12-10T10:00:00Z', now), true);
  assert.equal(isCountdownElapsed(null, now), false);
});

test('matchesPlanOrder identifies matching Pending order by storedPlanId, order.planId, or planName', () => {
  const order = { orderCode: '100045', planName: 'Pro', status: 'OPEN' };
  assert.equal(matchesPlanOrder(order, proPlan, 4), true);
  assert.equal(matchesPlanOrder(order, proPlan, null), true);
  assert.equal(matchesPlanOrder({ ...order, planName: 'Khác', planId: 4 }, proPlan, null), true);
  assert.equal(matchesPlanOrder(order, plusPlan, 4), false);
  assert.equal(matchesPlanOrder(order, plusPlan, null), false);
  assert.equal(matchesPlanOrder(null, proPlan, 4), false);
});

test('resolvePaymentStep maps every Unified Modal UI state accurately without faking backend EXPIRED', () => {
  const now = Date.parse('2026-12-10T10:00:00Z');
  const openPro = { orderCode: '999', planName: 'Pro', amount: 5000, status: 'OPEN', expiresAt: '2026-12-10T10:25:00Z' };

  assert.equal(resolvePaymentStep({ order: null, selectedPlan: plusPlan, creating: true, nowMs: now }), 'initializing');
  assert.equal(
    resolvePaymentStep({ order: null, selectedPlan: plusPlan, pendingOtherOrder: openPro, nowMs: now }),
    'conflict'
  );
  assert.equal(resolvePaymentStep({ order: null, selectedPlan: null, checking: true, nowMs: now }), 'loading');
  assert.equal(resolvePaymentStep({ order: null, selectedPlan: plusPlan, error: 'Lỗi mạng', nowMs: now }), 'failed');
  assert.equal(resolvePaymentStep({ order: openPro, selectedPlan: proPlan, nowMs: now }), 'processing');

  // Elapsed countdown on an OPEN order enters verifying_expiry instead of faking backend EXPIRED
  assert.equal(
    resolvePaymentStep({
      order: { status: 'OPEN', expiresAt: '2026-12-10T09:59:00Z' },
      selectedPlan: proPlan,
      nowMs: now,
    }),
    'verifying_expiry'
  );

  // Only backend terminal statuses map to terminal states
  assert.equal(resolvePaymentStep({ order: { status: 'PAID' }, selectedPlan: proPlan, nowMs: now }), 'success');
  assert.equal(resolvePaymentStep({ order: { status: 'EXPIRED' }, selectedPlan: proPlan, nowMs: now }), 'expired');
  assert.equal(resolvePaymentStep({ order: { status: 'CANCELLED' }, selectedPlan: proPlan, nowMs: now }), 'cancelled');
  assert.equal(resolvePaymentStep({ order: { status: 'REVIEW' }, selectedPlan: proPlan, nowMs: now }), 'review');
});

test('formatRemainingCountdown and formatTimeVi format valid timestamps and guard invalid inputs', () => {
  const now = Date.parse('2026-12-10T10:00:00Z');
  assert.equal(formatRemainingCountdown('2026-12-10T10:29:56Z', now), '29:56');
  assert.equal(formatRemainingCountdown('2026-12-10T10:00:00Z', now), '00:00');
  assert.equal(formatRemainingCountdown('2026-12-10T09:55:00Z', now), '00:00');
  assert.equal(formatRemainingCountdown(null, now), null);
  assert.equal(formatRemainingCountdown('invalid', now), null);

  assert.equal(formatTimeVi(null), null);
  assert.equal(formatTimeVi('invalid'), null);
  assert.match(formatTimeVi('2026-12-10T10:05:00Z'), /\d{2}:\d{2}\s·\s\d{2}\/\d{2}\/\d{4}/);

  assert.equal(PAYMENT_STATUS_META.OPEN.label, 'Chờ thanh toán');
  assert.equal(PAYMENT_STATUS_META.PAID.label, 'Đã thanh toán');
  assert.equal(PAYMENT_STATUS_META.EXPIRED.label, 'Đã hết hạn');
  assert.equal(PAYMENT_STATUS_META.CANCELLED.label, 'Đã hủy');
  assert.equal(PAYMENT_STATUS_META.REVIEW.label, 'Cần đối soát');
});

test('embedded fallback URL stays strictly on payOS origin and rejects unsafe URLs', () => {
  const origin = 'http://127.0.0.1:5173';
  const url = new URL(buildEmbeddedPayOsUrl('https://pay.payos.vn/web/abc123/', origin));
  assert.equal(url.origin, 'https://pay.payos.vn');
  assert.equal(url.pathname, '/embedded/abc123');
  assert.equal(url.searchParams.get('redirect_uri'), origin + '/host/plan');
  for (const invalid of [
    undefined,
    'http://pay.payos.vn/web/abc123',
    'https://pay.payos.vn.example/web/abc123',
    'https://pay.payos.vn/web/abc123?redirect=https://example.com',
    'https://pay.payos.vn/web/%2e%2e/login',
  ]) {
    assert.equal(buildEmbeddedPayOsUrl(invalid, origin), null);
  }
});

test('Unified PlanPaymentModal renders two-column card layout, underline VietQR & Transfer tabs, Pending conflict, and manual verification', () => {
  const modal = read('src/components/subscription/PlanPaymentModal.jsx');
  const transfer = read('src/components/subscription/PlanBankTransfer.jsx');

  // Unified desktop modal width & dynamic header (visual progress bar only, no two-screen stepper navigation)
  assert.match(modal, /maxWidth="1120px"/);
  assert.match(modal, /Thanh toán gói dịch vụ/);
  assert.match(modal, /Hoàn tất thanh toán để kích hoạt/);
  assert.match(modal, /hs-pay-unified-grid/);
  assert.match(modal, /hs-pay-col-left/);
  assert.match(modal, /hs-pay-col-right/);
  assert.match(modal, /hs-pay-progress/);
  assert.doesNotMatch(modal, /Hủy giao dịch/);

  // Left column 4 white cards use official order values & preserve activation notice without fake tax/discount
  assert.match(modal, /order\?\.planName \|\| selectedPlan\?\.name/);
  assert.match(modal, /order\?\.amount \?\? selectedPlan\?\.price/);
  assert.match(modal, /Quyền lợi nổi bật/);
  assert.match(modal, /extractPlanFeatures\(selectedPlan\)/);
  assert.match(modal, /Thông tin đơn hàng/);
  assert.match(modal, /Phương thức thanh toán/);
  assert.match(modal, /Thanh toán trực tuyến an toàn, bảo mật/);
  assert.match(modal, /Kỳ mới bắt đầu sau các kỳ trả phí đã có/);
  assert.doesNotMatch(modal, /\b(VAT|Thuế|Giảm giá|Mã giảm giá|Khuyến mãi)\b/i);

  // Pending payment has a status banner, automatic confirmation notice, and ZERO manual check buttons
  assert.match(modal, /hs-pay-status-banner/);
  assert.match(modal, /hs-pay-countdown-pill/);
  assert.match(modal, /<PlanBankTransfer[\s\S]*transfer=\{order\.bankTransfer\}/);
  assert.doesNotMatch(modal, /Đã thanh toán, kiểm tra ngay|Đã chuyển khoản, kiểm tra ngay|Kiểm tra trạng thái thanh toán/);
  assert.doesNotMatch(modal, /Đang chờ xác nhận thanh toán|Mã đơn hàng|Sao chép mã đơn hàng|#\{(?:order|pendingOtherOrder)\.orderCode\}/);
  assert.doesNotMatch(transfer, /verificationNotice/);
  assert.match(modal, /Bạn đang có đơn chờ thanh toán cho gói/);
  assert.match(modal, /Tiếp tục thanh toán đơn gói/);
  assert.match(modal, /Không chia sẻ thông tin đăng nhập ngân hàng/);
  assert.match(modal, /Thanh toán thành công/);
  assert.match(modal, /Hoàn tất/);

  // PlanBankTransfer provides underline QR and Transfer tabs, crisp 232px VietQR, live auto-update badge, and copy buttons
  assert.match(transfer, /hs-pay-tabs--underline/);
  assert.match(transfer, /Quét mã QR/);
  assert.match(transfer, /Chuyển khoản/);
  assert.match(transfer, /QRCode\.toDataURL\(qrPayload,/);
  assert.match(transfer, /Quét mã bằng ứng dụng ngân hàng hoặc ví điện tử được payOS hỗ trợ\./);
  assert.match(transfer, /Hệ thống tự cập nhật khi nhận được thanh toán\./);
  assert.match(transfer, /copy: accountNumber/);
  assert.match(transfer, /copy: String\(Math\.round\(Number\(amount \|\| 0\)\)\)/);
  assert.match(transfer, /copy: description/);
  assert.doesNotMatch(transfer, /api\.qrserver|chart\.googleapis|https?:\/\/|zalopay/i);
});

test('HostPlanCheckout, HostPlans, and CSS preserve automatic polling, pending sync, and responsive layouts', () => {
  const checkout = read('src/components/subscription/HostPlanCheckout.jsx');
  const hostPlans = read('src/components/HostPlans.jsx');
  const css = read('src/styles/host-subscription.css');

  // Hook guards double submit, stale poll/check responses, uses automatic polling + realtime, and never cancels OPEN orders on close
  assert.match(checkout, /creatingRef\.current/);
  assert.match(checkout, /activeCodeRef\.current/);
  assert.match(checkout, /useAutoPaymentStatus/);
  assert.match(checkout, /verifyStatusOnce/);
  assert.doesNotMatch(checkout, /checkStatusNow|MANUAL_CHECK_COOLDOWN_MS/);
  assert.match(checkout, /setModalMode\('conflict'\)/);
  assert.match(checkout, /if \(!isOrderPendingAndValid\(currentOrder\)\)/);
  assert.match(checkout, /result\.status === 'PAID'/);
  assert.doesNotMatch(checkout, /#\$?\{order\.orderCode\}/);

  // HostPlans synchronizes Left Column plan with active modalOrder and wires auto expiry check without manual button
  assert.match(hostPlans, /checkout\.modalOrder[\s\S]*catalog\.find/);
  assert.match(hostPlans, /onVerifyExpiry=\{checkout\.verifyStatusOnce\}/);
  assert.doesNotMatch(hostPlans, /onCheckStatus=\{checkout\.checkStatusNow\}/);

  // The desktop grid leaves space for the gap, and the dialog fits smaller screens.
  assert.match(css, /width:\s*min\(1120px,\s*94vw\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /grid-template-columns:\s*minmax\(320px,\s*39%\)\s*minmax\(0,\s*1fr\)/);
  assert.match(css, /\.hs-pay-tabs--underline/);
  assert.match(css, /\.hs-qr-image[\s\S]*width:\s*232px/);
  assert.match(css, /@media \(max-width:\s*1024px\)/);
  assert.match(css, /@media \(max-width:\s*640px\)/);
  assert.match(css, /\.hs-pay-benefits-toggle/);
});
