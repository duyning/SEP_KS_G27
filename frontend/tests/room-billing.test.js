/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của phòng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Điểm đọc đầu tiên gồm «readSrc».
 * room-billing.test.js · F00886 · docs/modules/M02.md.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  billCollectionRate,
  billPaidPercent,
  billTotals,
  billingSettingsPath,
  buildBillsCsv,
  buildRentServiceRows,
  buildUnifiedRoomRows,
  buildUtilityRows,
  candidateNeedsBilling,
  candidateNeedsSupplementalUtilities,
  candidateUtilityStatuses,
  describeDueDayRule,
  dispatchStatuses,
  emailStatuses,
  filterBills,
  filterUnifiedRoomRows,
  formatBillCode,
  formatRoomCode,
  formatVndInput,
  invoiceTypeLabels,
  monthDateRangeLabel,
  preparationStatuses,
  reconciliationStatusMeta,
  roomBillingPath,
  vndDigits,
  vndValue,
} from '../src/services/room-billing.js';

const issuedPartial = {
  id: 1, roomId: 102, roomNumber: 'P.102', tenantName: 'Duy Ninh', month: '2026-11',
  kind: 'MAIN', dueDate: '2026-11-21', status: 'PARTIAL', overdue: true,
  dispatchStatus: 'SENT', viewedAt: null,
  rentAmount: '2200000', includesUtilities: false, electricityAmount: '0', waterAmount: '0',
  totalAmount: '2350000', paidAmount: '300000', outstanding: '2050000',
};
const draftBill = {
  id: 2, roomId: 103, roomNumber: '103', tenantName: 'Lan Anh', month: '2026-11',
  kind: 'MAIN', dueDate: '2026-11-25', status: 'DRAFT', overdue: false,
  dispatchStatus: 'NOT_SENT', viewedAt: null,
  rentAmount: '2200000', includesUtilities: false, electricityAmount: '0', waterAmount: '0',
  totalAmount: '2200000', paidAmount: '0', outstanding: '2200000',
};

test('billTotals excludes DRAFT and CANCELLED bills and billCollectionRate formats 1-decimal percentage in vi-VN', () => {
  const cancelledBill = { ...draftBill, id: 9, status: 'CANCELLED', totalAmount: '5000000', outstanding: '5000000' };
  const totals = billTotals([issuedPartial, draftBill, cancelledBill]);
  assert.equal(totals.total, 2350000n);
  assert.equal(totals.paid, 300000n);
  assert.equal(totals.outstanding, 2050000n);
  assert.equal(totals.issuedCount, 1);
  assert.equal(totals.unpaidCount, 1);
  assert.equal(totals.overdueCount, 1);

  const rate = billCollectionRate(totals);
  assert.equal(rate.label, '12,7%');
  assert.equal(billCollectionRate({ total: 0n, paid: 0n }).label, '0%');
  assert.equal(billCollectionRate({ total: 1000n, paid: 1000n }).label, '100%');
});

test('unified room rows merge candidates and bills accurately and filter by status/email/room/query', () => {
  const candidates = [
    {
      roomId: 101,
      roomNumber: '101',
      tenantName: 'Nguyễn Văn A',
      tenantEmail: 'a@test.vn',
      tenancyKey: 'k-101',
      preparationStatus: 'READY',
      rent: { amount: '3000000' },
      utilities: { electricityAmount: '200000', waterAmount: '100000' },
      electricityStatus: 'FINALIZED',
      waterStatus: 'FINALIZED',
      mainBillId: null,
    },
    {
      roomId: 102,
      roomNumber: 'P.102',
      tenantName: 'Duy Ninh',
      tenantEmail: 'ninh@test.vn',
      tenancyKey: 'k-102',
      preparationStatus: 'ALREADY_BILLED',
      mainBillId: 1,
    },
    {
      roomId: 104,
      roomNumber: '104',
      tenantName: 'Trần B',
      tenantEmail: '',
      tenancyKey: 'k-104',
      preparationStatus: 'MISSING_DATA',
      electricityStatus: 'UNRECORDED',
      waterStatus: 'NOT_APPLICABLE',
      missingReasons: ['Chưa chốt tiền điện'],
      mainBillId: null,
    },
  ];
  const rows = buildUnifiedRoomRows(candidates, [issuedPartial], '2026-11');
  assert.equal(rows.length, 3);
  assert.equal(rows[0].canSelectToCreate, true);
  assert.equal(rows[1].bill?.id, 1);
  assert.equal(rows[1].canSelectToCreate, false);
  assert.equal(rows[2].canSelectToCreate, false);
  assert.equal(rows[2].preparationStatus, 'MISSING_DATA');

  assert.equal(filterUnifiedRoomRows(rows, { status: 'READY' }).length, 1);
  assert.equal(filterUnifiedRoomRows(rows, { status: 'MISSING_DATA' }).length, 1);
  assert.equal(filterUnifiedRoomRows(rows, { status: 'OVERDUE' }).length, 1);
  assert.equal(filterUnifiedRoomRows(rows, { query: 'Duy Ninh' }).length, 1);
  assert.equal(emailStatuses.SENT, 'SMTP đã tiếp nhận');
  assert.equal(emailStatuses.FAILED, 'Gửi email lỗi');
  assert.equal(preparationStatuses.READY, 'Đến kỳ lập hóa đơn');
  assert.equal(preparationStatuses.PREPAID, 'Đã đóng trước');
  assert.equal(candidateUtilityStatuses.NOT_APPLICABLE, 'Không áp dụng');
  assert.equal(invoiceTypeLabels.RENT_AND_SERVICE, 'Tiền phòng & dịch vụ');
  assert.equal(invoiceTypeLabels.UTILITIES, 'Tiền điện & nước');
  assert.equal(invoiceTypeLabels.LEGACY_COMBINED, 'Hóa đơn trước đây');
});

test('separated row builders isolate RENT_AND_SERVICE from UTILITIES cleanly', () => {
  const cands = [
    {
      roomId: 201,
      roomNumber: '201',
      tenantName: 'Nguyễn A',
      tenancyKey: 't-201',
      rentServicePreparationStatus: 'READY',
      utilityPreparationStatus: 'MISSING_DATA',
      utilityMissingReasons: ['Thiếu chỉ số điện'],
      rent: { amount: '3000000' },
      contractServices: [{ code: 'NET', name: 'Internet', amount: '100000', billingMethod: 'FIXED', cycleMonths: 1, alreadyBilled: false }],
      rentServiceEstimatedTotal: '3100000',
      utilityEstimatedTotal: '0',
      electricityStatus: 'UNRECORDED',
      waterStatus: 'NOT_APPLICABLE',
    },
  ];
  const rentRows = buildRentServiceRows(cands, [], '2026-11');
  const utilRows = buildUtilityRows(cands, [], '2026-11');
  assert.equal(rentRows.length, 1);
  assert.equal(rentRows[0].canSelectToCreate, true);
  assert.equal(rentRows[0].totalAmount, '3100000');
  assert.equal(utilRows.length, 1);
  assert.equal(utilRows[0].canSelectToCreate, false);
  assert.equal(utilRows[0].preparationStatus, 'MISSING_DATA');
});

test('formatRoomCode never duplicates P. prefix and formatting helpers behave accurately', () => {
  assert.equal(formatRoomCode('P.102'), 'P.102');
  assert.equal(formatRoomCode('102'), 'P.102');
  assert.equal(formatRoomCode('Phòng 104'), 'P.104');
  assert.equal(formatBillCode(1), '#001');
  assert.equal(formatBillCode(1234), '#1234');
  assert.equal(formatVndInput('2350000'), '2.350.000');
  assert.equal(vndDigits('2.350.000'), '2350000');
  assert.equal(vndValue('2350000'), 2350000n);
  assert.equal(billPaidPercent(issuedPartial), 12);
  assert.equal(billPaidPercent(draftBill), 0);
  assert.equal(describeDueDayRule(15), '');
  assert.ok(describeDueDayRule(31).includes('ngày cuối cùng'));
  assert.equal(monthDateRangeLabel('2026-11'), '01/11/2026 – 30/11/2026');
  assert.equal(billingSettingsPath(1), '/host/billing/settings?propertyId=1#receiving-accounts');
  assert.equal(reconciliationStatusMeta.NOT_CONFIGURED.label, 'Chưa kết nối ngân hàng');
  assert.equal(reconciliationStatusMeta.CONNECTED.label, 'Đối soát tự động đang hoạt động');
});

test('pending candidate filtering excludes already-billed tenancies except intentional supplemental utility bills', () => {
  const unbilled = { tenancyKey: 't-1', mainBillId: null, mainIssued: false, issue: null, utilities: null };
  const billedComplete = {
    tenancyKey: 't-2', mainBillId: 1, mainIssued: true, issue: null,
    utilities: { electricityAmount: '100000', waterAmount: '50000' }, utilitiesAlreadyBilled: true, utilityBillId: null,
  };
  const needsSupp = {
    tenancyKey: 't-3', mainBillId: 3, mainIssued: true, issue: null,
    utilities: { electricityAmount: '100000', waterAmount: '50000' }, utilitiesAlreadyBilled: false, utilityBillId: null,
  };
  assert.equal(candidateNeedsBilling(unbilled), true);
  assert.equal(candidateNeedsBilling(billedComplete), false);
  assert.equal(candidateNeedsBilling(needsSupp), true);
  assert.equal(candidateNeedsSupplementalUtilities(needsSupp), true);
});

test('filterBills supports room, payment status, dispatchStatus, overdue, search and CSV export without P.P.', () => {
  assert.equal(filterBills([issuedPartial, draftBill], [], { status: 'OVERDUE' }).length, 1);
  assert.equal(filterBills([issuedPartial, draftBill], [], { status: 'DRAFT' }).length, 1);
  assert.equal(filterBills([issuedPartial, draftBill], [], { dispatchStatus: 'SENT' }).length, 1);
  assert.equal(filterBills([issuedPartial, draftBill], [], { dispatchStatus: 'VIEWED' }).length, 0);
  assert.equal(filterBills([issuedPartial, draftBill], [], { query: '#001' }).length, 1);
  assert.equal(filterBills([issuedPartial, draftBill], [], { query: 'Duy Ninh' }).length, 1);
  assert.equal(filterBills([issuedPartial, draftBill], [], { roomFilter: '103' }).length, 1);
  const csv = buildBillsCsv([issuedPartial], { propertyName: 'Nhà trọ A', month: '2026-11' });
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes('#001'));
  assert.ok(csv.includes('P.102'));
  assert.ok(!csv.includes('P.P.102'));
  assert.ok(csv.includes('2350000'));
});

test('redesigned billing screens, settings route, VietQR, 2-col send modal and contrast fix are wired cleanly', () => {
  const root = path.resolve(import.meta.dirname, '..');
  /*
   * Điểm gọi chính gồm «fs.readFileSync», «path.join».
   * Nhận «rel» từ bên gọi.
   */
  const readSrc = rel => fs.readFileSync(path.join(root, rel), 'utf8');

  assert.equal(roomBillingPath(1, 10, '2026-11'), '/host/billing?propertyId=1&roomId=10&month=2026-11');
  assert.equal(dispatchStatuses.NOT_SENT, 'Chưa gửi');
  assert.equal(dispatchStatuses.SENT, 'Đã gửi');
  assert.equal(candidateUtilityStatuses.FINALIZED, 'Đã chốt');
  assert.equal(candidateUtilityStatuses.SAVED, 'Chưa chốt');

  const hostNav = readSrc('src/routing/host-navigation.js');
  const screens = readSrc('src/routing/screens.js');
  const roomsPage = readSrc('src/pages/host/HostRoomsPage.jsx');
  const hostBillingPage = readSrc('src/pages/host/HostBillingPage.jsx');
  const settingsPage = readSrc('src/pages/host/HostBillingSettingsPage.jsx');
  const invoiceAccountsPage = readSrc('src/pages/host/HostInvoiceAccountsPage.jsx');
  const header = readSrc('src/components/billing/BillingPageHeader.jsx');
  const kpi = readSrc('src/components/billing/BillingKpiCards.jsx');
  const billingPage = readSrc('src/components/RoomBillingPage.jsx');
  const separatedTable = readSrc('src/components/billing/BillingSeparatedTable.jsx');
  const confirmModal = readSrc('src/components/billing/InvoiceCreateConfirmModal.jsx');
  const detailDrawer = readSrc('src/components/billing/BillingDetailDrawer.jsx');
  const draftDrawer = readSrc('src/components/billing/BillingDraftDrawer.jsx');
  const sendModal = readSrc('src/components/billing/BillingSendModal.jsx');
  const qrComponent = readSrc('src/components/billing/InvoicePaymentQR.jsx');
  const invPreview = readSrc('src/components/billing/InvoicePreview.jsx');
  const tenantPage = readSrc('src/pages/public/TenantBillsPage.jsx');
  const navbar = readSrc('src/components/layout/PublicNavbar.jsx');
  const billingCss = readSrc('src/styles/room-billing.css');
  const elecPage = readSrc('src/pages/host/ElectricityManagementPage.jsx');
  const waterPage = readSrc('src/pages/host/WaterManagementPage.jsx');

  // Sidebar group TÀI CHÍNH & TIỆN ÍCH -> Hóa đơn & công nợ (/host/billing) + Thiết lập thanh toán (/host/billing/settings)
  assert.match(hostNav, /TÀI CHÍNH & TIỆN ÍCH/);
  assert.match(hostNav, /Hóa đơn & công nợ/);
  assert.match(hostNav, /\/host\/billing/);
  assert.match(hostNav, /\/host\/billing\/settings/);
  assert.match(screens, /Hóa đơn & công nợ/);
  assert.match(screens, /\/host\/billing/);
  assert.match(screens, /\/host\/billing\/settings/);
  assert.match(screens, /\/my-bills/);
  assert.match(roomsPage, /params\.get\('billing'\) === '1'/);
  assert.match(hostBillingPage, /standalone/);

  // Redesigned Header (Export only — bulk create CTA scoped to table toolbar) + two billing tabs + Per-Tab KPIs
  const filterBar = readSrc('src/components/billing/BillingFilterBar.jsx');
  const rentCycleDrawer = readSrc('src/components/billing/RentCycleDetailDrawer.jsx');
  const missingUtilDrawer = readSrc('src/components/billing/MissingUtilityDrawer.jsx');
  const billingHelpers = readSrc('src/components/billing/host-billing-helpers.js');

  assert.match(header, /Hóa đơn &amp; công nợ/);
  assert.match(header, /Quản lý các khoản thu của nhà trọ/);
  assert.match(header, /Xuất báo cáo/);
  assert.doesNotMatch(header, /Thiết lập thanh toán/);
  assert.match(filterBar, /Tạo hóa đơn phòng & dịch vụ/);
  assert.match(filterBar, /Tạo hóa đơn điện & nước/);
  assert.match(billingPage, /Tiền phòng &amp; dịch vụ/);
  assert.match(billingPage, /Tiền điện &amp; nước/);
  assert.doesNotMatch(billingPage, /Bảng tổng hợp hóa đơn/);
  assert.match(kpi, /Cần lập hóa đơn/);
  assert.match(kpi, /Phát hành trong tháng/);
  assert.match(kpi, /Thực thu trong tháng/);
  assert.match(kpi, /Công nợ phát sinh tháng/);

  // Separated Table + Prepaid Multi-Month UI + Bulk Action Bar + Confirm/Preview Modal + Drawers
  assert.match(separatedTable, /Đã đóng trước/);
  assert.match(separatedTable, /Xem hóa đơn gốc/);
  assert.match(separatedTable, /Lập HĐ dịch vụ/);
  assert.match(rentCycleDrawer, /Đã thanh toán đến/);
  assert.match(rentCycleDrawer, /Kỳ tiếp theo/);
  assert.match(separatedTable, /Tạo &amp; gửi hóa đơn/);
  assert.match(billingHelpers, /Thiếu chỉ số điện/);
  assert.match(billingHelpers, /Thiếu chỉ số nước/);
  assert.match(billingHelpers, /\/host\/utilities\/electricity/);
  assert.match(missingUtilDrawer, /Bổ sung chỉ số/);
  assert.match(separatedTable, /Gửi lại email/);
  assert.match(separatedTable, /onRemindEmail/);
  assert.match(confirmModal, /Lưu nháp/);
  assert.match(confirmModal, /Xác nhận tạo & gửi hóa đơn/);
  assert.doesNotMatch(separatedTable, /hb-floor-tag|hb-code-tag/);
  assert.match(detailDrawer, /Gửi hóa đơn qua email/);
  assert.match(detailDrawer, /Gửi nhắc thanh toán/);
  assert.match(detailDrawer, /Hủy hóa đơn/);
  assert.match(tenantPage, /Tất cả/);
  assert.match(tenantPage, /Tiền phòng & dịch vụ/);
  assert.match(tenantPage, /Tiền điện & nước/);

  // Send Modal + Miniature InvoicePreview + Dynamic VietQR
  assert.match(sendModal, /hb-send-two-col/);
  assert.match(sendModal, /InvoicePreview/);
  assert.match(sendModal, /Gửi hóa đơn & QR thanh toán/);
  assert.match(invPreview, /HÓA ĐƠN TIỀN PHÒNG/);
  assert.match(qrComponent, /Quét mã VietQR để thanh toán/);
  assert.match(qrComponent, /Hóa đơn đã thanh toán đủ/);

  // Payment settings unifies Receiving Accounts + SePay; legacy /host/billing/accounts redirects cleanly
  assert.match(settingsPage, /<SepaySettings\s*\/>/);
  assert.doesNotMatch(settingsPage, /RoomDepositTools|bankAccountsApi|BankAccountDialog/);
  assert.match(roomsPage, /<RoomDepositTools houseId=\{property\.propertyId\}/);
  assert.match(readSrc('src/components/RoomDepositTools.jsx'), /Mã QR danh sách phòng/);
  assert.match(invoiceAccountsPage, /Navigate to=\{target\} replace/);
  assert.match(readSrc('src/components/billing/PaymentConnectionStatus.jsx'), /sepay \? '\/host\/billing\/settings#sepay-connection' : billingSettingsPath\(propertyId\)/);
  assert.match(readSrc('src/components/payment/ReceivingAccountsSection.jsx'), /Tải mã QR/);

  // Root-cause button contrast fix present in CSS
  assert.match(billingCss, /#0d9488 !important/);
  assert.match(billingCss, /color: #ffffff !important/);
  assert.match(billingCss, /hb-send-two-col/);

  // Redesigned centered 2-column (60/40) Invoice Creation Modal + CSS root-cause fix
  const hostDrawerSrc = readSrc('src/components/HostDrawer.jsx');
  assert.match(hostDrawerSrc, /host-management-saas\.css/);
  assert.match(billingPage, /host-management-saas\.css/);
  assert.match(billingCss, /\.portal-modal\.hb-invoice-modal/);
  assert.match(billingCss, /grid-template-columns: minmax\(0, 1\.45fr\) minmax\(320px, 1fr\)/);
  assert.match(draftDrawer, /hb-invoice-modal/);
  assert.match(draftDrawer, /Lập hóa đơn tiền phòng & dịch vụ/);
  assert.match(draftDrawer, /Lập hóa đơn điện & nước/);
  assert.doesNotMatch(draftDrawer, /Lập phiếu điện nước bổ sung/);
  assert.match(draftDrawer, /draftPaymentPreview/);
  assert.match(draftDrawer, /Lưu nháp/);
  assert.match(draftDrawer, /Phát hành không gửi email/);
  assert.match(draftDrawer, /Tạo & gửi hóa đơn/);
  assert.match(elecPage, /Gửi thông báo chỉ số/);
  assert.match(waterPage, /Gửi thông báo chỉ số/);
  assert.match(navbar, /Hóa đơn &amp; thanh toán/);
  assert.match(tenantPage, /TenantInvoiceDetailModal/);
  assert.match(tenantPage, /Tải hóa đơn PDF|downloadTenantInvoicePdf/);
  const tenantDetailModal = readSrc('src/components/tenant-billing/TenantInvoiceDetailModal.jsx');
  const tenantSubmitModal = readSrc('src/components/tenant-billing/TenantPaymentSubmitModal.jsx');
  assert.match(tenantDetailModal, /Tôi đã thanh toán/);
  assert.match(tenantSubmitModal, /Gửi yêu cầu xác nhận thanh toán/);
});

test('buildRentServiceRows and filterUnifiedRoomRows handle multi-month PREPAID, partial covering debt, and service-only billing', () => {
  const candidates = [
    // Room 101: Fully paid 3-month bill from 2026-11 covering 2026-11-01..2027-01-31 -> viewing 2026-12 = PREPAID
    {
      roomId: 101,
      roomNumber: '101',
      tenantName: 'Nguyễn Văn A',
      tenancyKey: 't-101',
      schedule: { cycleMonths: 3, dueDay: 5, firstDueDate: '2026-11-05' },
      rent: null,
      rentCycleLabel: 'Mỗi 3 tháng',
      billingCycleMonths: 3,
      billingPeriodStart: '2026-11-01',
      billingPeriodEnd: '2027-01-31',
      paidThroughDate: '2027-01-31',
      nextBillingDate: '2027-02-01',
      monthlyBillingStatus: 'PREPAID',
      rentPrepaid: true,
      canCreateServiceOnlyBill: false,
      rentServicePreparationStatus: 'PREPAID',
      rentServiceEstimatedTotal: '0',
      coveringBill: {
        id: 501,
        month: '2026-11',
        status: 'PAID',
        overdue: false,
        dueDate: '2026-11-05',
        rentFrom: '2026-11-01',
        rentThrough: '2027-01-31',
        totalAmount: '7050000',
        paidAmount: '7050000',
        outstanding: '0',
        pendingProofCount: 0,
        invoiceType: 'RENT_AND_SERVICE',
      },
    },
    // Room 102: 3-month bill partially paid (3,000,000 / 7,050,000) -> viewing 2026-12 must still show PARTIALLY_PAID & debt!
    {
      roomId: 102,
      roomNumber: '102',
      tenantName: 'Trần Thị B',
      tenancyKey: 't-102',
      schedule: { cycleMonths: 3, dueDay: 5, firstDueDate: '2026-11-05' },
      rent: null,
      rentCycleLabel: 'Mỗi 3 tháng',
      billingCycleMonths: 3,
      billingPeriodStart: '2026-11-01',
      billingPeriodEnd: '2027-01-31',
      paidThroughDate: null,
      nextBillingDate: '2027-02-01',
      monthlyBillingStatus: 'PARTIALLY_PAID',
      rentPrepaid: false,
      canCreateServiceOnlyBill: false,
      rentServicePreparationStatus: 'NOT_DUE',
      rentServiceEstimatedTotal: '0',
      coveringBill: {
        id: 502,
        month: '2026-11',
        status: 'PARTIAL',
        overdue: false,
        dueDate: '2026-12-20',
        rentFrom: '2026-11-01',
        rentThrough: '2027-01-31',
        totalAmount: '7050000',
        paidAmount: '3000000',
        outstanding: '4050000',
        pendingProofCount: 0,
        invoiceType: 'RENT_AND_SERVICE',
      },
    },
    // Room 103: Rent prepaid 3 months, but monthly parking service (120,000) IS due -> canCreateServiceOnlyBill = true!
    {
      roomId: 103,
      roomNumber: '103',
      tenantName: 'Lê Văn C',
      tenancyKey: 't-103',
      schedule: { cycleMonths: 3, dueDay: 5, firstDueDate: '2026-11-05' },
      rent: null,
      rentCycleLabel: 'Mỗi 3 tháng',
      billingCycleMonths: 3,
      billingPeriodStart: '2026-11-01',
      billingPeriodEnd: '2027-01-31',
      paidThroughDate: '2027-01-31',
      nextBillingDate: '2027-02-01',
      monthlyBillingStatus: 'READY_TO_BILL',
      rentPrepaid: true,
      canCreateServiceOnlyBill: true,
      rentServicePreparationStatus: 'READY',
      rentServiceEstimatedTotal: '120000',
      contractServices: [
        { code: 'PARKING', name: 'Gửi xe', billingMethod: 'FIXED', cycleMonths: 1, amount: '120000', alreadyBilled: false },
      ],
      coveringBill: {
        id: 503,
        month: '2026-11',
        status: 'PAID',
        overdue: false,
        dueDate: '2026-11-05',
        rentFrom: '2026-11-01',
        rentThrough: '2027-01-31',
        totalAmount: '6600000',
        paidAmount: '6600000',
        outstanding: '0',
        pendingProofCount: 0,
        invoiceType: 'RENT_AND_SERVICE',
      },
    },
  ];

  const rows = buildRentServiceRows(candidates, [], '2026-12');
  assert.equal(rows.length, 3);

  // Room 101: PREPAID, cannot be selected for bulk create, exposes paidThroughDate & nextBillingDate & original bill
  assert.equal(rows[0].monthlyBillingStatus, 'PREPAID');
  assert.equal(rows[0].canSelectToCreate, false);
  assert.equal(rows[0].paidThroughDate, '2027-01-31');
  assert.equal(rows[0].nextBillingDate, '2027-02-01');
  assert.equal(rows[0].coveringBill.id, 501);

  // Room 102: PARTIALLY_PAID covering debt, paidThroughDate MUST stay null, cannot create duplicate rent bill
  assert.equal(rows[1].monthlyBillingStatus, 'PARTIALLY_PAID');
  assert.equal(rows[1].canSelectToCreate, false);
  assert.equal(rows[1].paidThroughDate, null);
  assert.equal(rows[1].paidAmount, '3000000');
  assert.equal(rows[1].outstandingAmount, '4050000');

  // Room 103: Rent prepaid BUT monthly parking due -> selectable to create service-only invoice!
  assert.equal(rows[2].canCreateServiceOnlyBill, true);
  assert.equal(rows[2].canSelectToCreate, true);
  assert.equal(rows[2].totalAmount, '120000');

  // Filters work accurately
  assert.deepEqual(filterUnifiedRoomRows(rows, { status: 'PREPAID' }).map(r => r.roomId), [101, 103]);
  assert.deepEqual(filterUnifiedRoomRows(rows, { status: 'PARTIAL' }).map(r => r.roomId), [102]);
  assert.deepEqual(filterUnifiedRoomRows(rows, { status: 'READY' }).map(r => r.roomId), [103]);
});
