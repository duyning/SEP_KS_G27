/*
 * Kiểm thử đơn vị cho luồng Thanh toán quảng cáo payOS 2 cột & cơ chế tự động cập nhật trạng thái
 * (áp dụng đồng bộ cho cả Modal thanh toán quảng cáo và Modal mua gói chủ trọ).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAdTransferProps,
  hasDirectAdQr,
  isAdOrderTerminal,
  resolveAdPaymentPhase,
  resolveAdSuccessDescription,
} from '../src/components/ads/ad-payment-helpers.js';
import {
  buildEmbeddedPayOsUrl,
  formatRemainingCountdown,
  isCountdownElapsed,
  parseServerTimestampMs,
} from '../src/components/subscription/payment-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('parseServerTimestampMs & countdown handle both ISO Instant and naive Vietnam LocalDateTime accurately', () => {
  const nowUtc = Date.parse('2026-12-23T09:00:00Z'); // 16:00:00+07:00
  const vnNaiveExpires = '2026-12-23T16:29:44'; // 29m44s sau nowUtc theo múi giờ Việt Nam
  assert.equal(parseServerTimestampMs(vnNaiveExpires), Date.parse('2026-12-23T16:29:44+07:00'));
  assert.equal(formatRemainingCountdown(vnNaiveExpires, nowUtc), '29:44');
  assert.equal(isCountdownElapsed(vnNaiveExpires, nowUtc), false);
  assert.equal(isCountdownElapsed('2026-12-23T15:59:59', nowUtc), true);
  assert.equal(formatRemainingCountdown('2026-12-23T15:59:59', nowUtc), '00:00');
});

test('buildEmbeddedPayOsUrl supports custom returnPath for advertisements while strictly validating payOS origin', () => {
  const origin = 'http://127.0.0.1:5173';
  const svcUrl = new URL(buildEmbeddedPayOsUrl('https://pay.payos.vn/web/adLink99/', origin, '/my-advertisements'));
  assert.equal(svcUrl.origin, 'https://pay.payos.vn');
  assert.equal(svcUrl.pathname, '/embedded/adLink99');
  assert.equal(svcUrl.searchParams.get('redirect_uri'), origin + '/my-advertisements');

  const propUrl = new URL(buildEmbeddedPayOsUrl('https://pay.payos.vn/web/adLink88', origin, '/host/advertisements'));
  assert.equal(propUrl.searchParams.get('redirect_uri'), origin + '/host/advertisements');

  assert.equal(buildEmbeddedPayOsUrl('https://evil.example/web/abc', origin, '/my-advertisements'), null);
});

test('resolveAdPaymentPhase enforces backend source-of-truth for PAID, EXPIRED, mismatch, and verifying_expiry', () => {
  const nowMs = Date.parse('2026-12-23T09:00:00Z');
  const activeOrder = {
    orderCode: 'ADS261223RJSPCY',
    paymentStatus: 'PENDING',
    expiresAt: '2026-12-23T16:29:44',
    qrPayload: '000201010212-vietqr-payload',
    bankBin: '970422',
    bankCode: 'MB',
    accountNumber: 'VQR123456',
    accountName: 'NESTHUB',
    transferContent: 'ADS 00042',
  };

  assert.equal(isAdOrderTerminal(activeOrder), false);
  assert.equal(hasDirectAdQr(activeOrder), true);
  assert.equal(resolveAdPaymentPhase({ orderView: activeOrder, nowMs }), 'pending');

  // Hết thời gian trên client nhưng backend vẫn PENDING -> verifying_expiry (tuyệt đối không tự giả EXPIRED)
  assert.equal(
    resolveAdPaymentPhase({
      orderView: { ...activeOrder, expiresAt: '2026-12-23T15:59:00' },
      nowMs,
    }),
    'verifying_expiry'
  );

  // Trạng thái kết thúc từ backend
  assert.equal(isAdOrderTerminal({ paymentStatus: 'PAID' }), true);
  assert.equal(isAdOrderTerminal({ paymentStatus: 'EXPIRED' }), true);
  assert.equal(isAdOrderTerminal({ paymentStatus: 'PARTIALLY_PAID' }), true);
  assert.equal(isAdOrderTerminal({ paymentStatus: 'OVERPAID' }), true);

  assert.equal(resolveAdPaymentPhase({ orderView: { ...activeOrder, paymentStatus: 'PAID' }, nowMs }), 'paid');
  assert.equal(resolveAdPaymentPhase({ orderView: { ...activeOrder, paymentStatus: 'EXPIRED' }, nowMs }), 'expired');
  assert.equal(resolveAdPaymentPhase({ orderView: { ...activeOrder, paymentStatus: 'PARTIALLY_PAID' }, nowMs }), 'mismatch');
  assert.equal(resolveAdPaymentPhase({ orderView: { ...activeOrder, paymentStatus: 'OVERPAID' }, nowMs }), 'mismatch');

  // Chuyển đổi props sang PlanBankTransfer
  const transfer = buildAdTransferProps(activeOrder);
  assert.deepEqual(transfer, {
    bankBin: '970422',
    bankName: 'MB',
    accountNumber: 'VQR123456',
    accountName: 'NESTHUB',
    description: 'ADS 00042',
    qrPayload: '000201010212-vietqr-payload',
    qrDataUrl: null,
  });

  // Thông điệp thành công phản ánh đúng trạng thái chiến dịch thật
  assert.match(resolveAdSuccessDescription({ campaignStatus: 'ACTIVE', orderType: 'INITIAL' }), /đã được kích hoạt/);
  assert.match(resolveAdSuccessDescription({ campaignStatus: 'ACTIVE', orderType: 'INITIAL' }), /đã được kích hoạt/);
  assert.match(resolveAdSuccessDescription({ campaignStatus: 'ACTIVE', orderType: 'RENEWAL' }), /gia hạn thành công/);
});

test('AdvertisementPurchaseModal uses 2-column direct QR layout, auto polling, and ZERO manual check buttons', () => {
  const modal = readFrontend('src/components/ads/AdvertisementPurchaseModal.jsx');
  const planModal = readFrontend('src/components/subscription/PlanPaymentModal.jsx');
  const autoHook = readFrontend('src/hooks/useAutoPaymentStatus.js');

  // Cả 2 modal đều KHÔNG chứa nút kiểm tra thanh toán thủ công
  const modalCode = modal.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  const planCode = planModal.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  for (const forbidden of [
    'Đã chuyển khoản, kiểm tra ngay',
    'Đã thanh toán, kiểm tra ngay',
    'Kiểm tra trạng thái thanh toán',
    'Mở trang thanh toán payOS',
  ]) {
    assert.equal(modalCode.includes(forbidden), false, `Advertisement modal must not contain: ${forbidden}`);
    assert.equal(planCode.includes(forbidden), false, `Host plan modal must not contain: ${forbidden}`);
  }

  // Modal quảng cáo sử dụng bố cục 2 cột đồng bộ PlanPaymentModal + hiển thị QR trực tiếp qua PlanBankTransfer
  assert.match(modal, /hs-pay-modal--unified/);
  assert.match(modal, /hs-pay-unified-grid/);
  assert.match(modal, /hs-pay-col-left/);
  assert.match(modal, /hs-pay-col-right/);
  assert.match(modal, /hs-pay-progress/);
  assert.match(modal, /hs-pay-status-banner/);
  assert.match(modal, /hs-pay-countdown-pill/);
  assert.match(modal, /<PlanBankTransfer/);
  assert.match(modal, /buildEmbeddedPayOsUrl/);
  assert.match(modal, /useAutoPaymentStatus/);
  assert.match(modal, /advertisement\.order\.updated/);
  assert.match(modal, /Hệ thống tự cập nhật khi nhận được thanh toán\./);
  assert.match(modal, /Thanh toán thành công/);
  assert.match(modal, /Đơn thanh toán đã hết hạn/);
  assert.match(modal, /Xem quảng cáo của tôi/);

  // Hook useAutoPaymentStatus đảm bảo: single timeout, visibility-aware, exponential backoff, realtime & cleanup
  assert.match(autoHook, /visibilitychange/);
  assert.match(autoHook, /document\.visibilityState === 'hidden'/);
  assert.match(autoHook, /subscribeRealtime/);
  assert.match(autoHook, /AbortController/);
  assert.match(autoHook, /Math\.pow\(2,/);
  assert.match(autoHook, /clearTimeout/);
});

test('Backend advertisement payment DTO & services return raw qrPayload, allow alphanumeric payOS virtual accounts, and emit realtime events', () => {
  const dtos = readBackend('src/main/java/org/hlrcs/dto/advertisement/AdvertisementDtos.java');
  const adService = readBackend('src/main/java/org/hlrcs/service/AdvertisementService.java');
  const payOsClient = readBackend('src/main/java/org/hlrcs/payment/provider/PayOsClient.java');
  const webhookSvc = readBackend('src/main/java/org/hlrcs/service/AdvertisementPaymentWebhookService.java');
  const adPayOsSvc = readBackend('src/main/java/org/hlrcs/service/AdvertisementPayOsService.java');

  assert.match(dtos, /String qrPayload/);
  assert.match(dtos, /AdCampaignStatus campaignStatus/);
  assert.match(dtos, /List<String> benefits/);

  assert.match(adService, /o\.getPayOsQrPayload\(\)/);
  assert.match(payOsClient, /\[A-Za-z0-9\]\{1,40\}/);
  assert.match(webhookSvc, /advertisement\.order\.updated/);
  assert.match(adPayOsSvc, /advertisement\.order\.updated/);
  assert.match(adPayOsSvc, /@Scheduled/);
});
