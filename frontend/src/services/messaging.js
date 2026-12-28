/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp các thao tác nhắn tin cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «retry-read.js».
 * Được tham chiếu từ «AnnouncementModal.jsx», «ContractGroupStatusCard.jsx», «ConversationInfoPanel.jsx», «ConversationList.jsx», «GroupChatThread.jsx», «HostIncidentsPanel.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «call», «callIncident», «buildMultipart», «inbox», «open», «history», «send».
 * messaging.js · F00579 · docs/modules/M13.md.
 */
import { request } from './auth.js';
import { retryRead } from './retry-read.js';

const basePath = '/api/messaging';
/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «options = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «inbox», «open», «history».
 * H02876 được tham chiếu từ messagingApi.inbox, messagingApi.open.
 */
const call = (path, options = {}) => request(path, { basePath, ...options });
/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «options = {}» từ bên gọi.
 * Điểm gọi trong mã gồm «eligibleRooms», «myReports», «hostDashboard».
 * H02877 được tham chiếu từ incidentsApi.eligibleRooms, incidentsApi.myReports.
 */
const callIncident = (path, options = {}) => request(path, { basePath: '/api/incidents', ...options });

/*
 * Đóng gói phần mô tả dưới dạng JSON và thêm từng tệp vào cùng yêu cầu để máy chủ nhận được phần dữ liệu và phần đính kèm.
 * Nhận «details», «files = []», «fileField = 'files'» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «files.forEach».
 * Điểm gọi trong mã gồm «send», «sendGroup», «create».
 * H02878 được tham chiếu từ messagingApi.send, messagingHubApi.sendGroup.
 */
function buildMultipart(details, files = [], fileField = 'files') {
  const form = new FormData();
  form.append('details', new Blob([JSON.stringify(details)], { type: 'application/json' }));
  files.forEach(file => form.append(fileField, file));
  return form;
}

export const messagingApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations → MessagingController.inbox».
   * Nhận «page = 0», «q = ''», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «retryRead», «call», «encodeURIComponent».
   * H02879 được tham chiếu từ ConversationList, more.
   */
  inbox: (page = 0, q = '', signal) =>
    retryRead(() => call(`/conversations?page=${page}&q=${encodeURIComponent(q)}`, { signal }), signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/messaging/conversations → MessagingController.open».
   * Nhận «recipientId», «context» · ngữ cảnh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02880 được tham chiếu từ openTo, handleOpenLandlord.
   */
  open: (recipientId, context, signal) =>
    call('/conversations', { method: 'POST', body: { recipientId, context }, signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «before».
   * Nhận «id» · định danh, «before», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations/{id}/messages → MessagingController.history».
   * Điểm gọi chính gồm «retryRead», «call».
   * H02881 được tham chiếu từ MessageThread, older.
   */
  history: (id, before, signal) =>
    retryRead(() => call(`/conversations/${id}/messages${before ? `?before=${before}` : ''}`, { signal }), signal),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «files.length».
   * Nhận «id» · định danh, «payload», «signal» · tín hiệu hủy, «files = []» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/messaging/conversations/{id}/messages → MessagingController.send».
   * Điểm gọi chính gồm «buildMultipart», «call».
   * H02882 được tham chiếu từ send.
   */
  send: (id, payload, signal, files = []) => {
    const body = files.length ? buildMultipart(payload, files, 'files') : payload;
    return call(`/conversations/${id}/messages`, { method: 'POST', body, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations/{id}/attachments/{attachmentId} → MessagingController.attachment».
   * Nhận «id» · định danh, «attachmentId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02883 được tham chiếu từ handleDownloadFile, MessageAttachment.
   */
  attachment: (id, attachmentId, signal) =>
    call(`/conversations/${id}/attachments/${attachmentId}`, { responseType: 'blob', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/messaging/conversations/{id}/read → MessagingController.read».
   * Nhận «id» · định danh, «through», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02884 được tham chiếu từ markRead.
   */
  read: (id, through, signal) =>
    call(`/conversations/${id}/read`, { method: 'PUT', body: { through }, signal }),
  /*
   * Kiểm tra quyền nhắn tin tại trang chi tiết nhà trọ (ẩn nút Nhắn tin nếu là chủ sở hữu).
   */
  roomInquiryEligibility: (propertyId, roomTypeId, signal) => {
    const qs = new URLSearchParams({ propertyId: String(propertyId) });
    if (roomTypeId) qs.set('roomTypeId', String(roomTypeId));
    return call(`/room-inquiry/eligibility?${qs.toString()}`, { signal });
  },
  /*
   * Chuẩn bị ngữ cảnh hỏi phòng (chỉ đọc, không tạo hội thoại rỗng, không tự gửi tin).
   */
  prepareRoomInquiry: (propertyId, roomTypeId, signal) =>
    call('/room-inquiry', {
      method: 'POST',
      body: { propertyId: Number(propertyId), roomTypeId: roomTypeId ? Number(roomTypeId) : null },
      signal,
    }),
  /*
   * Gửi tin nhắn đầu tiên từ bản nháp hỏi phòng (khi chưa có conversationId).
   */
  sendFirstRoomInquiry: (payload, signal, files = []) => {
    const body = files.length ? buildMultipart(payload, files, 'files') : payload;
    return call('/room-inquiry/send', { method: 'POST', body, signal });
  },
};

export const messagingHubApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/hub → MessagingHubController.hub».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «retryRead», «call».
   * H02885 được tham chiếu từ useHostSidebarBadges · A00228.
   */
  hub: signal => retryRead(() => call('/hub', { signal }), signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations/{id}/search → MessagingHubController.searchDirect».
   * Nhận «id» · định danh, «q», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * H02886 được tham chiếu từ MessageThread.
   */
  searchDirect: (id, q, signal) =>
    call(`/conversations/${id}/search?q=${encodeURIComponent(q || '')}`, { signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations/{id}/attachments → MessagingHubController.directAttachments».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02887 được tham chiếu từ MessagesPage, HostMessagesPage.
   */
  directAttachments: (id, signal) =>
    call(`/conversations/${id}/attachments`, { signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/conversations/{id}/incidents → MessagingHubController.directIncidents».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02888 được tham chiếu từ MessagesPage, HostMessagesPage.
   */
  directIncidents: (id, signal) =>
    call(`/conversations/${id}/incidents`, { signal }),

  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups → MessagingHubController.listGroups».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «retryRead», «call».
   * H02889 · A00232.
   */
  listGroups: signal => retryRead(() => call('/groups', { signal }), signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups/{groupId} → MessagingHubController.groupDetail».
   * Nhận «groupId» · nhóm, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «retryRead», «call».
   * H02890 được tham chiếu từ MessagesPage, HostMessagesPage.
   */
  groupDetail: (groupId, signal) =>
    retryRead(() => call(`/groups/${groupId}`, { signal }), signal),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «before».
   * Nhận «groupId» · nhóm, «before», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups/{groupId}/messages → MessagingHubController.groupHistory».
   * Điểm gọi chính gồm «retryRead», «call».
   * H02891 được tham chiếu từ loadOlder.
   */
  groupHistory: (groupId, before, signal) =>
    retryRead(() => call(`/groups/${groupId}/messages${before ? `?before=${before}` : ''}`, { signal }), signal),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups/{groupId}/search → MessagingHubController.searchGroup».
   * Nhận «groupId» · nhóm, «q», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   */
  searchGroup: (groupId, q, signal) =>
    call(`/groups/${groupId}/search?q=${encodeURIComponent(q || '')}`, { signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «files.length».
   * Nhận «groupId» · nhóm, «payload», «signal» · tín hiệu hủy, «files = []» từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/messaging/groups/{groupId}/messages → MessagingHubController.sendGroupJson».
   * Điểm gọi chính gồm «buildMultipart», «call».
   * H02893 được tham chiếu từ handleSubmit, handleSend.
   */
  sendGroup: (groupId, payload, signal, files = []) => {
    const body = files.length ? buildMultipart(payload, files, 'files') : payload;
    return call(`/groups/${groupId}/messages`, { method: 'POST', body, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/messaging/groups/{groupId}/messages/{messageId}/pin → MessagingHubController.togglePin».
   * Nhận «groupId» · nhóm, «messageId» · tin nhắn, «pinned», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02894 được tham chiếu từ handleTogglePin, handleUnpin.
   */
  togglePin: (groupId, messageId, pinned, signal) =>
    call(`/groups/${groupId}/messages/${messageId}/pin`, { method: 'PATCH', body: { pinned }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/messaging/groups/{groupId}/read → MessagingHubController.markGroupRead».
   * Nhận «groupId» · nhóm, «through», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   */
  markGroupRead: (groupId, through, signal) =>
    call(`/groups/${groupId}/read`, { method: 'PUT', body: { through }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/messaging/groups/{groupId}/title → MessagingHubController.renameGroup».
   * Nhận «groupId» · nhóm, «title» · tiêu đề, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02896 được tham chiếu từ handleSaveTitle.
   */
  renameGroup: (groupId, title, signal) =>
    call(`/groups/${groupId}/title`, { method: 'PATCH', body: { title }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «DELETE /api/messaging/groups/{groupId}/members/{userId} → MessagingHubController.removeMember».
   * Nhận «groupId» · nhóm, «userId» · tài khoản, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02897 được tham chiếu từ handleRemoveMember, handleConfirmRemove.
   */
  removeMember: (groupId, userId, signal) =>
    call(`/groups/${groupId}/members/${userId}`, { method: 'DELETE', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups/{groupId}/attachments/{attachmentId} → MessagingHubController.downloadGroupAttachment».
   * Nhận «groupId» · nhóm, «attachmentId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02898 được tham chiếu từ handleDownloadFile, handleDownload.
   */
  groupAttachment: (groupId, attachmentId, signal) =>
    call(`/groups/${groupId}/attachments/${attachmentId}`, { responseType: 'blob', signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/groups/{groupId}/incidents → MessagingHubController.groupIncidents».
   * Nhận «groupId» · nhóm, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02899 được tham chiếu từ MessagesPage, HostMessagesPage.
   */
  groupIncidents: (groupId, signal) =>
    call(`/groups/${groupId}/incidents`, { signal }),

  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/messaging/invitations/accept → MessagingHubController.acceptInvitation».
   * Nhận «token», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   */
  acceptInvitation: (token, signal) =>
    call('/invitations/accept', { method: 'POST', body: { token }, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/messaging/contracts/{contractId}/group-status → MessagingHubController.contractGroupStatus».
   * Nhận «contractId» · hợp đồng, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   */
  contractGroupStatus: (contractId, signal) =>
    call(`/contracts/${contractId}/group-status`, { signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/messaging/contracts/{contractId}/resend-invite → MessagingHubController.resendContractInvite».
   * Nhận «contractId» · hợp đồng, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H02902 được tham chiếu từ handleResend.
   */
  resendContractInvite: (contractId, signal) =>
    call(`/contracts/${contractId}/resend-invite`, { method: 'POST', signal }),
};

export const incidentsApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/incidents/eligible-rooms → IncidentReportController.eligibleRooms».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «callIncident».
   * H02903 · A00205.
   */
  eligibleRooms: signal => callIncident('/eligible-rooms', { signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/incidents/my → IncidentReportController.myReports».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «callIncident».
   * H02904 · A00206.
   */
  myReports: signal => callIncident('/my', { signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «v !== undefined && v !== null && v !== '' && v !== 'ALL'», «query».
   * Nhận «params = {}», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «GET /api/incidents/host → IncidentReportController.hostDashboard».
   * Điểm gọi chính gồm «forEach», «qs.set», «String», «qs.toString», «callIncident».
   */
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
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «photos.length».
   * Nhận «details», «photos = []», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/incidents → IncidentReportController.createJson».
   * Điểm gọi chính gồm «buildMultipart», «callIncident».
   * H02906 được tham chiếu từ handleSubmit.
   */
  create: (details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident('', { method: 'POST', body, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/incidents/{id} → IncidentReportController.detail».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «callIncident».
   * H02907 · A00210.
   */
  detail: (id, signal) => callIncident(`/${id}`, { signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «photos.length».
   * Nhận «id» · định danh, «details», «photos = []», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «PATCH /api/incidents/{id}/host-update → IncidentReportController.hostUpdateJson».
   * Điểm gọi chính gồm «buildMultipart», «callIncident».
   * H02908 được tham chiếu từ handleLandlordSubmit, handleQuickAction.
   */
  hostUpdate: (id, details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident(`/${id}/host-update`, { method: 'PATCH', body, signal });
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «photos.length».
   * Nhận «id» · định danh, «details», «photos = []», «signal» · tín hiệu hủy từ bên gọi.
   * Đường dẫn gửi yêu cầu gồm «POST /api/incidents/{id}/tenant-action → IncidentReportController.tenantActionJson».
   * Điểm gọi chính gồm «buildMultipart», «callIncident».
   * H02909 được tham chiếu từ handleTenantAction.
   */
  tenantAction: (id, details, photos = [], signal) => {
    const body = photos.length ? buildMultipart(details, photos, 'photos') : details;
    return callIncident(`/${id}/tenant-action`, { method: 'POST', body, signal });
  },
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/incidents/{id}/attachments/{attachmentId} → IncidentReportController.downloadAttachment».
   * Nhận «id» · định danh, «attachmentId», «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi chính gồm «callIncident».
   */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!reference || reference.kind !== 'INCIDENT_REPORT'».
 * Nhận «reference» từ bên gọi.
 * Điểm gọi chính gồm «split», «String».
 * H02911 được tham chiếu từ MessageReference, MessageThread.
 */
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

/**
 * Nhận diện ngữ cảnh thẻ phòng / nhà trọ đính kèm trong tin nhắn trực tiếp (ROOM_CARD / PROPERTY_CARD).
 */
export function parseRoomCardReference(reference) {
  if (!reference) return null;
  if (reference.kind !== 'ROOM_CARD' && reference.kind !== 'PROPERTY_CARD') return null;
  if (reference.roomCard) return reference.roomCard;
  return {
    kind: reference.kind,
    propertyId: reference.kind === 'PROPERTY_CARD' ? reference.referenceId : null,
    roomTypeId: reference.kind === 'ROOM_CARD' ? reference.referenceId : null,
    propertyName: reference.subtitle || 'Nhà trọ',
    roomTypeName: reference.title || 'Phòng trọ',
    thumbnailUrl: null,
    price: null,
    priceUnit: 'đ/tháng',
    areaSqm: null,
    location: '',
    availableRooms: 0,
    liveStatus: reference.available ? 'AVAILABLE' : 'UNAVAILABLE',
    liveStatusLabel: reference.available ? '' : 'Phòng không còn được hiển thị',
    currentPrice: null,
    targetUrl: reference.url || null,
    publicDetailUrl: reference.url || null,
    available: Boolean(reference.available),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!incoming.length», «last != null && incoming[0].sequence > last + 1».
 * Nhận «current», «incoming» từ bên gọi.
 * Điểm gọi chính gồm «current.at», «sort», «values», «map».
 * H02912 nhận thao tác từ E01765.
 */
export function mergeMessages(current, incoming) {
  if (!incoming.length) return current;
  // Reconnect after a long absence: start from a contiguous latest window.
  const last = current.at(-1)?.sequence;
  const base = last != null && incoming[0].sequence > last + 1 ? [] : current;
  return [...new Map([...base, ...incoming].map(m => [m.sequence, m])).values()].sort(
    (a, b) => a.sequence - b.sequence
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «context», «replyToId».
 * Nhận «text», «context» · ngữ cảnh, «key = crypto.randomUUID()», «replyToId = null» từ bên gọi.
 * Điểm gọi chính gồm «text.trim».
 * H02913 được tham chiếu từ value.prepare.
 */
export function messagePayload(text, context, key = crypto.randomUUID(), replyToId = null) {
  return {
    clientMessageId: key,
    content: text.trim(),
    context: context ? { kind: context.kind, referenceId: context.referenceId } : null,
    ...(replyToId ? { replyToId } : {}),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleTimeString».
 * H02914 được tham chiếu từ ConversationItem, GroupChatThread.
 */
export const messageTime = value =>
  value ? new Date(value).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }) : '';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLocaleDateString».
 * H02915 được tham chiếu từ GroupChatThread, MessageThread.
 */
export const messageDay = value =>
  value ? new Date(value).toLocaleDateString('vi-VN') : '';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «trim», «replace», «String».
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(d.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «d.getTime», «d.toLocaleString».
 * H02917 được tham chiếu từ ContractGroupStatusCard, HostIncidentsPanel.
 */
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
