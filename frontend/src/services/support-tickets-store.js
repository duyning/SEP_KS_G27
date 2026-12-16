import { MOCK_STAFF_ASSISTANCE } from '../fixtures/mockStaffData.js';
import {
  getCategoryLabel,
  normalizeSupportStatus,
} from '../components/support/support-helpers.js';

export const SUPPORT_TICKETS_STORAGE_KEY = 'nesthub.support.tickets.v1';
export const SUPPORT_TICKETS_EVENT = 'hlrcs:support-tickets-updated';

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

function defaultTickets() {
  return MOCK_STAFF_ASSISTANCE.map(normalizeSupportTicket).filter(Boolean);
}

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

export function subscribeSupportTickets(callback) {
  if (typeof window === 'undefined') return () => {};
  const onLocal = () => callback(loadSupportTickets());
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
