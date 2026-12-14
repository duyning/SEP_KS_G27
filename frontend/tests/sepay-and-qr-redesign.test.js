import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  formatSepayDateTime,
  maskAccountNumber,
  resolveSepayStatus,
  SEPAY_PORTAL_URL,
} from '../src/components/payment/sepay-helpers.js';
import {
  computeRoomListingStats,
  filterListingRooms,
  formatListingRoomTitle,
  groupRoomsByOfficialFloor,
} from '../src/components/deposit/room-listing-qr-helpers.js';

const root = path.resolve(import.meta.dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('room booking explains unavailable SePay transfers and blocks an unavailable selection', () => {
  const page = read('src/pages/public/RoomDepositPage.jsx');
  const dialog = read('src/components/public-deposit/DepositBookingDialog.jsx');
  assert.match(dialog, /aria-checked=\{method === 'SEPAY_TRANSFER'\}/);
  assert.match(dialog, /disabled=\{busy \|\| !transferEnabled\}/);
  assert.match(dialog, /id=\{!transferEnabled \? 'deposit-transfer-status' : undefined\}/);
  assert.match(dialog, /disabled=\{busy \|\| !canReserve \|\| selectedTransferUnavailable\}/);
  assert.match(page, /if \(chosenMethod === 'SEPAY_TRANSFER' && !transferEnabled\)/);
});

test('sepay-helpers masks account numbers, formats dates safely, and resolves real statuses without guessing', () => {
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

test('SepaySettings enforces Fintech card hierarchy, strict Token security, manual account selection, and Danger Zone confirmation', () => {
  const src = read('src/components/SepaySettings.jsx');
  const css = read('src/styles/sepay-settings.css');

  // Required sections & headings
  assert.match(src, /Thiết lập thanh toán/);
  assert.match(src, /Quản lý SePay dùng chung cho đặt cọc và hóa đơn/);
  assert.match(src, /canUseInvoices \|\| \(plan\?\.has\('ROOM_DEPOSIT'\)/);
  assert.match(src, /<SepayLinkGuide/);
  assert.match(src, /Kết nối SePay cá nhân/);
  assert.match(src, /Tài khoản nhận cọc/);
  assert.match(src, /Đồng bộ giao dịch gần nhất/);
  assert.match(src, /Webhook gần nhất/);
  assert.match(src, /Quản lý API Token/);
  assert.match(src, /Cấu hình Công ty → API Access/);
  assert.match(src, /Cấu hình Webhook/);
  assert.match(src, /Cấu hình webhook tức thời/);
  assert.match(src, /Chưa liên kết tài khoản SePay/);
  assert.match(src, /Ngắt liên kết SePay/);
  assert.match(src, /Xác nhận ngắt liên kết/);

  // Token protection: masked by default with Eye/EyeOff toggle, cleared on unmount, never logged or stored in browser storage
  assert.match(src, /useState\(false\)/);
  assert.match(src, /type=\{showToken \? 'text' : 'password'\}/);
  assert.match(src, /EyeOff/);
  assert.match(src, /setApiToken\(''\)/);
  assert.doesNotMatch(src, /console\.(log|info|debug|warn|error)/);
  assert.doesNotMatch(src, /localStorage|sessionStorage/);

  // Account selection dialog masks numbers and NEVER auto-selects first account
  assert.match(src, /maskAccountNumber\(account\.account\)/);
  assert.match(src, /setSelectedAccountId\(''\)/);
  assert.match(src, /Đang sử dụng/);
  assert.match(src, /disabled=\{saving \|\| !selectedAccountId\}/);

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

  // Responsive grids in CSS
  assert.match(css, /\.sp-overview-grid/);
  assert.match(css, /\.sp-manage-grid/);
  assert.match(css, /@media \(max-width:\s*1024px\)/);
  assert.match(css, /@media \(max-width:\s*640px\)/);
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
