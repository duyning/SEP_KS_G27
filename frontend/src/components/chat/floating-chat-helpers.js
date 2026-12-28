/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Các hàm thuần quản lý trạng thái, bố cục đa cửa sổ, bong bóng thu nhỏ, phân quyền route
 * và gợi ý câu hỏi nhanh cho hệ thống Floating Chat Box (tương tự Messenger).
 */

const STORAGE_PREFIX = 'nesthub_floating_chat_v1:';

/**
 * Xác định các route được phép hiển thị Floating Chat Box.
 * - Cho phép trên giao diện người thuê (Trang chủ, Tìm phòng, Chi tiết phòng, Dịch vụ, Cộng đồng...)
 * - Cho phép trên giao diện Host Portal (/host/* trừ trang /host/messages đầy đủ)
 * - Không hiển thị trên Admin Portal, Staff Portal, trang đăng nhập/đăng ký hoặc trang Tin nhắn đầy đủ.
 */
export function isFloatingChatAllowedOnRoute(pathname = '', user = null) {
  if (!user?.userId) return false;
  const path = String(pathname || '').replace(/\/+$/, '') || '/';
  if (path === '/messages' || path === '/host/messages') return false;
  if (path === '/login' || path === '/register' || path === '/contracts/sign') return false;
  if (path === '/admin' || path.startsWith('/admin/')) return false;
  if (path === '/staff' || path.startsWith('/staff/')) return false;
  return true;
}

/**
 * Tính số cửa sổ Floating Chat Box tối đa có thể mở đồng thời dựa trên chiều rộng viewport thực tế
 * (đã trừ chiều rộng Host Sidebar, cột bong bóng avatar và khoảng cách giữa các cửa sổ).
 */
export function computeMaxOpenFloatingWindows(viewportWidth = 1440, isHostPortal = false) {
  const width = Number(viewportWidth) || 1280;
  if (width < 768) return 1; // Mobile: 1 cửa sổ toàn màn hình
  if (width < 1280) return 1; // Tablet & màn hình nhỏ: tối đa 1 cửa sổ

  const reservedSidebar = isHostPortal ? 260 : 0;
  const reservedBubblesAndMargins = 110;
  const available = Math.max(360, width - reservedSidebar - reservedBubblesAndMargins);
  const windowSlot = width >= 1600 ? 416 : 396;
  const fitCount = Math.floor(available / windowSlot);

  if (width >= 1600) return Math.max(1, Math.min(2, fitCount));
  return Math.max(1, Math.min(2, fitCount));
}

/** Sinh khóa định danh duy nhất cho mỗi cửa sổ chat (chống mở trùng cùng cuộc trò chuyện). */
export function makeDirectWindowKey(conversationId) {
  return `direct:${Number(conversationId)}`;
}

export function makeDraftInquiryWindowKey(hostId) {
  return `draft:host:${Number(hostId)}`;
}

export function makeGroupWindowKey(groupId) {
  return `group:${Number(groupId)}`;
}

/**
 * Đảm bảo số cửa sổ đang mở không vượt quá giới hạn maxOpen:
 * cửa sổ ít tương tác gần nhất sẽ tự động thu nhỏ thành bong bóng avatar (không mất bản nháp).
 */
export function enforceWindowLimit(windows = [], maxOpen = 2, pinnedKey = null) {
  const limit = Math.max(1, Number(maxOpen) || 1);
  const openOnes = windows.filter(w => !w.minimized);
  if (openOnes.length <= limit) return windows;

  // Sắp xếp các cửa sổ đang mở theo thời gian tương tác tăng dần (cũ nhất thu nhỏ trước), luôn giữ pinnedKey
  const demoteCandidates = [...openOnes]
    .filter(w => w.key !== pinnedKey)
    .sort((a, b) => (a.lastInteractedAt || 0) - (b.lastInteractedAt || 0));

  const needToDemote = openOnes.length - limit;
  const keysToMinimize = new Set(demoteCandidates.slice(0, needToDemote).map(w => w.key));
  return windows.map(w => (keysToMinimize.has(w.key) ? { ...w, minimized: true } : w));
}

/**
 * Mở hoặc khôi phục một cửa sổ chat (không bao giờ tạo trùng cùng key).
 * Nếu vượt quá maxOpen, tự động thu nhỏ cửa sổ ít tương tác nhất thành bong bóng.
 */
export function upsertFloatingWindow(windows = [], entry, maxOpen = 2, now = Date.now()) {
  if (!entry?.key) return windows;
  const existing = windows.find(w => w.key === entry.key);
  let next;
  if (existing) {
    next = windows.map(w =>
      w.key === entry.key
        ? {
            ...w,
            ...entry,
            minimized: Boolean(entry.minimized),
            lastInteractedAt: entry.minimized ? (w.lastInteractedAt || now) : now,
          }
        : w
    );
  } else {
    next = [
      ...windows,
      {
        ...entry,
        minimized: Boolean(entry.minimized),
        lastInteractedAt: now,
      },
    ];
  }
  return entry.minimized ? next : enforceWindowLimit(next, maxOpen, entry.key);
}

/**
 * Thu nhỏ 1 cửa sổ thành bong bóng avatar (giữ nguyên toàn bộ lịch sử, bản nháp và phòng đính kèm).
 */
export function minimizeFloatingWindow(windows = [], key) {
  return windows.map(w => (w.key === key ? { ...w, minimized: true } : w));
}

/**
 * Khôi phục cửa sổ từ bong bóng avatar; tự thu nhỏ cửa sổ ít tương tác nhất nếu vượt maxOpen.
 */
export function restoreFloatingWindow(windows = [], key, maxOpen = 2, now = Date.now()) {
  const next = windows.map(w =>
    w.key === key ? { ...w, minimized: false, lastInteractedAt: now } : w
  );
  return enforceWindowLimit(next, maxOpen, key);
}

/**
 * Đóng cửa sổ hoặc bong bóng (chỉ đóng trên giao diện, không xóa lịch sử hay database).
 */
export function closeFloatingWindow(windows = [], key) {
  return windows.filter(w => w.key !== key);
}

/**
 * Khi người thuê gửi tin nhắn đầu tiên từ bản nháp (draft:host:X), chuyển mượt cửa sổ đó
 * thành cửa sổ hội thoại thực (direct:conversationId) mà không bị nháy hay mở trùng.
 */
export function promoteDraftToDirectWindow(windows = [], draftKey, conversation, now = Date.now()) {
  if (!conversation?.id) return windows;
  const targetKey = makeDirectWindowKey(conversation.id);
  const alreadyHasDirect = windows.some(w => w.key === targetKey);
  if (alreadyHasDirect) {
    return windows
      .filter(w => w.key !== draftKey)
      .map(w =>
        w.key === targetKey
          ? { ...w, conversationId: conversation.id, peer: conversation.peer || w.peer, minimized: false, lastInteractedAt: now }
          : w
      );
  }
  return windows.map(w =>
    w.key === draftKey
      ? {
          ...w,
          key: targetKey,
          kind: 'DIRECT',
          conversationId: conversation.id,
          peer: conversation.peer || w.peer,
          draftInquiry: null,
          isRoomInquiry: true,
          lastInteractedAt: now,
        }
      : w
  );
}

/**
 * Danh sách câu hỏi nhanh thu gọn cho Floating Chat Box (gồm nhãn chip ngắn và câu đầy đủ điền vào ô nhập).
 * Nhấn chip chỉ chèn vào textarea, tuyệt đối không tự động gửi hay tự tạo lịch hẹn.
 */
export const TENANT_ROOM_QUICK_CHIPS = [
  {
    label: 'Phòng này còn trống không ạ?',
    text: 'Cho em hỏi phòng này hiện còn trống không ạ?',
  },
  {
    label: 'Chi phí điện nước như thế nào ạ?',
    text: 'Anh/chị cho em hỏi chi phí điện nước của phòng này được tính như thế nào ạ?',
  },
  {
    label: 'Em muốn đặt lịch xem phòng.',
    text: 'Chào anh/chị, em muốn đặt lịch xem phòng này ạ.',
  },
  {
    label: 'Phòng có thể vào ở ngay không ạ?',
    text: 'Phòng này hiện có thể dọn vào ở ngay không ạ?',
  },
];

export const HOST_INQUIRY_QUICK_CHIPS = [
  {
    label: 'Phòng vẫn còn',
    text: 'Chào bạn, phòng này hiện vẫn còn trống nhé.',
  },
  {
    label: 'Phòng đã hết',
    text: 'Chào bạn, loại phòng này hiện đã hết phòng trống, bạn có muốn tham khảo loại phòng khác không?',
  },
  {
    label: 'Bạn muốn xem phòng lúc nào?',
    text: 'Bạn muốn hẹn xem phòng vào ngày và khung giờ nào ạ?',
  },
  {
    label: 'Đặt lịch xem phòng',
    text: 'Bạn có thể nhấn nút Đặt lịch xem phòng ngay trên trang chi tiết để mình xác nhận lịch nhé.',
  },
];

export function buildFloatingQuickChips({ roomCard = null, isHostView = false, isRoomInquiry = false } = {}) {
  if (roomCard) {
    if (roomCard.liveStatus === 'SOLD_OUT' || roomCard.availableRooms === 0) {
      return [
        {
          label: 'Khi nào có phòng trống?',
          text: 'Chào anh/chị, khi nào loại phòng này có phòng trống lại ạ?',
        },
        ...TENANT_ROOM_QUICK_CHIPS.slice(1),
      ];
    }
    return TENANT_ROOM_QUICK_CHIPS;
  }
  if (isHostView && isRoomInquiry) {
    return HOST_INQUIRY_QUICK_CHIPS;
  }
  return [];
}

/**
 * Định dạng nhãn phân cách ngày trong khung chat: "Hôm nay", "Hôm qua", hoặc "dd/MM/yyyy".
 */
export function formatChatDayPill(dateValue, nowDate = new Date()) {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (Number.isNaN(d.getTime())) return '';
  const startOfDay = dt => new Date(dt.getFullYear(), dt.getMonth(), dt.getDate()).getTime();
  const diffDays = Math.round((startOfDay(nowDate) - startOfDay(d)) / 86400000);
  if (diffDays === 0) return 'Hôm nay';
  if (diffDays === 1) return 'Hôm qua';
  return d.toLocaleDateString('vi-VN');
}

/**
 * Lưu trạng thái giao diện Floating Chat tối thiểu theo từng tài khoản (không lưu token hay tin nhắn riêng tư).
 */
export function saveFloatingUiState(userId, windows = []) {
  if (!userId || typeof sessionStorage === 'undefined') return;
  try {
    const minimal = windows
      .filter(w => w.kind === 'DIRECT' || w.kind === 'GROUP')
      .map(w => ({
        key: w.key,
        kind: w.kind,
        conversationId: w.conversationId || null,
        groupId: w.groupId || null,
        peer: w.peer ? { id: w.peer.id, name: w.peer.name, active: w.peer.active !== false } : null,
        title: w.title || null,
        subtitle: w.subtitle || '',
        memberCount: w.memberCount || null,
        isRoomInquiry: Boolean(w.isRoomInquiry),
        minimized: Boolean(w.minimized),
        lastInteractedAt: w.lastInteractedAt || Date.now(),
      }));
    sessionStorage.setItem(`${STORAGE_PREFIX}${userId}`, JSON.stringify(minimal));
  } catch {
    // Bỏ qua lỗi quota của trình duyệt
  }
}

export function loadFloatingUiState(userId) {
  if (!userId || typeof sessionStorage === 'undefined') return [];
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${userId}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(item => item && typeof item.key === 'string' && (item.conversationId || item.groupId));
  } catch {
    return [];
  }
}

export function clearFloatingUiState(userId) {
  if (!userId || typeof sessionStorage === 'undefined') return;
  try {
    sessionStorage.removeItem(`${STORAGE_PREFIX}${userId}`);
  } catch {
    // Bỏ qua
  }
}
