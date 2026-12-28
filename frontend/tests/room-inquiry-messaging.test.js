/*
 * Module Nhắn tin, sự cố và hỗ trợ · Kiểm thử Frontend.
 * Kiểm thử logic thuần và hợp đồng cấu trúc của chức năng Nhắn tin hỏi phòng trực tiếp
 * từ trang Chi tiết nhà trọ / Chi tiết loại phòng (Host Portal & Tenant Portal).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  appendQuickQuestionText,
  buildInquiryDraftKey,
  buildRoomQuickQuestions,
  formatRoomCardPrice,
  getRoomInquiryBadgeMeta,
  partitionHostDirectConversations,
  roomCardToReference,
} from '../src/components/messaging/room-inquiry-helpers.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('room-inquiry helpers format prices, contextual quick questions, and non-destructive chip insertion', () => {
  assert.equal(formatRoomCardPrice(2500000, 'đ/tháng'), '2.500.000 đ/tháng');
  assert.equal(formatRoomCardPrice(null), 'Liên hệ chủ trọ');

  const availableChips = buildRoomQuickQuestions({ availableRooms: 2, liveStatus: 'AVAILABLE' });
  assert.equal(availableChips.length, 3);
  assert.match(availableChips[0], /còn trống không/i);

  const soldOutChips = buildRoomQuickQuestions({ availableRooms: 0, liveStatus: 'SOLD_OUT' });
  assert.match(soldOutChips[0], /phòng trống lại/i);

  // Chèn câu hỏi nhanh không làm mất nội dung người dùng đang gõ
  assert.equal(appendQuickQuestionText('', 'Phòng này còn trống không ạ?'), 'Phòng này còn trống không ạ?');
  assert.equal(
    appendQuickQuestionText('Em chào anh/chị ạ.', 'Chi phí điện nước như thế nào ạ?'),
    'Em chào anh/chị ạ.\nChi phí điện nước như thế nào ạ?'
  );
  // Không chèn lặp nếu đã có câu hỏi này trong ô nhập
  assert.equal(
    appendQuickQuestionText('Phòng này còn trống không ạ?', 'Phòng này còn trống không ạ?'),
    'Phòng này còn trống không ạ?'
  );
});

test('room-inquiry helpers isolate drafts per user/host and map live availability badges', () => {
  assert.notEqual(buildInquiryDraftKey(10, 99, null), buildInquiryDraftKey(11, 99, null));
  assert.notEqual(buildInquiryDraftKey(10, 99, null), buildInquiryDraftKey(10, 100, null));
  assert.equal(buildInquiryDraftKey(10, 99, 555), 'conv:10:555');

  assert.equal(getRoomInquiryBadgeMeta({ liveStatus: 'UNAVAILABLE' }).label, 'Phòng không còn khả dụng');
  assert.equal(getRoomInquiryBadgeMeta({ liveStatus: 'SOLD_OUT' }).label, 'Đã hết phòng');
  assert.equal(getRoomInquiryBadgeMeta({ liveStatus: 'PRICE_UPDATED' }).label, 'Giá đã cập nhật');

  const ref = roomCardToReference({
    kind: 'ROOM_CARD',
    propertyId: 12,
    roomTypeId: 34,
    propertyName: 'Nhà trọ An Khang',
    roomTypeName: 'Studio ban công',
    publicDetailUrl: '/properties/detail?propertyId=12&roomTypeId=34',
    available: true,
  });
  assert.equal(ref.kind, 'ROOM_CARD');
  assert.equal(ref.referenceId, 34);
  assert.equal(ref.roomCard.propertyName, 'Nhà trọ An Khang');
});

test('Host direct conversation partition separates room inquiries, respects property filter, and avoids duplicating contract tenants', () => {
  const directItems = [
    {
      id: 1,
      peer: { id: 101, name: 'Nguyễn Văn A' },
      hasRoomInquiry: true,
      inquiryRoomLabel: 'Studio ban công · Nhà trọ An Khang',
      inquiryPropertyId: 12,
      lastMessage: 'Phòng này còn trống không ạ?',
      unreadCount: 1,
    },
    {
      id: 2,
      peer: { id: 102, name: 'Trần Thị B (đang thuê)' },
      hasRoomInquiry: true,
      inquiryRoomLabel: 'Phòng đơn · Nhà trọ An Khang',
      inquiryPropertyId: 12,
      lastMessage: 'Em gửi tiền phòng',
      unreadCount: 0,
    },
    {
      id: 3,
      peer: { id: 103, name: 'Lê Văn C' },
      hasRoomInquiry: false,
      inquiryRoomLabel: null,
      inquiryPropertyId: null,
      lastMessage: 'Mình hỏi bàn học pass',
      unreadCount: 0,
    },
  ];
  const hostTenantContacts = [{ tenantId: 102, propertyId: 12, roomNumber: '101' }];

  const all = partitionHostDirectConversations(directItems, hostTenantContacts, null, 'ALL', '');
  assert.equal(all.inquiryConversations.length, 1);
  assert.equal(all.inquiryConversations[0].id, 1);
  assert.equal(all.otherConversations.length, 1);
  assert.equal(all.otherConversations[0].id, 3);

  const onlyInquiry = partitionHostDirectConversations(directItems, hostTenantContacts, null, 'INQUIRY', '');
  assert.equal(onlyInquiry.inquiryConversations.length, 1);
  assert.equal(onlyInquiry.otherConversations.length, 0);

  const byWrongProperty = partitionHostDirectConversations(directItems, hostTenantContacts, 99, 'ALL', '');
  assert.equal(byWrongProperty.inquiryConversations.length, 0);
  assert.equal(byWrongProperty.otherConversations.length, 0);
});

test('Detail page, Tenant /messages, and Host /host/messages wire direct room-inquiry flow cleanly without auto-send', () => {
  const detail = read('src/pages/public/DetailPrototype.jsx');
  const btn = read('src/components/property/ContactHostButton.jsx');
  const thread = read('src/components/messaging/MessageThread.jsx');
  const tenantPage = read('src/pages/MessagesPage.jsx');
  const hostPage = read('src/pages/host/messages/HostMessagesPage.jsx');
  const hostSidebar = read('src/pages/host/messages/components/HostConversationSidebar.jsx');
  const preview = read('src/components/messaging/RoomAttachmentPreview.jsx');
  const card = read('src/components/messaging/RoomMessageCard.jsx');

  // Nút Nhắn tin trên chi tiết phòng mở Floating Chat Box (không chuyển /messages) + chặn tự nhắn tin + login redirect
  assert.match(detail, /<ContactHostButton/);
  assert.match(btn, /roomInquiryEligibility/);
  assert.match(btn, /openRoomInquiry/);
  assert.match(btn, /Quản lý nhà trọ của bạn/);
  assert.match(btn, /navigate\('\/login'/);
  assert.doesNotMatch(btn, /sendFirstRoomInquiry|messagingApi\.send|navigate\('\/messages'/);

  // Draft-first preview + QuickQuestionChips + Horizontal RoomMessageCard dùng chung trong MessageThread
  assert.match(preview, /Đang đính kèm|Phòng đang đính kèm/);
  assert.match(preview, /Chưa gửi/);
  assert.match(preview, /Gỡ phòng đính kèm/);
  assert.match(card, /rhc-bubble/);
  assert.match(card, /Phòng không còn khả dụng/);
  assert.match(thread, /RoomAttachmentPreview/);
  assert.match(thread, /QuickQuestionChips/);
  assert.match(thread, /RoomMessageCard/);
  assert.match(thread, /sendFirstRoomInquiry/);
  assert.match(thread, /Quay lại phòng/);

  // Tenant /messages hỗ trợ cả state & resume sau đăng nhập, xóa query/state sau khi consume
  assert.match(tenantPage, /applyPreparedRoomInquiry/);
  assert.match(tenantPage, /draftInquiry/);
  assert.match(tenantPage, /replace:\s*true,\s*state:\s*null/);

  // Host /host/messages có nhóm Khách hỏi phòng và bộ lọc nâng cao trong Host Portal layout
  assert.match(hostPage, /partitionHostDirectConversations/);
  assert.match(hostSidebar, /KHÁCH HỎI PHÒNG/);
  assert.match(hostSidebar, /Khách hỏi phòng/);
});
