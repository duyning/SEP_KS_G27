/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp các thao tác hỗ trợ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «support-helpers.js», «mockStaffData.js».
 * Được tham chiếu từ «HostSupportPage.jsx», «StaffAssistanceRequestDetailPage.jsx», «StaffAssistanceRequestsPage.jsx», «staff-support-management.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalizeMessage», «normalizeSupportTicket», «defaultTickets», «loadSupportTickets», «saveSupportTickets», «createHostSupportTicket», «appendSupportReply».
 * support-tickets-store.js · F00633 · docs/modules/M13.md.
 */
import { MOCK_STAFF_ASSISTANCE } from '../fixtures/mockStaffData.js';
import {
  getCategoryLabel,
  normalizeSupportStatus,
} from '../components/support/support-helpers.js';

export const SUPPORT_TICKETS_STORAGE_KEY = 'nesthub.support.tickets.v1';
export const SUPPORT_TICKETS_EVENT = 'hlrcs:support-tickets-updated';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «roleRaw === 'STAFF' || roleRaw === 'ADMIN'», «role === 'STAFF'», «Array.isArray(msg?.attachments)».
 * Nhận «msg», «fallbackIndex = 0» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «String», «toISOString», «Date.now».
 * Điểm gọi trong mã gồm «normalizeSupportTicket», «appendSupportReply».
 * H03511 được tham chiếu từ normalizeSupportTicket, appendSupportReply.
 */
function normalizeMessage(msg, fallbackIndex = 0) {
  const roleRaw = String(msg?.role || msg?.senderRole || 'HOST').toUpperCase();
  const role = roleRaw === 'STAFF' || roleRaw === 'ADMIN' ? 'STAFF' : 'HOST';
  const author = msg?.author || msg?.senderName || (role === 'STAFF' ? 'Staff NestHub' : 'Chủ trọ');
  const createdAt = msg?.createdAt || msg?.timestamp || msg?.time || new Date().toISOString();
  return {
    id: msg?.id ?? `msg-${fallbackIndex}-${Date.now()}`,
    role,
    senderRole: role,
    author,
    senderName: author,
    text: String(msg?.text || ''),
    createdAt,
    timestamp: createdAt,
    time: msg?.time || createdAt,
    attachments: Array.isArray(msg?.attachments) ? msg.attachments : [],
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw», «Array.isArray(raw.messages)», «Array.isArray(raw.replies)».
 * Nhận «raw» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «String», «normalizeSupportStatus», «getCategoryLabel», «sourceMessages.map», «normalizeMessage».
 * Điểm gọi trong mã gồm «createHostSupportTicket», «appendSupportReply», «transitionSupportTicketStatus».
 * H03512 được tham chiếu từ createHostSupportTicket, appendSupportReply.
 */
export function normalizeSupportTicket(raw) {
  if (!raw) return null;
  const statusKey = String(raw.status || 'PENDING').toUpperCase();
  const statusMeta = normalizeSupportStatus(statusKey);
  const code = raw.code || raw.ticketCode || raw.id || 'SP-0000';
  const title = raw.title || raw.subject || '';
  const description = raw.description || raw.content || '';
  const propertyName = raw.propertyTitle || raw.propertyName || '';
  const categoryLabel = getCategoryLabel(raw.category, raw.categoryLabel);
  const sourceMessages = Array.isArray(raw.messages)
    ? raw.messages
    : Array.isArray(raw.replies)
    ? raw.replies
    : [];
  const messages = sourceMessages.map((m, idx) => normalizeMessage(m, idx));

  return {
    id: raw.id || `REQ-${Date.now()}`,
    code,
    ticketCode: code,
    title,
    subject: title,
    category: raw.category || 'OTHER',
    categoryLabel,
    description,
    content: description,
    hostId: raw.hostId || '',
    hostName: raw.hostName || 'Chủ trọ đối tác',
    hostPhone: raw.hostPhone || '',
    propertyId: raw.propertyId ?? null,
    propertyTitle: propertyName,
    propertyName,
    assignedStaff: raw.assignedStaff || '',
    assignedStaffId: raw.assignedStaffId || '',
    status: statusKey,
    statusLabel: raw.statusLabel || statusMeta.label,
    createdAt: raw.createdAt || new Date().toISOString(),
    updatedAt: raw.updatedAt || raw.createdAt || new Date().toISOString(),
    completedAt: raw.completedAt || (statusMeta.bucket === 'RESOLVED' ? raw.updatedAt || null : null),
    resolutionNote: raw.resolutionNote || '',
    attachments: Array.isArray(raw.attachments) ? raw.attachments : [],
    messages,
    replies: messages,
    history: Array.isArray(raw.history) ? raw.history : [],
  };
}

/*
 * Điểm gọi chính gồm «filter», «MOCK_STAFF_ASSISTANCE.map».
 * Điểm gọi trong mã gồm «loadSupportTickets».
 * H03513 được tham chiếu từ loadSupportTickets.
 */
function defaultTickets() {
  return MOCK_STAFF_ASSISTANCE.map(normalizeSupportTicket).filter(Boolean);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window === 'undefined'», «!raw», «!Array.isArray(parsed) || parsed.length === 0».
 * Điểm gọi chính gồm «defaultTickets», «window.localStorage.getItem», «filter», «parsed.map».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «createHostSupportTicket», «appendSupportReply», «transitionSupportTicketStatus».
 * H03514 nhận thao tác từ E03473.
 */
export function loadSupportTickets() {
  if (typeof window === 'undefined') return defaultTickets();
  try {
    const raw = window.localStorage.getItem(SUPPORT_TICKETS_STORAGE_KEY);
    if (!raw) return defaultTickets();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaultTickets();
    return parsed.map(normalizeSupportTicket).filter(Boolean);
  } catch {
    return defaultTickets();
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(tickets)», «typeof window !== 'undefined'».
 * Nhận «tickets» từ bên gọi.
 * Điểm gọi chính gồm «filter», «map», «window.localStorage.setItem», «window.dispatchEvent».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «createHostSupportTicket», «appendSupportReply», «transitionSupportTicketStatus».
 * H03515 được tham chiếu từ createHostSupportTicket, appendSupportReply.
 */
export function saveSupportTickets(tickets) {
  const normalized = (Array.isArray(tickets) ? tickets : [])
    .map(normalizeSupportTicket)
    .filter(Boolean);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(
        SUPPORT_TICKETS_STORAGE_KEY,
        JSON.stringify(normalized)
      );
    } catch {
      // Ignore storage quota errors in restricted browsing contexts.
    }
    window.dispatchEvent(new CustomEvent(SUPPORT_TICKETS_EVENT));
  }
  return normalized;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hostUser?.userId».
 * Nhận «{ subject, category, content, propertyId = null, propertyName = '', hostUser = null, }» từ bên gọi.
 * Điểm gọi chính gồm «loadSupportTickets», «toISOString», «normalizeSupportTicket», «Date.now», «getCategoryLabel», «String».
 * H03516 được tham chiếu từ handleCreateTicket.
 */
export function createHostSupportTicket({
  subject,
  category,
  content,
  propertyId = null,
  propertyName = '',
  hostUser = null,
}) {
  const existing = loadSupportTickets();
  const nowIso = new Date().toISOString();
  const hostName = hostUser?.fullName || hostUser?.email || 'Chủ trọ';
  const code = `SP-${Math.floor(1000 + Math.random() * 9000)}`;
  const newTicket = normalizeSupportTicket({
    id: `REQ-${Date.now()}`,
    code,
    title: subject,
    category,
    categoryLabel: getCategoryLabel(category),
    description: content,
    hostId: hostUser?.userId ? String(hostUser.userId) : '',
    hostName,
    hostPhone: hostUser?.phoneNumber || '',
    propertyId,
    propertyTitle: propertyName,
    assignedStaff: '',
    status: 'PENDING',
    statusLabel: 'Chờ tiếp nhận',
    createdAt: nowIso,
    updatedAt: nowIso,
    messages: [
      {
        id: `M-${Date.now()}`,
        senderRole: 'HOST',
        senderName: hostName,
        text: content,
        timestamp: nowIso,
      },
    ],
    history: [
      {
        timestamp: nowIso,
        actor: hostName,
        action: 'CREATED',
        note: 'Gửi yêu cầu hỗ trợ mới',
      },
    ],
  });

  const next = saveSupportTickets([newTicket, ...existing]);
  return { ticket: newTicket, tickets: next };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!trimmed», «String(role || 'HOST').toUpperCase() === 'STAFF'», «normalizedRole === 'STAFF'».
 * Nhận «ticketId», «{ role, author, text }» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «loadSupportTickets», «toISOString», «toUpperCase», «normalizeMessage».
 * Xử lý lỗi qua «Error».
 * H03517 được tham chiếu từ handleSendReply.
 */
export function appendSupportReply(ticketId, { role, author, text }) {
  const trimmed = String(text || '').trim();
  if (!trimmed) throw new Error('Nội dung phản hồi không được để trống.');
  const existing = loadSupportTickets();
  const nowIso = new Date().toISOString();
  const normalizedRole = String(role || 'HOST').toUpperCase() === 'STAFF' ? 'STAFF' : 'HOST';

  const newMsg = normalizeMessage({
    id: `M-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    senderRole: normalizedRole,
    senderName: author || (normalizedRole === 'STAFF' ? 'Staff NestHub' : 'Chủ trọ'),
    text: trimmed,
    timestamp: nowIso,
  });

  let updatedTicket = null;
  const nextList = existing.map(item => {
    if (item.id !== ticketId) return item;
    const messages = [...(item.messages || []), newMsg];
    updatedTicket = normalizeSupportTicket({
      ...item,
      messages,
      replies: messages,
      updatedAt: nowIso,
    });
    return updatedTicket;
  });

  if (!updatedTicket) throw new Error('Không tìm thấy yêu cầu hỗ trợ.');
  const saved = saveSupportTickets(nextList);
  return { ticket: updatedTicket, tickets: saved };
}

const WORKFLOW_ACTIONS = {
  IN_PROGRESS: {
    status: 'IN_PROGRESS',
    label: 'Đang xử lý',
    action: 'TIẾP NHẬN',
    defaultNote: 'Staff đã tiếp nhận và bắt đầu xử lý yêu cầu',
  },
  WAITING_FOR_HOST: {
    status: 'WAITING_FOR_HOST',
    label: 'Chờ chủ trọ phản hồi',
    action: 'YÊU CẦU BỔ SUNG',
    defaultNote: 'Đề nghị chủ trọ bổ sung thêm thông tin',
  },
  RESOLVED: {
    status: 'RESOLVED',
    label: 'Đã giải quyết',
    action: 'HOÀN TẤT',
    defaultNote: 'Đã hoàn tất xử lý yêu cầu hỗ trợ',
  },
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!target», «staffUser && !['STAFF', 'ADMIN'].includes(role)», «item.id !== ticketId».
 * Nhận «ticketId», «{ nextStatus, staffUser, note = '' }» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «String», «includes», «loadSupportTickets», «toISOString», «trim».
 * Xử lý lỗi qua «Error».
 * H03518 được tham chiếu từ handleExecuteAction, handleTransitionStatus.
 */
export function transitionSupportTicketStatus(
  ticketId,
  { nextStatus, staffUser, note = '' }
) {
  const target = WORKFLOW_ACTIONS[nextStatus];
  if (!target) {
    throw new Error('Trạng thái xử lý không hợp lệ.');
  }

  const role = String(staffUser?.role || '').toUpperCase();
  if (staffUser && !['STAFF', 'ADMIN'].includes(role)) {
    throw new Error('Bạn không có quyền thay đổi trạng thái yêu cầu hỗ trợ.');
  }

  const existing = loadSupportTickets();
  const nowIso = new Date().toISOString();
  const staffName = staffUser?.fullName || staffUser?.email || 'Nhân viên NestHub';
  const cleanNote = String(note || '').trim();

  let updatedTicket = null;
  const nextList = existing.map(item => {
    if (item.id !== ticketId) return item;
    const historyEntry = {
      timestamp: nowIso,
      actor: staffName,
      action: target.action,
      note: cleanNote || target.defaultNote,
    };
    updatedTicket = normalizeSupportTicket({
      ...item,
      status: target.status,
      statusLabel: target.label,
      assignedStaff: item.assignedStaff || staffName,
      updatedAt: nowIso,
      completedAt: target.status === 'RESOLVED' ? nowIso : item.completedAt,
      resolutionNote: target.status === 'RESOLVED' ? cleanNote || item.resolutionNote : item.resolutionNote,
      history: [...(item.history || []), historyEntry],
    });
    return updatedTicket;
  });

  if (!updatedTicket) throw new Error('Không tìm thấy yêu cầu hỗ trợ.');
  const saved = saveSupportTickets(nextList);
  return { ticket: updatedTicket, tickets: saved };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bucket === 'PENDING'», «bucket === 'IN_PROGRESS'».
 * Nhận «status» · trạng thái từ bên gọi.
 * Điểm gọi chính gồm «normalizeSupportStatus».
 * H03519 được tham chiếu từ StaffAssistanceRequestsPage.
 */
export function getStaffActionMeta(status) {
  const bucket = normalizeSupportStatus(status).bucket;
  if (bucket === 'PENDING') {
    return { label: 'Tiếp nhận', variant: 'primary' };
  }
  if (bucket === 'IN_PROGRESS') {
    return { label: 'Tiếp tục xử lý', variant: 'tonal' };
  }
  return { label: 'Chi tiết', variant: 'outline' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window === 'undefined'».
 * Nhận «callback» từ bên gọi.
 * Điểm gọi chính gồm «window.addEventListener».
 * H03520 được tham chiếu từ HostSupportPage, StaffAssistanceRequestDetailPage.
 */
export function subscribeSupportTickets(callback) {
  if (typeof window === 'undefined') return () => {};
  /* Điểm gọi chính gồm «callback», «loadSupportTickets». */
  const onLocal = () => callback(loadSupportTickets());
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === SUPPORT_TICKETS_STORAGE_KEY».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «callback», «loadSupportTickets».
   */
  const onStorage = event => {
    if (event.key === SUPPORT_TICKETS_STORAGE_KEY) {
      callback(loadSupportTickets());
    }
  };
  window.addEventListener(SUPPORT_TICKETS_EVENT, onLocal);
  window.addEventListener('storage', onStorage);
  return () => {
    window.removeEventListener(SUPPORT_TICKETS_EVENT, onLocal);
    window.removeEventListener('storage', onStorage);
  };
}
