import { formatBillingMonth, invoiceTypeLabels, vndValue } from '../../services/room-billing.js';
import { leaseDateLabel } from '../../services/rooms.js';

export const TENANT_PAGE_SIZE = 8;

export function resolveInvoiceType(bill) {
  if (!bill) return 'RENT_AND_SERVICE';
  if (bill.invoiceType === 'RENT_AND_SERVICE' || bill.invoiceType === 'UTILITIES' || bill.invoiceType === 'LEGACY_COMBINED') {
    return bill.invoiceType;
  }
  return bill.kind === 'UTILITIES' ? 'UTILITIES' : 'RENT_AND_SERVICE';
}

export function invoiceTypeMeta(invoiceTypeOrBill) {
  const type = typeof invoiceTypeOrBill === 'string' ? invoiceTypeOrBill : resolveInvoiceType(invoiceTypeOrBill);
  if (type === 'UTILITIES') {
    return { type, label: invoiceTypeLabels.UTILITIES || 'Tiền điện & nước', toneClass: 'is-util' };
  }
  if (type === 'LEGACY_COMBINED') {
    return { type, label: invoiceTypeLabels.LEGACY_COMBINED || 'Hóa đơn trước đây', toneClass: 'is-legacy' };
  }
  return { type: 'RENT_AND_SERVICE', label: invoiceTypeLabels.RENT_AND_SERVICE || 'Tiền phòng & dịch vụ', toneClass: 'is-rent' };
}

export function invoicePeriodLabel(bill) {
  if (!bill) return '';
  const type = resolveInvoiceType(bill);
  const cycle = Number(bill.billingCycleMonths || 1);
  if (type === 'RENT_AND_SERVICE' && bill.rentFrom && bill.rentThrough && cycle > 1) {
    return `${leaseDateLabel(bill.rentFrom)} – ${leaseDateLabel(bill.rentThrough)} (${cycle} tháng)`;
  }
  if (bill.month) {
    return `Tháng ${formatBillingMonth(bill.month)}`;
  }
  return '';
}

export function invoiceStatusMeta(bill) {
  if (!bill) return { label: '', tone: 'is-unpaid' };
  switch (bill.status) {
    case 'PAID':
      return { label: 'Đã thanh toán', tone: 'is-paid' };
    case 'PARTIAL':
      return { label: 'Thanh toán một phần', tone: 'is-partial' };
    case 'CANCELLED':
      return { label: 'Đã hủy', tone: 'is-cancelled' };
    case 'UNPAID':
    default:
      return { label: 'Chưa thanh toán', tone: 'is-unpaid' };
  }
}

export function submissionStatusMeta(proof) {
  const normalized = proof?.submissionStatus || proof?.status;
  if (normalized === 'CONFIRMED' || normalized === 'APPROVED') {
    return { label: 'Đã xác nhận', tone: 'is-paid' };
  }
  if (normalized === 'REJECTED') {
    return { label: 'Bị từ chối', tone: 'is-rejected' };
  }
  return { label: 'Chờ chủ trọ xác nhận', tone: 'is-pending' };
}

export function computeSummaryFromBills(bills) {
  const active = (bills || []).filter(b => b && b.status !== 'DRAFT' && b.status !== 'CANCELLED');
  let totalOutstanding = 0n;
  let rentServiceOutstanding = 0n;
  let utilitiesOutstanding = 0n;
  let unpaidBillCount = 0;
  let overdueBillCount = 0;
  let paidBillCount = 0;
  let pendingConfirmationCount = 0;

  for (const bill of active) {
    const out = vndValue(bill.outstanding);
    const type = resolveInvoiceType(bill);
    pendingConfirmationCount += Number(bill.pendingProofCount || 0);
    if (bill.status === 'PAID' || out <= 0n) {
      paidBillCount += 1;
      continue;
    }
    unpaidBillCount += 1;
    totalOutstanding += out;
    if (type === 'UTILITIES') {
      utilitiesOutstanding += out;
    } else {
      rentServiceOutstanding += out;
    }
    if (bill.overdue) {
      overdueBillCount += 1;
    }
  }

  return {
    totalOutstanding: totalOutstanding.toString(),
    rentServiceOutstanding: rentServiceOutstanding.toString(),
    utilitiesOutstanding: utilitiesOutstanding.toString(),
    unpaidBillCount,
    overdueBillCount,
    paidBillCount,
    pendingConfirmationCount,
    totalBillCount: active.length,
  };
}

function dueTimestamp(dueDate) {
  if (!dueDate) return Number.MAX_SAFE_INTEGER;
  const ts = Date.parse(`${dueDate}T00:00:00`);
  return Number.isNaN(ts) ? Number.MAX_SAFE_INTEGER : ts;
}

export function sortTenantBills(bills, tab = 'unpaid', nowMs = Date.now()) {
  const list = [...(bills || [])];
  if (tab === 'paid') {
    return list.sort((a, b) => {
      const m = String(b.month || '').localeCompare(String(a.month || ''));
      if (m !== 0) return m;
      return Number(b.id || 0) - Number(a.id || 0);
    });
  }

  const upcomingCutoff = nowMs + 7 * 24 * 60 * 60 * 1000;
  const rank = bill => {
    if (bill.status === 'CANCELLED') return 4;
    if (bill.status === 'PAID') return 3;
    if (bill.overdue) return 0;
    const due = dueTimestamp(bill.dueDate);
    if (due <= upcomingCutoff) return 1;
    return 2;
  };

  return list.sort((a, b) => {
    const ra = rank(a);
    const rb = rank(b);
    if (ra !== rb) return ra - rb;
    const da = dueTimestamp(a.dueDate);
    const db = dueTimestamp(b.dueDate);
    if (da !== db) return da - db;
    return Number(b.id || 0) - Number(a.id || 0);
  });
}

export function filterTenantBills(bills, filters = {}) {
  const {
    tab = 'unpaid',
    invoiceType = 'ALL',
    propertyId = '',
    roomId = '',
    month = '',
    statusFilter = 'ALL',
  } = filters;

  const filtered = (bills || []).filter(bill => {
    if (!bill || bill.status === 'DRAFT') return false;

    if (tab === 'unpaid') {
      if (bill.status === 'PAID' || bill.status === 'CANCELLED') return false;
    } else if (tab === 'paid') {
      if (bill.status !== 'PAID') return false;
    }

    if (invoiceType !== 'ALL' && resolveInvoiceType(bill) !== invoiceType) {
      return false;
    }

    if (propertyId && String(bill.propertyId) !== String(propertyId)) {
      return false;
    }

    if (roomId && String(bill.roomId) !== String(roomId)) {
      return false;
    }

    if (month && String(bill.month) !== String(month)) {
      return false;
    }

    if (statusFilter && statusFilter !== 'ALL') {
      if (statusFilter === 'OVERDUE') {
        if (!bill.overdue) return false;
      } else if (statusFilter === 'PREPAID') {
        if (!bill.prepaid) return false;
      } else if (statusFilter === 'PENDING_PROOF') {
        if (!(Number(bill.pendingProofCount || 0) > 0)) return false;
      } else if (bill.status !== statusFilter) {
        return false;
      }
    }

    return true;
  });

  return sortTenantBills(filtered, tab);
}

export function paginateItems(items, requestedPage = 1, pageSize = TENANT_PAGE_SIZE) {
  const list = Array.isArray(items) ? items : [];
  const totalItems = list.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.min(Math.max(1, Number(requestedPage) || 1), totalPages);
  const startIndex = (page - 1) * pageSize;
  const endIndex = Math.min(startIndex + pageSize, totalItems);
  return {
    items: list.slice(startIndex, endIndex),
    page,
    totalPages,
    totalItems,
    startIndex,
    endIndex,
  };
}

export function extractFilterOptions(bills) {
  const propMap = new Map();
  const roomMap = new Map();
  const monthSet = new Set();

  for (const bill of bills || []) {
    if (bill.propertyId != null && !propMap.has(String(bill.propertyId))) {
      propMap.set(String(bill.propertyId), bill.propertyName || `Nhà trọ #${bill.propertyId}`);
    }
    if (bill.roomId != null && !roomMap.has(String(bill.roomId))) {
      roomMap.set(String(bill.roomId), {
        id: String(bill.roomId),
        propertyId: String(bill.propertyId ?? ''),
        roomNumber: bill.roomNumber || String(bill.roomId),
        propertyName: bill.propertyName || '',
      });
    }
    if (bill.month) {
      monthSet.add(bill.month);
    }
  }

  return {
    properties: [...propMap.entries()].map(([id, name]) => ({ id, name })),
    rooms: [...roomMap.values()],
    months: [...monthSet].sort((a, b) => b.localeCompare(a)),
  };
}

const ALLOWED_PROOF_MIMES = new Set(['image/jpeg', 'image/png', 'image/webp']);
export const MAX_PROOF_BYTES = 5 * 1024 * 1024;

export function validateProofImageSignature(bytes, mimeType, sizeBytes) {
  if (!ALLOWED_PROOF_MIMES.has(mimeType)) {
    return { valid: false, message: 'Chỉ hỗ trợ ảnh chứng từ định dạng JPG, PNG hoặc WebP.' };
  }
  if (sizeBytes > MAX_PROOF_BYTES) {
    return { valid: false, message: 'Dung lượng ảnh chứng từ tối đa là 5 MB.' };
  }
  if (!bytes || bytes.length < 12) {
    return { valid: false, message: 'Tệp ảnh chứng từ không hợp lệ hoặc bị hỏng.' };
  }
  const isJpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const isPng = bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  const isWebp =
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50;

  if (!isJpeg && !isPng && !isWebp) {
    return { valid: false, message: 'Nội dung tệp không phải ảnh JPG, PNG hoặc WebP hợp lệ.' };
  }
  return { valid: true, message: '' };
}
