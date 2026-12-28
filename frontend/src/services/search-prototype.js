/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác tìm kiếm cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «search-origin.js».
 * Được tham chiếu từ «AccommodationRecommendations.jsx», «SearchFilterDrawer.jsx», «SearchPage.jsx», «map-clustering.test.js», «search-origin.test.js», «search-prototype.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «option», «readSearchFilters», «updateSearchFilters», «buildSelectedLocationFromFilters», «countActiveAdvancedFilters», «countActiveDrawerExtras».
 * search-prototype.js · F00615 · docs/modules/M04.md.
 */
import {
  LOCATION_SOURCES,
  MAX_RADIUS_KM,
  PREDEFINED_LOCATIONS,
  defaultLabelForLocationSource,
  predefinedLocationForOrigin,
  readSearchOrigin,
} from './search-origin.js';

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

export const PRICE_BOUNDS = Object.freeze({
  all: { minPrice: null, maxPrice: null },
  'under-15': { minPrice: null, maxPrice: 1_500_000 },
  '15-25': { minPrice: 1_500_000, maxPrice: 2_500_000 },
  '25-35': { minPrice: 2_500_000, maxPrice: 3_500_000 },
  'above-35': { minPrice: 3_500_000, maxPrice: null },
});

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

export const DEFAULT_SEARCH_SORT = 'newest';
export const searchSorts = [
  [DEFAULT_SEARCH_SORT, 'Mới nhất'],
  ['recommended', 'Phù hợp nhất'],
  ['price-asc', 'Giá thấp đến cao'],
  ['price-desc', 'Giá cao đến thấp'],
  ['rating-desc', 'Đánh giá cao nhất'],
  ['area-desc', 'Diện tích lớn nhất'],
];

export const HOA_LAC_LANDMARKS = PREDEFINED_LOCATIONS.map(place => ({
  id: place.id,
  label: place.name,
  originLat: place.origin.originLat,
  originLng: place.origin.originLng,
}));

const URL_LOCATION_SOURCES = new Set([
  LOCATION_SOURCES.PREDEFINED_PLACE,
  LOCATION_SOURCES.MAP_PIN,
  LOCATION_SOURCES.SEARCHED_PLACE,
]);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «values.some(([key]) => key === value)».
 * Nhận «values», «value», «fallback» từ bên gọi.
 * Điểm gọi chính gồm «values.some».
 * Điểm gọi trong mã gồm «readSearchFilters».
 * H03385 được tham chiếu từ readSearchFilters.
 */
const option = (values, value, fallback) => (values.some(([key]) => key === value) ? value : fallback);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «origin && requestedSort === 'nearest'», «origin», «matchedPredefined».
 * Nhận «params» từ bên gọi.
 * Điểm gọi chính gồm «Number», «params.get», «readSearchOrigin», «option», «predefinedLocationForOrigin», «URL_LOCATION_SOURCES.has».
 * H03386 được tham chiếu từ SearchPage, reset.
 */
export function readSearchFilters(params) {
  const raw = Number(params.get('page') || 1);
  const origin = readSearchOrigin(params);
  const radius = Number(params.get('radiusKm'));
  const requestedSort = params.get('sort');
  const sort = origin && requestedSort === 'nearest' ? 'nearest' : option(searchSorts, requestedSort, DEFAULT_SEARCH_SORT);
  const price = option(searchPrices, params.get('price'), 'all');
  const location = option(searchLocations, params.get('location'), 'all');
  const type = option(searchTypes, params.get('type'), 'all');
  const matchedPredefined = predefinedLocationForOrigin(origin);
  const rawSource = params.get('locationSource');
  const locationSource = origin
    ? matchedPredefined
      ? LOCATION_SOURCES.PREDEFINED_PLACE
      : URL_LOCATION_SOURCES.has(rawSource)
        ? rawSource
        : LOCATION_SOURCES.MAP_PIN
    : null;
  const rawOriginName = (params.get('originName') || '').trim().slice(0, 120);
  const originName = origin
    ? matchedPredefined
      ? matchedPredefined.name
      : rawOriginName || defaultLabelForLocationSource(locationSource)
    : '';
  const radiusKm = origin && Number.isFinite(radius) && radius > 0 && radius <= MAX_RADIUS_KM ? radius : undefined;
  const bounds = PRICE_BOUNDS[price] || PRICE_BOUNDS.all;

  return {
    page: Number.isSafeInteger(raw) && raw > 0 ? raw : 1,
    q: (params.get('q') || params.get('keyword') || '').slice(0, 200),
    location,
    price,
    minPrice: bounds.minPrice,
    maxPrice: bounds.maxPrice,
    type,
    sort,
    amenities: [...new Set((params.get('amenities') || '').split(',').filter(key => searchAmenities.some(([id]) => key === id)))],
    availableOnly: params.get('availableOnly') === 'true',
    verifiedOnly: true,
    ...origin,
    ...(radiusKm !== undefined ? { radiusKm } : {}),
    ...(origin ? { locationSource, originName } : {}),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!next.has('q') && params.has('keyword')», «Array.isArray(value)», «!text || (key !== 'q' && (text === 'all' || text === 'false')) || (key === 'page' && text === '1')».
 * Nhận «params», «updates» từ bên gọi.
 * Điểm gọi chính gồm «next.delete», «next.has», «params.has», «next.set», «params.get», «value.join».
 * H03387 được tham chiếu từ SearchPage, change.
 */
export function updateSearchFilters(params, updates) {
  const next = new URLSearchParams(params);
  next.delete('keyword');
  if (!next.has('q') && params.has('keyword')) next.set('q', params.get('keyword'));
  for (const [key, value] of Object.entries(updates)) {
    const text = Array.isArray(value) ? value.join(',') : String(value ?? '');
    if (!text || (key !== 'q' && (text === 'all' || text === 'false')) || (key === 'page' && text === '1')) next.delete(key);
    else next.set(key, text);
  }
  if (Object.keys(updates).some(key => key !== 'page')) next.delete('page');
  return next;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «ephemeralGps && Number.isFinite(ephemeralGps.originLat) && Number.isFinite(ephemeralGps.originLng)», «!Number.isFinite(filters.originLat) || !Number.isFinite(filters.originLng)», «predefined».
 * Nhận «filters», «ephemeralGps = null» từ bên gọi.
 * Điểm gọi chính gồm «defaultLabelForLocationSource», «predefinedLocationForOrigin».
 * H03388 được tham chiếu từ SearchPage.
 */
export function buildSelectedLocationFromFilters(filters, ephemeralGps = null) {
  if (ephemeralGps && Number.isFinite(ephemeralGps.originLat) && Number.isFinite(ephemeralGps.originLng)) {
    return {
      id: null,
      label: ephemeralGps.label || defaultLabelForLocationSource(LOCATION_SOURCES.CURRENT_LOCATION),
      address: ephemeralGps.address || null,
      originLat: ephemeralGps.originLat,
      originLng: ephemeralGps.originLng,
      latitude: ephemeralGps.originLat,
      longitude: ephemeralGps.originLng,
      source: LOCATION_SOURCES.CURRENT_LOCATION,
    };
  }
  if (!Number.isFinite(filters.originLat) || !Number.isFinite(filters.originLng)) return null;
  const predefined = predefinedLocationForOrigin(filters);
  const source = predefined
    ? LOCATION_SOURCES.PREDEFINED_PLACE
    : filters.locationSource || LOCATION_SOURCES.MAP_PIN;
  return {
    id: predefined?.id ?? null,
    label: predefined?.name || filters.originName || defaultLabelForLocationSource(source),
    address: predefined?.site || (source === LOCATION_SOURCES.SEARCHED_PLACE ? filters.originName : null),
    originLat: filters.originLat,
    originLng: filters.originLng,
    latitude: filters.originLat,
    longitude: filters.originLng,
    source,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filters.availableOnly», «filters.location !== 'all'», «filters.price !== 'all'».
 * Nhận «filters», «origin» từ bên gọi.
 * H03389 được tham chiếu từ SearchFilterDrawer.
 */
export function countActiveAdvancedFilters(filters, origin) {
  let count = filters.amenities.length;
  if (filters.availableOnly) count += 1;
  if (filters.location !== 'all') count += 1;
  if (filters.price !== 'all') count += 1;
  if (filters.type !== 'all') count += 1;
  if (origin) count += 1;
  return count;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «filters.availableOnly».
 * Nhận «filters» từ bên gọi.
 * H03390 được tham chiếu từ SearchPage.
 */
export function countActiveDrawerExtras(filters) {
  return filters.amenities.length + (filters.availableOnly ? 1 : 0);
}
