/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của đặt cọc qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «public-deposit-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * public-deposit-redesign.test.js · F00879 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeCountdownState,
  computePropertyOverview,
  DEPOSIT_STATUS_META,
  depositMoney,
  depositRoomName,
  getRoomStatusMeta,
  groupRoomsByFloor,
  normalizePhoneInput,
  resolveDefaultOpenFloorKey,
  TERMINAL_DEPOSIT_STATUSES,
  validateBookingForm,
} from '../src/components/public-deposit/public-deposit-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('mixed deposits accept whole VND and leave a positive transfer', async () => {
  const { splitDeposit } = await import('../src/components/public-deposit/public-deposit-helpers.js');
  for (const input of ['200000', '200.000']) {
    assert.deepEqual(splitDeposit(500000, input), { cash: 200000, transfer: 300000 });
  }
  assert.equal(splitDeposit(500000, '499999').transfer, 1);
  for (const input of ['', '0', '-1', '1.5', '2e3', '1,2', '500000', '600000']) {
    assert.equal(splitDeposit(500000, input), null);
  }
});

test('depositMoney keeps amount and currency unit unbreakable, and status mapping covers all backend enums', () => {
  const formatted = depositMoney(3500000);
  assert.ok(formatted.includes('\u00A0đ'), 'must use non-breaking space before currency unit');
  assert.equal(depositMoney(null), 'Chưa cập nhật');
  assert.equal(depositRoomName('101'), 'Phòng 101');
  assert.equal(depositRoomName('Phòng 202'), 'Phòng 202');

  assert.equal(getRoomStatusMeta({ status: 'AVAILABLE', held: false }).key, 'available');
  assert.equal(getRoomStatusMeta({ status: 'AVAILABLE', held: true }).key, 'held');
  assert.equal(getRoomStatusMeta({ status: 'AVAILABLE', held: true }).bookable, false);
  assert.equal(getRoomStatusMeta({ status: 'SOON_AVAILABLE', daysUntilAvailable: 4, held: false }).label, 'Sắp trống · 4 ngày');
  assert.equal(getRoomStatusMeta({ status: 'OCCUPIED', held: false }).key, 'occupied');
  assert.equal(getRoomStatusMeta({ status: 'OCCUPIED', held: false }).bookable, false);

  for (const status of ['WAITING_TRANSFER', 'PENDING_CASH_CONFIRM', 'PAID', 'EXPIRED', 'CANCELLED', 'REQUIRES_REVIEW']) {
    assert.ok(DEPOSIT_STATUS_META[status]?.label, `Missing metadata for ${status}`);
  }
  assert.equal(TERMINAL_DEPOSIT_STATUSES.has('PAID'), true);
  assert.equal(TERMINAL_DEPOSIT_STATUSES.has('EXPIRED'), true);
  assert.equal(TERMINAL_DEPOSIT_STATUSES.has('WAITING_TRANSFER'), false);
});

test('groupRoomsByFloor, resolveDefaultOpenFloorKey, and computePropertyOverview handle filtering and auto-open floor', () => {
  const rooms = [
    { roomId: 1, number: '101', floor: 'Tầng 1', status: 'AVAILABLE', held: true },
    { roomId: 2, number: '201', floor: 'Tầng 2', status: 'AVAILABLE', held: false },
    { roomId: 3, number: '202', floor: 'Tầng 2', status: 'SOON_AVAILABLE', daysUntilAvailable: 2, held: false },
    { roomId: 4, number: '301', floor: 'Tầng 3', status: 'AVAILABLE', held: false },
  ];

  const overview = computePropertyOverview(rooms);
  assert.deepEqual(overview, {
    totalFloors: 3,
    totalRooms: 4,
    availableRooms: 2,
    heldRooms: 1,
  });

  const allGroups = groupRoomsByFloor(rooms, { onlyAvailable: false });
  assert.equal(allGroups.length, 3);
  // Tầng 1 has only a held room (0 available), so Tầng 2 must be auto-opened first
  assert.equal(resolveDefaultOpenFloorKey(allGroups), 'Tầng 2');

  const onlyAvailGroups = groupRoomsByFloor(rooms, { onlyAvailable: true });
  assert.deepEqual(onlyAvailGroups.map(g => g.key), ['Tầng 2', 'Tầng 3']);
  assert.equal(resolveDefaultOpenFloorKey(onlyAvailGroups), 'Tầng 2');
});

test('validateBookingForm validates Vietnamese name and phone accurately', () => {
  assert.deepEqual(validateBookingForm({ name: 'Nguyễn Văn A', phone: '0912 345 678' }), {});
  assert.deepEqual(validateBookingForm({ name: 'Trần B', phone: '+84987654321' }), {});
  assert.equal(normalizePhoneInput('0912-345.678'), '0912345678');

  const bad = validateBookingForm({ name: 'A', phone: '12345' });
  assert.ok(bad.name);
  assert.ok(bad.phone);
});

test('computeCountdownState derives remaining time strictly from expiresAt without resetting', () => {
  const now = Date.parse('2026-12-10T10:00:00Z');
  const half = computeCountdownState('2026-12-10T10:15:00Z', now, 1800);
  assert.equal(half.hasDeadline, true);
  assert.equal(half.formatted, '15:00');
  assert.equal(half.percent, 50);
  assert.equal(half.timedOut, false);

  const tenMinuteHold = computeCountdownState('2026-12-10T10:05:00Z', now, 600);
  assert.equal(tenMinuteHold.formatted, '05:00');
  assert.equal(tenMinuteHold.percent, 50);

  const expired = computeCountdownState('2026-12-10T09:59:50Z', now, 1800);
  assert.equal(expired.formatted, '00:00');
  assert.equal(expired.percent, 0);
  assert.equal(expired.timedOut, true);

  const missing = computeCountdownState(null, now);
  assert.equal(missing.hasDeadline, false);
});

test('Public booking & deposit screens satisfy Mobile-First UI, stepper, radio cards, QR checkout, and backend preservation contracts', () => {
  const page = read('src/pages/public/RoomDepositPage.jsx');
  const detail = read('src/components/public-deposit/RoomDetailDialog.jsx');
  const booking = read('src/components/public-deposit/DepositBookingDialog.jsx');
  const checkout = read('src/components/public-deposit/PaymentCheckoutDialog.jsx');
  const css = read('src/styles/public-deposit.css');

  // Screen 1: Header, Property Overview, Filter Switch, Accordion, realtime subscription cleanup
  assert.match(page, /<BrandLogo/);
  assert.match(page, /Đơn cọc của bạn/);
  assert.match(page, /Chỉ hiển thị phòng còn trống/);
  assert.match(page, /Tổng số tầng/);
  assert.match(page, /Tổng số phòng/);
  assert.match(page, /resolveDefaultOpenFloorKey/);
  assert.match(page, /realtime\.watchDeposit\(activeOrderCode, activeReceiptToken\)/);
  assert.match(page, /sessionStorage\.getItem\(`deposit-\$\{houseId\}`\)/);

  // Screen 2: Gallery swipe + thumbnails + collapsible description + sticky action bar
  assert.match(detail, /onTouchStart/);
  assert.match(detail, /onTouchEnd/);
  assert.match(detail, /pbd-thumbs/);
  assert.match(detail, /Xem thêm/);
  assert.match(detail, /Đặt cọc ngay/);
  assert.match(detail, /Đang có đơn giữ phòng/);
  assert.match(detail, /pbd-sticky-bar/);

  // Screen 3: Progress stepper, Room Summary Card, field validation, inputMode="tel", Radio Cards, contextual CTAs
  assert.match(booking, /<BookingStepper currentStep=\{1\}/);
  assert.match(booking, /pbd-room-summary/);
  assert.match(booking, /inputMode="tel"/);
  assert.match(booking, /role="radiogroup"/);
  assert.match(booking, /Chuyển khoản ngân hàng qua VietQR/);
  assert.match(booking, /Tiền mặt – chờ chủ trọ xác nhận/);
  assert.match(booking, /Xác nhận và thanh toán/);
  assert.match(booking, /Xác nhận đặt cọc/);
  assert.doesNotMatch(booking, /<select\b/);

  // Screen 4: Payment Checkout, countdown bar, VietQR + Save QR, Copyable fields, Cash without QR, all backend states
  assert.match(checkout, /Thanh toán đặt cọc/);
  assert.match(checkout, /pbd-countdown-bar/);
  assert.match(checkout, /Lưu mã QR/);
  assert.match(checkout, /Kiểm tra thanh toán/);
  assert.match(checkout, /Chờ chủ trọ xác nhận tiền mặt/);
  assert.match(checkout, /Thanh toán thành công/);
  assert.match(checkout, /Đặt cọc thành công/);
  assert.match(checkout, /Đơn đặt cọc đã hết hạn/);
  assert.match(checkout, /Đơn đặt cọc đã bị hủy/);
  assert.match(checkout, /Cần chủ trọ đối soát giao dịch/);
  assert.match(checkout, /Mất kết nối mạng/);
  // QR only shown for WAITING_TRANSFER, never for PENDING_CASH_CONFIRM
  assert.match(checkout, /\{isWaitingTransfer && !showContactForm && \([\s\S]*order\.qrUrl/);

  // Responsive Mobile-First CSS: 100dvh full-screen modal on mobile, safe-area-inset-bottom, 2-col detail on desktop, 48px inputs/buttons
  assert.match(css, /100dvh/);
  assert.match(css, /safe-area-inset-bottom/);
  assert.match(css, /min-height:\s*48px/);
  assert.match(css, /@media \(max-width:\s*767px\)/);
  assert.match(css, /@media \(min-width:\s*1024px\)/);
  assert.match(css, /white-space:\s*nowrap/);
});
