/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý hỗ trợ.
 * Được tham chiếu từ «CreateSupportTicketModal.jsx», «StaffTicketDrawer.jsx», «TicketDetailDrawer.jsx», «HostSupportPage.jsx», «StaffAssistanceRequestsPage.jsx», «support-tickets-store.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «normalizeSupportStatus», «getCategoryLabel», «computeSupportStats», «filterAndSortSupportRequests», «parseSupportTimestamp», «formatSupportDate», «formatSupportDateTime».
 * support-helpers.js · F00414 · docs/modules/M13.md.
 */
export const SUPPORT_CATEGORIES = [
  { value: 'PROPERTY_LISTING', label: 'Nhà trọ & thông tin đăng' },
  { value: 'VERIFICATION', label: 'Xác minh / xét duyệt nhà trọ' },
  { value: 'ROOMS_AVAILABILITY', label: 'Phòng & biểu phí dịch vụ' },
  { value: 'ACCOUNT', label: 'Tài khoản & phân quyền' },
  { value: 'OTHER', label: 'Vấn đề kỹ thuật khác' },
];

export const SUPPORT_STATUS_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'PENDING', label: 'Chờ tiếp nhận' },
  { key: 'IN_PROGRESS', label: 'Đang xử lý' },
  { key: 'RESOLVED', label: 'Đã hoàn tất' },
];

export const SUPPORT_STATUS_META = {
  PENDING: {
    label: 'Chờ tiếp nhận',
    tone: 'warning',
    bucket: 'PENDING',
  },
  IN_PROGRESS: {
    label: 'Đang xử lý',
    tone: 'processing',
    bucket: 'IN_PROGRESS',
  },
  WAITING_FOR_HOST: {
    label: 'Chờ chủ trọ phản hồi',
    tone: 'processing',
    bucket: 'IN_PROGRESS',
  },
  RESOLVED: {
    label: 'Đã hoàn tất',
    tone: 'success',
    bucket: 'RESOLVED',
  },
  COMPLETED: {
    label: 'Đã hoàn tất',
    tone: 'success',
    bucket: 'RESOLVED',
  },
};

/*
 * Điểm gọi chính gồm «toUpperCase», «trim», «String».
 * Nhận «status» · trạng thái từ bên gọi.
 * Điểm gọi trong mã gồm «computeSupportStats», «filterAndSortSupportRequests», «buildSupportTimeline».
 * H01808 được tham chiếu từ StaffSupportStatusBadge, StaffTicketDrawer.
 */
export function normalizeSupportStatus(status) {
  const key = String(status || 'PENDING').trim().toUpperCase();
  return SUPPORT_STATUS_META[key] || {
    label: status || 'Chờ tiếp nhận',
    tone: 'warning',
    bucket: 'PENDING',
  };
}

/*
 * Điểm gọi chính gồm «SUPPORT_CATEGORIES.find».
 * Nhận «categoryValue», «fallbackLabel» từ bên gọi.
 * H01809 được tham chiếu từ StaffTicketDrawer, TicketDetailDrawer.
 */
export function getCategoryLabel(categoryValue, fallbackLabel) {
  const found = SUPPORT_CATEGORIES.find(c => c.value === categoryValue);
  return found?.label || fallbackLabel || categoryValue || 'Khác';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(requests)», «bucket === 'PENDING'», «bucket === 'IN_PROGRESS'».
 * Nhận «requests = []» từ bên gọi.
 * Điểm gọi chính gồm «normalizeSupportStatus».
 * H01810 được tham chiếu từ HostSupportPage, StaffAssistanceRequestsPage.
 */
export function computeSupportStats(requests = []) {
  const list = Array.isArray(requests) ? requests : [];
  let pending = 0;
  let inProgress = 0;
  let resolved = 0;

  for (const item of list) {
    const bucket = normalizeSupportStatus(item?.status).bucket;
    if (bucket === 'PENDING') pending += 1;
    else if (bucket === 'IN_PROGRESS') inProgress += 1;
    else if (bucket === 'RESOLVED') resolved += 1;
  }

  return {
    total: list.length,
    pending,
    inProgress,
    resolved,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(requests)», «!item», «statusFilter && statusFilter !== 'ALL'».
 * Nhận «requests = []», «{ statusFilter = 'ALL', categoryFilter = 'ALL', search = '', sortOrder = 'NEWEST' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «trim», «String», «sort», «list.filter», «normalizeSupportStatus».
 * H01811 được tham chiếu từ HostSupportPage.
 */
export function filterAndSortSupportRequests(
  requests = [],
  { statusFilter = 'ALL', categoryFilter = 'ALL', search = '', sortOrder = 'NEWEST' } = {}
) {
  const list = Array.isArray(requests) ? requests : [];
  const query = String(search || '').trim().toLowerCase();

  return list
    .filter(item => {
      if (!item) return false;
      if (statusFilter && statusFilter !== 'ALL') {
        const bucket = normalizeSupportStatus(item.status).bucket;
        if (bucket !== statusFilter) return false;
      }
      if (categoryFilter && categoryFilter !== 'ALL' && item.category !== categoryFilter) {
        return false;
      }
      if (query) {
        const haystack = [
          item.subject,
          item.title,
          item.content,
          item.description,
          item.assignedStaff,
          item.propertyName,
          item.categoryLabel,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      const timeA = Date.parse(a?.createdAt || '') || 0;
      const timeB = Date.parse(b?.createdAt || '') || 0;
      return sortOrder === 'OLDEST' ? timeA - timeB : timeB - timeA;
    });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «value instanceof Date», «Number.isNaN(value.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «value.getTime», «trim», «String», «str.match», «Number», «dt.getTime».
 * Điểm gọi trong mã gồm «formatSupportDate», «formatSupportDateTime», «formatSupportTime».
 * H01812 được tham chiếu từ formatSupportDate, formatSupportDateTime.
 */
export function parseSupportTimestamp(value) {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  if (!str) return null;

  // Handle "YYYY-MM-DD HH:mm" cleanly as local time
  const ymdhm = str.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{2}):(\d{2})(?::(\d{2}))?$/);
  if (ymdhm) {
    const [, y, mo, d, h, mi, s = '0'] = ymdhm;
    const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi), Number(s));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  // Handle "HH:mm DD/MM/YYYY" or "DD/MM/YYYY HH:mm"
  const viTimeFirst = str.match(/^(\d{1,2}):(\d{2})[,\s]+(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (viTimeFirst) {
    const [, h, mi, d, mo, y] = viTimeFirst;
    const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const viDateFirst = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})[,\s]+(\d{1,2}):(\d{2})$/);
  if (viDateFirst) {
    const [, d, mo, y, h, mi] = viDateFirst;
    const dt = new Date(Number(y), Number(mo) - 1, Number(d), Number(h), Number(mi));
    return Number.isNaN(dt.getTime()) ? null : dt;
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!date», «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parseSupportTimestamp», «String», «date.toLocaleDateString».
 * Điểm gọi trong mã gồm «groupSupportRepliesByDate».
 * H01813 được tham chiếu từ groupSupportRepliesByDate, HostSupportPage.
 */
export function formatSupportDate(value) {
  const date = parseSupportTimestamp(value);
  if (!date) return value ? String(value) : '—';
  return date.toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!date», «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parseSupportTimestamp», «String», «date.toLocaleString».
 * Điểm gọi trong mã gồm «buildSupportTimeline».
 * H01814 được tham chiếu từ StaffTicketDrawer, TicketDetailDrawer.
 */
export function formatSupportDateTime(value) {
  const date = parseSupportTimestamp(value);
  if (!date) return value ? String(value) : '—';
  return date.toLocaleString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!date», «value».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parseSupportTimestamp», «String», «date.toLocaleTimeString».
 * Điểm gọi trong mã gồm «groupSupportRepliesByDate».
 * H01815 được tham chiếu từ groupSupportRepliesByDate.
 */
export function formatSupportTime(value) {
  const date = parseSupportTimestamp(value);
  if (!date) return value ? String(value) : '';
  return date.toLocaleTimeString('vi-VN', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parts.length === 0», «parts.length === 1».
 * Nhận «name» · tên, «fallback = 'NH'» từ bên gọi.
 * Điểm gọi chính gồm «trim», «replace», «String», «filter», «cleaned.split», «toUpperCase».
 * H01816 được tham chiếu từ StaffTicketDrawer, TicketDetailDrawer.
 */
export function getInitials(name, fallback = 'NH') {
  const cleaned = String(name || '')
    .replace(/\([^)]*\)/g, ' ')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return fallback;
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(replies)», «dt», «key === todayKey».
 * Nhận «replies = []», «now = new Date()» từ bên gọi.
 * Điểm gọi chính gồm «now.getFullYear», «now.getMonth», «now.getDate», «yesterday.setDate», «yesterday.getFullYear», «yesterday.getMonth».
 */
/**
 * Groups replies by calendar date (vi-VN) without exposing raw ISO timestamps.
 */
export function groupSupportRepliesByDate(replies = [], now = new Date()) {
  const list = Array.isArray(replies) ? replies : [];
  const groups = [];
  const map = new Map();

  const todayKey = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${yesterday.getMonth() + 1}-${yesterday.getDate()}`;

  for (const msg of list) {
    const dt = parseSupportTimestamp(msg?.createdAt || msg?.time);
    let key = 'undated';
    let label = 'Trao đổi gần đây';
    if (dt) {
      key = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()}`;
      if (key === todayKey) label = 'Hôm nay';
      else if (key === yesterdayKey) label = 'Hôm qua';
      else label = formatSupportDate(dt);
    }

    if (!map.has(key)) {
      const group = { key, label, items: [] };
      map.set(key, group);
      groups.push(group);
    }
    map.get(key).items.push({
      ...msg,
      formattedTime: dt ? formatSupportTime(dt) : String(msg?.time || ''),
    });
  }

  return groups;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ticket», «ticket.createdAt», «bucket === 'PENDING'».
 * Nhận «ticket» từ bên gọi.
 * Điểm gọi chính gồm «normalizeSupportStatus», «formatSupportDateTime».
 */
/**
 * Builds an honest 4-step vertical timeline strictly from real ticket state.
 * Never fabricates timestamps or imaginary staff activity.
 */
export function buildSupportTimeline(ticket) {
  if (!ticket) return [];
  const meta = normalizeSupportStatus(ticket.status);
  const bucket = meta.bucket;

  const submittedStep = {
    id: 'submitted',
    title: 'Đã gửi yêu cầu',
    detail: ticket.createdAt
      ? `Gửi lúc ${formatSupportDateTime(ticket.createdAt)}`
      : 'Yêu cầu đã được tiếp nhận trên hệ thống',
    state: 'done',
    tone: 'teal',
  };

  const waitingStep = {
    id: 'waiting',
    title: 'Chờ Staff tiếp nhận',
    detail:
      bucket === 'PENDING'
        ? ticket.assignedStaff
          ? `Đã phân công cho ${ticket.assignedStaff}, đang chờ phản hồi`
          : 'Đang chờ điều phối nhân viên NestHub tiếp nhận'
        : ticket.assignedStaff
        ? `Đã tiếp nhận bởi ${ticket.assignedStaff}`
        : 'Đã được nhân viên NestHub tiếp nhận',
    state: bucket === 'PENDING' ? 'current' : 'done',
    tone: bucket === 'PENDING' ? 'warning' : 'teal',
  };

  const processingStep = {
    id: 'processing',
    title: 'Đang xử lý',
    detail:
      bucket === 'IN_PROGRESS'
        ? ticket.assignedStaff
          ? `${ticket.assignedStaff} đang kiểm tra và hỗ trợ yêu cầu`
          : 'Đội ngũ NestHub đang kiểm tra và xử lý yêu cầu'
        : bucket === 'RESOLVED'
        ? 'Đã hoàn thành quá trình kiểm tra & xử lý'
        : 'Chưa bắt đầu xử lý',
    state:
      bucket === 'RESOLVED'
        ? 'done'
        : bucket === 'IN_PROGRESS'
        ? 'current'
        : 'upcoming',
    tone:
      bucket === 'RESOLVED'
        ? 'teal'
        : bucket === 'IN_PROGRESS'
        ? 'processing'
        : 'neutral',
  };

  const resolvedStep = {
    id: 'resolved',
    title: 'Hoàn tất xử lý',
    detail:
      bucket === 'RESOLVED'
        ? ticket.completedAt
          ? `Hoàn tất lúc ${formatSupportDateTime(ticket.completedAt)}`
          : 'Yêu cầu đã được giải quyết hoàn tất'
        : 'Chưa hoàn tất',
    state: bucket === 'RESOLVED' ? 'done' : 'upcoming',
    tone: bucket === 'RESOLVED' ? 'teal' : 'neutral',
  };

  return [submittedStep, waitingStep, processingStep, resolvedStep];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!trimmedCategory», «!trimmedSubject», «trimmedSubject.length < 5».
 * Nhận «{ subject, category, content }» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String».
 * H01819 được tham chiếu từ handleSubmit.
 */
export function validateSupportTicketForm({ subject, category, content }) {
  const errors = {};
  const trimmedSubject = String(subject || '').trim();
  const trimmedCategory = String(category || '').trim();
  const trimmedContent = String(content || '').trim();

  if (!trimmedCategory) {
    errors.category = 'Vui lòng chọn loại vấn đề cần hỗ trợ.';
  }
  if (!trimmedSubject) {
    errors.subject = 'Vui lòng nhập tiêu đề yêu cầu.';
  } else if (trimmedSubject.length < 5) {
    errors.subject = 'Tiêu đề cần tối thiểu 5 ký tự để mô tả rõ vấn đề.';
  }
  if (!trimmedContent) {
    errors.content = 'Vui lòng nhập nội dung chi tiết cần hỗ trợ.';
  } else if (trimmedContent.length < 10) {
    errors.content = 'Nội dung chi tiết cần tối thiểu 10 ký tự.';
  }

  return errors;
}

/*
 * Điểm gọi chính gồm «normalizeSupportStatus».
 * Nhận «status» · trạng thái từ bên gọi.
 * H01820 được tham chiếu từ StaffTicketDrawer, TicketDetailDrawer.
 */
export function isSupportTicketClosed(status) {
  return normalizeSupportStatus(status).bucket === 'RESOLVED';
}
