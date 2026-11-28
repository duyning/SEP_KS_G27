import { MAX_RADIUS_KM, readSearchOrigin, FPT_ORIGIN } from './search-origin.js';

export const searchLocations = [
  ['all', 'Tất cả khu vực'],
  ['tan-xa', 'Tân Xã (Gần ĐH FPT)'],
  ['thach-hoa', 'Thạch Hòa (Gần chợ & bus)'],
  ['binh-yen', 'Bình Yên (Yên tĩnh)'],
  ['cnc', 'Gần Khu Công nghệ cao'],
];

export const searchPrices = [
  ['all', 'Tất cả mức giá'],
  ['under-15', 'Dưới 1.5 triệu / tháng'],
  ['15-25', '1.5 - 2.5 triệu / tháng'],
  ['25-35', '2.5 - 3.5 triệu / tháng'],
  ['above-35', 'Trên 3.5 triệu / tháng'],
];

export const searchTypes = [
  ['all', 'Tất cả loại phòng'],
  ['khep-kin', 'Phòng khép kín'],
  ['gac-lung', 'Có gác lửng'],
  ['chung-cu-mini', 'Chung cư mini (Studio)'],
];

export const searchAmenities = [
  ['airConditioner', 'Điều hòa'],
  ['waterHeater', 'Bình nóng lạnh'],
  ['washingMachine', 'Máy giặt (Riêng/Chung)'],
  ['balcony', 'Ban công thoáng mát'],
  ['elevator', 'Thang máy thẻ từ'],
  ['refrigerator', 'Tủ lạnh có sẵn'],
  ['fingerprint', 'Khóa cửa vân tay / Thẻ từ'],
  ['camera', 'Camera an ninh 24/7'],
  ['flexibleHours', 'Giờ giấc tự do 24/24'],
  ['fireSafety', 'PCCC đạt chuẩn nghiệm thu'],
  ['separateOwner', 'Không chung chủ'],
  ['kitchen', 'Kệ bếp nấu ăn riêng'],
];

export const ROOM_EQUIPMENT_KEYS = ['airConditioner', 'waterHeater', 'washingMachine', 'balcony', 'refrigerator', 'kitchen'];
export const BUILDING_SECURITY_KEYS = ['elevator', 'fingerprint', 'camera', 'flexibleHours', 'fireSafety', 'separateOwner'];

export const searchSorts = [
  ['recommended', 'Phù hợp nhất'],
  ['price-asc', 'Giá thấp đến cao'],
  ['price-desc', 'Giá cao đến thấp'],
  ['newest', 'Mới nhất'],
  ['rating-desc', 'Đánh giá cao nhất'],
  ['area-desc', 'Diện tích lớn nhất'],
];

export const HOA_LAC_LANDMARKS = [
  { id: 'fpt', label: 'ĐH FPT Hòa Lạc', originLat: FPT_ORIGIN.originLat, originLng: FPT_ORIGIN.originLng },
  { id: 'vnu', label: 'ĐH Quốc Gia Hà Nội (Hòa Lạc)', originLat: 21.00678, originLng: 105.51234 },
  { id: 'cnc', label: 'Khu Công nghệ cao Hòa Lạc', originLat: 21.00125, originLng: 105.53482 },
  { id: 'tanxa', label: 'Ngã ba Tân Xã', originLat: 21.02114, originLng: 105.53371 },
];

const option = (values, value, fallback) => (values.some(([key]) => key === value) ? value : fallback);

export function readSearchFilters(params) {
  const raw = Number(params.get('page') || 1);
  const origin = readSearchOrigin(params);
  const radius = Number(params.get('radiusKm'));
  const requestedSort = params.get('sort');
  const sort = origin && requestedSort === 'nearest' ? 'nearest' : option(searchSorts, requestedSort, 'recommended');
  return {
    page: Number.isSafeInteger(raw) && raw > 0 ? raw : 1,
    q: (params.get('q') || params.get('keyword') || '').slice(0, 200),
    location: option(searchLocations, params.get('location'), 'all'),
    price: option(searchPrices, params.get('price'), 'all'),
    type: option(searchTypes, params.get('type'), 'all'),
    sort,
    amenities: [...new Set((params.get('amenities') || '').split(',').filter(key => searchAmenities.some(([id]) => key === id)))],
    availableOnly: params.get('availableOnly') === 'true',
    ...origin,
    ...(origin && radius > 0 && radius <= MAX_RADIUS_KM ? { radiusKm: radius } : {}),
  };
}

export function updateSearchFilters(params, updates) {
  const next = new URLSearchParams(params);
  next.delete('keyword');
  if (!next.has('q') && params.has('keyword')) next.set('q', params.get('keyword'));
  for (const [key, value] of Object.entries(updates)) {
    const text = Array.isArray(value) ? value.join(',') : String(value ?? '');
    if (!text || text === 'all' || text === 'false' || (key === 'page' && text === '1')) next.delete(key);
    else next.set(key, text);
  }
  if (Object.keys(updates).some(key => key !== 'page')) next.delete('page');
  return next;
}

export function isFptOneKmActive(origin, radiusKm) {
  if (!origin) return false;
  return (
    Math.abs(origin.originLat - FPT_ORIGIN.originLat) < 0.0002
    && Math.abs(origin.originLng - FPT_ORIGIN.originLng) < 0.0002
    && Number(radiusKm) === 1
  );
}

export function countActiveAdvancedFilters(filters, origin) {
  let count = filters.amenities.length;
  if (filters.availableOnly) count += 1;
  if (filters.location !== 'all') count += 1;
  if (filters.price !== 'all') count += 1;
  if (filters.type !== 'all') count += 1;
  if (origin) count += 1;
  return count;
}

export function countActiveDrawerExtras(filters) {
  return filters.amenities.length + (filters.availableOnly ? 1 : 0);
}
