/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của thanh toán qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «bank-account-helpers.js», «payment-settings.js».
 * payment-settings.test.js · F00870 · docs/modules/M02.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  PAYMENT_METHOD_OPTIONS,
  PAYMENT_SUBMISSION_STATUS_META,
  RESOLUTION_STATUS_META,
  SETUP_METHOD_META,
  validateBankAccountInput,
} from '../src/services/payment-settings.js';
import {
  POPULAR_BANK_BINS,
  normalizeVietnamese,
  filterBanks,
  splitPopularBanks,
  sanitizeAccountNumber,
  formatAccountNumberPreview,
  normalizeAccountHolderForSubmit,
  validateBankAccountForm,
  validateQrImageFile,
  formatPaymentAccountTitle,
  detectReplacedProperties,
  getMissingFormItems,
} from '../src/components/payment/bank-account-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');

test('validateBankAccountInput supports MANUAL_ACCOUNT and QR-only UPLOADED_QR accounts', () => {
  const validManual = validateBankAccountInput({
    setupMethod: 'MANUAL_ACCOUNT',
    bankBin: '970436',
    accountNumber: '001234567890',
    accountHolder: 'NGUYEN VAN A',
  });
  assert.deepEqual(validManual, {});

  const missingManual = validateBankAccountInput({
    setupMethod: 'MANUAL_ACCOUNT',
    bankBin: '',
    accountNumber: '12',
    accountHolder: ' ',
  });
  assert.ok(missingManual.bankBin);
  assert.ok(missingManual.accountNumber);
  assert.ok(missingManual.accountHolder);

  // QR-only account requires ONLY qrImageId (bank/account/holder are optional)
  const validQrOnly = validateBankAccountInput({
    setupMethod: 'UPLOADED_QR',
    qrImageId: 'qr-abc-123',
    bankBin: '',
    accountNumber: '',
    accountHolder: '',
  });
  assert.deepEqual(validQrOnly, {});

  const missingQr = validateBankAccountInput({
    setupMethod: 'UPLOADED_QR',
    qrImageId: '',
  });
  assert.ok(missingQr.qrImageId);
});

test('validateQrImageFile rejects unsupported MIME types and files exceeding 5 MB', () => {
  assert.equal(validateQrImageFile({ type: 'image/png', size: 1024 * 200 }), '');
  assert.equal(validateQrImageFile({ type: 'image/jpeg', size: 1024 * 200 }), '');
  assert.equal(validateQrImageFile({ type: 'image/webp', size: 1024 * 200 }), '');
  assert.ok(validateQrImageFile({ type: 'application/pdf', size: 1024 }));
  assert.ok(validateQrImageFile({ type: 'image/png', size: 5 * 1024 * 1024 + 1 }));
});

test('PAYMENT_METHOD_OPTIONS, SETUP_METHOD_META, and PAYMENT_SUBMISSION_STATUS_META expose expected metadata', () => {
  assert.deepEqual(
    PAYMENT_METHOD_OPTIONS.map(o => o.value),
    ['BOTH', 'BANK_TRANSFER', 'CASH']
  );
  assert.equal(RESOLUTION_STATUS_META.INVALID_CUSTOM_INACTIVE.tone, 'danger');
  assert.equal(RESOLUTION_STATUS_META.VALID_CUSTOM.tone, 'ok');
  assert.ok(SETUP_METHOD_META.MANUAL_ACCOUNT.label);
  assert.ok(SETUP_METHOD_META.UPLOADED_QR.label);
  assert.equal(PAYMENT_SUBMISSION_STATUS_META.PENDING.label, 'Chờ xác nhận');
  assert.equal(PAYMENT_SUBMISSION_STATUS_META.CONFIRMED.label, 'Đã xác nhận');
  assert.equal(PAYMENT_SUBMISSION_STATUS_META.REJECTED.label, 'Bị từ chối');
});

test('normalizeVietnamese & filterBanks support accented and unaccented Vietnamese bank search', () => {
  const sampleBanks = [
    { bin: '970436', bankCode: 'VCB', shortName: 'Vietcombank', name: 'Ngân hàng TMCP Ngoại thương Việt Nam' },
    { bin: '970422', bankCode: 'MB', shortName: 'MBBank', name: 'Ngân hàng TMCP Quân đội' },
    { bin: '970407', bankCode: 'TCB', shortName: 'Techcombank', name: 'Ngân hàng TMCP Kỹ thương Việt Nam' },
    { bin: '970415', bankCode: 'ICB', shortName: 'VietinBank', name: 'Ngân hàng TMCP Công thương Việt Nam' },
  ];

  assert.equal(normalizeVietnamese('Ngân hàng TMCP Quân đội'), 'ngan hang tmcp quan doi');
  assert.equal(normalizeVietnamese('Đầu tư & Phát triển'), 'dau tu & phat trien');

  assert.deepEqual(filterBanks(sampleBanks, 'quan doi').map(b => b.bin), ['970422']);
  assert.deepEqual(filterBanks(sampleBanks, 'Ngoại thương').map(b => b.bin), ['970436']);
  assert.deepEqual(filterBanks(sampleBanks, '970407').map(b => b.bin), ['970407']);
  assert.deepEqual(filterBanks(sampleBanks, 'vcb').map(b => b.bin), ['970436']);
  assert.equal(filterBanks(sampleBanks, '').length, sampleBanks.length);
  assert.equal(filterBanks(sampleBanks, 'nonexistent-bank').length, 0);
});

test('splitPopularBanks selects only popular banks present in live API data without fabrication', () => {
  const apiBanks = [
    { bin: '970415', shortName: 'VietinBank' },
    { bin: '970422', shortName: 'MBBank' },
    { bin: '970436', shortName: 'Vietcombank' },
    { bin: '970403', shortName: 'Sacombank' },
  ];

  const { popular, others } = splitPopularBanks(apiBanks);
  assert.deepEqual(popular.map(b => b.bin), ['970436', '970422']);
  assert.deepEqual(others.map(b => b.bin), ['970415', '970403']);
  assert.ok(POPULAR_BANK_BINS.includes('970436'));
  assert.equal(popular.length + others.length, apiBanks.length);
});

test('account number sanitization preserves leading zeros and formatPaymentAccountTitle handles QR-only accounts', () => {
  const sanitized = sanitizeAccountNumber('0012 3456-7890');
  assert.equal(sanitized, '001234567890');
  assert.equal(formatAccountNumberPreview(sanitized), '0012 3456 7890');
  assert.equal(formatAccountNumberPreview(''), '');
  assert.equal(normalizeAccountHolderForSubmit('  nguyen   van a  '), 'NGUYEN VAN A');
  assert.equal(formatPaymentAccountTitle({ setupMethod: 'UPLOADED_QR' }), 'Ảnh mã QR nhận tiền');
  assert.equal(formatPaymentAccountTitle({ setupMethod: 'UPLOADED_QR', nickname: 'QR Nhà Trọ 1' }), 'QR Nhà Trọ 1');
});

test('validateBankAccountForm & getMissingFormItems validate both MANUAL_ACCOUNT and UPLOADED_QR accurately', () => {
  const valid = validateBankAccountForm({
    setupMethod: 'MANUAL_ACCOUNT',
    bankBin: '970436',
    accountNumber: '001234567890',
    accountHolder: 'nguyen van a',
    nickname: 'TK chính',
  });
  assert.deepEqual(valid, {});
  assert.deepEqual(
    getMissingFormItems({ setupMethod: 'MANUAL_ACCOUNT', bankBin: '970436', accountNumber: '001234567890', accountHolder: 'NGUYEN VAN A' }),
    []
  );

  assert.deepEqual(
    validateBankAccountForm({ setupMethod: 'UPLOADED_QR', qrImageId: 'qr-123' }),
    {}
  );
  assert.deepEqual(getMissingFormItems({ setupMethod: 'UPLOADED_QR', qrImageId: 'qr-123' }), []);
  assert.equal(getMissingFormItems({ setupMethod: 'UPLOADED_QR', qrImageId: '' }).length, 1);

  const invalid = validateBankAccountForm({
    setupMethod: 'MANUAL_ACCOUNT',
    bankBin: '',
    accountNumber: '001',
    accountHolder: 'A',
    nickname: 'x'.repeat(101),
  });
  assert.ok(invalid.bankBin);
  assert.ok(invalid.accountNumber);
  assert.ok(invalid.accountHolder);
  assert.ok(invalid.nickname);
});

test('detectReplacedProperties flags only selected properties currently bound to another custom account', () => {
  const properties = [
    { propertyId: 1, propertyName: 'Trọ A', useDefaultAccount: true, customBankAccountId: null },
    { propertyId: 2, propertyName: 'Trọ B', useDefaultAccount: false, customBankAccountId: 55 },
    { propertyId: 3, propertyName: 'Trọ C', useDefaultAccount: false, customBankAccountId: 99 },
  ];

  const createReplaced = detectReplacedProperties([1, 2, 3], properties, null);
  assert.deepEqual(createReplaced.map(p => p.propertyId), [2, 3]);

  const editReplaced = detectReplacedProperties([1, 2, 3], properties, 55);
  assert.deepEqual(editReplaced.map(p => p.propertyId), [3]);
});

test('Manual payment refactor removes SePay Bank Hub UI and enforces Portal dialog, QR upload, invoice payment review, and Tôi đã thanh toán', () => {
  const dialogSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/payment/BankAccountDialog.jsx'), 'utf8');
  const comboboxSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/payment/BankCombobox.jsx'), 'utf8');
  const previewSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/payment/BankAccountPreview.jsx'), 'utf8');
  const cssSrc = fs.readFileSync(path.join(frontendRoot, 'src/styles/bank-account-dialog.css'), 'utf8');
  const pageSrc = fs.readFileSync(path.join(frontendRoot, 'src/pages/host/HostInvoiceAccountsPage.jsx'), 'utf8');
  const billingPageSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/RoomBillingPage.jsx'), 'utf8');
  const detailSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/billing/BillingDetailDrawer.jsx'), 'utf8');
  const tenantBillsSrc = fs.readFileSync(path.join(frontendRoot, 'src/pages/public/TenantBillsPage.jsx'), 'utf8');
  const serviceSrc = fs.readFileSync(path.join(frontendRoot, 'src/services/payment-settings.js'), 'utf8');

  // Portal & Dialog semantics & accessibility
  assert.match(dialogSrc, /createPortal\(/, 'BankAccountDialog must render via React Portal');
  assert.match(dialogSrc, /role="dialog"/, 'BankAccountDialog must have role="dialog"');
  assert.match(dialogSrc, /aria-modal="true"/, 'BankAccountDialog must have aria-modal="true"');
  assert.match(dialogSrc, /UPLOADED_QR/, 'BankAccountDialog must support UPLOADED_QR method');
  assert.match(dialogSrc, /Tải ảnh mã QR/, 'BankAccountDialog must expose QR upload option');
  assert.match(dialogSrc, /số tiền cố định/, 'BankAccountDialog must warn about fixed-amount QR images');

  // Combobox
  assert.match(comboboxSrc, /useState\(false\)/, 'BankCombobox dropdown must start closed by default');

  // Zero SePay Bank Hub or fake verification claims anywhere
  assert.equal(fs.existsSync(path.join(frontendRoot, 'src/components/payment/BankHubHostedLinkModal.jsx')), false,
    'BankHubHostedLinkModal.jsx must be deleted');
  assert.doesNotMatch(serviceSrc, /bankHubApi|isTrustedBankHubOrigin|SEPAY_BANKHUB/, 'payment-settings.js must not contain Bank Hub APIs');
  assert.doesNotMatch(pageSrc, /SePay Bank Hub|Liên kết ngân hàng|Hủy liên kết|Khôi phục liên kết|BankHubHostedLinkModal/,
    'HostInvoiceAccountsPage must not expose Bank Hub UI');
  assert.doesNotMatch(previewSrc, /Đã xác minh ngân hàng|Đã xác thực ngân hàng|Đã liên kết ngân hàng/,
    'Preview must never falsely claim verified or linked bank status');

  assert.doesNotMatch(billingPageSrc, /BillingPendingConfirmationsTab/);
  assert.match(detailSrc, /onApproveProof\?\.\(/);
  assert.match(detailSrc, /onRejectProof\?\.\(/);
  const tenantDetailModalSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/tenant-billing/TenantInvoiceDetailModal.jsx'), 'utf8');
  const tenantSubmitModalSrc = fs.readFileSync(path.join(frontendRoot, 'src/components/tenant-billing/TenantPaymentSubmitModal.jsx'), 'utf8');
  assert.match(tenantBillsSrc, /TenantInvoiceDetailModal/, 'TenantBillsPage must render TenantInvoiceDetailModal');
  assert.match(tenantDetailModalSrc, /Tôi đã thanh toán/, 'TenantInvoiceDetailModal must show Tôi đã thanh toán button');
  assert.match(tenantSubmitModalSrc, /idempotencyKey/, 'TenantPaymentSubmitModal must send idempotencyKey');

  // CSS viewport centering preserved
  assert.match(cssSrc, /position:\s*fixed;/);
  assert.match(cssSrc, /align-items:\s*center;/);
  assert.match(cssSrc, /justify-content:\s*center;/);
});
