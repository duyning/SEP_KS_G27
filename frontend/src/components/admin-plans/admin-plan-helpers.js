/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý quản trị · gói sử dụng.
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «AssignPlanDrawer.jsx», «HostSubscriptionTable.jsx», «PlanFormDialog.jsx», «RevokeSubscriptionDialog.jsx», «SubscriptionHistoryTable.jsx», «admin-host-plans.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «todayVietnamIso», «maxGrantStartDateIso», «computeGrantExpiryDate», «formatGrantDateIso», «resolveHistoryStatus», «validatePlanForm», «normalizeText».
 * admin-plan-helpers.js · F00281 · docs/modules/M07.md.
 */
import { formatDateVi } from '../subscription/subscription-helpers.js';

/*
 * Điểm gọi chính gồm «format».
 * Nhận «now = new Date()» từ bên gọi.
 * Điểm gọi trong mã gồm «maxGrantStartDateIso».
 * H01197 được tham chiếu từ AssignPlanDrawer, maxGrantStartDateIso.
 */
export function todayVietnamIso(now = new Date()) {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' }).format(now);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «target.getUTCMonth() !== m - 1».
 * Nhận «now = new Date()» từ bên gọi.
 * Điểm gọi chính gồm «todayVietnamIso», «map», «base.split», «Date.UTC», «target.getUTCMonth», «slice».
 * H01198 được tham chiếu từ AssignPlanDrawer.
 */
export function maxGrantStartDateIso(now = new Date()) {
  const base = todayVietnamIso(now);
  const [y, m, d] = base.split('-').map(Number);
  const target = new Date(Date.UTC(y + 1, m - 1, d));
  if (target.getUTCMonth() !== m - 1) {
    // Handle leap day Feb 29 -> Feb 28 next year
    return `${y + 1}-02-28`;
  }
  return target.toISOString().slice(0, 10);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!startsOn || planType === 'FREE'», «!Number.isInteger(days) || days < 1 || days > 3650», «!Number.isFinite(startMs)».
 * Nhận «startsOn», «durationDays», «planType» từ bên gọi.
 * Điểm gọi chính gồm «Number», «Date.parse».
 * H01199 được tham chiếu từ AssignPlanDrawer.
 */
export function computeGrantExpiryDate(startsOn, durationDays, planType) {
  if (!startsOn || planType === 'FREE') return null;
  const days = Number(durationDays);
  if (!Number.isInteger(days) || days < 1 || days > 3650) return null;
  const startMs = Date.parse(`${startsOn}T00:00:00+07:00`);
  if (!Number.isFinite(startMs)) return null;
  return new Date(startMs + days * 86400000);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!startsOn».
 * Nhận «startsOn» từ bên gọi.
 * Điểm gọi chính gồm «formatDateVi».
 * H01200 được tham chiếu từ AssignPlanDrawer.
 */
export function formatGrantDateIso(startsOn) {
  if (!startsOn) return null;
  return formatDateVi(`${startsOn}T00:00:00+07:00`);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row», «row.revokedAt», «row.supersededAt && Date.parse(row.supersededAt) <= nowMs».
 * Nhận «row», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse».
 * Điểm gọi trong mã gồm «filterHistoryRows».
 * H01201 được tham chiếu từ SubscriptionHistoryTable, filterHistoryRows.
 */
export function resolveHistoryStatus(row, nowMs = Date.now()) {
  if (!row) return { key: 'UNKNOWN', label: 'Không rõ', tone: 'neutral' };
  if (row.revokedAt) return { key: 'REVOKED', label: 'Đã thu hồi', tone: 'danger' };
  if (row.supersededAt && Date.parse(row.supersededAt) <= nowMs) {
    return { key: 'SUPERSEDED', label: 'Đã thay gói', tone: 'neutral' };
  }
  if (row.startsAt && Date.parse(row.startsAt) > nowMs) {
    return { key: 'SCHEDULED', label: 'Chờ hiệu lực', tone: 'info' };
  }
  if (row.expiresAt && Date.parse(row.expiresAt) <= nowMs) {
    return { key: 'EXPIRED', label: 'Hết hạn', tone: 'warning' };
  }
  return { key: 'ACTIVE', label: 'Đang hiệu lực', tone: 'teal' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!name», «name.length > 100», «!isLockedFree».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «Number», «max.toLocaleString».
 * H01202 được tham chiếu từ PlanFormDialog.
 */
export function validatePlanForm(draft) {
  const errors = {};
  const isLockedFree = draft.code === 'FREE_DEFAULT' || draft.type === 'FREE';
  const name = String(draft.name ?? '').trim();

  if (!name) errors.name = 'Vui lòng nhập tên gói.';
  else if (name.length > 100) errors.name = 'Tên gói tối đa 100 ký tự.';

  if (!isLockedFree) {
    const rawPrice = String(draft.price ?? '').trim();
    const priceNum = Number(rawPrice);
    if (!rawPrice || !Number.isFinite(priceNum) || !Number.isInteger(priceNum) || priceNum < 1) {
      errors.price = 'Giá gói trả phí phải là số nguyên dương (VNĐ).';
    } else if (priceNum > 99999999999999) {
      errors.price = 'Giá vượt quá giới hạn hệ thống.';
    }

    const rawDays = String(draft.durationDays ?? '').trim();
    const daysNum = Number(rawDays);
    if (!rawDays || !Number.isInteger(daysNum) || daysNum < 1 || daysNum > 3650) {
      errors.durationDays = 'Thời hạn phải từ 1 đến 3.650 ngày.';
    }
  }

  const desc = String(draft.description ?? '');
  if (desc.length > 1000) errors.description = 'Mô tả tối đa 1.000 ký tự.';

  for (const [key, label, max] of [
    ['maxProperties', 'Nhà trọ / hồ sơ', 1000000],
    ['maxRooms', 'Tổng phòng', 1000000],
    ['maxImages', 'Ảnh mỗi loại phòng', 10],
  ]) {
    const val = draft[key];
    if (val !== null && val !== '' && val !== undefined) {
      const n = Number(val);
      if (!Number.isInteger(n) || n < 1 || n > max) {
        errors[key] = `${label} phải là số nguyên từ 1 đến ${max.toLocaleString('vi-VN')} hoặc để trống.`;
      }
    }
  }

  return errors;
}

/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «buildHostPlanFilterOptions», «filterHostRows», «filterHistoryRows».
 * H01203 được tham chiếu từ buildHostPlanFilterOptions, filterHostRows.
 */
export function normalizeText(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «plan && plan.type !== 'FREE' && plan.code !== 'FREE_DEFAULT' && plan.id != null», «access?.type === 'PAID'», «access.planId != null».
 * Nhận «rows = []», «plans = []» từ bên gọi.
 * Điểm gọi chính gồm «paidPlans.set», «paidPlans.has», «normalizeText», «options.push», «paidPlans.entries».
 * H01204 được tham chiếu từ HostSubscriptionTable.
 */
export function buildHostPlanFilterOptions(rows = [], plans = []) {
  const options = [
    { value: 'ALL', label: 'Tất cả loại gói' },
    { value: 'TYPE:LEGACY', label: 'Quyền chuyển tiếp' },
    { value: 'TYPE:FREE', label: 'Free (mặc định)' },
  ];

  const paidPlans = new Map();
  for (const plan of plans) {
    if (plan && plan.type !== 'FREE' && plan.code !== 'FREE_DEFAULT' && plan.id != null) {
      paidPlans.set(`PLAN:${plan.id}`, plan.name);
    }
  }
  for (const row of rows) {
    const access = row?.access;
    if (access?.type === 'PAID') {
      if (access.planId != null) {
        const key = `PLAN:${access.planId}`;
        if (!paidPlans.has(key)) paidPlans.set(key, access.name || `Gói #${access.planId}`);
      } else if (access.name) {
        const key = `NAME:${normalizeText(access.name)}`;
        if (!paidPlans.has(key)) paidPlans.set(key, access.name);
      }
    }
  }

  if (paidPlans.size >= 2) {
    options.push({ value: 'TYPE:PAID', label: 'Tất cả gói trả phí' });
  }
  for (const [value, label] of paidPlans.entries()) {
    options.push({ value, label });
  }
  return options;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeFilter && typeFilter !== 'ALL'», «typeFilter === 'PAID' || typeFilter === 'LEGACY' || typeFilter === 'FREE'», «accessType !== typeFilter».
 * Nhận «rows = []», «{ query = '', typeFilter = 'ALL' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «normalizeText», «rows.filter», «typeFilter.startsWith», «typeFilter.slice», «String», «haystack.includes».
 * H01205 được tham chiếu từ HostSubscriptionTable.
 */
export function filterHostRows(rows = [], { query = '', typeFilter = 'ALL' } = {}) {
  const q = normalizeText(query);
  return rows.filter(row => {
    const access = row.access || {};
    const accessType = access.type || 'FREE';

    if (typeFilter && typeFilter !== 'ALL') {
      if (typeFilter === 'PAID' || typeFilter === 'LEGACY' || typeFilter === 'FREE') {
        if (accessType !== typeFilter) return false;
      } else if (typeFilter.startsWith('TYPE:')) {
        if (accessType !== typeFilter.slice(5)) return false;
      } else if (typeFilter.startsWith('PLAN:')) {
        if (accessType !== 'PAID' || String(access.planId) !== typeFilter.slice(5)) return false;
      } else if (typeFilter.startsWith('NAME:')) {
        if (accessType !== 'PAID' || normalizeText(access.name) !== typeFilter.slice(5)) return false;
      }
    }

    if (!q) return true;
    const haystack = normalizeText(`${row.name || ''} ${row.email || ''} #${row.id} ${row.id} ${access.name || ''}`);
    return haystack.includes(q);
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!access», «access.expiresAt», «access.type === 'LEGACY'».
 * Nhận «access», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse».
 * H01206 được tham chiếu từ HostSubscriptionTable.
 */
export function resolveCompactHostStatus(access, nowMs = Date.now()) {
  if (!access) {
    return {
      label: 'Đang áp dụng',
      tone: 'teal',
      tooltip: 'Đang sử dụng gói Free mặc định của hệ thống.',
    };
  }
  const expiresMs = access.expiresAt ? Date.parse(access.expiresAt) : null;
  const expired = access.type !== 'ADMIN' && Number.isFinite(expiresMs) && expiresMs <= nowMs;

  if (access.type === 'LEGACY') {
    return expired
      ? {
          label: 'Đã hết hạn',
          tone: 'warning',
          tooltip: 'Quyền chuyển tiếp đã kết thúc thời hạn áp dụng.',
        }
      : {
          label: 'Đang áp dụng',
          tone: 'info',
          tooltip: 'Chủ trọ đang sử dụng quyền chuyển tiếp, tách biệt với gói Free mặc định.',
        };
  }
  if (access.type === 'PAID') {
    return expired
      ? {
          label: 'Đã hết hạn',
          tone: 'danger',
          tooltip: 'Gói dịch vụ trả phí đã hết hiệu lực.',
        }
      : {
          label: 'Đang hoạt động',
          tone: 'success',
          tooltip: 'Gói dịch vụ trả phí đang có hiệu lực.',
        };
  }
  if (access.type === 'ADMIN') {
    return {
      label: 'Đang hoạt động',
      tone: 'teal',
      tooltip: 'Tài khoản quản trị có toàn quyền hệ thống.',
    };
  }
  return {
    label: 'Đang áp dụng',
    tone: 'teal',
    tooltip: 'Đang sử dụng gói Free mặc định của hệ thống.',
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «access?.expiresAt», «!hasValidExpiry», «startsText».
 * Nhận «access», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «formatDateVi», «Date.parse», «Boolean».
 * H01207 được tham chiếu từ HostSubscriptionTable, RevokeSubscriptionDialog.
 */
export function formatHostValidity(access, nowMs = Date.now()) {
  const startsText = formatDateVi(access?.startsAt);
  const expiresText = formatDateVi(access?.expiresAt);
  const expiresMs = access?.expiresAt ? Date.parse(access.expiresAt) : null;
  const hasValidExpiry = Boolean(expiresText) && Number.isFinite(expiresMs);

  if (!hasValidExpiry) {
    return {
      isUnlimited: true,
      primary: 'Không thời hạn',
      secondary: startsText ? `Từ ${startsText}` : null,
      remainingDays: null,
      expired: false,
    };
  }

  const expired = access?.type !== 'ADMIN' && expiresMs <= nowMs;
  const remainingDays = !expired ? Math.max(1, Math.ceil((expiresMs - nowMs) / 86400000)) : null;

  return {
    isUnlimited: false,
    primary: `Đến ${expiresText}`,
    secondary: startsText ? `Từ ${startsText}` : null,
    remainingDays,
    expired,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter !== 'ALL' && status.key !== statusFilter», «!q».
 * Nhận «rows = []», «hostLookup = new Map()», «{ query = '', statusFilter = 'ALL' } = {}», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «normalizeText», «rows.filter», «resolveHistoryStatus», «hostLookup.get», «haystack.includes».
 * H01208 được tham chiếu từ SubscriptionHistoryTable.
 */
export function filterHistoryRows(rows = [], hostLookup = new Map(), { query = '', statusFilter = 'ALL' } = {}, nowMs = Date.now()) {
  const q = normalizeText(query);
  return rows.filter(row => {
    const status = resolveHistoryStatus(row, nowMs);
    if (statusFilter !== 'ALL' && status.key !== statusFilter) return false;
    if (!q) return true;
    const host = hostLookup.get(row.hostId);
    const haystack = normalizeText(
      `${host?.name || ''} ${host?.email || ''} #${row.hostId} ${row.planName || ''} ${row.note || ''} admin #${row.grantedBy || ''}`
    );
    return haystack.includes(q);
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parts.length».
 * Nhận «name» · tên, «email» · địa chỉ thư điện tử từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «String», «toUpperCase», «join».
 * H01209 được tham chiếu từ AssignPlanDrawer, HostSubscriptionTable.
 */
export function initialsOf(name, email) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length) {
    return parts.slice(-2).map(part => part[0]).join('').toUpperCase();
  }
  return String(email || 'U').trim().slice(0, 2).toUpperCase();
}
