import { request } from './auth.js';
import { formatMeterUsage, formatUtilityMonth, utilityCurrentMonth } from './room-utilities.js';

const basePath = '/api/host/utilities';

export { formatMeterUsage, formatUtilityMonth, utilityCurrentMonth };

export const WATER_METHOD_META = {
  METER_BASED: {
    id: 'METER_BASED',
    label: 'Theo khối (m³)',
    shortLabel: 'Theo khối',
    unit: 'đ/m³',
    contractUnit: 'm³',
    description: 'Tính tiền nước theo lượng nước thực tế tiêu thụ trên đồng hồ.',
    priceLabel: 'Đơn giá nước (đ/m³)',
    placeholder: 'Ví dụ: 30.000',
  },
  PER_PERSON: {
    id: 'PER_PERSON',
    label: 'Theo số người',
    shortLabel: 'Theo số người',
    unit: 'đ/người/tháng',
    contractUnit: 'người',
    description: 'Tính tiền nước dựa trên số người đang thuê và ở cùng trong phòng theo kỳ tính tiền.',
    priceLabel: 'Đơn giá nước (đ/người/tháng)',
    placeholder: 'Ví dụ: 80.000',
  },
  FIXED_PER_ROOM: {
    id: 'FIXED_PER_ROOM',
    label: 'Cố định theo phòng',
    shortLabel: 'Cố định theo phòng',
    unit: 'đ/phòng/tháng',
    contractUnit: 'phòng',
    description: 'Thu một khoản tiền nước cố định cho mỗi phòng trong một kỳ.',
    priceLabel: 'Tiền nước cố định (đ/phòng/tháng)',
    placeholder: 'Ví dụ: 100.000',
  },
};

export function waterMethodMeta(method) {
  return Object.hasOwn(WATER_METHOD_META, method) ? WATER_METHOD_META[method] : WATER_METHOD_META.METER_BASED;
}

export const UTILITY_STATUS_META = {
  UNRECORDED: { label: 'Chưa ghi', tone: 'neutral' },
  DIRTY: { label: 'Chưa lưu', tone: 'warning' },
  SAVED: { label: 'Đã lưu', tone: 'info' },
  FINALIZED: { label: 'Đã chốt', tone: 'success' },
  MISSING_INITIAL: { label: 'Thiếu chỉ số ban đầu', tone: 'danger' },
  ISSUE: { label: 'Cần kiểm tra', tone: 'danger' },
  FUTURE_LEASE: { label: 'Chưa đến ngày thuê', tone: 'muted' },
};

export const PREVIOUS_SOURCE_LABELS = {
  CONTRACT_HANDOVER: 'Chỉ số bàn giao từ hợp đồng',
  PRIOR_FINALIZED: 'Từ kỳ đã chốt trước',
  HANDOVER: 'Chỉ số bàn giao đổi khách',
  INITIAL_BASELINE: 'Biên bản chỉ số ban đầu',
  METER_REPLACEMENT: 'Từ thay đồng hồ',
  NONE: 'Chưa có chỉ số bàn giao',
};

export function monthDateRangeLabel(month) {
  if (!/^\d{4}-\d{2}$/.test(month || '')) return '';
  const [yStr, mStr] = month.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate();
  const dd = String(lastDay).padStart(2, '0');
  return `01/${mStr}/${yStr} – ${dd}/${mStr}/${yStr}`;
}

export function utilitiesPath(section, { propertyId, month, roomId } = {}) {
  const path = section === 'water'
    ? '/host/utilities/water'
    : section === 'water-settings'
      ? '/host/utilities/water/settings'
      : section === 'electricity-settings'
        ? '/host/utilities/electricity/settings'
        : section === 'settings'
          ? '/host/utilities/water/settings'
          : '/host/utilities/electricity';
  const params = new URLSearchParams();
  if (propertyId != null && propertyId !== '') params.set('propertyId', String(propertyId));
  if (month) params.set('month', month);
  if (roomId != null && roomId !== '') params.set('roomId', String(roomId));
  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

export const utilitiesApi = {
  getConfig: (propertyId, month, signal) => {
    const params = new URLSearchParams({ propertyId: String(propertyId) });
    if (month) params.set('month', month);
    return request(`/config?${params}`, { basePath, signal });
  },
  saveConfig: (body, signal) => request('/config', { basePath, method: 'PUT', body, signal }),

  electricityLedger: (propertyId, month, signal) =>
    request(`/electricity?${new URLSearchParams({ propertyId: String(propertyId), month })}`, { basePath, signal }),
  saveElectricity: (body, signal) => request('/electricity/save', { basePath, method: 'POST', body, signal }),
  recordElectricityBaseline: (body, signal) => request('/electricity/baseline', { basePath, method: 'POST', body, signal }),
  electricityHistory: (propertyId, roomId, signal) => {
    const params = new URLSearchParams({ propertyId: String(propertyId) });
    if (roomId != null && roomId !== '') params.set('roomId', String(roomId));
    return request(`/electricity/history?${params}`, { basePath, signal });
  },

  waterLedger: (propertyId, month, signal) =>
    request(`/water?${new URLSearchParams({ propertyId: String(propertyId), month })}`, { basePath, signal }),
  saveWater: (body, signal) => request('/water/save', { basePath, method: 'POST', body, signal }),
  recordWaterBaseline: (body, signal) => request('/water/baseline', { basePath, method: 'POST', body, signal }),
  waterHistory: (propertyId, roomId, signal) => {
    const params = new URLSearchParams({ propertyId: String(propertyId) });
    if (roomId != null && roomId !== '') params.set('roomId', String(roomId));
    return request(`/water/history?${params}`, { basePath, signal });
  },

  notifyReadings: (body, signal) => request('/notify-readings', { basePath, method: 'POST', body, signal }),
};

export const meterRowKey = row => row.tenancyKey || `room-${row.roomId}`;

const METER_SYNTAX = /^\d{1,9}(?:\.\d{1,3})?$/;

function toMilliUnits(raw) {
  const str = String(raw).trim().replace(',', '.');
  if (!METER_SYNTAX.test(str)) return null;
  const [intPart, fracPart = ''] = str.split('.');
  return BigInt(intPart) * 1000n + BigInt(fracPart.padEnd(3, '0'));
}

export function formatMeterValue(value) {
  if (value === null || value === undefined || value === '') return '—';
  const milli = toMilliUnits(value);
  return milli === null ? String(value) : formatMeterUsage(milli);
}

/**
 * Evaluates a single meter-based row (Electricity or Water METER_BASED) given the host's typed new reading.
 * Never defaults missing values to 0.
 */
export function evaluateMeterRow(row, typedInput, minCubicMeters = row.minimumCubicMeters ?? 0) {
  const baseValue = row.currentReading != null ? String(row.currentReading) : '';
  const hasEdit = typedInput !== undefined && typedInput !== baseValue;
  const raw = typedInput !== undefined ? String(typedInput).trim().replace(',', '.') : baseValue;
  const minMilli = minCubicMeters ? (toMilliUnits(minCubicMeters) ?? 0n) : 0n;

  if (row.status === 'FINALIZED') {
    const consumptionMilli = row.consumption != null ? toMilliUnits(row.consumption) : null;
    const billableMilli = consumptionMilli != null && consumptionMilli < minMilli ? minMilli : consumptionMilli;
    const amountBig = row.amount != null ? BigInt(row.amount) : null;
    return {
      raw: baseValue,
      dirty: false,
      valid: true,
      error: '',
      consumptionMilli,
      billableMilli,
      amount: amountBig,
      effectiveStatus: 'FINALIZED',
    };
  }

  if (row.status === 'ISSUE' || row.status === 'FUTURE_LEASE' || row.status === 'MISSING_INITIAL') {
    return {
      raw: '',
      dirty: false,
      valid: false,
      error: row.status === 'MISSING_INITIAL' ? 'Thiếu chỉ số ban đầu' : (row.issue || ''),
      consumptionMilli: null,
      billableMilli: null,
      amount: null,
      effectiveStatus: row.status,
    };
  }

  if (raw === '') {
    return {
      raw: '',
      dirty: hasEdit,
      valid: false,
      error: '',
      consumptionMilli: null,
      billableMilli: null,
      amount: null,
      effectiveStatus: row.status === 'SAVED' && !hasEdit ? 'SAVED' : 'UNRECORDED',
    };
  }

  const prevMilli = row.previousReading != null ? toMilliUnits(row.previousReading) : null;
  const currMilli = toMilliUnits(raw);
  if (currMilli === null) {
    return {
      raw,
      dirty: hasEdit,
      valid: false,
      error: 'Nhập số không âm, tối đa 3 số thập phân.',
      consumptionMilli: null,
      billableMilli: null,
      amount: null,
      effectiveStatus: 'ISSUE',
    };
  }
  if (prevMilli === null) {
    return {
      raw,
      dirty: hasEdit,
      valid: false,
      error: 'Thiếu chỉ số ban đầu.',
      consumptionMilli: null,
      billableMilli: null,
      amount: null,
      effectiveStatus: 'MISSING_INITIAL',
    };
  }
  if (currMilli < prevMilli) {
    return {
      raw,
      dirty: hasEdit,
      valid: false,
      error: 'Chỉ số mới không được nhỏ hơn chỉ số cũ.',
      consumptionMilli: null,
      billableMilli: null,
      amount: null,
      effectiveStatus: 'ISSUE',
    };
  }

  const diffMilli = currMilli - prevMilli;
  const billableMilli = diffMilli < minMilli ? minMilli : diffMilli;
  const rate = row.unitPrice != null && /^\d+$/.test(String(row.unitPrice)) ? BigInt(row.unitPrice) : null;
  const amount = rate !== null ? (billableMilli * rate + 500n) / 1000n : null;

  return {
    raw,
    dirty: hasEdit,
    valid: rate !== null,
    error: rate === null ? 'Chưa cấu hình đơn giá.' : '',
    consumptionMilli: diffMilli,
    billableMilli,
    amount,
    effectiveStatus: hasEdit ? 'DIRTY' : (row.status === 'SAVED' ? 'SAVED' : 'UNRECORDED'),
  };
}

/**
 * Safely parses pasted newline/tab-separated meter numbers for bulk spreadsheet paste.
 * Returns array of clean numeric strings or null if not a multi-value paste.
 */
export function parsePastedReadings(clipboardText) {
  if (typeof clipboardText !== 'string') return null;
  const lines = clipboardText
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
    .split('\n')
    .map(line => line.split('\t')[0].trim().replace(',', '.'))
    .filter(line => line.length > 0);
  if (lines.length <= 1) return null;
  if (!lines.every(val => METER_SYNTAX.test(val))) return null;
  return lines;
}

/**
 * Computes live stats across all rows including unsaved client-side edits.
 */
export function computeMeterStats(rows, edits, isMeterBased) {
  let totalRooms = 0;
  let unrecorded = 0;
  let dirty = 0;
  let saved = 0;
  let finalized = 0;
  let needsAttention = 0;
  let futureLease = 0;
  let validDirtyCount = 0;
  let invalidDirtyCount = 0;
  let saveableCount = 0;
  let totalConsumptionMilli = 0n;
  let estimatedAmount = 0n;
  let finalizedAmount = 0n;

  for (const row of rows || []) {
    totalRooms++;
    if (row.status === 'FUTURE_LEASE') {
      futureLease++;
      continue;
    }
    if (row.status === 'ISSUE' || row.status === 'MISSING_INITIAL') {
      needsAttention++;
      continue;
    }

    if (isMeterBased ?? (row.calculationMethod == null || row.calculationMethod === 'METER_BASED')) {
      const key = meterRowKey(row);
      const ev = evaluateMeterRow(row, edits?.[key]);
      if (ev.consumptionMilli != null) totalConsumptionMilli += ev.consumptionMilli;
      if (row.status === 'FINALIZED') {
        finalized++;
        if (ev.amount != null) finalizedAmount += ev.amount;
      } else if (ev.dirty) {
        dirty++;
        if (ev.valid) {
          validDirtyCount++;
          saveableCount++;
          if (ev.amount != null) estimatedAmount += ev.amount;
        } else {
          invalidDirtyCount++;
          if (ev.error) needsAttention++;
        }
      } else if (row.status === 'SAVED') {
        saved++;
        saveableCount++;
        if (ev.amount != null) estimatedAmount += ev.amount;
      } else {
        unrecorded++;
      }
    } else {
      // Non-meter water (PER_PERSON / FIXED_PER_ROOM)
      const amt = row.amount != null ? BigInt(row.amount) : 0n;
      if (row.status === 'FINALIZED') {
        finalized++;
        finalizedAmount += amt;
      } else if (row.status === 'SAVED') {
        saved++;
        saveableCount++;
        estimatedAmount += amt;
      } else {
        unrecorded++;
        saveableCount++;
        estimatedAmount += amt;
      }
    }
  }

  return {
    totalRooms,
    unrecorded,
    dirty,
    saved,
    finalized,
    needsAttention,
    futureLease,
    validDirtyCount,
    invalidDirtyCount,
    saveableCount,
    totalConsumptionMilli,
    estimatedAmount,
    finalizedAmount,
  };
}
