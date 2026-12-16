import { request } from './auth.js';
import { retryRead } from './retry-read.js';

const basePath = '/api/messaging';
const call = (path, options = {}) => request(path, { basePath, ...options });
const callIncident = (path, options = {}) => request(path, { basePath: '/api/incidents', ...options });

function buildMultipart(details, files = [], fileField = 'files') {
  const form = new FormData();
  form.append('details', new Blob([JSON.stringify(details)], { type: 'application/json' }));
  files.forEach(file => form.append(fileField, file));
  return form;
}

export const messagingApi = {
  inbox: (page = 0, q = '', signal) =>
    retryRead(() => call(`/conversations?page=${page}&q=${encodeURIComponent(q)}`, { signal }), signal),
  open: (recipientId, context, signal) =>
    call('/conversations', { method: 'POST', body: { recipientId, context }, signal }),
  history: (id, before, signal) =>
    retryRead(() => call(`/conversations/${id}/messages${before ? `?before=${before}` : ''}`, { signal }), signal),
  send: (id, payload, signal, files = []) => {
    const body = files.length ? buildMultipart(payload, files, 'files') : payload;
    return call(`/conversations/${id}/messages`, { method: 'POST', body, signal });
  },
  attachment: (id, attachmentId, signal) =>
    call(`/conversations/${id}/attachments/${attachmentId}`, { responseType: 'blob', signal }),
  read: (id, through, signal) =>
    call(`/conversations/${id}/read`, { method: 'PUT', body: { through }, signal }),
};

export const messagingHubApi = {
  hub: signal => retryRead(() => call('/hub', { signal }), signal),
  searchDirect: (id, q, signal) =>
    call(`/conversations/${id}/search?q=${encodeURIComponent(q || '')}`, { signal }),
  directAttachments: (id, signal) =>
    call(`/conversations/${id}/attachments`, { signal }),
  directIncidents: (id, signal) =>
    call(`/conversations/${id}/incidents`, { signal }),

  listGroups: signal => retryRead(() => call('/groups', { signal }), signal),
  groupDetail: (groupId, signal) =>
    retryRead(() => call(`/groups/${groupId}`, { signal }), signal),
  groupHistory: (groupId, before, signal) =>
    retryRead(() => call(`/groups/${groupId}/messages${before ? `?before=${before}` : ''}`, { signal }), signal),
  searchGroup: (groupId, q, signal) =>
    call(`/groups/${groupId}/search?q=${encodeURIComponent(q || '')}`, { signal }),
  sendGroup: (groupId, payload, signal, files = []) => {
    const body = files.length ? buildMultipart(payload, files, 'files') : payload;
    return call(`/groups/${groupId}/messages`, { method: 'POST', body, signal });
  },
  togglePin: (groupId, messageId, pinned, signal) =>
    call(`/groups/${groupId}/messages/${messageId}/pin`, { method: 'PATCH', body: { pinned }, signal }),
  markGroupRead: (groupId, through, signal) =>
    call(`/groups/${groupId}/read`, { method: 'PUT', body: { through }, signal }),
  renameGroup: (groupId, title, signal) =>
    call(`/groups/${groupId}/title`, { method: 'PATCH', body: { title }, signal }),
  removeMember: (groupId, userId, signal) =>
    call(`/groups/${groupId}/members/${userId}`, { method: 'DELETE', signal }),
  groupAttachment: (groupId, attachmentId, signal) =>
    call(`/groups/${groupId}/attachments/${attachmentId}`, { responseType: 'blob', signal }),
  groupIncidents: (groupId, signal) =>
    call(`/groups/${groupId}/incidents`, { signal }),

  acceptInvitation: (token, signal) =>
    call('/invitations/accept', { method: 'POST', body: { token }, signal }),
  contractGroupStatus: (contractId, signal) =>
    call(`/contracts/${contractId}/group-status`, { signal }),
  resendContractInvite: (contractId, signal) =>
    call(`/contracts/${contractId}/resend-invite`, { method: 'POST', signal }),
};

export const incidentsApi = {
  eligibleRooms: signal => callIncident('/eligible-rooms', { signal }),
  myReports: signal => callIncident('/my', { signal }),
  hostDashboard: (params = {}, signal) => {
    const qs = new URLSearchParams();
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '' && v !== 'ALL') {
        qs.set(k, String(v));
      }
    });
    const query = qs.toString();
    return callIncident(`/host${query ? `?${query}` : ''}`, { signal });
  },
  create: (details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident('', { method: 'POST', body, signal });
  },
  detail: (id, signal) => callIncident(`/${id}`, { signal }),
  hostUpdate: (id, details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident(`/${id}/host-update`, { method: 'PATCH', body, signal });
  },
  tenantAction: (id, details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident(`/${id}/tenant-action`, { method: 'POST', body, signal });
  },
  attachment: (id, attachmentId, signal) =>
    callIncident(`/${id}/attachments/${attachmentId}`, { responseType: 'blob', signal }),
};

export const ANNOUNCEMENT_CATEGORY_META = {
  GENERAL: { label: 'Thông báo chung', tone: 'teal' },
  MAINTENANCE: { label: 'Bảo trì, sửa chữa', tone: 'warn' },
  UTILITIES: { label: 'Điện và nước', tone: 'info' },
  SECURITY: { label: 'An ninh', tone: 'danger' },
  RULES: { label: 'Nội quy', tone: 'neutral' },
  OTHER: { label: 'Khác', tone: 'neutral' },
};

export const INCIDENT_CATEGORY_META = {
  ELECTRICITY: { label: 'Điện', tone: 'warn' },
  WATER: { label: 'Nước', tone: 'info' },
  INTERNET: { label: 'Internet', tone: 'teal' },
  EQUIPMENT: { label: 'Thiết bị', tone: 'neutral' },
  CLEANING: { label: 'Vệ sinh', tone: 'ok' },
  SECURITY: { label: 'An ninh', tone: 'danger' },
  OTHER: { label: 'Khác', tone: 'neutral' },
};

export const INCIDENT_PRIORITY_META = {
  LOW: { label: 'Thấp', tone: 'neutral' },
  MEDIUM: { label: 'Trung bình', tone: 'info' },
  HIGH: { label: 'Cao', tone: 'warn' },
  URGENT: { label: 'Khẩn cấp', tone: 'danger' },
};

export const INCIDENT_STATUS_META = {
  PENDING: { label: 'Chờ tiếp nhận', tone: 'warn' },
  ACKNOWLEDGED: { label: 'Đã tiếp nhận', tone: 'info' },
  IN_PROGRESS: { label: 'Đang xử lý', tone: 'teal' },
  WAITING_CONFIRMATION: { label: 'Chờ xác nhận', tone: 'info' },
  RESOLVED: { label: 'Đã hoàn thành', tone: 'ok' },
  CANCELLED: { label: 'Đã hủy', tone: 'neutral' },
};

export function parseIncidentReference(reference) {
  if (!reference || reference.kind !== 'INCIDENT_REPORT') return null;
  const parts = String(reference.subtitle || '').split('|');
  return {
    id: reference.referenceId,
    title: reference.title,
    available: reference.available,
    reportCode: parts[0] || `#${reference.referenceId}`,
    category: parts[1] || 'OTHER',
    status: parts[2] || 'PENDING',
    priority: parts[3] || 'MEDIUM',
    roomLabel: parts[4] || '',
  };
}

export function mergeMessages(current, incoming) {
  if (!incoming.length) return current;
  // Reconnect after a long absence: start from a contiguous latest window.
  const last = current.at(-1)?.sequence;
  const base = last != null && incoming[0].sequence > last + 1 ? [] : current;
  return [...new Map([...base, ...incoming].map(m => [m.sequence, m])).values()].sort(
    (a, b) => a.sequence - b.sequence
  );
}

export function messagePayload(text, context, key = crypto.randomUUID(), replyToId = null) {
  return {
    clientMessageId: key,
    content: text.trim(),
    context: context ? { kind: context.kind, referenceId: context.referenceId } : null,
    ...(replyToId ? { replyToId } : {}),
  };
}

export const messageTime = value =>
  value ? new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

export const messageDay = value =>
  value ? new Date(value).toLocaleDateString('vi-VN') : '';

/** Strips internal incident code tokens (e.g. SC-2026-0001) from chat previews/bubbles. */
export const cleanMessagingText = value => {
  if (!value) return '';
  return String(value)
    .replace(/\[SC-\d{4}-\d+\]\s*/g, '')
    .replace(/\bSC-\d{4}-\d+\b\s*/g, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/\s+—\s+/g, ' — ')
    .trim();
};

export const formatDateTimeVi = value => {
  if (!value) return '—';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};
