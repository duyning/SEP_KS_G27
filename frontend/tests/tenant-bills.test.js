/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của người thuê qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «tenant-billing-helpers.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * tenant-bills.test.js · F00921 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  computeSummaryFromBills,
  filterTenantBills,
  invoicePeriodLabel,
  paginateItems,
  sortTenantBills,
  submissionStatusMeta,
  validateProofImageSignature,
} from '../src/components/tenant-billing/tenant-billing-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('tenant billing sorts overdue first, then upcoming due, then remaining unpaid', () => {
  const now = Date.parse('2026-11-29T00:00:00Z');
  const bills = [
    { id: 1, status: 'UNPAID', overdue: false, dueDate: '2026-12-20', month: '2026-12' },
    { id: 2, status: 'UNPAID', overdue: false, dueDate: '2026-12-02', month: '2026-11' },
    { id: 3, status: 'PARTIAL', overdue: true, dueDate: '2026-11-15', month: '2026-11' },
    { id: 4, status: 'UNPAID', overdue: true, dueDate: '2026-11-05', month: '2026-10' },
  ];

  const sorted = sortTenantBills(bills, 'unpaid', now);
  assert.deepEqual(
    sorted.map(b => b.id),
    [4, 3, 2, 1]
  );
});

test('total summary stays independent of filters and pagination and excludes cancelled/draft bills', () => {
  const bills = [
    { id: 1, invoiceType: 'RENT_AND_SERVICE', status: 'UNPAID', overdue: true, outstanding: '2200000', pendingProofCount: 1 },
    { id: 2, invoiceType: 'UTILITIES', status: 'PARTIAL', overdue: false, outstanding: '350000', pendingProofCount: 0 },
    { id: 3, invoiceType: 'RENT_AND_SERVICE', status: 'PAID', overdue: false, outstanding: '0', prepaid: true, pendingProofCount: 0 },
    { id: 4, invoiceType: 'UTILITIES', status: 'CANCELLED', overdue: false, outstanding: '999999', pendingProofCount: 0 },
    { id: 5, invoiceType: 'UTILITIES', status: 'DRAFT', overdue: false, outstanding: '888888', pendingProofCount: 0 },
  ];

  const summary = computeSummaryFromBills(bills);
  assert.equal(summary.totalOutstanding, '2550000');
  assert.equal(summary.rentServiceOutstanding, '2200000');
  assert.equal(summary.utilitiesOutstanding, '350000');
  assert.equal(summary.unpaidBillCount, 2);
  assert.equal(summary.overdueBillCount, 1);
  assert.equal(summary.paidBillCount, 1);
  assert.equal(summary.pendingConfirmationCount, 1);

  const onlyUtilities = filterTenantBills(bills, { tab: 'unpaid', invoiceType: 'UTILITIES' });
  assert.equal(onlyUtilities.length, 1);
  assert.equal(onlyUtilities[0].id, 2);

  const page1 = paginateItems(bills, 1, 2);
  assert.equal(page1.items.length, 2);
  assert.equal(page1.totalPages, 3);
  assert.equal(summary.totalOutstanding, '2550000');
});

test('multi-month period label and submission status separation work accurately', () => {
  const multiMonth = {
    invoiceType: 'RENT_AND_SERVICE',
    billingCycleMonths: 3,
    rentFrom: '2026-11-01',
    rentThrough: '2027-01-31',
    month: '2026-11',
  };
  assert.match(invoicePeriodLabel(multiMonth), /01\/11\/2026 – 31\/01\/2027 \(3 tháng\)/);

  assert.equal(submissionStatusMeta({ status: 'PENDING' }).label, 'Chờ chủ trọ xác nhận');
  assert.equal(submissionStatusMeta({ status: 'REJECTED' }).label, 'Bị từ chối');
  assert.equal(submissionStatusMeta({ status: 'APPROVED' }).label, 'Đã xác nhận');
  assert.equal(submissionStatusMeta({ submissionStatus: 'CONFIRMED' }).label, 'Đã xác nhận');
});

test('proof image signature validation verifies magic bytes, MIME, and 5MB cap', () => {
  const pngHeader = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13]);
  assert.equal(validateProofImageSignature(pngHeader, 'image/png', 1024).valid, true);

  const jpegHeader = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0, 16, 0x4a, 0x46, 0x49, 0x46, 0, 1]);
  assert.equal(validateProofImageSignature(jpegHeader, 'image/jpeg', 1024).valid, true);

  const fakePng = new Uint8Array([0x3c, 0x73, 0x63, 0x72, 0x69, 0x70, 0x74, 0x3e, 0, 0, 0, 0]);
  assert.equal(validateProofImageSignature(fakePng, 'image/png', 1024).valid, false);

  assert.equal(validateProofImageSignature(pngHeader, 'application/pdf', 1024).valid, false);
  assert.equal(validateProofImageSignature(pngHeader, 'image/png', 6 * 1024 * 1024).valid, false);
});

test('the public menu and direct bills route share the tenant contract check', () => {
  const layout = readSrc('src/layouts/PortalLayout.jsx');
  const navbar = readSrc('src/components/layout/PublicNavbar.jsx');

  assert.match(layout, /<TenantBillingProvider billsPage=\{screen\.kind === 'tenantBills'\}>[\s\S]*?<PublicNavbar \/>[\s\S]*?<\/TenantBillingProvider>/);
  assert.match(navbar, /const canViewBills = useTenantBillingAccess\(\)/);
  assert.match(navbar, /\{canViewBills && \(\s*<li>\s*<NavLink [^>]*to="\/my-bills"/);
});

test('tenant bills CSS and components enforce centered 55/45 modal, zero !important hacks, and renamed menu', () => {
  const css = readSrc('src/styles/tenant-bills.css');
  const navbar = readSrc('src/components/layout/PublicNavbar.jsx');
  const screens = readSrc('src/routing/screens.js');
  const detailModal = readSrc('src/components/tenant-billing/TenantInvoiceDetailModal.jsx');
  const page = readSrc('src/pages/public/TenantBillsPage.jsx');

  assert.doesNotMatch(css, /!important/);
  assert.match(css, /\.prototype-tenant-bills dialog\.portal-modal\.tb-modal/);
  assert.match(css, /inset:\s*0;/);
  assert.match(css, /margin:\s*auto;/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*55fr\)\s*minmax\(0,\s*45fr\)/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);

  assert.match(navbar, /Hóa đơn &amp; thanh toán/);
  assert.doesNotMatch(navbar, /Phiếu thu &amp; thanh toán/);
  assert.match(screens, /'\/my-bills',\s*'member',\s*'Hóa đơn & thanh toán'/);

  assert.match(detailModal, /Chi tiết hóa đơn/);
  assert.match(detailModal, /VietQR động/);
  assert.match(page, /tenantBillingApi\.summary/);
  assert.match(page, /tenantBillingApi\s*\.paymentHistory/);
});
