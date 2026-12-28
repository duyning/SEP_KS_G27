/*
 * Kiểm thử đơn vị cho Icon Tin nhắn & Dropdown Tin nhắn trên Navbar (Người thuê & Chủ trọ):
 *   - Phạm vi vai trò: chỉ hiện cho USER / ROOM_HOST, ẩn hoàn toàn với ADMIN / STAFF.
 *   - Bộ lọc theo vai trò: Người thuê (4 tab), Chủ trọ (5 tab), ưu tiên Người thuê khi có hợp đồng hiệu lực.
 *   - Tìm kiếm tiếng Việt không dấu theo tên, phòng, nhà trọ, nhóm.
 *   - Định dạng thời gian tương đối & badge chưa đọc (0 ẩn, 1-99, 99+).
 *   - Preview tin nhắn cuối an toàn theo loại dữ liệu (không lộ JSON, URL thô, ROOM_REFERENCE, null, SC-xxxx).
 *   - Danh sách liên hệ hợp lệ cho "Tin nhắn mới" & kiểm tra hợp đồng giao diện/CSS/Portal/Mutual-exclusion.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildAuthorizedNewContacts,
  buildDropdownConversationItems,
  classifyDirectConversation,
  formatConversationPreview,
  formatDropdownTime,
  formatUnreadBadge,
  getDropdownTabsForMode,
  resolveDropdownMode,
  sanitizePreviewText,
  stripVietnameseAccents,
} from '../src/components/chat/messages-dropdown-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('resolveDropdownMode allows USER and ROOM_HOST only and hides ADMIN and STAFF', () => {
  assert.equal(resolveDropdownMode(null, 'public'), null);
  assert.equal(resolveDropdownMode({ userId: 1, role: 'ADMIN' }, 'public'), null);
  assert.equal(resolveDropdownMode({ userId: 2, role: 'STAFF' }, 'public'), null);
  assert.equal(resolveDropdownMode({ userId: 3, role: 'ADMIN' }, 'host'), null);
  assert.equal(resolveDropdownMode({ userId: 4, role: 'USER' }, 'public'), 'tenant');
  assert.equal(resolveDropdownMode({ userId: 5, role: 'ROOM_HOST' }, 'host'), 'host');
  assert.equal(resolveDropdownMode({ userId: 5, role: 'ROOM_HOST' }, 'public'), 'host');
});

test('getDropdownTabsForMode returns exact 4 Tenant tabs and 5 Host tabs', () => {
  assert.deepEqual(
    getDropdownTabsForMode('tenant').map(t => t.label),
    ['Tất cả', 'Chưa đọc', 'Chủ trọ', 'Nhóm']
  );
  assert.deepEqual(
    getDropdownTabsForMode('host').map(t => t.label),
    ['Tất cả', 'Chưa đọc', 'Hỏi phòng', 'Người thuê', 'Nhóm']
  );
});

test('formatUnreadBadge hides 0, shows exact 1-99, and caps above 99 at 99+', () => {
  assert.equal(formatUnreadBadge(0), '');
  assert.equal(formatUnreadBadge(-2), '');
  assert.equal(formatUnreadBadge(1), '1');
  assert.equal(formatUnreadBadge(99), '99');
  assert.equal(formatUnreadBadge(100), '99+');
  assert.equal(formatUnreadBadge(345), '99+');
});

test('formatDropdownTime renders HH:mm, Hôm qua, weekday, dd/MM, and dd/MM/yyyy', () => {
  const now = new Date(2026, 11, 28, 16, 30, 0); // Mon 28/12/2026
  assert.equal(formatDropdownTime(new Date(2026, 11, 28, 10, 24, 0).toISOString(), now), '10:24');
  assert.equal(formatDropdownTime(new Date(2026, 11, 27, 21, 15, 0).toISOString(), now), 'Hôm qua');
  assert.equal(formatDropdownTime(new Date(2026, 11, 25, 9, 0, 0).toISOString(), now), 'Thứ 6');
  assert.equal(formatDropdownTime(new Date(2026, 10, 12, 8, 0, 0).toISOString(), now), '12/11');
  assert.equal(formatDropdownTime(new Date(2025, 4, 5, 8, 0, 0).toISOString(), now), '05/05/2025');
});

test('formatConversationPreview formats own/group/room/media/recalled previews and blocks raw tokens', () => {
  assert.equal(
    formatConversationPreview({
      kind: 'DIRECT',
      lastMessage: 'Em cảm ơn anh ạ.',
      lastMessageSenderId: 10,
      currentUserId: 10,
    }),
    'Bạn: Em cảm ơn anh ạ.'
  );
  assert.equal(
    formatConversationPreview({
      kind: 'GROUP',
      lastMessage: 'Mai có lịch vệ sinh sân.',
      lastMessageSenderId: 22,
      lastMessageSenderName: 'Nguyễn Thị Lan',
      currentUserId: 10,
    }),
    'Lan: Mai có lịch vệ sinh sân.'
  );
  assert.equal(
    formatConversationPreview({
      kind: 'GROUP',
      lastMessage: 'Mọi người chú ý thông báo nhé.',
      lastMessageSenderId: 10,
      lastMessageSenderName: 'Duy Ning',
      currentUserId: 10,
    }),
    'Bạn: Mọi người chú ý thông báo nhé.'
  );
  assert.equal(
    formatConversationPreview({ kind: 'DIRECT', lastMessageType: 'RECALLED' }),
    'Tin nhắn đã được thu hồi'
  );
  assert.equal(sanitizePreviewText('{"roomId":12,"price":2500000}', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('ROOM_REFERENCE', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('IMAGE', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('FILE', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('null', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('undefined', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('[object Object]', 'fallback'), 'fallback');
  assert.equal(sanitizePreviewText('https://cdn.example.com/room.jpg', ''), 'Đã gửi một hình ảnh');
  assert.equal(sanitizePreviewText('[SC-2026-0001] Mất điện hành lang', ''), 'Mất điện hành lang');
});

test('Host classification prioritizes active Tenant contract over prior Room Inquiry without duplicates', () => {
  const conv = {
    id: 77,
    peer: { id: 40, name: 'Quốc Bảo', active: true, role: 'USER' },
    hasRoomInquiry: true,
    inquiryRoomLabel: 'Studio ban công · Nhà trọ An Khang',
    lastSequence: 5,
    unreadCount: 1,
    lastMessage: 'Em đã gửi tiền phòng rồi ạ.',
    updatedAt: '2026-12-28T09:00:00Z',
  };
  const hostTenantContacts = [
    {
      tenantId: 40,
      tenantName: 'Quốc Bảo',
      propertyName: 'Nhà trọ An Khang',
      roomNumber: '102',
      existingConversationId: 77,
    },
  ];

  const classified = classifyDirectConversation(conv, { mode: 'host', hostTenantContacts });
  assert.equal(classified.isTenant, true);
  assert.equal(classified.isInquiry, false);
  assert.equal(classified.contextLine, 'Người thuê · Phòng 102');

  const tenantTab = buildDropdownConversationItems({
    directItems: [conv, conv], // duplicate entry must be deduplicated
    mode: 'host',
    tab: 'TENANT',
    hostTenantContacts,
    currentUserId: 1,
  });
  assert.equal(tenantTab.length, 1);
  assert.equal(tenantTab[0].contextLine, 'Người thuê · Phòng 102');

  const inquiryTab = buildDropdownConversationItems({
    directItems: [conv],
    mode: 'host',
    tab: 'INQUIRY',
    hostTenantContacts,
    currentUserId: 1,
  });
  assert.equal(inquiryTab.length, 0);
});

test('Vietnamese accent-insensitive search matches name, room type, room number, and group, and sorts active before empty', () => {
  assert.equal(stripVietnameseAccents('Đặng Minh Anh · Phòng 102'), 'dang minh anh · phong 102');

  const directItems = [
    {
      id: 1,
      peer: { id: 11, name: 'Minh Anh', role: 'USER' },
      hasRoomInquiry: true,
      inquiryRoomLabel: 'Studio ban công · Nhà trọ An Khang',
      lastSequence: 3,
      unreadCount: 2,
      lastMessage: 'Cho em hỏi phòng này còn trống không ạ?',
      updatedAt: '2026-12-28T10:00:00Z',
    },
    {
      id: 2,
      peer: { id: 12, name: 'Trống Hội Thoại', role: 'USER' },
      hasRoomInquiry: false,
      lastSequence: 0,
      unreadCount: 0,
      lastMessage: 'Chưa có tin nhắn',
      updatedAt: '2026-12-28T11:00:00Z', // newer timestamp but empty!
    },
  ];
  const groups = [
    {
      id: 9,
      title: 'Nhà trọ An Khang',
      propertyName: 'Nhà trọ An Khang',
      lastSequence: 4,
      unreadCount: 0,
      lastMessage: 'Mai có lịch vệ sinh sân.',
      lastMessageSenderId: 33,
      lastMessageSenderName: 'Trần Lan',
      updatedAt: '2026-12-28T09:30:00Z',
    },
  ];

  const allItems = buildDropdownConversationItems({
    directItems,
    groups,
    mode: 'host',
    tab: 'ALL',
    currentUserId: 1,
  });
  // Empty conversation must NEVER be sorted above active ones
  assert.equal(allItems[0].id, 1);
  assert.equal(allItems[1].id, 9);
  assert.equal(allItems[2].id, 2);

  // Accent-insensitive room search
  const byRoom = buildDropdownConversationItems({
    directItems,
    groups,
    mode: 'host',
    tab: 'ALL',
    query: 'studio ban cong',
    currentUserId: 1,
  });
  assert.equal(byRoom.length, 1);
  assert.equal(byRoom[0].name, 'Minh Anh');

  // Accent-insensitive group search
  const byGroup = buildDropdownConversationItems({
    directItems,
    groups,
    mode: 'host',
    tab: 'ALL',
    query: 'nha tro an khang',
    currentUserId: 1,
  });
  assert.ok(byGroup.some(i => i.kind === 'GROUP' && i.id === 9));
});

test('buildAuthorizedNewContacts returns only permitted contacts per role', () => {
  const tenantContacts = buildAuthorizedNewContacts({
    mode: 'tenant',
    landlordContacts: [{ landlordId: 5, landlordName: 'Anh Huy', propertyName: 'Nhà trọ An Khang', roomNumber: '302' }],
    directItems: [{ id: 10, peer: { id: 5, name: 'Anh Huy', role: 'ROOM_HOST' } }],
    groups: [{ id: 1, title: 'Nhà trọ An Khang' }],
  });
  assert.equal(tenantContacts.length, 1);
  assert.equal(tenantContacts[0].name, 'Anh Huy');

  const hostContacts = buildAuthorizedNewContacts({
    mode: 'host',
    hostTenantContacts: [{ tenantId: 8, tenantName: 'Quốc Bảo', roomNumber: '102', existingConversationId: 20 }],
    directItems: [{ id: 21, peer: { id: 9, name: 'Minh Anh' }, hasRoomInquiry: true, inquiryRoomLabel: 'Studio ban công' }],
    groups: [{ id: 2, title: 'Nhà trọ An Khang', memberCount: 12 }],
  });
  assert.equal(hostContacts.length, 3);
});

test('ChatInboxDropdown, Navbars, NotificationBell, and CSS satisfy Messenger dropdown contracts', () => {
  const dropdownSrc = readFrontend('src/components/chat/ChatInboxDropdown.jsx');
  const publicNavSrc = readFrontend('src/components/layout/PublicNavbar.jsx');
  const portalLayoutSrc = readFrontend('src/layouts/PortalLayout.jsx');
  const bellSrc = readFrontend('src/components/NotificationBell.jsx');
  const css = readFrontend('src/styles/messages-dropdown.css');

  // Portal, mutual exclusion, new message panel, footer, no markRead on open
  assert.match(dropdownSrc, /createPortal/);
  assert.match(dropdownSrc, /nesthub:header-dropdown-open/);
  assert.match(dropdownSrc, /NewConversationPanel/);
  assert.match(dropdownSrc, /Xem tất cả tin nhắn/);
  assert.match(dropdownSrc, /Mở toàn bộ tin nhắn/);
  assert.match(dropdownSrc, /Tin nhắn mới/);
  assert.doesNotMatch(dropdownSrc, /messagingApi\.read\(/);
  assert.doesNotMatch(dropdownSrc, /markGroupRead\(/);

  // Admin & Staff hidden on PublicNavbar & PortalLayout
  assert.match(publicNavSrc, /!\['ADMIN', 'STAFF'\]\.includes\(user\.role\)/);
  assert.match(portalLayoutSrc, /portal === 'host' && <ChatInboxDropdown/);

  // Mutual exclusion wired into NotificationBell and PortalLayout account dropdown
  assert.match(bellSrc, /nesthub:header-dropdown-open/);
  assert.match(portalLayoutSrc, /nesthub:header-dropdown-open/);

  // Exact design tokens & responsive breakpoints
  assert.match(css, /width:\s*42px/);
  assert.match(css, /height:\s*42px/);
  assert.match(css, /border-radius:\s*12px/);
  assert.match(css, /#EF4444/i);
  assert.match(css, /#0F766E/i);
  assert.match(css, /border-radius:\s*18px/);
  assert.match(css, /@media \(max-width:\s*767px\)/);
});
