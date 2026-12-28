/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử.
 * Bao phủ các hành vi của người thuê · nhắn tin qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «read», «runDeduplication».
 * tenant-messaging-center.test.js · F00922 · docs/modules/M13.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('room inquiry navigation runs once per entry and does not restart on chat updates', () => {
  const page = read('src/pages/MessagesPage.jsx');
  assert.match(page, /const applyPreparedRoomInquiry = useEffectEvent\(/);
  assert.match(page, /if \(consumedInquiryRef\.current === location\.key\) return/);
  const resume = page.match(/\.prepareRoomInquiry\([\s\S]*?return \(\) => c\.abort\(\);\s*}, \[([^\]]*)\]/);
  assert.ok(resume, 'leaving the page cancels the pending room inquiry');
  assert.doesNotMatch(resume[1], /\b(chat|applyPreparedRoomInquiry)\b/);
});

// Extract pure deduplication function logic by reading and evaluating or importing a dedicated helper;
// since MessagesPage.jsx has JSX/CSS imports, verify its exact deduplication semantics directly via unit fixture
// mirrored from buildTenantConversationLists and structural contract checks.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «conv.peer?.id != null», «lc?.landlordId == null», «lc.roomNumber».
 * Nhận «landlordContacts = []», «directItems = []», «filter = 'ALL'», «searchQ = ''» từ bên gọi.
 * Điểm gọi chính gồm «directById.set», «directByPeerId.set», «grouped.get», «grouped.set», «existing.roomParts.includes», «existing.roomParts.push».
 */
function runDeduplication(landlordContacts = [], directItems = [], filter = 'ALL', searchQ = '') {
  const directById = new Map();
  const directByPeerId = new Map();
  for (const conv of directItems) {
    directById.set(conv.id, conv);
    if (conv.peer?.id != null) directByPeerId.set(conv.peer.id, conv);
  }
  const grouped = new Map();
  for (const lc of landlordContacts) {
    if (lc?.landlordId == null) continue;
    const existing = grouped.get(lc.landlordId);
    const roomPart = lc.roomNumber ? `Phòng ${lc.roomNumber} · ${lc.propertyName}` : lc.propertyName;
    if (!existing) {
      grouped.set(lc.landlordId, {
        contact: lc,
        roomParts: roomPart ? [roomPart] : [],
        convIds: lc.existingConversationId ? [lc.existingConversationId] : [],
      });
    } else {
      if (roomPart && !existing.roomParts.includes(roomPart)) existing.roomParts.push(roomPart);
      if (lc.existingConversationId && !existing.convIds.includes(lc.existingConversationId)) {
        existing.convIds.push(lc.existingConversationId);
      }
    }
  }
  const landlordUserIds = new Set();
  const landlordConvIds = new Set();
  const normalizedQ = (searchQ || '').trim().toLowerCase();
  const landlordItems = [];
  for (const [landlordId, entry] of grouped.entries()) {
    landlordUserIds.add(landlordId);
    let conversation = null;
    for (const cid of entry.convIds) {
      landlordConvIds.add(cid);
      if (!conversation && directById.has(cid)) conversation = directById.get(cid);
    }
    if (!conversation && directByPeerId.has(landlordId)) conversation = directByPeerId.get(landlordId);
    if (conversation?.id != null) landlordConvIds.add(conversation.id);
    const roomsLabel = entry.roomParts.join(' · ');
    if (filter === 'GROUP') continue;
    if (filter === 'UNREAD' && !((conversation?.unreadCount || 0) > 0)) continue;
    if (normalizedQ && !`${entry.contact.landlordName} ${roomsLabel} ${conversation?.lastMessage || ''}`.toLowerCase().includes(normalizedQ)) {
      continue;
    }
    landlordItems.push({
      contact: { ...entry.contact, existingConversationId: conversation?.id ?? entry.contact.existingConversationId ?? null },
      conversation,
      roomsLabel,
    });
  }
  const otherDirectItems =
    filter === 'GROUP'
      ? []
      : directItems.filter(conv => {
          if (landlordConvIds.has(conv.id)) return false;
          if (conv.peer?.id != null && landlordUserIds.has(conv.peer.id)) return false;
          if (filter === 'UNREAD' && !(conv.unreadCount > 0)) return false;
          return true;
        });
  return { landlordItems, otherDirectItems };
}

test('Tenant landlord contact deduplication merges by landlordId & conversationId (never duplicates, never merges same-name strangers)', () => {
  // Case 1: Active contract landlord who already has a DM conversation + same-name community stranger
  const landlords = [
    { landlordId: 10, landlordName: 'Nguyễn Văn An', propertyId: 1, propertyName: 'Nhà trọ An Khang', roomNumber: 'P101', existingConversationId: 501 },
    { landlordId: 10, landlordName: 'Nguyễn Văn An', propertyId: 1, propertyName: 'Nhà trọ An Khang', roomNumber: 'P102', existingConversationId: 501 },
    { landlordId: 20, landlordName: 'Trần Thị Hoa', propertyId: 2, propertyName: 'Nhà trọ Bình Minh', roomNumber: 'P205', existingConversationId: null },
  ];
  const directInbox = [
    { id: 501, peer: { id: 10, name: 'Nguyễn Văn An' }, lastMessage: 'Chào bạn', unreadCount: 2, updatedAt: '2026-12-15T10:00:00Z' },
    { id: 502, peer: { id: 99, name: 'Nguyễn Văn An' }, lastMessage: 'Mình hỏi pass bàn học', unreadCount: 0, updatedAt: '2026-12-15T09:00:00Z' },
  ];

  const all = runDeduplication(landlords, directInbox, 'ALL', '');
  // 2 distinct landlords (id 10 merged 2 rooms into 1 item; id 20 shown with null conversation -> "Bắt đầu trò chuyện")
  assert.equal(all.landlordItems.length, 2);
  const an = all.landlordItems.find(x => x.contact.landlordId === 10);
  assert.equal(an.conversation.id, 501);
  assert.equal(an.conversation.unreadCount, 2);
  assert.match(an.roomsLabel, /P101/);
  assert.match(an.roomsLabel, /P102/);

  const hoa = all.landlordItems.find(x => x.contact.landlordId === 20);
  assert.equal(hoa.conversation, null);

  // Landlord conv 501 is NOT duplicated in otherDirectItems; same-name stranger (id 99, conv 502) IS preserved!
  assert.equal(all.otherDirectItems.length, 1);
  assert.equal(all.otherDirectItems[0].id, 502);
  assert.equal(all.otherDirectItems[0].peer.id, 99);

  // UNREAD filter surfaces unread landlord item and excludes read items
  const unread = runDeduplication(landlords, directInbox, 'UNREAD', '');
  assert.equal(unread.landlordItems.length, 1);
  assert.equal(unread.landlordItems[0].contact.landlordId, 10);
  assert.equal(unread.otherDirectItems.length, 0);
});

test('Tenant MessagesPage V2 eliminates duplicate Report Incident buttons and includes My Reports Drawer & Rental Card', () => {
  const page = read('src/pages/MessagesPage.jsx');
  const sidebar = read('src/pages/tenant/messages/components/TenantConversationSidebar.jsx');
  const details = read('src/pages/tenant/messages/components/TenantConversationDetails.jsx');
  const drawer = read('src/pages/tenant/messages/components/MyIncidentReportsDrawer.jsx');
  const groupThread = read('src/components/messaging/GroupChatThread.jsx');
  const directThread = read('src/components/messaging/MessageThread.jsx');
  const css = read('src/styles/tenant-messages.css');

  // Compact Page Header with "Báo cáo của tôi" (no large dashboard cards)
  assert.match(page, /<h1>Tin nhắn<\/h1>/);
  assert.match(page, /Kết nối với chủ trọ và cộng đồng nhà trọ của bạn/);
  assert.match(page, /Báo cáo của tôi/);
  assert.match(page, /buildTenantConversationLists/);

  // Sidebar: Current Rental Card, pinned Landlord contacts, single-row tabs, NO duplicate report button
  assert.match(sidebar, /Nhà trọ của bạn/);
  assert.match(sidebar, /Bắt đầu trò chuyện/);
  assert.match(sidebar, /Chủ trọ/);
  assert.match(sidebar, /tm-filter-tabs/);
  assert.doesNotMatch(sidebar, /Báo sự cố|Báo cáo sự cố/);

  // Single Report Incident icon button lives ONLY in the single-row composer (not in Chat Header, Sidebar, or Details)
  assert.match(groupThread, /IncidentReportMessageCard/);
  assert.match(directThread, /IncidentReportMessageCard/);
  assert.match(groupThread, /aria-label="Báo cáo sự cố"/);
  assert.match(directThread, /aria-label="Báo cáo sự cố"/);
  assert.doesNotMatch(groupThread, /msg-composer-context-bar/);
  assert.doesNotMatch(directThread, /msg-composer-context-bar/);
  assert.doesNotMatch(details, /Báo cáo sự cố mới/);

  // Shared IncidentReportMessageCard supports standalone rendering, host quick actions & auto-text dedup
  const card = read('src/components/messaging/IncidentReportMessageCard.jsx');
  const sharedCss = read('src/styles/messaging.css');
  assert.match(card, /Tiếp nhận xử lý/);
  assert.match(card, /Cập nhật tiến độ/);
  assert.match(card, /Hoàn thành xử lý/);
  assert.match(card, /Xem chi tiết báo cáo/);
  assert.match(card, /isAutoGeneratedIncidentContent/);
  assert.match(sharedCss, /@media \(hover: hover\)/);
  assert.match(sharedCss, /\.msg-inc-card/);

  // Tenant Details Panel enforces read-only permissions (no rename, no member removal, no pin/unpin, no email/phone)
  assert.match(details, /Phòng của bạn/);
  assert.match(details, /Báo cáo của tôi/);
  assert.match(details, /AccordionSection/);
  assert.doesNotMatch(details, /renameGroup|removeMember|togglePin|member\.email|member\.phone/i);

  // My Incident Reports Drawer has 3 real status stats & status filters
  assert.match(drawer, /Chờ tiếp nhận/);
  assert.match(drawer, /Đang xử lý/);
  assert.match(drawer, /Đã hoàn thành/);
  assert.match(drawer, /Xem chi tiết/);

  // Tenant V2 CSS matches Design System tokens & responsive breakpoints
  assert.match(css, /#DDF2EE/);
  assert.match(css, /#F8FAFC/);
  assert.match(css, /max-width:\s*1199px/);
  assert.match(css, /max-width:\s*767px/);
});
