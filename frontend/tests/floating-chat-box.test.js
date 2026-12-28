/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử Floating Chat Box (Messenger-style).
 * Xác minh logic quản lý đa cửa sổ, bong bóng thu nhỏ, giới hạn viewport, phân quyền route,
 * câu hỏi nhanh, chuyển đổi bản nháp -> hội thoại thực và tích hợp Navbar/Host Topbar.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildFloatingQuickChips,
  closeFloatingWindow,
  computeMaxOpenFloatingWindows,
  enforceWindowLimit,
  formatChatDayPill,
  isFloatingChatAllowedOnRoute,
  makeDirectWindowKey,
  makeDraftInquiryWindowKey,
  makeGroupWindowKey,
  minimizeFloatingWindow,
  promoteDraftToDirectWindow,
  restoreFloatingWindow,
  upsertFloatingWindow,
} from '../src/components/chat/floating-chat-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('route guard allows Tenant & Host pages while excluding Admin, Staff, Auth, and full Messages pages', () => {
  const tenant = { userId: 10, role: 'USER' };
  const host = { userId: 20, role: 'ROOM_HOST' };

  assert.equal(isFloatingChatAllowedOnRoute('/', tenant), true);
  assert.equal(isFloatingChatAllowedOnRoute('/search', tenant), true);
  assert.equal(isFloatingChatAllowedOnRoute('/properties/detail', tenant), true);
  assert.equal(isFloatingChatAllowedOnRoute('/services', tenant), true);
  assert.equal(isFloatingChatAllowedOnRoute('/community', tenant), true);

  assert.equal(isFloatingChatAllowedOnRoute('/host', host), true);
  assert.equal(isFloatingChatAllowedOnRoute('/host/rooms', host), true);
  assert.equal(isFloatingChatAllowedOnRoute('/host/billing', host), true);
  assert.equal(isFloatingChatAllowedOnRoute('/host/advertisements', host), true);

  // Cấm hiển thị trùng trên trang Tin nhắn đầy đủ, Admin, Staff, Login hoặc chưa đăng nhập
  assert.equal(isFloatingChatAllowedOnRoute('/messages', tenant), false);
  assert.equal(isFloatingChatAllowedOnRoute('/host/messages', host), false);
  assert.equal(isFloatingChatAllowedOnRoute('/admin', host), false);
  assert.equal(isFloatingChatAllowedOnRoute('/admin/advertisements', host), false);
  assert.equal(isFloatingChatAllowedOnRoute('/staff', host), false);
  assert.equal(isFloatingChatAllowedOnRoute('/staff/verifications', host), false);
  assert.equal(isFloatingChatAllowedOnRoute('/login', tenant), false);
  assert.equal(isFloatingChatAllowedOnRoute('/properties/detail', null), false);
});

test('viewport capacity computes 2 / 1 open windows across desktop, laptop, tablet, and mobile', () => {
  assert.equal(computeMaxOpenFloatingWindows(1920, false), 2);
  assert.equal(computeMaxOpenFloatingWindows(1600, false), 2);
  assert.equal(computeMaxOpenFloatingWindows(1600, true), 2); // Có Host Sidebar 260px
  assert.equal(computeMaxOpenFloatingWindows(1440, false), 2);
  assert.equal(computeMaxOpenFloatingWindows(1366, false), 2);
  assert.equal(computeMaxOpenFloatingWindows(1024, false), 1);
  assert.equal(computeMaxOpenFloatingWindows(768, false), 1);
  assert.equal(computeMaxOpenFloatingWindows(390, false), 1);
});

test('multi-window state prevents duplicates, demotes least-recently-used window to bubble, and promotes draft seamlessly', () => {
  let wins = [];
  const k1 = makeDirectWindowKey(101);
  const k2 = makeDirectWindowKey(102);
  const k3 = makeGroupWindowKey(50);

  // Mở 2 cửa sổ trên laptop (maxOpen = 2)
  wins = upsertFloatingWindow(wins, { key: k1, kind: 'DIRECT', conversationId: 101 }, 2, 1000);
  wins = upsertFloatingWindow(wins, { key: k2, kind: 'DIRECT', conversationId: 102 }, 2, 2000);
  assert.equal(wins.filter(w => !w.minimized).length, 2);

  // Mở lại k1 KHÔNG tạo cửa sổ trùng
  wins = upsertFloatingWindow(wins, { key: k1, kind: 'DIRECT', conversationId: 101 }, 2, 3000);
  assert.equal(wins.length, 2);

  // Mở thêm cửa sổ thứ 3 vượt giới hạn 2 -> k2 (tương tác cũ nhất: 2000 < 3000) tự thu nhỏ thành bong bóng
  wins = upsertFloatingWindow(wins, { key: k3, kind: 'GROUP', groupId: 50 }, 2, 4000);
  assert.equal(wins.length, 3);
  assert.equal(wins.find(w => w.key === k2).minimized, true);
  assert.equal(wins.find(w => w.key === k1).minimized, false);
  assert.equal(wins.find(w => w.key === k3).minimized, false);

  // Khôi phục k2 -> k1 tự thu nhỏ
  wins = restoreFloatingWindow(wins, k2, 2, 5000);
  assert.equal(wins.find(w => w.key === k2).minimized, false);
  assert.equal(wins.find(w => w.key === k1).minimized, true);

  // Thu nhỏ & đóng
  wins = minimizeFloatingWindow(wins, k2);
  assert.equal(wins.find(w => w.key === k2).minimized, true);
  wins = closeFloatingWindow(wins, k3);
  assert.equal(wins.length, 2);

  // Chuyển bản nháp hỏi phòng sang hội thoại thực sau khi gửi tin đầu tiên
  const draftKey = makeDraftInquiryWindowKey(77);
  wins = upsertFloatingWindow(wins, { key: draftKey, kind: 'DRAFT_INQUIRY', peer: { id: 77, name: 'Duy Ning' } }, 2, 6000);
  wins = promoteDraftToDirectWindow(wins, draftKey, { id: 999, peer: { id: 77, name: 'Duy Ning' } }, 7000);
  assert.equal(wins.some(w => w.key === draftKey), false);
  assert.equal(wins.some(w => w.key === makeDirectWindowKey(999)), true);

  // Co nhỏ viewport về 1 cửa sổ
  wins = enforceWindowLimit(wins, 1, makeDirectWindowKey(999));
  assert.equal(wins.filter(w => !w.minimized).length, 1);
});

test('quick question chips and day pills match Tenant & Host UX requirements', () => {
  const tenantChips = buildFloatingQuickChips({ roomCard: { availableRooms: 2, liveStatus: 'AVAILABLE' } });
  assert.ok(tenantChips.length >= 3);
  assert.equal(tenantChips[0].label, 'Phòng này còn trống không ạ?');
  assert.match(tenantChips[0].text, /còn trống không ạ/);

  const hostChips = buildFloatingQuickChips({ isHostView: true, isRoomInquiry: true });
  assert.ok(hostChips.some(c => c.label === 'Phòng vẫn còn'));
  assert.ok(hostChips.some(c => c.label === 'Phòng đã hết'));

  const now = new Date('2026-12-28T15:30:00');
  assert.equal(formatChatDayPill('2026-12-28T10:00:00', now), 'Hôm nay');
  assert.equal(formatChatDayPill('2026-12-27T20:00:00', now), 'Hôm qua');
  assert.match(formatChatDayPill('2026-12-20T09:00:00', now), /20\/12\/2026/);
});

test('Floating Chat Manager uses React Portal, integrates with PublicNavbar & PortalLayout, and respects design tokens', () => {
  const manager = read('src/components/chat/FloatingChatManager.jsx');
  const ctx = read('src/context/MessagingContext.jsx');
  const navbar = read('src/components/layout/PublicNavbar.jsx');
  const layout = read('src/layouts/PortalLayout.jsx');
  const dropdown = read('src/components/chat/ChatInboxDropdown.jsx');
  const win = read('src/components/chat/FloatingChatWindow.jsx');
  const css = read('src/styles/floating-chat.css');

  assert.match(manager, /createPortal/);
  assert.match(manager, /document\.body/);
  assert.match(ctx, /FloatingChatManager/);
  assert.match(ctx, /openRoomInquiry/);
  assert.match(ctx, /expandChat/);
  assert.match(ctx, /minimizeChat/);
  assert.match(ctx, /restoreChat/);

  assert.match(navbar, /ChatInboxDropdown/);
  assert.match(layout, /ChatInboxDropdown/);
  assert.match(dropdown, /Xem tất cả tin nhắn/);
  assert.match(dropdown, /openChat\(/);
  assert.match(dropdown, /openGroupChat\(/);

  // Empty state gọn gàng, không còn đoạn hướng dẫn dài
  assert.match(win, /Bắt đầu trò chuyện với chủ trọ/);
  assert.match(css, /z-index:\s*90/);
  assert.match(css, /prefers-reduced-motion/);
  assert.match(css, /safe-area-inset-bottom/);
});
