/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx», «BillingFilterBar.jsx», «BillingPeriodBanner.jsx», «BillingSeparatedTable.jsx», «MissingUtilityDrawer.jsx», «RentCycleDetailDrawer.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «shiftBillingMonth», «formatCycleShort», «buildMonthCoverageTimeline», «resolveUtilityMissingDetail», «computeUtilityCompletion», «getRoomPriorDebt», «hasMultipleActionableObligations».
 * host-billing-helpers.js · F00306 · docs/modules/M02.md.
 */
import {
  formatBillCode,
  formatBillingMonth,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(ym || '')».
 * Nhận «ym», «delta» từ bên gọi.
 * Điểm gọi chính gồm «test», «map», «ym.split», «Date.UTC», «d.getUTCFullYear», «padStart».
 * H01316 nhận thao tác từ E01421, E01423.
 */
export function shiftBillingMonth(ym, delta) {
  if (!/^\d{4}-\d{2}$/.test(ym || '')) return ym || '';
  const [y, m] = ym.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + delta, 1));
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isInteger(n) && n > 0», «n === 1», «!fallback».
 * Nhận «cycleMonths», «fallback = ''» từ bên gọi.
 * Điểm gọi chính gồm «Number», «match», «String».
 * H01317 được tham chiếu từ BillingSeparatedTable, RentCycleDetailDrawer.
 */
export function formatCycleShort(cycleMonths, fallback = '') {
  const n = Number(cycleMonths);
  if (Number.isInteger(n) && n > 0) {
    if (n === 1) return 'Hằng tháng';
    return `${n} tháng/lần`;
  }
  if (!fallback) return 'Chưa thiết lập';
  const match = String(fallback).match(/(\d+)/);
  if (match) {
    const parsed = Number(match[1]);
    return parsed === 1 ? 'Hằng tháng' : `${parsed} tháng/lần`;
  }
  return fallback;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!rentFrom || !rentThrough», «startParts.length !== 2 || endParts.length !== 2», «m > 12».
 * Nhận «rentFrom», «rentThrough», «currentMonth = ''» từ bên gọi.
 * Điểm gọi chính gồm «map», «split», «slice», «String», «padStart», «result.push».
 * H01318 được tham chiếu từ RentCycleDetailDrawer.
 */
export function buildMonthCoverageTimeline(rentFrom, rentThrough, currentMonth = '') {
  if (!rentFrom || !rentThrough) return [];
  const startParts = String(rentFrom).slice(0, 7).split('-').map(Number);
  const endParts = String(rentThrough).slice(0, 7).split('-').map(Number);
  if (startParts.length !== 2 || endParts.length !== 2) return [];

  const result = [];
  let y = startParts[0];
  let m = startParts[1];
  const endY = endParts[0];
  const endM = endParts[1];
  let guard = 0;

  while ((y < endY || (y === endY && m <= endM)) && guard < 24) {
    const ym = `${y}-${String(m).padStart(2, '0')}`;
    result.push({
      ym,
      label: `T${String(m).padStart(2, '0')}/${String(y).slice(-2)}`,
      isCurrent: ym === currentMonth,
    });
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
    guard += 1;
  }
  return result;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill || !c», «Array.isArray(row.missingReasons)», «!elecMissing».
 * Nhận «row», «propertyId» · nhà trọ, «month» · kỳ tháng từ bên gọi.
 * Điểm gọi chính gồm «backendReasons.some», «test», «encodeURIComponent», «items.push».
 * Điểm gọi trong mã gồm «resolveRowPrimaryAction».
 * H01319 được tham chiếu từ resolveRowStatusDisplay, BillingSeparatedTable.
 */
export function resolveUtilityMissingDetail(row, propertyId, month) {
  const c = row?.candidate;
  const bill = row?.bill;
  if (bill || !c) {
    return {
      elecMissing: false,
      waterMissing: false,
      missingBoth: false,
      elecReason: '',
      waterReason: '',
      items: [],
      electricityUrl: '',
      waterUrl: '',
    };
  }

  const elecStatus = c.electricityStatus || '';
  const waterStatus = c.waterStatus || '';
  const elecMissing = elecStatus === 'UNRECORDED' || elecStatus === 'SAVED';
  const waterMissing = waterStatus === 'UNRECORDED' || waterStatus === 'SAVED';
  const missingBoth = elecMissing && waterMissing;

  const backendReasons = Array.isArray(row.missingReasons) ? row.missingReasons : [];
  const missingElectricityRate = backendReasons.some(reason => /hợp đồng.*đơn giá điện/i.test(reason));
  const hasWaterConfigReason = backendReasons.some(r => /cấu hình.*nước|hợp đồng.*nước/i.test(r));

  const elecReason = !elecMissing
    ? ''
    : elecStatus === 'SAVED'
      ? 'Chưa chốt chỉ số điện'
      : missingElectricityRate ? 'Thiếu đơn giá điện trong hợp đồng' : 'Thiếu chỉ số điện';

  const waterReason = !waterMissing
    ? ''
    : waterStatus === 'SAVED'
      ? 'Chưa chốt dữ liệu nước'
      : hasWaterConfigReason
        ? 'Thiếu thông tin nước trong hợp đồng'
        : 'Thiếu chỉ số nước';

  const qBase = `propertyId=${encodeURIComponent(propertyId ?? '')}&month=${encodeURIComponent(month ?? '')}&roomId=${encodeURIComponent(row.roomId ?? '')}`;
  const electricityUrl = `/host/utilities/electricity?${qBase}`;
  const waterUrl = `/host/utilities/water?${qBase}`;

  const items = [];
  if (elecMissing) {
    items.push({
      key: 'electricity',
      label: 'Tiền điện',
      reason: elecReason,
      actionLabel: missingElectricityRate ? 'Kiểm tra đợt thuê' : elecStatus === 'SAVED' ? 'Chốt chỉ số điện' : 'Ghi chỉ số điện',
      to: electricityUrl,
    });
  }
  if (waterMissing) {
    items.push({
      key: 'water',
      label: 'Tiền nước',
      reason: waterReason,
      actionLabel: hasWaterConfigReason
        ? 'Kiểm tra đợt thuê'
        : waterStatus === 'SAVED'
          ? 'Chốt dữ liệu nước'
          : 'Ghi dữ liệu nước',
      to: waterUrl,
    });
  }

  return {
    elecMissing,
    waterMissing,
    missingBoth,
    elecReason,
    waterReason,
    items,
    electricityUrl,
    waterUrl,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row», «row.bill && row.bill.status !== 'CANCELLED'», «!c».
 * Nhận «utilityRows = []» từ bên gọi.
 */
/**
 * Computes utility completion progress strictly for rooms that actually have
 * a utility obligation in the selected billing period (excludes NOT_APPLICABLE / FUTURE_LEASE).
 */
export function computeUtilityCompletion(utilityRows = []) {
  let totalRequired = 0;
  let completedCount = 0;
  let missingCount = 0;

  for (const row of utilityRows || []) {
    if (!row) continue;
    const c = row.candidate;
    if (row.bill && row.bill.status !== 'CANCELLED') {
      totalRequired += 1;
      completedCount += 1;
      continue;
    }
    if (!c) continue;
    const eSt = c.electricityStatus;
    const wSt = c.waterStatus;
    const notRequired =
      eSt === 'FUTURE_LEASE' ||
      wSt === 'FUTURE_LEASE' ||
      (eSt === 'NOT_APPLICABLE' && wSt === 'NOT_APPLICABLE') ||
      (row.preparationStatus === 'NOT_DUE' && eSt !== 'FINALIZED' && wSt !== 'FINALIZED');
    if (notRequired) continue;

    totalRequired += 1;
    if (row.preparationStatus === 'MISSING_DATA') {
      missingCount += 1;
    } else {
      completedCount += 1;
    }
  }

  const percent = totalRequired > 0 ? Math.round((completedCount / totalRequired) * 100) : 100;
  return { totalRequired, completedCount, missingCount, percent };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row || !Array.isArray(earlierDebt) || earlierDebt.length === 0».
 * Nhận «row», «earlierDebt = []» từ bên gọi.
 * Điểm gọi chính gồm «earlierDebt.filter», «vndValue».
 * Điểm gọi trong mã gồm «hasMultipleActionableObligations», «rowMatchesQuickFilter», «rowPriorityRank».
 * H01321 được tham chiếu từ RoomBillingPage, BillingSeparatedTable.
 */
export function getRoomPriorDebt(row, earlierDebt = []) {
  if (!row || !Array.isArray(earlierDebt) || earlierDebt.length === 0) return [];
  return earlierDebt.filter(b => b.roomId === row.roomId && vndValue(b.outstanding) > 0n);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row», «mode === 'RENT_AND_SERVICE'», «hasNewDue && (priorForRoom.length > 0 || hasCoveringDebt)».
 * Nhận «row», «mode», «earlierDebt = []» từ bên gọi.
 * Điểm gọi chính gồm «getRoomPriorDebt», «Boolean», «vndValue».
 * Điểm gọi trong mã gồm «resolveRowPrimaryAction».
 * H01322 được tham chiếu từ BillingSeparatedTable, resolveRowPrimaryAction.
 */
export function hasMultipleActionableObligations(row, mode, earlierDebt = []) {
  if (!row) return false;
  const priorForRoom = getRoomPriorDebt(row, earlierDebt);
  const bill = row.bill;
  const cov = mode === 'RENT_AND_SERVICE' ? row.coveringBill || null : null;

  const hasNewDue = Boolean(!bill && row.canSelectToCreate);
  const hasCurrentDebt = Boolean(bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED' && vndValue(bill.outstanding) > 0n);
  const hasCoveringDebt = Boolean(!bill && cov && vndValue(cov.outstanding) > 0n);

  if (hasNewDue && (priorForRoom.length > 0 || hasCoveringDebt)) return true;
  if (hasCurrentDebt && priorForRoom.length > 0) return true;
  if (priorForRoom.length >= 2) return true;
  return false;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isRent», «hasMultipleActionableObligations(row, mode, earlierDebt)», «bill».
 * Nhận «row», «mode», «propertyId» · nhà trọ, «month» · kỳ tháng, «earlierDebt = []» từ bên gọi.
 * Điểm gọi chính gồm «hasMultipleActionableObligations», «vndValue», «Number», «Boolean», «resolveUtilityMissingDetail».
 */
/**
 * Resolves the single most-important task-first primary action for a row (Section 18).
 */
export function resolveRowPrimaryAction(row, mode, propertyId, month, earlierDebt = []) {
  const isRent = mode === 'RENT_AND_SERVICE';
  const bill = row.bill;
  const cov = isRent ? row.coveringBill || null : null;

  if (hasMultipleActionableObligations(row, mode, earlierDebt)) {
    return { key: 'MULTIPLE_ACTIONABLE', label: 'Xem & xử lý', tone: 'primary' };
  }

  // Active bill in this period
  if (bill) {
    if (bill.status === 'DRAFT') {
      return { key: 'OPEN_DRAFT', label: 'Mở bản nháp', tone: 'secondary' };
    }
    if (bill.status === 'CANCELLED') {
      return { key: 'VIEW_BILL', label: 'Xem hóa đơn', tone: 'ghost' };
    }
    const out = vndValue(bill.outstanding);
    const pendingProofs = Number(bill.pendingProofCount || 0);
    if (out > 0n && pendingProofs > 0) {
      return { key: 'CONFIRM_PAYMENT', label: 'Xác nhận', tone: 'primary' };
    }
    if (bill.status === 'PAID' || out <= 0n) {
      return { key: 'VIEW_BILL', label: 'Xem hóa đơn', tone: 'secondary' };
    }
    if (bill.emailStatus === 'FAILED') {
      return { key: 'RESEND_EMAIL', label: 'Gửi lại email', tone: 'warning' };
    }
    if (bill.status === 'UNPAID' && (!bill.emailStatus || bill.emailStatus === 'NOT_SENT')) {
      return { key: 'SEND_EMAIL', label: 'Gửi email', tone: 'primary' };
    }
    return { key: 'COLLECT_PAYMENT', label: 'Thu tiền', tone: 'primary' };
  }

  // No bill in current period
  if (isRent) {
    const isServiceOnlyPrepaid = Boolean(row.canCreateServiceOnlyBill && row.rentPrepaid);
    if (isServiceOnlyPrepaid) {
      return { key: 'CREATE_SERVICE_ONLY', label: 'Lập HĐ dịch vụ', tone: 'primary' };
    }
    if (cov) {
      const covOut = vndValue(cov.outstanding);
      if (covOut > 0n && Number(cov.pendingProofCount || 0) > 0) {
        return { key: 'CONFIRM_COVERING', label: 'Xác nhận', tone: 'primary' };
      }
      if (covOut > 0n) {
        return { key: 'COLLECT_COVERING', label: 'Thu tiền', tone: 'primary' };
      }
      return { key: 'VIEW_COVERING', label: 'Xem hóa đơn', tone: 'secondary' };
    }
    if (row.canSelectToCreate) {
      return { key: 'CREATE_AND_SEND', label: 'Tạo & gửi', tone: 'primary' };
    }
    return { key: 'VIEW_PERIOD', label: 'Xem kỳ thu', tone: 'ghost' };
  }

  // Utilities tab without bill
  if (row.canSelectToCreate) {
    return { key: 'CREATE_AND_SEND', label: 'Tạo & gửi', tone: 'primary' };
  }
  const missing = resolveUtilityMissingDetail(row, propertyId, month);
  if (missing.missingBoth) {
    return { key: 'MISSING_BOTH', label: 'Bổ sung chỉ số', tone: 'warning' };
  }
  if (missing.elecMissing) {
    return { key: 'MISSING_ELECTRICITY', label: 'Ghi điện', tone: 'warning', to: missing.electricityUrl };
  }
  if (missing.waterMissing) {
    return { key: 'MISSING_WATER', label: 'Ghi nước', tone: 'warning', to: missing.waterUrl };
  }
  return { key: 'VIEW_PERIOD', label: 'Xem kỳ thu', tone: 'ghost' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!filterKey || filterKey === 'ALL'», «mode === 'RENT_AND_SERVICE'», «bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED'».
 * Nhận «row», «filterKey», «mode», «earlierDebt = []» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «getRoomPriorDebt», «Boolean», «priorDebt.some», «Number».
 * Điểm gọi trong mã gồm «computeQuickFilterCounts», «filterHostBillingRows».
 * H01324 được tham chiếu từ computeQuickFilterCounts, filterHostBillingRows.
 */
export function rowMatchesQuickFilter(row, filterKey, mode, earlierDebt = []) {
  if (!filterKey || filterKey === 'ALL') return true;
  const bill = row.bill;
  const cov = mode === 'RENT_AND_SERVICE' ? row.coveringBill || null : null;
  const mStatus = row.monthlyBillingStatus || null;
  const out = bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED'
    ? vndValue(bill.outstanding)
    : cov
      ? vndValue(cov.outstanding)
      : 0n;
  const priorDebt = getRoomPriorDebt(row, earlierDebt);

  switch (filterKey) {
    case 'READY':
    case 'READY_TO_BILL':
      return Boolean(row.canSelectToCreate);
    case 'HAS_DEBT':
      return out > 0n || priorDebt.length > 0;
    case 'OVERDUE':
      return Boolean(bill?.overdue || cov?.overdue || priorDebt.some(b => b.overdue));
    case 'PENDING_CONFIRM':
    case 'PENDING_CONFIRMATION': {
      const pend = bill ? Number(bill.pendingProofCount || 0) : cov ? Number(cov.pendingProofCount || 0) : 0;
      return pend > 0 && out > 0n;
    }
    case 'PREPAID':
      return Boolean(!bill && (mStatus === 'PREPAID' || row.rentPrepaid));
    case 'NOT_DUE':
      return Boolean(!bill && !cov && (mStatus === 'NOT_DUE' || row.preparationStatus === 'NOT_DUE'));
    case 'MISSING_DATA':
    case 'MISSING_CONFIGURATION':
      return Boolean(!bill && row.preparationStatus === 'MISSING_DATA');
    case 'DRAFT':
      return Boolean(bill && bill.status === 'DRAFT');
    case 'UNPAID':
      return Boolean(
        (bill && (bill.status === 'UNPAID' || bill.status === 'PARTIAL')) ||
          (!bill && cov && (cov.status === 'UNPAID' || cov.status === 'PARTIAL'))
      );
    case 'PARTIAL':
    case 'PARTIALLY_PAID':
      return Boolean((bill && bill.status === 'PARTIAL') || (!bill && cov && cov.status === 'PARTIAL'));
    case 'PAID':
      return Boolean(bill && bill.status === 'PAID');
    case 'CANCELLED':
      return Boolean(bill && bill.status === 'CANCELLED');
    case 'LEGACY_COMBINED':
      return Boolean(bill && bill.invoiceType === 'LEGACY_COMBINED');
    default:
      return true;
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'UTILITIES'».
 * Nhận «rows = []», «mode = 'RENT_AND_SERVICE'», «earlierDebt = []» từ bên gọi.
 * Điểm gọi chính gồm «filter», «rowMatchesQuickFilter».
 * H01325 được tham chiếu từ RoomBillingPage.
 */
export function computeQuickFilterCounts(rows = [], mode = 'RENT_AND_SERVICE', earlierDebt = []) {
  const keys =
    mode === 'UTILITIES'
      ? ['ALL', 'READY', 'MISSING_DATA', 'UNPAID', 'PENDING_CONFIRM', 'OVERDUE', 'PAID']
      : ['ALL', 'READY', 'HAS_DEBT', 'OVERDUE', 'PENDING_CONFIRM', 'PREPAID', 'DRAFT', 'NOT_DUE', 'PAID'];

  const counts = {};
  for (const key of keys) {
    counts[key] = (rows || []).filter(r => rowMatchesQuickFilter(r, key, mode, earlierDebt)).length;
  }
  return counts;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «floorFilter», «roomFilter», «cycleFilter».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * H01326 được tham chiếu từ RoomBillingPage, BillingFilterBar.
 */
export function countActiveAdvancedFilters({
  floorFilter = '',
  roomFilter = '',
  cycleFilter = '',
  invoiceStatusFilter = 'ALL',
  emailStatus = 'ALL',
  proofStatus = 'ALL',
} = {}) {
  let count = 0;
  if (floorFilter) count += 1;
  if (roomFilter) count += 1;
  if (cycleFilter) count += 1;
  if (invoiceStatusFilter && invoiceStatusFilter !== 'ALL') count += 1;
  if (emailStatus && emailStatus !== 'ALL') count += 1;
  if (proofStatus && proofStatus !== 'ALL') count += 1;
  return count;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'RENT_AND_SERVICE'», «bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED'», «cov».
 * Nhận «row», «mode», «earlierDebt» từ bên gọi.
 * Điểm gọi chính gồm «getRoomPriorDebt», «vndValue», «prior.some».
 * Điểm gọi trong mã gồm «filterHostBillingRows».
 * H01327 được tham chiếu từ filterHostBillingRows.
 */
function rowPriorityRank(row, mode, earlierDebt) {
  const bill = row.bill;
  const cov = mode === 'RENT_AND_SERVICE' ? row.coveringBill || null : null;
  const prior = getRoomPriorDebt(row, earlierDebt);
  const out = bill && bill.status !== 'DRAFT' && bill.status !== 'CANCELLED'
    ? vndValue(bill.outstanding)
    : cov
      ? vndValue(cov.outstanding)
      : 0n;
  const pendingProofs = (bill?.pendingProofCount || 0) + (cov?.pendingProofCount || 0);

  if (bill?.overdue || cov?.overdue || prior.some(b => b.overdue)) return 0;
  if (out > 0n && pendingProofs > 0) return 1;
  if (row.canSelectToCreate) return 2;
  if (!bill && row.preparationStatus === 'MISSING_DATA') return 3;
  if (out > 0n || prior.length > 0) return 4;
  if (bill?.status === 'DRAFT') return 5;
  if (row.rentPrepaid || row.monthlyBillingStatus === 'PREPAID') return 6;
  if (bill?.status === 'PAID') return 7;
  return 8;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!rowMatchesQuickFilter(row, quickFilter, mode, earlierDebt)», «floorFilter && String(row.floor ?? '') !== String(floorFilter)», «roomFilter && String(row.roomId) !== String(roomFilter)».
 * Nhận «rows = []», «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «trim», «String», «filter», «rowMatchesQuickFilter», «formatBillCode».
 * H01328 được tham chiếu từ RoomBillingPage.
 */
export function filterHostBillingRows(
  rows = [],
  {
    mode = 'RENT_AND_SERVICE',
    quickFilter = 'ALL',
    floorFilter = '',
    roomFilter = '',
    cycleFilter = '',
    invoiceStatusFilter = 'ALL',
    emailStatus = 'ALL',
    proofStatus = 'ALL',
    query = '',
    earlierDebt = [],
  } = {}
) {
  const q = String(query || '').trim().toLowerCase();

  const matched = (rows || []).filter(row => {
    if (!rowMatchesQuickFilter(row, quickFilter, mode, earlierDebt)) return false;

    if (floorFilter && String(row.floor ?? '') !== String(floorFilter)) return false;
    if (roomFilter && String(row.roomId) !== String(roomFilter)) return false;
    if (cycleFilter && String(row.billingCycleMonths ?? '') !== String(cycleFilter)) return false;

    if (invoiceStatusFilter && invoiceStatusFilter !== 'ALL') {
      if (!rowMatchesQuickFilter(row, invoiceStatusFilter, mode, earlierDebt)) return false;
    }

    const bill = row.bill;
    if (emailStatus && emailStatus !== 'ALL') {
      if (!bill || bill.status === 'DRAFT' || bill.status === 'CANCELLED') return false;
      const eff = bill.emailStatus || 'NOT_SENT';
      if (eff !== emailStatus) return false;
    }

    if (proofStatus && proofStatus !== 'ALL') {
      const pend = (bill?.pendingProofCount || 0) + (row.coveringBill?.pendingProofCount || 0);
      if (proofStatus === 'HAS_PENDING' && pend <= 0) return false;
      if (proofStatus === 'NONE' && pend > 0) return false;
    }

    if (q) {
      const code = bill ? formatBillCode(bill.id).toLowerCase() : '';
      const covCode = row.coveringBill ? formatBillCode(row.coveringBill.id).toLowerCase() : '';
      const roomCode = formatRoomCode(row.roomNumber).toLowerCase();
      const hay = `${code} ${covCode} ${roomCode} phòng ${row.roomNumber} ${row.roomNumber} ${row.tenantName || ''} ${row.tenantEmail || ''}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }

    return true;
  });

  return matched.sort((a, b) => {
    const ra = rowPriorityRank(a, mode, earlierDebt);
    const rb = rowPriorityRank(b, mode, earlierDebt);
    if (ra !== rb) return ra - rb;
    return String(a.roomNumber || '').localeCompare(String(b.roomNumber || ''), 'vi', { numeric: true });
  });
}
