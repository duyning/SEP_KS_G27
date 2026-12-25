/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của hóa đơn qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * invoice-detail-drawer.test.js · F00857 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { billPaidPercent, vndValue } from '../src/services/room-billing.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('Host Invoice Detail Drawer satisfies layout, 3-tab, overflow menu, and sticky footer contracts', () => {
  const drawer = readSrc('src/components/billing/BillingDetailDrawer.jsx');
  const hostDrawer = readSrc('src/components/HostDrawer.jsx');
  const css = readSrc('src/styles/invoice-detail-drawer.css');

  // Drawer width & sticky structure
  assert.match(css, /width:\s*min\(720px,\s*100vw\)/, 'Desktop drawer should be 680-760px wide');
  assert.match(css, /height:\s*100dvh/);
  assert.match(css, /--hm-control-h:\s*38px/, 'Must fix missing --hm-control-h inside standalone drawer');
  assert.match(css, /@media \(max-width:\s*768px\)/, 'Must adapt cleanly to mobile full-screen');
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /body:has\(dialog\.hm-sheet-root\[open\]\)/, 'Must lock body scroll when drawer opens');

  // HostDrawer supports icon, headerActions, and stickyTop
  assert.match(hostDrawer, /headerActions/);
  assert.match(hostDrawer, /stickyTop/);

  // 3 tabs in exact order: Tổng quan -> Thanh toán -> Lịch sử
  const t1 = drawer.indexOf("label: 'Tổng quan'");
  const t2 = drawer.indexOf("label: 'Thanh toán'");
  const t3 = drawer.indexOf("label: 'Lịch sử'");
  assert.ok(t1 > -1 && t1 < t2 && t2 < t3, 'Tabs must be Tổng quan, Thanh toán, Lịch sử in order');
  assert.match(drawer, /role="tablist"/);
  assert.match(drawer, /ArrowRight/);
  assert.match(drawer, /ArrowLeft/);

  // Header does NOT use invoice code (#043) as main title
  assert.match(drawer, /title=\{isDraft \? 'Hóa đơn nháp' : isCancelled \? 'Hóa đơn đã hủy' : 'Chi tiết hóa đơn'\}/);
  assert.doesNotMatch(drawer, /title=\{.*formatBillCode/);

  // Overflow menu contains Hủy hóa đơn & Tải hóa đơn PDF & Xem hợp đồng liên quan; footer does NOT place Hủy hóa đơn next to Ghi nhận thanh toán
  assert.match(drawer, /role="menu"/);
  assert.match(drawer, /Tải hóa đơn PDF/);
  assert.match(drawer, /Xem hợp đồng liên quan/);
  assert.match(drawer, /Hủy hóa đơn/);
  const footerStart = drawer.indexOf('const footer = (');
  const footerEnd = drawer.indexOf('const subtitleParts =');
  const footerCode = drawer.slice(footerStart, footerEnd);
  assert.doesNotMatch(footerCode, /Hủy hóa đơn/, 'Cancel button must NOT be placed next to Record Payment in footer');
  assert.match(footerCode, /Ghi nhận thanh toán/);
  assert.match(footerCode, /Tải hóa đơn/);
  assert.match(footerCode, /Xem biên nhận/);

  // Email history is bounded initially (5 items + Xem thêm)
  assert.match(drawer, /EMAIL_HISTORY_PAGE_SIZE = 5/);
  assert.match(drawer, /Xem thêm/);

  // Honest SMTP messaging
  assert.match(drawer, /Máy chủ gửi thư đã tiếp nhận/);
});

test('InvoicePaymentQR distinguishes Dynamic VietQR vs Static QR and hides QR when paid', () => {
  const qr = readSrc('src/components/billing/InvoicePaymentQR.jsx');
  assert.match(qr, /VietQR động/);
  assert.match(qr, /QR tĩnh · Nhập tay/);
  assert.match(qr, /const warningText = isDynamicVietQr\s*\?\s*null/s, 'Must not show static QR warning when QR is dynamic VietQR');
  assert.match(qr, /đã thanh toán đủ/i);
  assert.match(qr, /Tải ảnh QR/);
  assert.match(qr, /Sao chép số tài khoản/);
  assert.match(qr, /Sao chép số tiền/);
  assert.match(qr, /Sao chép nội dung chuyển khoản/);
});

test('RecordPaymentDialog supports full/partial shortcuts, live projection, and idempotency', () => {
  const dialog = readSrc('src/components/billing/RecordPaymentDialog.jsx');
  assert.match(dialog, /Thu toàn bộ/);
  assert.match(dialog, /Thu một phần/);
  assert.match(dialog, /Công nợ dự kiến sau khi xác nhận/);
  assert.match(dialog, /requestKeyRef/);
  assert.match(dialog, /enteredValue > currentDebt/);
  assert.match(dialog, /enteredValue <= 0n/);
});

test('billPaidPercent safely handles zero totalAmount without division by zero', () => {
  assert.equal(billPaidPercent({ status: 'UNPAID', totalAmount: '0', paidAmount: '0' }), 0);
  assert.equal(billPaidPercent({ status: 'PARTIAL', totalAmount: '387000', paidAmount: '187000' }), 48);
  assert.equal(billPaidPercent({ status: 'PAID', totalAmount: '387000', paidAmount: '387000' }), 100);
  assert.equal(vndValue('387000'), 387000n);
});
