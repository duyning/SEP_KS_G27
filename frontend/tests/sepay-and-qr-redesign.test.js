/*
 * Module Thanh toán, hóa đơn và đặt cọc · Kiểm thử.
 * Bao phủ các hành vi của SePay · mã QR qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «room-listing-qr-helpers.js», «sepay-helpers.js».
 * Điểm đọc đầu tiên gồm «read».
 * sepay-and-qr-redesign.test.js · F00898 · docs/modules/M02.md.
 */
import test from 'node:test';
import { depositMethodAvailable } from '../src/components/public-deposit/public-deposit-helpers.js';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatSepayDateTime,
  maskAccountNumber,
  matchesSepayAccount,
  resolveAccountPurposes,
  resolveSepayStatus,
  resolveTokenStatus,
  resolveUnifiedPaymentScope,
  resolveWebhookStatus,
  SEPAY_PORTAL_URL,
} from '../src/components/payment/sepay-helpers.js';
import {
  computeRoomListingStats,
  filterListingRooms,
  formatListingRoomTitle,
  groupRoomsByOfficialFloor,
} from '../src/components/deposit/room-listing-qr-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('room booking explains unavailable SePay transfers and blocks an unavailable selection', () => {
  const page = read('src/pages/public/RoomDepositPage.jsx');
  const dialog = read('src/components/public-deposit/DepositBookingDialog.jsx');
  assert.match(dialog, /aria-checked=\{method === 'SEPAY_TRANSFER'\}/);
  assert.match(dialog, /disabled=\{busy \|\| !transferEnabled\}/);
  assert.match(dialog, /id=\{!transferEnabled \? 'deposit-transfer-status' : undefined\}/);
  assert.match(dialog, /disabled=\{busy \|\| !canReserve \|\| selectedTransferUnavailable\}/);
  assert.match(page, /!depositMethodAvailable\(chosenMethod, transferEnabled/);
  for (const method of ['SEPAY_TRANSFER', 'MIXED']) {
    assert.equal(depositMethodAvailable(method, false, 500000), false);
    assert.equal(depositMethodAvailable(method, true, 500000), true);
  }
  assert.equal(depositMethodAvailable('CASH', false, 500000), true);
  assert.equal(depositMethodAvailable('MIXED', true, 1), false);
});

test('sepay-helpers masks account numbers, formats dates safely, and resolves unified multi-account SePay statuses', () => {
  assert.equal(maskAccountNumber('0123456248'), '****6248');
  assert.equal(maskAccountNumber('6248'), '****6248');
  assert.equal(maskAccountNumber('****6248'), '****6248');
  assert.equal(maskAccountNumber(''), '****');

  assert.equal(formatSepayDateTime(null), null);
  assert.equal(formatSepayDateTime('invalid'), null);
  assert.match(formatSepayDateTime('2026-12-10T08:04:00Z'), /\d{2}:\d{2}\s·\s\d{2}\/\d{2}\/\d{4}/);

  assert.equal(resolveSepayStatus({ checking: true }).key, 'checking');
  assert.equal(resolveSepayStatus({ link: null, loadError: 'Lỗi mạng' }).key, 'error');
  assert.equal(resolveSepayStatus({ link: { linked: false } }).key, 'unlinked');
  assert.equal(resolveSepayStatus({ link: { linked: true, syncError: null } }).key, 'linked');
  assert.equal(
    resolveSepayStatus({ link: { linked: true, syncError: 'API Token không hợp lệ, đã bị thu hồi' } }).key,
    'token_invalid'
  );
  assert.equal(
    resolveSepayStatus({ link: { linked: true, syncError: 'Không kết nối được SePay.' } }).key,
    'sync_error'
  );
  assert.equal(SEPAY_PORTAL_URL, 'https://my.sepay.vn');

  // Webhook status strictly reflects backend state
  assert.equal(resolveWebhookStatus({ link: { linked: false } }).key, 'unlinked');
  assert.equal(resolveWebhookStatus({ link: { linked: true, lastWebhookAt: '2026-12-10T08:00:00Z' } }).key, 'verified');
  assert.equal(resolveWebhookStatus({ link: { linked: true, lastWebhookAt: null }, webhookLoaded: true }).key, 'pending_verification');
  assert.equal(resolveWebhookStatus({ link: { linked: true, lastWebhookAt: null }, webhookLoaded: false }).key, 'not_received');
  assert.equal(resolveWebhookStatus({ link: { linked: true, syncError: 'Lỗi kết nối' } }).key, 'error');

  // Token status reflects backend + live inspection
  assert.equal(resolveTokenStatus({ link: { linked: false } }).key, 'not_configured');
  assert.equal(resolveTokenStatus({ link: { linked: true } }).key, 'configured');
  assert.equal(resolveTokenStatus({ link: { linked: true }, inspectedValid: true }).key, 'valid');
  assert.equal(resolveTokenStatus({ link: { linked: true }, inspectError: 'Token không hợp lệ' }).key, 'invalid');

  // Multi-account SePay matching prefers authoritative backend flag and respects UPLOADED_QR limitation
  const mbAccount = {
    id: 10,
    status: 'ACTIVE',
    setupMethod: 'MANUAL_ACCOUNT',
    sepaySupported: true,
    bankShortName: 'MBBank',
    maskedAccountNumber: '****6248',
    assignedProperties: [{ propertyId: 1, name: 'Nhà trọ A' }],
  };
  const vcbAccount = {
    id: 11,
    status: 'ACTIVE',
    setupMethod: 'MANUAL_ACCOUNT',
    sepaySupported: true,
    bankShortName: 'Vietcombank',
    maskedAccountNumber: '****9999',
    assignedProperties: [{ propertyId: 2, name: 'Nhà trọ B' }],
  };
  const manualOnlyAccount = {
    id: 12,
    status: 'ACTIVE',
    setupMethod: 'MANUAL_ACCOUNT',
    sepaySupported: false,
    bankShortName: 'ACB',
    maskedAccountNumber: '****1111',
    assignedProperties: [],
  };
  const uploadedQrAccount = {
    id: 13,
    status: 'ACTIVE',
    setupMethod: 'UPLOADED_QR',
    sepaySupported: true,
    bankShortName: 'MBBank',
    maskedAccountNumber: '****6248',
    assignedProperties: [{ propertyId: 3, name: 'Nhà trọ C' }],
  };
  const inactiveMb = {
    id: 14,
    status: 'INACTIVE',
    setupMethod: 'MANUAL_ACCOUNT',
    sepaySupported: true,
    bankShortName: 'MBBank',
    maskedAccountNumber: '****6248',
    assignedProperties: [],
  };
  const linkedMulti = {
    linked: true,
    bankName: 'MBBank',
    accountTail: '6248',
    supportedAccountCount: 2,
    supportedAccounts: [
      { bankAccountId: 10, bankName: 'MBBank', maskedAccountNumber: '****6248' },
      { bankAccountId: 11, bankName: 'Vietcombank', maskedAccountNumber: '****9999' },
    ],
  };

  assert.equal(matchesSepayAccount(mbAccount, linkedMulti), true);
  assert.equal(matchesSepayAccount(vcbAccount, linkedMulti), true);
  assert.equal(matchesSepayAccount(manualOnlyAccount, linkedMulti), false);
  assert.equal(matchesSepayAccount(uploadedQrAccount, linkedMulti), false);
  assert.equal(matchesSepayAccount(inactiveMb, linkedMulti), false);
  assert.equal(matchesSepayAccount(mbAccount, { linked: false }), false);

  // Unified scope: assigned account ALWAYS covers both deposits and all invoices (no split deposit vs invoice badges)
  assert.equal(resolveUnifiedPaymentScope(mbAccount).assigned, true);
  assert.equal(resolveUnifiedPaymentScope(mbAccount).label, 'Đặt cọc & Hóa đơn');
  assert.equal(resolveUnifiedPaymentScope(manualOnlyAccount).assigned, false);
  assert.equal(resolveUnifiedPaymentScope(manualOnlyAccount).label, 'Chưa gán nhà trọ');
  assert.deepEqual(
    resolveAccountPurposes(mbAccount, linkedMulti).map(p => p.label),
    ['Đặt cọc & Hóa đơn', 'Đối soát SePay']
  );
  assert.deepEqual(resolveAccountPurposes(manualOnlyAccount, linkedMulti), []);
});

test('room-listing-qr-helpers computes non-mutually-exclusive stats, filters accurately, and groups only by official floor', () => {
  const rooms = [
    { roomId: 1, number: '101', type: 'Đơn ban công', floor: 'Tầng 1', status: 'AVAILABLE', held: true },
    { roomId: 2, number: '102', type: 'Đơn tiêu chuẩn', floor: 'Tầng 1', status: 'AVAILABLE', held: false },
    { roomId: 3, number: '201', type: 'Studio', floor: 'Tầng 2', status: 'SOON_AVAILABLE', daysUntilAvailable: 3, held: false },
  ];

  // Room 101 is BOTH AVAILABLE and held — counts must not be mutually exclusive
  const stats = computeRoomListingStats(rooms);
  assert.deepEqual(stats, { total: 3, available: 2, held: 1, soonAvailable: 1 });

  assert.deepEqual(filterListingRooms(rooms, { filter: 'all' }).map(r => r.roomId), [1, 2, 3]);
  assert.deepEqual(filterListingRooms(rooms, { filter: 'available' }).map(r => r.roomId), [1, 2]);
  assert.deepEqual(filterListingRooms(rooms, { filter: 'held' }).map(r => r.roomId), [1]);
  assert.deepEqual(filterListingRooms(rooms, { filter: 'soon' }).map(r => r.roomId), [3]);
  assert.deepEqual(filterListingRooms(rooms, { search: 'ban cong' }).map(r => r.roomId), [1]);
  assert.deepEqual(filterListingRooms(rooms, { search: 'Phòng 201' }).map(r => r.roomId), [3]);
  assert.deepEqual(filterListingRooms(rooms, { search: '999' }), []);

  // Grouping uses ONLY official floor metadata, never infers from room number
  const grouped = groupRoomsByOfficialFloor(rooms);
  assert.equal(grouped.length, 2);
  assert.equal(grouped[0].floorLabel, 'Tầng 1');
  assert.equal(grouped[0].rooms.length, 2);
  assert.equal(grouped[1].floorLabel, 'Tầng 2');

  const noFloorRooms = [
    { roomId: 10, number: '101', floor: null, status: 'AVAILABLE', held: false },
    { roomId: 11, number: '205', floor: '', status: 'AVAILABLE', held: false },
  ];
  assert.equal(groupRoomsByOfficialFloor(noFloorRooms), null);

  assert.equal(formatListingRoomTitle('101'), 'Phòng 101');
  assert.equal(formatListingRoomTitle('Phòng A1'), 'Phòng A1');
  assert.equal(formatListingRoomTitle(''), 'Phòng —');
});

test('SepaySettings & ReceivingAccountsSection enforce Unified Property Payment Account UX and strict SePay security', () => {
  const src = read('src/components/SepaySettings.jsx');
  const receiving = read('src/components/payment/ReceivingAccountsSection.jsx');
  const assignDialog = read('src/components/payment/AssignPropertyAccountDialog.jsx');
  const legacyRedirect = read('src/pages/host/HostInvoiceAccountsPage.jsx');
  const css = read('src/styles/sepay-settings.css');

  // §4 Page Header
  assert.match(src, /Thiết lập thanh toán/);
  assert.match(src, /Quản lý tài khoản thanh toán, kết nối SePay và tự động xác nhận giao dịch\./);
  assert.match(src, /Mở SePay cá nhân/);
  assert.match(src, /Thêm tài khoản/);
  assert.doesNotMatch(src, /to="\/host\/billing\/accounts"/);
  assert.match(src, /canUseInvoices \|\| \(plan\?\.has\('ROOM_DEPOSIT'\)/);

  // §5 Summary Statistics & §6 Payment Rule Banner (matching reference mockup)
  assert.match(receiving, /Tổng tài khoản thanh toán/);
  assert.match(receiving, /Nhà trọ đã cấu hình/);
  assert.match(receiving, /Giao dịch tự động/);
  assert.match(receiving, /Nguyên tắc thanh toán/);
  assert.match(
    receiving,
    /Mỗi nhà trọ sử dụng 1 tài khoản duy nhất\. Tài khoản nhận cọc của nhà trọ đó cũng sẽ tự động nhận tất cả các hóa đơn/
  );

  // §7 Tài khoản thanh toán theo nhà trọ horizontal row cards + overflow menu + unified scope pills
  assert.match(receiving, /Tài khoản thanh toán theo nhà trọ/);
  assert.match(receiving, /Gán nhà trọ cho tài khoản/);
  assert.match(receiving, /up-prop-account-row/);
  assert.match(receiving, /Áp dụng cho nhà trọ này/);
  assert.match(receiving, /Nhận cọc/);
  assert.match(receiving, /Nhận hóa đơn/);
  assert.match(receiving, /Chưa gán nhà trọ/);
  assert.match(receiving, /Chưa được gán cho nhà trọ nào\./);
  assert.match(receiving, /AccountRowOverflowMenu/);
  assert.match(receiving, /bankAccountsApi\.setDefault/);
  assert.match(receiving, /<BankAccountDialog/);
  assert.match(receiving, /<AssignPropertyAccountDialog/);
  assert.match(receiving, /Tải mã QR/);

  // §8 Assign / Change Property Payment Account Modal
  assert.match(assignDialog, /Thiết lập tài khoản thanh toán/);
  assert.match(
    assignDialog,
    /Tài khoản này sẽ được sử dụng cho toàn bộ tiền đặt cọc và hóa đơn của nhà trọ\./
  );
  assert.match(assignDialog, /Lưu thiết lập/);
  assert.match(assignDialog, /up-assign-compare/);
  assert.match(receiving, /propertyPaymentApi\.updateBulk/);
  assert.match(receiving, /propertyPaymentApi\.updateSingle/);

  // §9 SePay Connection Section (matching reference mockup)
  assert.doesNotMatch(src, /Đổi tài khoản nhận cọc/);
  assert.match(src, /Kết nối SePay cá nhân/);
  assert.match(src, /Tài khoản đang kết nối/);
  assert.match(src, /Đồng bộ giao dịch gần nhất/);
  assert.match(src, /Webhook gần nhất/);
  assert.match(src, /Kiểm tra giao dịch/);
  assert.match(src, /Đổi tài khoản kết nối/);
  assert.match(src, /Quản lý API Token/);
  assert.match(src, /API Token SePay cá nhân/);
  assert.match(src, /Cấu hình Công ty → API Access/);
  assert.match(src, /depositApi\.connect\(token\)/);
  assert.match(src, /Cấu hình Webhook/);
  assert.match(src, /Cấu hình Webhook tức thời/);
  assert.match(src, /Chưa liên kết tài khoản SePay/);
  assert.match(src, /Ngắt liên kết SePay/);
  assert.match(src, /Xác nhận ngắt liên kết/);

  // Legacy route redirect preserved
  assert.match(legacyRedirect, /\/host\/billing\/settings/);
  assert.match(legacyRedirect, /#receiving-accounts/);

  // Token protection: masked by default with Eye/EyeOff toggle, cleared on unmount, never logged or stored in browser storage
  assert.match(src, /useState\(false\)/);
  assert.match(src, /type=\{showToken \? 'text' : 'password'\}/);
  assert.match(src, /EyeOff/);
  assert.match(src, /setApiToken\(''\)/);
  assert.doesNotMatch(src, /console\.(log|info|debug|warn|error)/);
  assert.doesNotMatch(src, /localStorage|sessionStorage/);

  // Uses dedicated confirmation Modal instead of window.confirm
  assert.doesNotMatch(src, /window\.confirm/);
  assert.match(src, /<DisconnectSePayDialog/);

  // Webhook setup is only triggered from explicit click handler, never inside useEffect on mount, and keeps API Key masked
  const effectBlocks = src.match(/useEffect\(\(\)\s*=>\s*\{[\s\S]*?\},\s*\[[^\]]*\]\);/g) || [];
  assert.ok(effectBlocks.length > 0);
  for (const block of effectBlocks) {
    assert.doesNotMatch(block, /depositApi\.setup/);
  }
  assert.match(src, /function handleLoadWebhook\(\)[\s\S]*?depositApi\.setup\(\)/);
  assert.match(src, /id="sepay-webhook-key"[\s\S]*?type="password"/);

  // Setup order follows the visible and keyboard flow on both desktop and mobile.
  const overviewIdx = src.indexOf('id="sepay-overview-title"');
  const manageIdx = src.indexOf('<ApiTokenManagementCard');
  const guideIdx = src.indexOf('<SepayLinkGuide linked={link.linked}');
  const webhookIdx = src.indexOf('<WebhookConfigurationCard');
  const dangerIdx = src.indexOf('id="sepay-danger-title"');
  assert.ok(guideIdx > 0 && manageIdx > guideIdx && webhookIdx > manageIdx && overviewIdx > webhookIdx && dangerIdx > overviewIdx);

  // Offline handling & SePay update broadcast preserved
  assert.match(src, /Mất kết nối mạng/);
  assert.match(src, /hlrcs:sepay-updated/);

  // Responsive grids & new unified styles in CSS
  assert.match(css, /\.sp-overview-grid/);
  assert.match(css, /\.sp-manage-grid/);
  assert.match(css, /\.up-rule-banner/);
  assert.match(css, /\.up-assign-prop-list/);
  assert.match(css, /@media \(max-width:\s*1024px\)/);
  assert.match(css, /@media \(max-width:\s*640px\)/);

  // SepayLinkGuide collapses when linked, expands when unlinked, has 4-step stepper & zoomable preview modal
  const guide = read('src/components/SepayLinkGuide.jsx');
  const guideCss = read('src/styles/sepay-link-guide.css');
  assert.match(guide, /useState\(!linked\)/);
  assert.match(guide, /Đăng ký hoặc đăng nhập tài khoản SePay/);
  assert.match(guide, /Liên kết tài khoản ngân hàng/);
  assert.match(guide, /Lấy API Access Token/);
  assert.match(guide, /Nhập Token vào NestHub và hoàn tất cấu hình/);
  assert.match(guide, /Xem hướng dẫn/);
  assert.match(guide, /Phóng to ảnh/);
  assert.match(guide, /Tải ảnh hướng dẫn/);
  assert.match(guide, /GuideImagePreviewModal/);
  assert.match(guide, /SetupGuideDetailModal/);
  assert.doesNotMatch(guideCss, /\.deposit-form/);
});

test('RoomListingQRModal and RoomDepositTools enforce 40/60 two-column layout, safe QR invalidation, search/filter, and dual badges', () => {
  const modal = read('src/components/deposit/RoomListingQRModal.jsx');
  const tools = read('src/components/RoomDepositTools.jsx');
  const css = read('src/styles/room-listing-qr-modal.css');

  // Two-column modal layout & header/footer copy
  assert.match(modal, /maxWidth="1040px"/);
  assert.match(modal, /Mã QR danh sách phòng/);
  assert.match(modal, /Quét mã để xem danh sách phòng\./);
  assert.match(modal, /Sao chép đường dẫn/);
  assert.match(modal, /Tải ảnh QR \(PNG\)/);
  assert.match(modal, /Tìm kiếm phòng\.\.\./);
  assert.match(modal, /Tổng số phòng/);
  assert.match(modal, /Còn trống/);
  assert.match(modal, /Đang có đơn cọc/);
  assert.match(modal, /Chia sẻ mã QR để khách thuê xem danh sách phòng thuận tiện hơn\./);

  // Simultaneous badges (AVAILABLE and held rendered independently)
  assert.match(modal, /isAvailable \? 'Còn trống' : soonLabel/);
  assert.match(modal, /\{room\.held && \(/);

  // Safe copy & real PNG download disabled until QR ready; zero hardcoded tunnel URLs
  assert.match(modal, /copyToClipboardSafe\(shareUrl/);
  assert.match(modal, /download=\{canDownload \? `nesthub-\$\{houseId\}\.png` : undefined\}/);
  assert.doesNotMatch(modal, /trycloudflare|ngrok|https?:\/\//i);

  // RoomDepositTools aborts & invalidates stale QR on houseId switch and keeps exact publicViewingUrl + QRCode.toDataURL
  assert.match(tools, /qrAbortRef\.current\?\.abort\(\)/);
  assert.match(tools, /publicViewingUrl\(houseId\)/);
  assert.match(tools, /QRCode\.toDataURL\(value,/);
  assert.match(tools, /<RoomListingQRModal/);

  // Responsive 40/60 desktop + tablet/mobile single column
  assert.match(css, /width:\s*min\(1040px,\s*94vw\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /grid-template-columns:\s*minmax\(300px,\s*40%\)\s*minmax\(0,\s*60%\)/);
  assert.match(css, /@media \(max-width:\s*900px\)/);
  assert.match(css, /@media \(max-width:\s*640px\)/);
});
