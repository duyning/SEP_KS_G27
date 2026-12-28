/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp các thao tác phòng · điện nước cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «RoomBillingPage.jsx», «RoomTenancyPanel.jsx», «RoomUtilitiesPage.jsx», «BillingDraftDrawer.jsx», «HostRoomsPage.jsx», «utilities-v2.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «utilityCurrentMonth», «formatUtilityMonth», «roomUtilitiesPath», «list», «save», «utilityRowKey», «isUtilityRowFinal».
 * room-utilities.js · F00612 · docs/modules/M01.md.
 */
import { request } from './auth.js';

const basePath = '/api/host/room-utilities';
const dateParts = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Ho_Chi_Minh', year: 'numeric', month: '2-digit' });

/* Điểm gọi chính gồm «dateParts.formatToParts», «parts.find». H03337 được tham chiếu từ RoomBillingPage, RoomUtilitiesPage. */
export function utilityCurrentMonth() {
  const parts = dateParts.formatToParts();
  return `${parts.find(part => part.type === 'year').value}-${parts.find(part => part.type === 'month').value}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}$/.test(month || '')».
 * Nhận «month» · kỳ tháng từ bên gọi.
 * Điểm gọi chính gồm «test», «month.split», «Number».
 * H03338 được tham chiếu từ RoomUtilitiesPage, saveValidBatch.
 */
export function formatUtilityMonth(month) {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return month || '';
  const [year, m] = month.split('-');
  return `Tháng ${Number(m)}/${year}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «propertyId != null && propertyId !== ''», «roomId != null && roomId !== ''», «month».
 * Nhận «propertyId» · nhà trọ, «roomId» · phòng cần xử lý, «month» · kỳ tháng, «type = 'electricity'» từ bên gọi.
 * Điểm gọi chính gồm «params.set», «String», «params.toString».
 * H03339 nhận thao tác từ E00827, E00831, E00836.
 */
export function roomUtilitiesPath(propertyId, roomId, month, type = 'electricity') {
  const params = new URLSearchParams();
  if (propertyId != null && propertyId !== '') params.set('propertyId', String(propertyId));
  if (roomId != null && roomId !== '') params.set('roomId', String(roomId));
  if (month) params.set('month', month);
  const path = type === 'water'
    ? '/host/utilities/water'
    : type === 'settings'
      ? '/host/utilities/settings'
      : '/host/utilities/electricity';
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export const roomUtilitiesApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/host/room-utilities → RoomUtilityController.list».
   * Nhận «propertyId» · nhà trọ, «month» · kỳ tháng, «signal» · tín hiệu hủy từ bên gọi.
   * H03340 · A00348.
   */
  list: (propertyId, month, signal) => request(`?${new URLSearchParams({ propertyId, month })}`, { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/room-utilities → RoomUtilityController.save».
   * Nhận «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * H03341 được tham chiếu từ saveValidBatch · A00349.
   */
  save: (body, signal) => request('', { basePath, method: 'POST', body, signal }),
};

/*
 * Xử lý «utilityRowKey» trong phạm vi điện nước.
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «findCarriedHandover», «partitionUtilitySaveBatch».
 * H03342 được tham chiếu từ RoomUtilitiesPage, focusFirstInvalidCard.
 */
export const utilityRowKey = row => row.tenancyKey || `room-${row.roomId}`;
/*
 * Điểm gọi chính gồm «Boolean».
 * Nhận «row» từ bên gọi.
 * Điểm gọi trong mã gồm «summarizeUtilityStats».
 * H03343 được tham chiếu từ UtilityRoomCard, RoomUtilitiesPage.
 */
export const isUtilityRowFinal = row => Boolean(row.saved);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «String».
 * Điểm gọi trong mã gồm «buildUtilityDraft».
 * H03344 được tham chiếu từ buildUtilityDraft.
 */
const textValue = value => (value == null ? '' : String(value));
/*
 * Điểm gọi chính gồm «instant.setUTCDate», «instant.getUTCDate», «slice», «instant.toISOString».
 * Nhận «date» · ngày từ bên gọi.
 * Điểm gọi trong mã gồm «findCarriedHandover».
 * H03345 được tham chiếu từ findCarriedHandover.
 */
const previousDay = date => {
  const instant = new Date(`${date}T00:00:00Z`);
  instant.setUTCDate(instant.getUTCDate() - 1);
  return instant.toISOString().slice(0, 10);
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row.stays || !readOn».
 * Nhận «row», «readOn» từ bên gọi.
 * Điểm gọi chính gồm «row.stays.filter».
 * Điểm gọi trong mã gồm «buildUtilityDraft».
 * H03346 được tham chiếu từ buildUtilityDraft.
 */
export function utilityOccupantCount(row, readOn) {
  if (!row.stays || !readOn) return row.suggestedOccupants;
  return row.stays.filter(stay => stay.joinedOn <= readOn && (!stay.leftOn || stay.leftOn >= row.periodStart)).length;
}

const meterSyntax = /^\d{1,9}(?:\.\d{1,3})?$/;
const rateSyntax = /^\d{1,9}$/;
/*
 * Điểm gọi chính gồm «BigInt».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «meterUnits», «assessUtilityDraft», «charge».
 * H03347 được tham chiếu từ meterUnits, assessUtilityDraft.
 */
const whole = value => BigInt(value);
/*
 * Điểm gọi chính gồm «value.split», «whole», «fraction.padEnd».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «delta», «meters».
 * H03348 được tham chiếu từ delta, meters.
 */
const meterUnits = value => {
  const [integer, fraction = ''] = value.split('.');
  return whole(integer) * 1000n + whole(fraction.padEnd(3, '0'));
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «milliUnits === null || milliUnits === undefined», «negative», «fracPart === 0».
 * Nhận «milliUnits» từ bên gọi.
 * Điểm gọi chính gồm «Number», «format», «replace», «padStart», «String».
 * H03349 được tham chiếu từ UtilityRoomCard, formatMeterValue.
 */
export function formatMeterUsage(milliUnits) {
  if (milliUnits === null || milliUnits === undefined) return '—';
  const negative = milliUnits < 0n;
  const abs = negative ? -milliUnits : milliUnits;
  const intPart = abs / 1000n;
  const fracPart = Number(abs % 1000n);
  const formattedInt = new Intl.NumberFormat('vi-VN').format(intPart);
  if (fracPart === 0) return `${negative ? '-' : ''}${formattedInt}`;
  const trimmedFrac = String(fracPart).padStart(3, '0').replace(/0+$/, '');
  return `${negative ? '-' : ''}${formattedInt},${trimmedFrac}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft.waterMode === 'METER'».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi chính gồm «delta».
 * Điểm gọi trong mã gồm «validateUtilityRow».
 * H03350 được tham chiếu từ validateUtilityRow.
 */
export function calculateUtilityUsage(draft) {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!meterSyntax.test(draft[startKey] ?? '') || !meterSyntax.test(draft[endKey] ?? '')», «diff < 0n».
   * Nhận «startKey», «endKey» từ bên gọi.
   * Điểm gọi chính gồm «meterSyntax.test», «meterUnits».
   * Điểm gọi trong mã gồm «calculateUtilityUsage».
   * H03351 được tham chiếu từ calculateUtilityUsage.
   */
  const delta = (startKey, endKey) => {
    if (!meterSyntax.test(draft[startKey] ?? '') || !meterSyntax.test(draft[endKey] ?? '')) return null;
    const diff = meterUnits(draft[endKey]) - meterUnits(draft[startKey]);
    return diff < 0n ? null : diff;
  };
  const electricityUsage = delta('electricityStart', 'electricityEnd');
  const waterUsage = draft.waterMode === 'METER' ? delta('waterStart', 'waterEnd') : null;
  return { electricityUsage, waterUsage };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!draft.readOn», «!rateSyntax.test(draft[key])», «draft.waterMode === 'METER'».
 * Nhận «draft» từ bên gọi.
 * Điểm gọi chính gồm «rateSyntax.test», «meters», «String», «test», «Number», «whole».
 * Điểm gọi trong mã gồm «validateUtilityRow».
 * H03352 được tham chiếu từ validateUtilityRow.
 */
export function assessUtilityDraft(draft) {
  const errors = {};
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!meterSyntax.test(draft[key])», «errors[start] || errors[end]», «delta < 0n».
   * Nhận «start», «end» từ bên gọi.
   * Điểm gọi chính gồm «meterSyntax.test», «meterUnits».
   * Điểm gọi trong mã gồm «assessUtilityDraft».
   * H03353 được tham chiếu từ assessUtilityDraft.
   */
  const meters = (start, end) => {
    for (const key of [start, end]) {
      if (!meterSyntax.test(draft[key])) errors[key] = 'Nhập chỉ số dương hoặc 0, tối đa 3 chữ số thập phân.';
    }
    if (errors[start] || errors[end]) return null;
    const delta = meterUnits(draft[end]) - meterUnits(draft[start]);
    if (delta < 0n) errors[end] = 'Chỉ số mới thấp hơn chỉ số đầu.';
    return delta < 0n ? null : delta;
  };
  if (!draft.readOn) errors.readOn = 'Chọn ngày ghi.';
  for (const key of ['electricityRate', 'waterRate']) {
    if (!rateSyntax.test(draft[key])) errors[key] = 'Nhập đơn giá VND nguyên, từ 0 trở lên.';
  }
  const electricity = meters('electricityStart', 'electricityEnd');
  let water = 1000n;
  if (draft.waterMode === 'METER') water = meters('waterStart', 'waterEnd');
  if (draft.waterMode === 'PER_PERSON') {
    const count = draft.occupantCount === '' ? String(draft.suggestedOccupants) : draft.occupantCount;
    if (!/^\d{1,3}$/.test(count) || Number(count) > 200) errors.occupantCount = 'Nhập số người từ 0 đến 200.';
    water = errors.occupantCount ? null : whole(count) * 1000n;
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «units === null || errors[key]».
   * Nhận «units», «key» từ bên gọi.
   * Điểm gọi chính gồm «whole».
   * Điểm gọi trong mã gồm «assessUtilityDraft».
   * H03354 được tham chiếu từ assessUtilityDraft.
   */
  const charge = (units, key) => (units === null || errors[key] ? null : (units * whole(draft[key]) + 500n) / 1000n);
  return { errors, electricityAmount: charge(electricity, 'electricityRate'), waterAmount: charge(water, 'waterRate') };
}

/*
 * Điểm gọi chính gồm «textValue», «utilityOccupantCount».
 * Nhận «row», «changes = null», «preceding = null» từ bên gọi.
 * Điểm gọi trong mã gồm «hasRealUtilityEdit», «findCarriedHandover», «partitionUtilitySaveBatch».
 * H03355 được tham chiếu từ RoomUtilitiesPage, hasRealUtilityEdit.
 */
export function buildUtilityDraft(row, changes = null, preceding = null) {
  const values = row.saved;
  const readOn = changes?.readOn ?? values?.readOn ?? row.latestReadOn ?? '';
  return {
    readOn,
    electricityStart: textValue(values?.electricityStart ?? preceding?.electricityEnd ?? row.suggestedElectricityStart),
    electricityEnd: textValue(values?.electricityEnd),
    electricityRate: textValue(values?.electricityRate ?? row.defaultElectricityRate),
    waterMode: values?.waterMode ?? row.defaultWaterMode ?? 'METER',
    waterStart: textValue(values?.waterStart ?? preceding?.waterEnd ?? row.suggestedWaterStart),
    waterEnd: textValue(values?.waterEnd),
    waterRate: textValue(values?.waterRate ?? row.defaultWaterRate),
    occupantCount: textValue(values?.occupantCount),
    ...(changes || {}),
    suggestedOccupants: utilityOccupantCount(row, readOn),
  };
}

const EDITABLE_KEYS = [
  'readOn',
  'electricityStart',
  'electricityEnd',
  'electricityRate',
  'waterMode',
  'waterStart',
  'waterEnd',
  'waterRate',
  'occupantCount',
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!changes || Object.keys(changes).length === 0».
 * Nhận «row», «changes», «preceding = null» từ bên gọi.
 * Điểm gọi chính gồm «buildUtilityDraft», «EDITABLE_KEYS.some», «String».
 * Điểm gọi trong mã gồm «findCarriedHandover», «partitionUtilitySaveBatch».
 * H03356 được tham chiếu từ RoomUtilitiesPage, findCarriedHandover.
 */
export function hasRealUtilityEdit(row, changes, preceding = null) {
  if (!changes || Object.keys(changes).length === 0) return false;
  const baseline = buildUtilityDraft(row, null, preceding);
  const current = buildUtilityDraft(row, changes, preceding);
  return EDITABLE_KEYS.some(key => String(baseline[key] ?? '') !== String(current[key] ?? ''));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!errors.readOn && row.periodStart && row.latestReadOn», «draft.readOn < row.periodStart || draft.readOn > row.latestReadOn».
 * Nhận «row», «draft» từ bên gọi.
 * Điểm gọi chính gồm «assessUtilityDraft», «join», «reverse», «row.periodStart.split», «row.latestReadOn.split», «calculateUtilityUsage».
 * Điểm gọi trong mã gồm «partitionUtilitySaveBatch».
 * H03357 được tham chiếu từ RoomUtilitiesPage, partitionUtilitySaveBatch.
 */
export function validateUtilityRow(row, draft) {
  const base = assessUtilityDraft(draft);
  // Fixed water covers the rental period, even when the meter is read before month-end.
  if (draft.waterMode !== 'METER' && base.waterAmount !== null && row.periodStart && row.fixedWaterThrough) {
    const from = row.fixedWaterFrom || row.periodStart;
    const [year, month, first] = from.split('-').map(Number);
    const [endYear, endMonth, last] = row.fixedWaterThrough.split('-').map(Number);
    const firstDays = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const lastDays = new Date(Date.UTC(endYear, endMonth, 0)).getUTCDate();
    const monthly = base.waterAmount;
    const part = (days, length) =>
      (monthly * BigInt(days) + BigInt(length) / 2n) / BigInt(length);
    base.waterAmount = from > row.fixedWaterThrough ? 0n
      : month === endMonth && year === endYear ? part(last - first + 1, firstDays)
      : part(firstDays - first + 1, firstDays) + part(last, lastDays);
  }
  const errors = { ...base.errors };
  if (!errors.readOn && row.periodStart && row.latestReadOn) {
    if (draft.readOn < row.periodStart || draft.readOn > row.latestReadOn) {
      errors.readOn = `Ngày ghi phải nằm trong kỳ (${row.periodStart.split('-').reverse().join('/')} – ${row.latestReadOn.split('-').reverse().join('/')}).`;
    }
  }
  const usage = calculateUtilityUsage(draft);
  return {
    errors,
    electricityAmount: base.electricityAmount,
    waterAmount: base.waterAmount,
    electricityUsage: usage.electricityUsage,
    waterUsage: usage.waterUsage,
    valid: !row.issue && Object.keys(errors).length === 0,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row.periodStart || !Array.isArray(allRows)», «!prior», «priorDraft.readOn === prior.periodEnd».
 * Nhận «row», «allRows», «edits» từ bên gọi.
 * Điểm gọi chính gồm «allRows.find», «previousDay», «hasRealUtilityEdit», «utilityRowKey», «buildUtilityDraft».
 * Điểm gọi trong mã gồm «partitionUtilitySaveBatch».
 * H03358 được tham chiếu từ RoomUtilitiesPage, partitionUtilitySaveBatch.
 */
export function findCarriedHandover(row, allRows, edits) {
  if (!row.periodStart || !Array.isArray(allRows)) return { priorRow: null, linkedDraft: null, carriedDate: null };
  const prior = allRows.find(
    candidate =>
      candidate !== row &&
      candidate.roomId === row.roomId &&
      candidate.handover &&
      !candidate.issue &&
      candidate.periodStart <= row.periodStart &&
      (candidate.periodEnd === row.periodStart || candidate.periodEnd === previousDay(row.periodStart)) &&
      hasRealUtilityEdit(candidate, edits[utilityRowKey(candidate)])
  );
  if (!prior) return { priorRow: null, linkedDraft: null, carriedDate: null };
  const priorDraft = buildUtilityDraft(prior, edits[utilityRowKey(prior)]);
  const linkedDraft = priorDraft.readOn === prior.periodEnd ? priorDraft : null;
  return { priorRow: prior, linkedDraft, carriedDate: linkedDraft?.readOn ?? null };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rows)», «!row.handover», «!edited».
 * Nhận «rows», «edits» từ bên gọi.
 * Điểm gọi chính gồm «utilityRowKey», «hasRealUtilityEdit», «buildUtilityDraft», «validateUtilityRow», «priorValidity.set», «findCarriedHandover».
 * Điểm gọi trong mã gồm «summarizeUtilityStats».
 * H03359 được tham chiếu từ RoomUtilitiesPage, summarizeUtilityStats.
 */
export function partitionUtilitySaveBatch(rows, edits) {
  const allRows = Array.isArray(rows) ? rows : [];
  const items = [];
  const priorValidity = new Map();

  // First pass: assess handover rows so dependent successor rows know if handover is valid.
  for (const row of allRows) {
    if (!row.handover) continue;
    const key = utilityRowKey(row);
    const edited = hasRealUtilityEdit(row, edits[key]);
    if (!edited) continue;
    const draft = buildUtilityDraft(row, edits[key]);
    const validation = validateUtilityRow(row, draft);
    priorValidity.set(key, validation.valid);
  }

  for (const row of allRows) {
    const key = utilityRowKey(row);
    const { priorRow, linkedDraft, carriedDate } = findCarriedHandover(row, allRows, edits);
    const edited = hasRealUtilityEdit(row, edits[key], linkedDraft);
    if (!edited) continue;
    const draft = buildUtilityDraft(row, edits[key], linkedDraft);
    const validation = validateUtilityRow(row, draft);
    const blockedByPrior = Boolean(priorRow && linkedDraft && priorValidity.get(utilityRowKey(priorRow)) === false);
    const valid = validation.valid && !blockedByPrior;
    items.push({
      key,
      row,
      draft,
      carried: carriedDate,
      validation,
      blockedByPrior,
      valid,
    });
  }

  return {
    dirtyItems: items,
    validItems: items.filter(item => item.valid),
    invalidItems: items.filter(item => !item.valid),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(rows)», «row.issue», «isUtilityRowFinal(row)».
 * Nhận «rows», «edits» từ bên gọi.
 * Điểm gọi chính gồm «partitionUtilitySaveBatch», «isUtilityRowFinal».
 * H03360 được tham chiếu từ RoomUtilitiesPage.
 */
export function summarizeUtilityStats(rows, edits) {
  const allRows = Array.isArray(rows) ? rows : [];
  const { dirtyItems, validItems, invalidItems } = partitionUtilitySaveBatch(allRows, edits);
  let completed = 0;
  let unrecorded = 0;
  let issueCount = 0;
  for (const row of allRows) {
    if (row.issue) issueCount++;
    else if (isUtilityRowFinal(row)) completed++;
    else unrecorded++;
  }
  return {
    total: allRows.length,
    completed,
    unrecorded,
    dirty: dirtyItems.length,
    validDirty: validItems.length,
    invalidDirty: invalidItems.length,
    issueCount,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «draft.waterMode === 'METER'», «draft.waterMode === 'PER_PERSON' && draft.occupantCount !== ''».
 * Nhận «row», «draft» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * H03361 được tham chiếu từ saveValidBatch.
 */
export function utilityPayload(row, draft) {
  return {
    roomId: row.roomId,
    tenancyKey: row.tenancyKey,
    revision: row.saved?.revision ?? null,
    readOn: draft.readOn,
    electricityStart: draft.electricityStart,
    electricityEnd: draft.electricityEnd,
    electricityRate: draft.electricityRate,
    waterMode: draft.waterMode,
    waterRate: draft.waterRate,
    waterStart: draft.waterMode === 'METER' ? draft.waterStart : null,
    waterEnd: draft.waterMode === 'METER' ? draft.waterEnd : null,
    occupantCount: draft.waterMode === 'PER_PERSON' && draft.occupantCount !== '' ? Number(draft.occupantCount) : null,
  };
}
