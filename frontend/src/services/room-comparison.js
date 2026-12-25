/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodation-detail.js», «accommodations.js», «availability.js», «detail-prototype.js», «favorites.js», «property-registration.js», «room-types.js».
 * Được tham chiếu từ «ComparisonBar.jsx», «MonthlyCostEstimator.jsx», «RoomFavoriteCard.jsx», «FavoritesPage.jsx», «RoomComparisonPage.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «parseComparisonIds», «favoritesSelectionUrl», «comparisonPageUrl», «loadComparison», «countFavoriteStatuses», «filterAndSortFavorites», «validAmount».
 * room-comparison.js · F00604 · docs/modules/M05.md.
 */
import { formatDistance, withSearchOrigin } from './search-origin.js';
import { favoritesApi } from './favorites.js';
import { accommodationApi } from './accommodations.js';
import { moveInEstimate } from './accommodation-detail.js';
import { detailMoney } from './detail-prototype.js';
import { ROOM_AMENITIES } from './room-types.js';
import { waterMethodMeta } from './utilities-v2.js';
import { AMENITIES, RULES, formatRuleLabel, isQuietHoursKey } from './property-registration.js';
import { availabilityPresentation } from './availability.js';

export const MAX_COMPARE_ROOMS = 4;
export const MIN_COMPARE_ROOMS = 2;

export const DEFAULT_EXPANDED_SECTIONS = Object.freeze({
  costs: true,
  roomInfo: true,
  location: false,
  amenities: false,
  security: false,
  rules: false,
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «biểu thức tại chỗ».
 * Nhận «value = ''» từ bên gọi.
 * Điểm gọi chính gồm «value.split», «parts.some», «test», «Number», «parts.map».
 * H03240 được tham chiếu từ FavoritesPage, updateCompareIds.
 */
export function parseComparisonIds(value = '') {
  if (!value) return { ids: [], error: '' };
  const parts = value.split(',');
  if (parts.length > MAX_COMPARE_ROOMS || parts.some(id => !(/^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id))))) {
    return { ids: [], error: 'Chọn tối đa 4 loại phòng hợp lệ để so sánh.' };
  }
  return { ids: [...new Set(parts.map(Number))], error: '' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ids.length».
 * Nhận «ids», «origin» từ bên gọi.
 * Điểm gọi chính gồm «withSearchOrigin», «ids.join».
 * H03241 nhận thao tác từ E03356.
 */
export function favoritesSelectionUrl(ids, origin) {
  return withSearchOrigin(`/favorites${ids.length ? `?compare=${ids.join(',')}` : ''}`, origin);
}

/*
 * Điểm gọi chính gồm «withSearchOrigin», «ids.join».
 * Nhận «ids», «origin» từ bên gọi.
 * H03242 nhận thao tác từ E00219.
 */
export function comparisonPageUrl(ids, origin) {
  return withSearchOrigin(`/favorites/compare?ids=${ids.join(',')}`, origin);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!favorite.available», «error.name === 'AbortError'», «error.status === 404».
 * Nhận «favoriteId», «signal» · tín hiệu hủy, «origin» từ bên gọi.
 * Điểm gọi chính gồm «favoritesApi.get», «accommodationApi.detail».
 * Xử lý lỗi qua «error», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H03243 được tham chiếu từ RoomComparisonPage.
 */
export async function loadComparison(favoriteId, signal, origin) {
  try {
    const favorite = await favoritesApi.get(favoriteId, signal);
    if (!favorite.available) return { favoriteId, status: 'unavailable' };
    const summary = favorite.accommodation;
    const data = await accommodationApi.detail(summary.propertyId, summary.roomTypeId, signal, origin);
    return { favoriteId, status: 'ready', data };
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    return error.status === 404
      ? { favoriteId, status: 'unavailable' }
      : { favoriteId, status: 'error', error: error.message };
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!item?.available || !item.accommodation», «item.accommodation.availableRooms > 0».
 * Nhận «items = []» từ bên gọi.
 * H03244 được tham chiếu từ FavoritesPage.
 */
export function countFavoriteStatuses(items = []) {
  let available = 0;
  let full = 0;
  let unavailable = 0;
  for (const item of items) {
    if (!item?.available || !item.accommodation) {
      unavailable += 1;
    } else if (item.accommodation.availableRooms > 0) {
      available += 1;
    } else {
      full += 1;
    }
  }
  return { all: items.length, available, full, unavailable };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «availabilityFilter === 'available'», «availabilityFilter === 'full'», «sortBy === 'newest'».
 * Nhận «items = []», «{ availabilityFilter = 'all', sortBy = 'newest' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «items.filter», «Boolean», «sorted.sort», «Date.parse».
 * H03245 được tham chiếu từ FavoritesPage.
 */
export function filterAndSortFavorites(items = [], { availabilityFilter = 'all', sortBy = 'newest' } = {}) {
  const filtered = items.filter(item => {
    if (availabilityFilter === 'available') {
      return Boolean(item?.available && item.accommodation && item.accommodation.availableRooms > 0);
    }
    if (availabilityFilter === 'full') {
      return Boolean(item?.available && item.accommodation && item.accommodation.availableRooms === 0);
    }
    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    if (sortBy === 'newest') {
      const timeDiff = (Date.parse(b.createdAt) || 0) - (Date.parse(a.createdAt) || 0);
      return timeDiff !== 0 ? timeDiff : (b.favoriteId || 0) - (a.favoriteId || 0);
    }
    const aReady = Boolean(a?.available && a.accommodation);
    const bReady = Boolean(b?.available && b.accommodation);
    if (aReady !== bReady) return aReady ? -1 : 1;
    if (!aReady && !bReady) return (b.favoriteId || 0) - (a.favoriteId || 0);
    if (sortBy === 'price-asc') {
      return (a.accommodation.price - b.accommodation.price) || (b.favoriteId - a.favoriteId);
    }
    if (sortBy === 'price-desc') {
      return (b.accommodation.price - a.accommodation.price) || (b.favoriteId - a.favoriteId);
    }
    if (sortBy === 'area-desc') {
      return (b.accommodation.areaSqm - a.accommodation.areaSqm) || (a.accommodation.price - b.accommodation.price);
    }
    return 0;
  });
  return sorted;
}

const unknown = 'Chưa cập nhật';
/*
 * Xử lý «validAmount» trong phạm vi phòng.
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «money», «formatWaterPrice», «comparisonRows».
 * H03246 được tham chiếu từ money, formatWaterPrice.
 */
const validAmount = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «validAmount(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «validAmount», «detailMoney».
 * Điểm gọi trong mã gồm «amount».
 * H03247 được tham chiếu từ amount.
 */
const money = value => (validAmount(value) ? detailMoney(value) : unknown);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!validAmount(room?.waterPrice)».
 * Nhận «room» từ bên gọi.
 * Điểm gọi chính gồm «validAmount», «waterMethodMeta», «detailMoney», «meta.unit.slice».
 * Điểm gọi trong mã gồm «comparisonRows».
 * H03248 được tham chiếu từ RoomFavoriteCard, comparisonRows.
 */
export function formatWaterPrice(room) {
  if (!validAmount(room?.waterPrice)) return unknown;
  const meta = waterMethodMeta(room?.waterCalculationMethod);
  return `${detailMoney(room.waterPrice)}${meta.unit.slice(1)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «data.capacity > 0», «validAmount(data.waterPrice)», «value > 0».
 * Nhận «columns» từ bên gọi.
 * Điểm gọi chính gồm «columns.filter», «row», «formatDistance», «amount», «moveInEstimate», «validAmount».
 */
/**
 * Legacy flat comparisonRows preserved for backwards compatibility with existing tests.
 */
export function comparisonRows(columns) {
  const ready = columns.filter(column => column.status === 'ready');
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «column.status === 'ready'», «better && numbers.length >= 2 && new Set(numbers).size > 1», «better === 'min'».
   * Nhận «key», «label», «value», «format = String», «better = null», «missing = unknown» từ bên gọi.
   * Điểm gọi chính gồm «columns.map», «value», «values.filter», «values.map», «format», «columns.flatMap».
   * Điểm gọi trong mã gồm «comparisonRows», «amount».
   * H03250 được tham chiếu từ comparisonRows, amount.
   */
  const row = (key, label, value, format = String, better = null, missing = unknown) => {
    const values = columns.map(column => (column.status === 'ready' ? value(column.data) : null));
    const numbers = values.filter(val => typeof val === 'number' && Number.isFinite(val));
    const best =
      better && numbers.length >= 2 && new Set(numbers).size > 1
        ? (better === 'min' ? Math.min(...numbers) : Math.max(...numbers))
        : null;
    return {
      key,
      label,
      cells: values.map(val => ({
        text: val == null ? missing : format(val),
        best: best !== null && val === best,
      })),
      different:
        ready.length < 2
        || new Set(columns.flatMap((column, index) => (column.status === 'ready' ? [values[index] ?? unknown] : []))).size > 1,
    };
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «validAmount(data[key])».
   * Nhận «key», «label», «unit = ''», «better = null» từ bên gọi.
   * Điểm gọi chính gồm «row», «validAmount», «money».
   * Điểm gọi trong mã gồm «comparisonRows».
   * H03251 được tham chiếu từ comparisonRows.
   */
  const amount = (key, label, unit = '', better = null) =>
    row(key, label, data => (validAmount(data[key]) ? data[key] : null), value => `${money(value)}${unit}`, better);
  const rows = [
    row('address', 'Khu vực / địa chỉ', data => data.address || null),
    row('distanceKm', 'Khoảng cách đến địa điểm đã chọn', data => data.distanceKm, formatDistance, null, formatDistance(null)),
    amount('price', 'Giá thuê / tháng', '', 'min'),
    row('areaSqm', 'Diện tích', data => data.areaSqm, value => `${value} m²`, 'max'),
    row('capacity', 'Sức chứa', data => (data.capacity > 0 ? data.capacity : null), value => `${value} người`),
    amount('deposit', 'Tiền đặt cọc'),
    row('upfront', 'Tiền phòng + tiền cọc', data => moveInEstimate(data.price, data.deposit), money, 'min'),
    amount('electricityPrice', 'Tiền điện', ' / kWh'),
    row('waterPrice', 'Tiền nước', data => (validAmount(data.waterPrice) ? formatWaterPrice(data) : null)),
    amount('internetPrice', 'Internet', ' / phòng / tháng'),
    amount('servicePrice', 'Phí dịch vụ', ' / người / tháng'),
    row('availableRooms', 'Phòng trống', data => data.availableRooms, value => (value > 0 ? `Còn ${value} phòng` : 'Hết phòng')),
  ];
  const options = new Map([...ROOM_AMENITIES, ...AMENITIES]);
  options.set('airConditioner', 'Điều hòa');
  const declared = [...new Set(ready.flatMap(column => [...(column.data.amenities || []), ...(column.data.propertyAmenities || [])]))];
  const keys = [...new Set(['airConditioner', 'waterHeater', 'balcony', 'loft', 'privateBathroom', 'kitchen', ...declared])];
  for (const key of keys) {
    rows.push(
      row(
        `amenity-${key}`,
        options.get(key) || key,
        data => ([...(data.amenities || []), ...(data.propertyAmenities || [])].includes(key) ? 'Đã khai báo' : 'Chưa ghi nhận')
      )
    );
  }
  rows.push(
    row(
      'rules',
      'Quy định sinh hoạt',
      data =>
        [...(data.selectedRules || []).map(key => RULES.find(([id]) => id === key)?.[1] || key), data.rules]
          .filter(Boolean)
          .join('\n') || null
    )
  );
  return rows;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!roomData», «Number.isFinite(people) && people >= 1», «Number.isFinite(kwh) && kwh >= 0».
 * Nhận «roomData», «{ people = 1, kwh = 100, waterCubicMeters = 5 } = {}» từ bên gọi.
 * Điểm gọi chính gồm «validAmount», «breakdown.push», «missingItems.push», «detailMoney», «waterMethodMeta», «moveInEstimate».
 * Điểm gọi trong mã gồm «computeComparisonSummary».
 */
/**
 * Computes estimated monthly cost per room respecting each property's actual utility billing method.
 * Never defaults missing (null/undefined) fees to 0; separates deposit from monthly cost.
 */
export function estimateMonthlyCost(roomData, { people = 1, kwh = 100, waterCubicMeters = 5 } = {}) {
  if (!roomData) return null;
  const safePeople = Number.isFinite(people) && people >= 1 ? Math.min(20, Math.round(people)) : 1;
  const safeKwh = Number.isFinite(kwh) && kwh >= 0 ? Math.min(5000, kwh) : 0;
  const safeWater = Number.isFinite(waterCubicMeters) && waterCubicMeters >= 0 ? Math.min(500, waterCubicMeters) : 0;

  const breakdown = [];
  const missingItems = [];
  let partialMonthly = 0;

  // 1. Rent
  if (validAmount(roomData.price)) {
    partialMonthly += roomData.price;
    breakdown.push({
      key: 'rent',
      label: 'Tiền thuê phòng',
      detail: 'Cố định / tháng',
      amount: roomData.price,
      missing: false,
    });
  } else {
    missingItems.push('Tiền thuê phòng');
    breakdown.push({ key: 'rent', label: 'Tiền thuê phòng', detail: unknown, amount: null, missing: true });
  }

  // 2. Electricity (kWh)
  if (validAmount(roomData.electricityPrice)) {
    const elecAmount = Math.round(roomData.electricityPrice * safeKwh);
    partialMonthly += elecAmount;
    breakdown.push({
      key: 'electricity',
      label: 'Tiền điện',
      detail: `${safeKwh} kWh × ${detailMoney(roomData.electricityPrice)}`,
      amount: elecAmount,
      missing: false,
    });
  } else {
    missingItems.push('Tiền điện');
    breakdown.push({ key: 'electricity', label: 'Tiền điện', detail: unknown, amount: null, missing: true });
  }

  // 3. Water (respecting METER_BASED / PER_PERSON / FIXED_PER_ROOM)
  const waterMeta = waterMethodMeta(roomData.waterCalculationMethod);
  if (validAmount(roomData.waterPrice)) {
    let waterAmount = 0;
    let detail = '';
    if (waterMeta.id === 'PER_PERSON') {
      waterAmount = Math.round(roomData.waterPrice * safePeople);
      detail = `${safePeople} người × ${detailMoney(roomData.waterPrice)}`;
    } else if (waterMeta.id === 'FIXED_PER_ROOM') {
      waterAmount = Math.round(roomData.waterPrice);
      detail = `Cố định theo phòng`;
    } else {
      waterAmount = Math.round(roomData.waterPrice * safeWater);
      detail = `${safeWater} m³ × ${detailMoney(roomData.waterPrice)}`;
    }
    partialMonthly += waterAmount;
    breakdown.push({
      key: 'water',
      label: `Tiền nước (${waterMeta.shortLabel})`,
      detail,
      amount: waterAmount,
      missing: false,
    });
  } else {
    missingItems.push('Tiền nước');
    breakdown.push({ key: 'water', label: 'Tiền nước', detail: unknown, amount: null, missing: true });
  }

  // 4. Internet (per room / month)
  if (validAmount(roomData.internetPrice)) {
    partialMonthly += roomData.internetPrice;
    breakdown.push({
      key: 'internet',
      label: 'Internet',
      detail: 'Theo phòng / tháng',
      amount: roomData.internetPrice,
      missing: false,
    });
  } else {
    missingItems.push('Internet');
    breakdown.push({ key: 'internet', label: 'Internet', detail: unknown, amount: null, missing: true });
  }

  // 5. Service fee (per person / month)
  if (validAmount(roomData.servicePrice)) {
    const serviceAmount = Math.round(roomData.servicePrice * safePeople);
    partialMonthly += serviceAmount;
    breakdown.push({
      key: 'service',
      label: 'Phí dịch vụ',
      detail: `${safePeople} người × ${detailMoney(roomData.servicePrice)}`,
      amount: serviceAmount,
      missing: false,
    });
  } else {
    missingItems.push('Phí dịch vụ');
    breakdown.push({ key: 'service', label: 'Phí dịch vụ', detail: unknown, amount: null, missing: true });
  }

  const complete = missingItems.length === 0;
  const deposit = validAmount(roomData.deposit) ? roomData.deposit : null;
  const initialTotal = moveInEstimate(roomData.price, roomData.deposit);

  return {
    complete,
    totalMonthly: complete ? partialMonthly : null,
    partialMonthly,
    missingItems,
    breakdown,
    deposit,
    initialTotal,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ready.length < 2», «priced.length >= 2», «sized.length >= 2».
 * Nhận «columns = []», «estimatorInputs = null» từ bên gọi.
 * Điểm gọi chính gồm «columns.filter», «ready.filter», «validAmount», «priced.map», «map», «priced.filter».
 */
/**
 * Computes objective summary insights across compared ready columns (never fabricates scores/rankings).
 */
export function computeComparisonSummary(columns = [], estimatorInputs = null) {
  const ready = columns.filter(col => col.status === 'ready' && col.data);
  if (ready.length < 2) return null;

  /*
   * Xử lý «labelOf» trong phạm vi phòng.
   * Nhận «col» từ bên gọi.
   * Điểm gọi trong mã gồm «computeComparisonSummary».
   * H03254 được tham chiếu từ computeComparisonSummary.
   */
  const labelOf = col => `${col.data.roomTypeName}`;

  // Lowest rent
  const priced = ready.filter(col => validAmount(col.data.price));
  let lowestPrice = null;
  if (priced.length >= 2) {
    const minVal = Math.min(...priced.map(c => c.data.price));
    const maxVal = Math.max(...priced.map(c => c.data.price));
    const winners = priced.filter(c => c.data.price === minVal).map(labelOf);
    lowestPrice = {
      value: minVal,
      diff: maxVal - minVal,
      roomNames: winners,
      allEqual: minVal === maxVal,
    };
  }

  // Largest area
  const sized = ready.filter(col => Number.isFinite(col.data.areaSqm) && col.data.areaSqm > 0);
  let largestArea = null;
  if (sized.length >= 2) {
    const maxArea = Math.max(...sized.map(c => c.data.areaSqm));
    const minArea = Math.min(...sized.map(c => c.data.areaSqm));
    const winners = sized.filter(c => c.data.areaSqm === maxArea).map(labelOf);
    largestArea = {
      value: maxArea,
      diff: Math.round((maxArea - minArea) * 10) / 10,
      roomNames: winners,
      allEqual: maxArea === minArea,
    };
  }

  // Lowest estimated monthly cost (only when >= 2 rooms have complete fee data)
  let lowestEstimatedMonthly = null;
  if (estimatorInputs) {
    const estimates = ready
      .map(col => ({ col, est: estimateMonthlyCost(col.data, estimatorInputs) }))
      .filter(entry => entry.est?.complete && validAmount(entry.est.totalMonthly));
    if (estimates.length >= 2) {
      const minEst = Math.min(...estimates.map(e => e.est.totalMonthly));
      const maxEst = Math.max(...estimates.map(e => e.est.totalMonthly));
      const winners = estimates.filter(e => e.est.totalMonthly === minEst).map(e => labelOf(e.col));
      lowestEstimatedMonthly = {
        value: minEst,
        diff: maxEst - minEst,
        roomNames: winners,
        allEqual: minEst === maxEst,
        comparedCount: estimates.length,
        totalReadyCount: ready.length,
      };
    }
  }

  return {
    readyCount: ready.length,
    lowestPrice,
    largestArea,
    lowestEstimatedMonthly,
  };
}

const SECURITY_AMENITY_KEYS = [
  ['camera', 'Camera an ninh 24/7'],
  ['fireSafety', 'Hệ thống PCCC đạt chuẩn'],
  ['security', 'Bảo vệ / Người trực quản lý'],
  ['fingerprint', 'Khóa cổng vân tay / Thẻ từ'],
  ['smartLock', 'Khóa cửa thông minh'],
  ['emergencyExit', 'Lối thoát nạn riêng'],
  ['emergencyLighting', 'Đèn sự cố & Biển chỉ dẫn thoát nạn'],
  ['separateOwner', 'Không chung chủ'],
];

const CORE_INTERIOR_AMENITY_KEYS = [
  'airConditioner',
  'waterHeater',
  'bed',
  'wardrobe',
  'balcony',
  'kitchen',
  'privateBathroom',
  'loft',
  'refrigerator',
  'washingMachine',
  'wifi',
  'elevator',
  'parking',
];

const SECURITY_KEY_SET = new Set(SECURITY_AMENITY_KEYS.map(([key]) => key));
const RULE_RELATED_AMENITY_SET = new Set(['flexibleHours']);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value === 'string'».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «value.trim».
 * Điểm gọi trong mã gồm «makeRow».
 * H03255 được tham chiếu từ makeRow.
 */
function normalizeCompareValue(value) {
  if (typeof value === 'string') return value.trim().toLowerCase();
  return value;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «origin».
 * Nhận «columns = []», «{ origin = null } = {}» từ bên gọi.
 * Điểm gọi chính gồm «columns.filter», «map», «ready.filter», «validAmount», «waterMethodMeta», «amountRow».
 */
/**
 * Builds the 6 grouped accordion sections for the redesigned RoomComparisonPage.
 * Properly distinguishes: YES / NO / UNKNOWN / UNCONFIRMED / NA.
 * Never directly compares water prices with different calculation methods.
 */
export function comparisonGroups(columns = [], { origin = null } = {}) {
  const ready = columns.filter(col => col.status === 'ready' && col.data);
  /*
   * Xử lý «allAmenitiesSet» trong phạm vi phòng.
   * Nhận «data» từ bên gọi.
   * Điểm gọi trong mã gồm «extract».
   * H03257 được tham chiếu từ extract.
   */
  const allAmenitiesSet = data => new Set([...(data.amenities || []), ...(data.propertyAmenities || [])]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «column.status !== 'ready' || !column.data», «comparable», «better && numericValues.length >= 2 && new Set(numericValues).size > 1».
   * Nhận «{ key, label, extract, better = null, bestLabel = '', comparable = true, }» từ bên gọi.
   * Điểm gọi chính gồm «columns.map», «extract», «rawCells.filter», «filter», «readyCells.map», «rawCells.map».
   * Điểm gọi trong mã gồm «comparisonGroups», «amountRow».
   * H03258 được tham chiếu từ comparisonGroups, amountRow.
   */
  function makeRow({
    key,
    label,
    extract,
    better = null,
    bestLabel = '',
    comparable = true,
  }) {
    const rawCells = columns.map(column => {
      if (column.status !== 'ready' || !column.data) {
        return { text: '—', status: 'UNAVAILABLE', numeric: null, compareKey: null, best: false, bestLabel: '' };
      }
      return extract(column.data);
    });

    const readyCells = rawCells.filter(cell => cell.status !== 'UNAVAILABLE');
    const numericValues = comparable
      ? readyCells.map(cell => cell.numeric).filter(num => typeof num === 'number' && Number.isFinite(num))
      : [];
    const target =
      better && numericValues.length >= 2 && new Set(numericValues).size > 1
        ? (better === 'min' ? Math.min(...numericValues) : Math.max(...numericValues))
        : null;

    const cells = rawCells.map(cell => {
      const isBest = target !== null && cell.numeric === target;
      return {
        text: cell.text,
        subtext: cell.subtext || '',
        status: cell.status,
        best: isBest,
        bestLabel: isBest ? bestLabel : '',
      };
    });

    // Section 5.5 rule:
    // Hide ONLY rows where ALL ready rooms have the SAME DETERMINED value (e.g. YES, NO, VALUE, NA).
    // Keep rows with different values OR undetermined (UNKNOWN / UNCONFIRMED) entries.
    const determinedStatuses = new Set(['VALUE', 'YES', 'NO', 'NA']);
    const allDetermined = readyCells.length >= 2 && readyCells.every(cell => determinedStatuses.has(cell.status));
    const uniqueDeterminedKeys = allDetermined
      ? new Set(readyCells.map(cell => `${cell.status}:${normalizeCompareValue(cell.compareKey ?? cell.text)}`))
      : null;
    const isSameDetermined = Boolean(allDetermined && uniqueDeterminedKeys.size === 1);

    return {
      key,
      label,
      cells,
      different: !isSameDetermined,
    };
  }

  /*
   * Điểm gọi chính gồm «makeRow».
   * Nhận «key», «label», «unit = ''», «better = null», «bestLabel = 'Thấp hơn'» từ bên gọi.
   * Điểm gọi trong mã gồm «comparisonGroups».
   * H03259 được tham chiếu từ comparisonGroups.
   */
  function amountRow(key, label, unit = '', better = null, bestLabel = 'Thấp hơn') {
    return makeRow({
      key,
      label,
      better,
      bestLabel,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «validAmount(data[key])».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «validAmount», «detailMoney».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        validAmount(data[key])
          ? {
              text: `${detailMoney(data[key])}${unit}`,
              status: 'VALUE',
              numeric: data[key],
              compareKey: data[key],
            }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    });
  }

  // Water comparison: NEVER compare across different waterCalculationMethod values!
  const waterMethods = new Set(
    ready
      .filter(col => validAmount(col.data.waterPrice))
      .map(col => waterMethodMeta(col.data.waterCalculationMethod).id)
  );
  const waterComparable = waterMethods.size === 1;

  // 1. Chi phí thuê phòng
  const costRows = [
    amountRow('price', 'Giá thuê / tháng', '', 'min', 'Giá thấp hơn'),
    amountRow('deposit', 'Tiền đặt cọc', '', 'min', 'Cọc thấp hơn'),
    makeRow({
      key: 'upfront',
      label: 'Tổng tiền thuê kỳ đầu và cọc',
      better: 'min',
      bestLabel: 'Thấp hơn',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «val != null».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «moveInEstimate», «detailMoney».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const val = moveInEstimate(data.price, data.deposit);
        return val != null
          ? { text: detailMoney(val), subtext: 'Tiền thuê tháng đầu + cọc', status: 'VALUE', numeric: val, compareKey: val }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null };
      },
    }),
    amountRow('electricityPrice', 'Tiền điện', ' / kWh', 'min', 'Thấp hơn'),
    makeRow({
      key: 'waterPrice',
      label: 'Tiền nước',
      better: 'min',
      bestLabel: 'Thấp hơn',
      comparable: waterComparable,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «!validAmount(data.waterPrice)».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «validAmount», «waterMethodMeta», «detailMoney», «meta.unit.slice».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        if (!validAmount(data.waterPrice)) {
          return { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null };
        }
        const meta = waterMethodMeta(data.waterCalculationMethod);
        return {
          text: `${detailMoney(data.waterPrice)}${meta.unit.slice(1)}`,
          subtext: meta.label,
          status: 'VALUE',
          numeric: data.waterPrice,
          compareKey: `${meta.id}:${data.waterPrice}`,
        };
      },
    }),
    amountRow('internetPrice', 'Internet', ' / phòng / tháng', 'min', 'Thấp hơn'),
    amountRow('servicePrice', 'Phí dịch vụ', ' / người / tháng', 'min', 'Thấp hơn'),
  ];

  // 2. Thông tin phòng
  const roomInfoRows = [
    makeRow({
      key: 'roomTypeName',
      label: 'Loại phòng',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «data.roomTypeName».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        data.roomTypeName
          ? { text: data.roomTypeName, status: 'VALUE', numeric: null, compareKey: data.roomTypeName }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'areaSqm',
      label: 'Diện tích',
      better: 'max',
      bestLabel: 'Rộng hơn',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isFinite(data.areaSqm) && data.areaSqm > 0».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        Number.isFinite(data.areaSqm) && data.areaSqm > 0
          ? { text: `${data.areaSqm} m²`, status: 'VALUE', numeric: data.areaSqm, compareKey: data.areaSqm }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'capacity',
      label: 'Sức chứa',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «data.capacity > 0».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        data.capacity > 0
          ? { text: `${data.capacity} người`, status: 'VALUE', numeric: data.capacity, compareKey: data.capacity }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'availableRooms',
      label: 'Tình trạng phòng trống',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «data.availableRooms > 0», «isConfirmed».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «availabilityPresentation».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const pres = availabilityPresentation(data);
        const countText = data.availableRooms > 0 ? `Còn ${data.availableRooms} phòng` : 'Hết phòng';
        const isConfirmed = pres.state === 'CURRENT';
        return {
          text: countText,
          subtext: pres.text,
          status: isConfirmed ? 'VALUE' : 'UNCONFIRMED',
          numeric: data.availableRooms,
          compareKey: `${data.availableRooms}:${pres.state}`,
        };
      },
    }),
    makeRow({
      key: 'reviews',
      label: 'Đánh giá nhà trọ',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «total > 0 && Number.isFinite(avg)».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const total = data.reviews?.totalReviews || 0;
        const avg = data.reviews?.averageRating;
        if (total > 0 && Number.isFinite(avg)) {
          return {
            text: `${avg} / 5`,
            subtext: `${total} đánh giá`,
            status: 'VALUE',
            numeric: avg,
            compareKey: `${avg}:${total}`,
          };
        }
        return { text: 'Chưa có đánh giá', status: 'UNKNOWN', numeric: null, compareKey: null };
      },
    }),
  ];

  // 3. Vị trí và khoảng cách
  const locationRows = [
    makeRow({
      key: 'address',
      label: 'Địa chỉ',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «data.address».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        data.address
          ? { text: data.address, status: 'VALUE', numeric: null, compareKey: data.address }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'distanceKm',
      label: 'Khoảng cách đến địa điểm tham chiếu',
      better: origin ? 'min' : null,
      bestLabel: 'Gần hơn',
      comparable: Boolean(origin),
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «!origin && data.distanceKm == null», «Number.isFinite(data.distanceKm) && data.distanceKm >= 0».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «formatDistance».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        if (!origin && data.distanceKm == null) {
          return { text: 'Không áp dụng', subtext: 'Chưa chọn địa điểm tham chiếu', status: 'NA', numeric: null, compareKey: 'NA' };
        }
        if (Number.isFinite(data.distanceKm) && data.distanceKm >= 0) {
          return {
            text: formatDistance(data.distanceKm),
            subtext: 'Đường chim bay',
            status: 'VALUE',
            numeric: data.distanceKm,
            compareKey: data.distanceKm,
          };
        }
        return { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null };
      },
    }),
    makeRow({
      key: 'nearby',
      label: 'Tiện ích / địa điểm lân cận',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «data.nearby».
       * Nhận «data» từ bên gọi.
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        data.nearby
          ? { text: data.nearby, status: 'VALUE', numeric: null, compareKey: data.nearby }
          : { text: unknown, status: 'UNKNOWN', numeric: null, compareKey: null },
    }),
  ];

  // 4. Nội thất và tiện ích
  const amenityLabels = new Map([...ROOM_AMENITIES, ...AMENITIES]);
  amenityLabels.set('airConditioner', 'Điều hòa');
  amenityLabels.set('washingMachine', 'Máy giặt');
  const declaredExtra = [
    ...new Set(ready.flatMap(col => [...(col.data.amenities || []), ...(col.data.propertyAmenities || [])])),
  ].filter(key => !SECURITY_KEY_SET.has(key) && !RULE_RELATED_AMENITY_SET.has(key));
  const interiorKeys = [...new Set([...CORE_INTERIOR_AMENITY_KEYS, ...declaredExtra])];

  const amenityRows = interiorKeys.map(key =>
    makeRow({
      key: `amenity-${key}`,
      label: amenityLabels.get(key) || key,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «has».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «allAmenitiesSet», «set.has».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const set = allAmenitiesSet(data);
        const has = set.has(key) || (key === 'washingMachine' && set.has('laundry'));
        return has
          ? { text: 'Có', status: 'YES', numeric: null, compareKey: 'YES' }
          : { text: 'Chưa cập nhật', status: 'UNCONFIRMED', numeric: null, compareKey: null };
      },
    })
  );

  // 5. An ninh và an toàn
  const securityRows = SECURITY_AMENITY_KEYS.map(([key, label]) =>
    makeRow({
      key: `security-${key}`,
      label,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «has».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «allAmenitiesSet», «set.has».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const set = allAmenitiesSet(data);
        const has = set.has(key);
        return has
          ? { text: 'Có', status: 'YES', numeric: null, compareKey: 'YES' }
          : { text: 'Chưa cập nhật', status: 'UNCONFIRMED', numeric: null, compareKey: null };
      },
    })
  );

  // 6. Quy định sinh hoạt
  const ruleRows = [
    makeRow({
      key: 'rule-hours',
      label: 'Giờ giấc',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «set.has('flexibleHours') && quiet», «set.has('flexibleHours')», «quiet».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «allAmenitiesSet», «find», «set.has», «formatRuleLabel».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const set = allAmenitiesSet(data);
        const quiet = (data.selectedRules || []).find(isQuietHoursKey);
        if (set.has('flexibleHours') && quiet) {
          return { text: `Giờ giấc tự do · ${formatRuleLabel(quiet)}`, status: 'VALUE', numeric: null, compareKey: `flex:${quiet}` };
        }
        if (set.has('flexibleHours')) {
          return { text: 'Giờ giấc tự do 24/7', status: 'VALUE', numeric: null, compareKey: 'flexibleHours' };
        }
        if (quiet) {
          return { text: formatRuleLabel(quiet), status: 'VALUE', numeric: null, compareKey: quiet };
        }
        return { text: unknown, status: 'UNCONFIRMED', numeric: null, compareKey: null };
      },
    }),
    makeRow({
      key: 'rule-pets',
      label: 'Thú cưng',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «(data.selectedRules || []).includes('pets')».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «includes».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        (data.selectedRules || []).includes('pets')
          ? { text: 'Cho phép nuôi thú cưng', status: 'YES', numeric: null, compareKey: 'pets' }
          : { text: 'Chưa cập nhật', status: 'UNCONFIRMED', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'rule-guests',
      label: 'Khách đến chơi / lưu trú',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «(data.selectedRules || []).includes('guestRegistration')».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «includes».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data =>
        (data.selectedRules || []).includes('guestRegistration')
          ? { text: 'Đăng ký khách đến thăm / lưu trú', status: 'VALUE', numeric: null, compareKey: 'guestRegistration' }
          : { text: 'Chưa cập nhật', status: 'UNCONFIRMED', numeric: null, compareKey: null },
    }),
    makeRow({
      key: 'rule-cooking',
      label: 'Quy định nấu ăn & an toàn bếp',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «hasKitchen && noUnsafe», «noUnsafe», «hasKitchen».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «has», «allAmenitiesSet», «includes».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const hasKitchen = allAmenitiesSet(data).has('kitchen') || allAmenitiesSet(data).has('inductionCooker');
        const noUnsafe = (data.selectedRules || []).includes('noUnsafeStoves');
        if (hasKitchen && noUnsafe) {
          return { text: 'Có khu bếp · Nghiêm cấm bếp than/ga mini', status: 'VALUE', numeric: null, compareKey: 'kitchen:noUnsafe' };
        }
        if (noUnsafe) {
          return { text: 'Nghiêm cấm bếp than/ga mini', status: 'VALUE', numeric: null, compareKey: 'noUnsafe' };
        }
        if (hasKitchen) {
          return { text: 'Có kệ bếp nấu ăn riêng', status: 'VALUE', numeric: null, compareKey: 'kitchen' };
        }
        return { text: 'Chưa cập nhật', status: 'UNCONFIRMED', numeric: null, compareKey: null };
      },
    }),
    makeRow({
      key: 'rule-other',
      label: 'Quy định khác',
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «others.length».
       * Nhận «data» từ bên gọi.
       * Điểm gọi chính gồm «filter», «map», «isQuietHoursKey», «covered.has», «data.rules.trim», «others.join».
       * Điểm gọi trong mã gồm «makeRow».
       */
      extract: data => {
        const covered = new Set(['pets', 'guestRegistration', 'noUnsafeStoves']);
        const others = [
          ...(data.selectedRules || [])
            .filter(item => !isQuietHoursKey(item) && !covered.has(item))
            .map(formatRuleLabel),
          data.rules?.trim(),
        ].filter(Boolean);
        return others.length
          ? { text: others.join('\n'), status: 'VALUE', numeric: null, compareKey: others.join('|') }
          : { text: unknown, status: 'UNCONFIRMED', numeric: null, compareKey: null };
      },
    }),
  ];

  return [
    { id: 'costs', title: 'Chi phí thuê phòng', defaultOpen: true, rows: costRows },
    { id: 'roomInfo', title: 'Thông tin phòng', defaultOpen: true, rows: roomInfoRows },
    { id: 'location', title: 'Vị trí và khoảng cách', defaultOpen: false, rows: locationRows },
    { id: 'amenities', title: 'Nội thất và tiện ích', defaultOpen: false, rows: amenityRows },
    { id: 'security', title: 'An ninh và an toàn', defaultOpen: false, rows: securityRows },
    { id: 'rules', title: 'Quy định sinh hoạt', defaultOpen: false, rows: ruleRows },
  ];
}
