/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Các hàm thuần hỗ trợ luồng hỏi phòng trực tiếp (định dạng giá, câu hỏi nhanh, phân loại hội thoại Host, quản lý bản nháp theo tài khoản).
 */

/**
 * Định dạng giá phòng kèm đơn vị (ví dụ: 2.500.000đ/tháng).
 */
export function formatRoomCardPrice(price, priceUnit = 'đ/tháng') {
  const num = Number(price);
  if (!Number.isFinite(num) || num <= 0) return 'Liên hệ chủ trọ';
  const formatted = new Intl.NumberFormat('vi-VN').format(num);
  return `${formatted} ${priceUnit || 'đ/tháng'}`;
}

/**
 * Trả về tối đa 3 câu hỏi nhanh theo đúng trạng thái phòng đang đính kèm.
 * Nhấn chip chỉ chèn vào ô soạn thảo, tuyệt đối không tự động gửi tin nhắn.
 */
export function buildRoomQuickQuestions(roomCard) {
  if (!roomCard) return [];
  const isSoldOut = roomCard.liveStatus === 'SOLD_OUT' || roomCard.availableRooms === 0;
  return [
    isSoldOut
      ? 'Khi nào loại phòng này có phòng trống lại ạ?'
      : 'Phòng này còn trống không ạ?',
    'Chi phí điện nước như thế nào ạ?',
    'Tôi muốn đặt lịch xem phòng.',
  ];
}

/**
 * Chèn câu hỏi nhanh vào ô nhập liệu mà không ghi đè mất nội dung người dùng đã gõ trước đó.
 */
export function appendQuickQuestionText(currentText, question) {
  const cleanQuestion = String(question || '').trim();
  if (!cleanQuestion) return currentText || '';
  const existing = String(currentText || '');
  const trimmed = existing.trim();
  if (!trimmed) return cleanQuestion;
  if (trimmed.includes(cleanQuestion)) return existing;
  return `${existing.replace(/\s+$/, '')}\n${cleanQuestion}`;
}

/**
 * Rút gọn địa chỉ dài thành tên khu vực ngắn gọn để hiển thị trên 1 dòng trong thẻ phòng ngang.
 * Ví dụ: "70 Quốc lộ 21, Thạch Hòa, Hà Nội" -> "Thạch Hòa"
 */
export function formatShortLocation(location = '') {
  const raw = String(location || '').trim();
  if (!raw) return '';
  const knownAreas = ['Tân Xã', 'Thạch Hòa', 'Bình Yên', 'Hạ Bằng', 'Đồng Trúc', 'Hòa Lạc', 'Thạch Thất', 'Quốc Oai'];
  for (const area of knownAreas) {
    if (raw.toLowerCase().includes(area.toLowerCase())) return area;
  }
  const parts = raw
    .split(',')
    .map(p => p.trim())
    .filter(Boolean);
  if (parts.length >= 2) {
    const candidate = parts[parts.length - 2];
    if (candidate && candidate.length <= 30) return candidate;
  }
  return raw.length > 28 ? `${raw.slice(0, 27)}…` : raw;
}

/**
 * Rút trích danh sách các phòng đã trao đổi từ lịch sử tin nhắn (mới nhất trước, không trùng theo propertyId:roomTypeId).
 */
export function extractDiscussedRoomsFromMessages(items = []) {
  const seen = new Set();
  const rooms = [];
  for (let i = items.length - 1; i >= 0; i--) {
    const ctx = items[i]?.context;
    if (!ctx || (ctx.kind !== 'ROOM_CARD' && ctx.kind !== 'PROPERTY_CARD')) continue;
    const card = ctx.roomCard;
    if (!card) continue;
    const key = `${card.propertyId || 0}:${card.roomTypeId || 0}`;
    if (seen.has(key)) continue;
    seen.add(key);
    rooms.push({ ...card, lastAskedAt: items[i].createdAt });
  }
  return rooms;
}

/**
 * Sinh nhãn trạng thái trực quan cho thẻ phòng (không thay đổi snapshot lịch sử).
 */
export function getRoomInquiryBadgeMeta(roomCard) {
  if (!roomCard) return null;
  switch (roomCard.liveStatus) {
    case 'UNAVAILABLE':
      return { tone: 'danger', label: 'Phòng không còn khả dụng' };
    case 'SOLD_OUT':
      return { tone: 'warn', label: 'Đã hết phòng' };
    case 'PRICE_UPDATED':
      return { tone: 'info', label: 'Giá đã cập nhật' };
    case 'AVAILABLE':
      return null;
    default:
      return null;
  }
}

/**
 * Tạo khóa lưu bản nháp theo đúng userId và peerId để không rò rỉ dữ liệu nháp giữa các tài khoản hoặc chủ trọ khác nhau.
 */
export function buildInquiryDraftKey(userId, hostId, conversationId) {
  const uid = userId || 'anon';
  if (conversationId) return `conv:${uid}:${conversationId}`;
  return `draft:${uid}:host:${hostId || 'unknown'}`;
}

/**
 * Tạo đối tượng Reference chuẩn của MessagingContext từ dữ liệu RoomCardView do server trả về.
 */
export function roomCardToReference(roomCard) {
  if (!roomCard) return null;
  const kind = roomCard.kind === 'PROPERTY_CARD' ? 'PROPERTY_CARD' : 'ROOM_CARD';
  const referenceId =
    kind === 'ROOM_CARD' && roomCard.roomTypeId ? roomCard.roomTypeId : roomCard.propertyId;
  if (!referenceId) return null;
  return {
    kind,
    referenceId,
    title: roomCard.roomTypeName || roomCard.propertyName || 'Phòng trọ',
    subtitle: roomCard.propertyName || '',
    url: roomCard.targetUrl || roomCard.publicDetailUrl || null,
    available: roomCard.available !== false,
    imageId: null,
    roomCard,
  };
}

/**
 * Phân loại hội thoại 1-1 phía Host Portal:
 * - inquiryConversations: khách hỏi phòng chưa phải người thuê đang có hợp đồng (hoặc hội thoại có tin nhắn hỏi phòng).
 * - otherDirectConversations: các hội thoại cá nhân khác (ví dụ bài cộng đồng).
 * Giữ nguyên nhóm người thuê có hợp đồng riêng biệt để tránh trùng lặp.
 */
export function partitionHostDirectConversations(
  directItems = [],
  hostTenantContacts = [],
  selectedPropertyId = null,
  filter = 'ALL',
  searchQ = ''
) {
  const activeTenantIds = new Set((hostTenantContacts || []).map(c => c.tenantId));
  const qLower = (searchQ || '').trim().toLowerCase();

  const inquiryConversations = [];
  const otherConversations = [];

  for (const conv of directItems || []) {
    if (conv.peer?.id && activeTenantIds.has(conv.peer.id)) continue;
    if (filter === 'UNREAD' && !(conv.unreadCount > 0)) continue;
    if (selectedPropertyId) {
      if (!conv.hasRoomInquiry || conv.inquiryPropertyId !== selectedPropertyId) continue;
    }
    if (qLower) {
      const hay = `${conv.peer?.name || ''} ${conv.inquiryRoomLabel || ''} ${conv.lastMessage || ''}`.toLowerCase();
      if (!hay.includes(qLower)) continue;
    }

    if (conv.hasRoomInquiry) {
      inquiryConversations.push(conv);
    } else if (filter !== 'INQUIRY') {
      otherConversations.push(conv);
    }
  }

  return { inquiryConversations, otherConversations };
}
