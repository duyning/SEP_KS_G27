/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Các hàm thuần cho Dropdown Tin nhắn trên Navbar (Người thuê & Chủ trọ):
 * - Chuẩn hóa tìm kiếm tiếng Việt không dấu, không phân biệt hoa thường.
 * - Định dạng thời gian tương đối (10:24, Hôm qua, Thứ 2..CN, dd/MM, dd/MM/yyyy).
 * - Định dạng và làm sạch preview tin nhắn cuối theo từng loại dữ liệu (không bao giờ lộ JSON/URL/ID/mã nội bộ).
 * - Phân loại hội thoại theo vai trò (Người thuê: 4 tab; Chủ trọ: 5 tab; ưu tiên Người thuê khi có hợp đồng hiệu lực).
 * - Xây dựng danh sách liên hệ hợp lệ cho chức năng "Tin nhắn mới".
 */
import { cleanMessagingText } from '../../services/messaging.js';

export const TENANT_DROPDOWN_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'UNREAD', label: 'Chưa đọc' },
  { key: 'LANDLORD', label: 'Chủ trọ' },
  { key: 'GROUP', label: 'Nhóm' },
];

export const HOST_DROPDOWN_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'UNREAD', label: 'Chưa đọc' },
  { key: 'INQUIRY', label: 'Hỏi phòng' },
  { key: 'TENANT', label: 'Người thuê' },
  { key: 'GROUP', label: 'Nhóm' },
];

export function getDropdownTabsForMode(mode = 'tenant') {
  return mode === 'host' ? HOST_DROPDOWN_TABS : TENANT_DROPDOWN_TABS;
}

/**
 * Xác định vai trò hiển thị dropdown tin nhắn trên navbar:
 * - Không áp dụng cho ADMIN / STAFF (trả về null).
 * - Host Portal (/host) hoặc tài khoản ROOM_HOST dùng mode 'host'.
 * - Người thuê (USER) trên website chính dùng mode 'tenant'.
 */
export function resolveDropdownMode(user, portal = 'public') {
  if (!user?.userId) return null;
  if (user.role === 'ADMIN' || user.role === 'STAFF') return null;
  if (portal === 'host' || user.role === 'ROOM_HOST') return 'host';
  return 'tenant';
}

/**
 * Chuẩn hóa chuỗi tiếng Việt không dấu, chữ thường để tìm kiếm chính xác.
 */
export function stripVietnameseAccents(value) {
  if (value == null) return '';
  return String(value)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/**
 * Định dạng số lượng tin chưa đọc cho badge navbar và item hội thoại.
 */
export function formatUnreadBadge(count) {
  const n = Number(count || 0);
  if (!Number.isFinite(n) || n <= 0) return '';
  if (n > 99) return '99+';
  return String(Math.floor(n));
}

const VI_WEEKDAYS = ['Chủ nhật', 'Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7'];

/**
 * Định dạng thời gian tin nhắn cuối trong dropdown theo đúng quy chuẩn NestHub:
 * - Cùng ngày: HH:mm (ví dụ 10:24)
 * - Ngày hôm qua: Hôm qua
 * - Trong 7 ngày gần nhất: Thứ 2..Thứ 7, Chủ nhật
 * - Cùng năm cũ hơn: dd/MM
 * - Khác năm: dd/MM/yyyy
 */
export function formatDropdownTime(dateValue, nowDate = new Date()) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';

  const startOfDay = dt => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
  const diffDays = Math.round((startOfDay(nowDate) - startOfDay(d)) / 86400000);

  if (diffDays === 0) {
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    return `${hh}:${mm}`;
  }
  if (diffDays === 1) return 'Hôm qua';
  if (diffDays > 1 && diffDays < 7) return VI_WEEKDAYS[d.getDay()];

  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  if (d.getFullYear() === nowDate.getFullYear()) {
    return `${dd}/${mm}`;
  }
  return `${dd}/${mm}/${d.getFullYear()}`;
}

/**
 * Làm sạch chuỗi preview tin nhắn, tuyệt đối không để lọt JSON thô, URL thô, mã nội bộ hay giá trị kỹ thuật.
 */
const FORBIDDEN_RAW_TOKENS = new Set([
  'ROOM_REFERENCE',
  'ROOM_CARD',
  'PROPERTY_CARD',
  'IMAGE',
  'FILE',
  'VIDEO',
  'null',
  'undefined',
  '[object Object]',
]);

export function sanitizePreviewText(raw, fallback = '') {
  if (raw == null || typeof raw !== 'string') return fallback;
  const cleaned = cleanMessagingText(raw).replace(/\s+/g, ' ').trim();
  if (!cleaned) return fallback;
  if (FORBIDDEN_RAW_TOKENS.has(cleaned)) return fallback;

  // Chặn JSON object / array thô
  if ((cleaned.startsWith('{') && cleaned.endsWith('}')) || (cleaned.startsWith('[') && cleaned.endsWith(']'))) {
    try {
      JSON.parse(cleaned);
      return fallback;
    } catch {
      // Không phải JSON hợp lệ -> giữ nguyên văn bản
    }
  }

  // Nếu toàn bộ nội dung chỉ là 1 URL hình ảnh/tệp thô
  if (/^(https?:\/\/|blob:|data:image\/)\S+$/i.test(cleaned)) {
    return /\.(png|jpe?g|webp|gif|bmp)(\?.*)?$/i.test(cleaned) || cleaned.startsWith('data:image/')
      ? 'Đã gửi một hình ảnh'
      : 'Đã gửi một tệp đính kèm';
  }

  return cleaned;
}

/**
 * Lấy tên ngắn gọn của người gửi tin nhắn nhóm (ví dụ "Nguyễn Thị Lan" -> "Lan").
 */
export function getShortVietnameseName(fullName) {
  const clean = String(fullName || '').trim();
  if (!clean) return '';
  const parts = clean.split(/\s+/).filter(Boolean);
  return parts[parts.length - 1] || clean;
}

/**
 * Rút gọn nhãn phòng từ "Studio ban công · Nhà trọ An Khang" -> "Studio ban công".
 */
export function extractShortRoomName(inquiryRoomLabel = '') {
  const clean = String(inquiryRoomLabel || '').trim();
  if (!clean) return '';
  const [first] = clean.split('·').map(s => s.trim()).filter(Boolean);
  return first || clean;
}

/**
 * Định dạng dòng preview tin nhắn cuối (Dòng 3) theo đúng loại tin nhắn và người gửi.
 */
export function formatConversationPreview({
  kind = 'DIRECT',
  lastMessage = '',
  lastMessageType = 'TEXT',
  lastMessageSenderId = null,
  lastMessageSenderName = '',
  currentUserId = null,
  inquiryRoomLabel = '',
  recalled = false,
} = {}) {
  if (recalled || lastMessageType === 'RECALLED') {
    return 'Tin nhắn đã được thu hồi';
  }

  const roomShort = extractShortRoomName(inquiryRoomLabel);
  const roomFallback = roomShort
    ? (roomShort.toLowerCase().startsWith('phòng')
        ? `Đã gửi thông tin ${roomShort}`
        : `Đã gửi thông tin phòng ${roomShort}`)
    : 'Chưa có tin nhắn';

  let body = sanitizePreviewText(lastMessage, '');
  if (!body) {
    if (lastMessageType === 'IMAGE') body = 'Đã gửi một hình ảnh';
    else if (lastMessageType === 'FILE') body = 'Đã gửi một tệp đính kèm';
    else if (lastMessageType === 'ROOM_CARD' || lastMessageType === 'ROOM_REFERENCE') body = roomFallback;
    else if (lastMessageType === 'SYSTEM') body = 'Cập nhật nhóm nhà trọ';
    else body = kind === 'GROUP' ? 'Nhóm nhà trọ' : 'Chưa có tin nhắn';
  }

  // Không thêm tiền tố người gửi với trạng thái trống hoặc tin hệ thống
  if (body === 'Chưa có tin nhắn' || lastMessageType === 'SYSTEM') {
    return body;
  }

  const isOwn =
    currentUserId != null &&
    lastMessageSenderId != null &&
    Number(lastMessageSenderId) === Number(currentUserId);

  if (isOwn) {
    return body.startsWith('Bạn:') ? body : `Bạn: ${body}`;
  }

  if (kind === 'GROUP') {
    const shortSender = getShortVietnameseName(lastMessageSenderName);
    if (shortSender && !body.startsWith(`${shortSender}:`)) {
      return `${shortSender}: ${body}`;
    }
  }

  return body;
}

/**
 * Phân loại quan hệ và dòng mô tả ngữ cảnh (Dòng 2) cho hội thoại cá nhân theo vai trò hiện tại.
 * - Phía Chủ trọ: ưu tiên phân loại Người thuê nếu có hợp đồng thuê hiệu lực (không tạo hội thoại trùng).
 * - Phía Người thuê: nhận diện Chủ trọ từ hợp đồng đang thuê, hỏi phòng hoặc vai trò ROOM_HOST.
 */
export function classifyDirectConversation(
  conv,
  { mode = 'tenant', hostTenantContacts = [], landlordContacts = [] } = {}
) {
  const peerId = conv?.peer?.id;
  const peerRole = conv?.peer?.role;
  const shortRoom = extractShortRoomName(conv?.inquiryRoomLabel);

  if (mode === 'host') {
    const tenantMatch = (hostTenantContacts || []).find(
      tc =>
        (peerId != null && Number(tc.tenantId) === Number(peerId)) ||
        (conv?.id != null && Number(tc.existingConversationId) === Number(conv.id))
    );

    if (tenantMatch) {
      const roomPart = tenantMatch.roomNumber
        ? `Phòng ${tenantMatch.roomNumber}`
        : tenantMatch.propertyName || '';
      return {
        category: 'TENANT',
        isTenant: true,
        isInquiry: false,
        isLandlord: false,
        contextLine: roomPart ? `Người thuê · ${roomPart}` : 'Người thuê',
        searchTokens: [
          tenantMatch.tenantName,
          tenantMatch.propertyName,
          tenantMatch.roomNumber,
          tenantMatch.roomNumber ? `Phòng ${tenantMatch.roomNumber}` : '',
          conv?.inquiryRoomLabel,
        ],
      };
    }

    if (conv?.hasRoomInquiry) {
      return {
        category: 'INQUIRY',
        isTenant: false,
        isInquiry: true,
        isLandlord: false,
        contextLine: shortRoom ? `Khách hỏi phòng · ${shortRoom}` : 'Khách hỏi phòng',
        searchTokens: [conv?.inquiryRoomLabel, shortRoom, 'Khách hỏi phòng'],
      };
    }

    return {
      category: 'OTHER',
      isTenant: false,
      isInquiry: false,
      isLandlord: false,
      contextLine: 'Hội thoại cá nhân',
      searchTokens: [conv?.inquiryRoomLabel],
    };
  }

  // Chế độ Người thuê (tenant)
  const landlordMatch = (landlordContacts || []).find(
    lc =>
      (peerId != null && Number(lc.landlordId) === Number(peerId)) ||
      (conv?.id != null && Number(lc.existingConversationId) === Number(conv.id))
  );

  if (landlordMatch) {
    const roomPart = landlordMatch.roomNumber
      ? `Phòng ${landlordMatch.roomNumber}`
      : landlordMatch.propertyName || shortRoom;
    return {
      category: 'LANDLORD',
      isTenant: false,
      isInquiry: Boolean(conv?.hasRoomInquiry),
      isLandlord: true,
      contextLine: roomPart ? `Chủ trọ · ${roomPart}` : 'Chủ trọ',
      searchTokens: [
        landlordMatch.landlordName,
        landlordMatch.propertyName,
        landlordMatch.roomNumber,
        landlordMatch.roomNumber ? `Phòng ${landlordMatch.roomNumber}` : '',
        conv?.inquiryRoomLabel,
        'Chủ trọ',
      ],
    };
  }

  if (conv?.hasRoomInquiry || peerRole === 'ROOM_HOST') {
    return {
      category: 'LANDLORD',
      isTenant: false,
      isInquiry: Boolean(conv?.hasRoomInquiry),
      isLandlord: true,
      contextLine: shortRoom ? `Chủ trọ · ${shortRoom}` : 'Chủ trọ',
      searchTokens: [conv?.inquiryRoomLabel, shortRoom, 'Chủ trọ'],
    };
  }

  return {
    category: 'OTHER',
    isTenant: false,
    isInquiry: false,
    isLandlord: false,
    contextLine: 'Hội thoại cá nhân',
    searchTokens: [conv?.inquiryRoomLabel],
  };
}

/**
 * Tổng hợp, lọc, tìm kiếm không dấu và sắp xếp danh sách hội thoại hiển thị trong dropdown.
 * - Sắp xếp theo thời gian hoạt động gần nhất giảm dần.
 * - Không đưa hội thoại trống (lastSequence === 0) lên đầu danh sách.
 * - Không tạo mục trùng ID.
 */
export function buildDropdownConversationItems({
  directItems = [],
  groups = [],
  mode = 'tenant',
  tab = 'ALL',
  query = '',
  currentUserId = null,
  hostTenantContacts = [],
  landlordContacts = [],
} = {}) {
  const needle = stripVietnameseAccents(query);
  const seenDirectIds = new Set();
  const list = [];

  if (tab !== 'GROUP') {
    for (const conv of directItems || []) {
      if (!conv?.id || seenDirectIds.has(conv.id)) continue;
      seenDirectIds.add(conv.id);

      const unreadCount = Math.max(0, Number(conv.unreadCount || 0));
      const meta = classifyDirectConversation(conv, {
        mode,
        hostTenantContacts,
        landlordContacts,
      });

      if (tab === 'UNREAD' && unreadCount <= 0) continue;
      if (mode === 'tenant' && tab === 'LANDLORD' && !meta.isLandlord) continue;
      if (mode === 'host' && tab === 'INQUIRY' && !meta.isInquiry) continue;
      if (mode === 'host' && tab === 'TENANT' && !meta.isTenant) continue;

      const name = conv.peer?.name || 'Người dùng';
      const preview = formatConversationPreview({
        kind: 'DIRECT',
        lastMessage: conv.lastMessage,
        lastMessageSenderId: conv.lastMessageSenderId,
        currentUserId,
        inquiryRoomLabel: conv.inquiryRoomLabel,
      });

      if (needle) {
        const hay = stripVietnameseAccents(
          [name, meta.contextLine, preview, ...(meta.searchTokens || [])].filter(Boolean).join(' ')
        );
        if (!hay.includes(needle)) continue;
      }

      const isEmpty = Number(conv.lastSequence || 0) === 0;
      list.push({
        key: `direct:${conv.id}`,
        kind: 'DIRECT',
        id: conv.id,
        name,
        avatar: conv.peer?.avatar || null,
        isOnline: Boolean(conv.peer?.online),
        contextLine: meta.contextLine,
        preview,
        updatedAt: conv.updatedAt,
        unreadCount,
        isEmpty,
        isRoomInquiry: Boolean(conv.hasRoomInquiry),
        inquiryRoomLabel: conv.inquiryRoomLabel || '',
        raw: conv,
      });
    }
  }

  const includeGroups = tab === 'ALL' || tab === 'UNREAD' || tab === 'GROUP';
  if (includeGroups) {
    const seenGroupIds = new Set();
    for (const g of groups || []) {
      if (!g?.id || seenGroupIds.has(g.id)) continue;
      seenGroupIds.add(g.id);

      const unreadCount = Math.max(0, Number(g.unreadCount || 0));
      if (tab === 'UNREAD' && unreadCount <= 0) continue;

      const name = g.title || g.propertyName || 'Nhóm nhà trọ';
      const contextLine = 'Nhóm nhà trọ';
      const preview = formatConversationPreview({
        kind: 'GROUP',
        lastMessage: g.lastMessage,
        lastMessageType: g.lastMessageType,
        lastMessageSenderId: g.lastMessageSenderId,
        lastMessageSenderName: g.lastMessageSenderName,
        currentUserId,
      });

      if (needle) {
        const hay = stripVietnameseAccents(
          [name, g.propertyName, g.propertyAddress, g.myRoomNumber, contextLine, preview]
            .filter(Boolean)
            .join(' ')
        );
        if (!hay.includes(needle)) continue;
      }

      const isEmpty = Number(g.lastSequence || 0) === 0;
      list.push({
        key: `group:${g.id}`,
        kind: 'GROUP',
        id: g.id,
        name,
        avatar: g.avatar || null,
        isOnline: false,
        contextLine,
        preview,
        updatedAt: g.updatedAt,
        unreadCount,
        isEmpty,
        raw: g,
      });
    }
  }

  list.sort((a, b) => {
    if (a.isEmpty !== b.isEmpty) return a.isEmpty ? 1 : -1;
    const ta = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const tb = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    if (tb !== ta) return tb - ta;
    return Number(b.id) - Number(a.id);
  });

  return list;
}

/**
 * Xây dựng danh sách liên hệ hợp lệ cho chế độ "Tin nhắn mới" bên trong dropdown.
 * - Tuyệt đối không tìm kiếm tùy ý toàn hệ thống; chỉ dùng các liên hệ được phép theo nghiệp vụ.
 */
export function buildAuthorizedNewContacts({
  mode = 'tenant',
  directItems = [],
  groups = [],
  hostTenantContacts = [],
  landlordContacts = [],
  query = '',
} = {}) {
  const needle = stripVietnameseAccents(query);
  const contacts = [];
  const seenUserIds = new Set();

  if (mode === 'host') {
    // 1. Người đang thuê phòng hợp lệ
    for (const tc of hostTenantContacts || []) {
      if (!tc?.tenantId || seenUserIds.has(tc.tenantId)) continue;
      seenUserIds.add(tc.tenantId);
      const roomPart = tc.roomNumber ? `Phòng ${tc.roomNumber}` : tc.propertyName || '';
      contacts.push({
        key: `user:${tc.tenantId}`,
        kind: 'USER',
        userId: tc.tenantId,
        conversationId: tc.existingConversationId || null,
        name: tc.tenantName || 'Người thuê',
        avatar: tc.tenantAvatar || null,
        subtitle: roomPart ? `Người thuê · ${roomPart}` : 'Người thuê',
        searchHay: [tc.tenantName, tc.propertyName, tc.roomNumber, 'Người thuê'],
      });
    }

    // 2. Khách đã từng hỏi phòng hoặc đã trao đổi
    for (const conv of directItems || []) {
      const uid = conv.peer?.id;
      if (!uid || seenUserIds.has(uid)) continue;
      seenUserIds.add(uid);
      const shortRoom = extractShortRoomName(conv.inquiryRoomLabel);
      contacts.push({
        key: `user:${uid}`,
        kind: 'USER',
        userId: uid,
        conversationId: conv.id,
        name: conv.peer?.name || 'Khách hàng',
        avatar: conv.peer?.avatar || null,
        subtitle: conv.hasRoomInquiry
          ? (shortRoom ? `Khách hỏi phòng · ${shortRoom}` : 'Khách hỏi phòng')
          : 'Đã từng trao đổi',
        isRoomInquiry: Boolean(conv.hasRoomInquiry),
        inquiryRoomLabel: conv.inquiryRoomLabel || '',
        peer: conv.peer,
        searchHay: [conv.peer?.name, conv.inquiryRoomLabel, 'Khách hỏi phòng'],
      });
    }

    // 3. Nhóm nhà trọ đang quản lý
    for (const g of groups || []) {
      if (!g?.id) continue;
      contacts.push({
        key: `group:${g.id}`,
        kind: 'GROUP',
        groupId: g.id,
        name: g.title || g.propertyName || 'Nhóm nhà trọ',
        avatar: null,
        subtitle: g.memberCount ? `Nhóm nhà trọ · ${g.memberCount} thành viên` : 'Nhóm nhà trọ',
        memberCount: g.memberCount ?? null,
        searchHay: [g.title, g.propertyName, 'Nhóm nhà trọ'],
      });
    }
  } else {
    // Người thuê: Chủ trọ đang thuê -> Chủ trọ đã từng liên hệ / hỏi phòng -> Các liên hệ hợp lệ đã trao đổi
    for (const lc of landlordContacts || []) {
      if (!lc?.landlordId || seenUserIds.has(lc.landlordId)) continue;
      seenUserIds.add(lc.landlordId);
      const roomPart = lc.roomNumber ? `Phòng ${lc.roomNumber}` : lc.propertyName || '';
      contacts.push({
        key: `user:${lc.landlordId}`,
        kind: 'USER',
        userId: lc.landlordId,
        conversationId: lc.existingConversationId || null,
        name: lc.landlordName || 'Chủ trọ',
        avatar: lc.landlordAvatar || null,
        subtitle: roomPart ? `Chủ trọ · ${roomPart}` : 'Chủ trọ đang thuê',
        searchHay: [lc.landlordName, lc.propertyName, lc.roomNumber, 'Chủ trọ'],
      });
    }

    for (const conv of directItems || []) {
      const uid = conv.peer?.id;
      if (!uid || seenUserIds.has(uid)) continue;
      seenUserIds.add(uid);
      const shortRoom = extractShortRoomName(conv.inquiryRoomLabel);
      const isHostPeer = conv.hasRoomInquiry || conv.peer?.role === 'ROOM_HOST';
      contacts.push({
        key: `user:${uid}`,
        kind: 'USER',
        userId: uid,
        conversationId: conv.id,
        name: conv.peer?.name || 'Người dùng',
        avatar: conv.peer?.avatar || null,
        subtitle: isHostPeer
          ? (shortRoom ? `Chủ trọ · ${shortRoom}` : 'Chủ trọ đã liên hệ')
          : 'Liên hệ đã trao đổi',
        isRoomInquiry: Boolean(conv.hasRoomInquiry),
        inquiryRoomLabel: conv.inquiryRoomLabel || '',
        peer: conv.peer,
        searchHay: [conv.peer?.name, conv.inquiryRoomLabel, isHostPeer ? 'Chủ trọ' : ''],
      });
    }
  }

  if (!needle) return contacts;
  return contacts.filter(c =>
    stripVietnameseAccents([c.name, c.subtitle, ...(c.searchHay || [])].filter(Boolean).join(' ')).includes(needle)
  );
}
