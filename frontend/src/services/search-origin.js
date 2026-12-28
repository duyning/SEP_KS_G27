import { AVAILABILITY_FRESHNESS_DAYS } from './availability.js';
import { roomCoordinates } from './map-location.js';

export const FPT_ORIGIN = { originLat: 21.01354, originLng: 105.52522 };
export const MAX_RADIUS_KM = 50;
export const CAMPUS_RADIUS_KM = 2;
export const DEFAULT_LOCATION_RADIUS_KM = CAMPUS_RADIUS_KM;
export const RADIUS_PRESETS = [1, 2, 3, 5, 10];

export const LOCATION_SOURCES = Object.freeze({
  PREDEFINED_PLACE: 'PREDEFINED_PLACE',
  CURRENT_LOCATION: 'CURRENT_LOCATION',
  MAP_PIN: 'MAP_PIN',
  SEARCHED_PLACE: 'SEARCHED_PLACE',
});

export const SEARCH_CAMPUSES = [
  {
    // FPT Hà Nội, https://daihoc.fpt.edu.vn/HN/
    id: 'fpt',
    name: 'Đại học FPT',
    shortName: 'Đại học FPT',
    mapLabel: 'FPT',
    site: 'Campus Hà Nội · Km29 Đại lộ Thăng Long',
    origin: FPT_ORIGIN,
    aliases: ['fpt', 'fptu', 'dh fpt', 'dai hoc fpt', 'fpt hoa lac'],
  },
  {
    // HT2A inside the HT1–HT2 teaching complex, https://www.openstreetmap.org/way/1078183543
    id: 'vnu',
    name: 'Đại học Quốc gia Hà Nội',
    shortName: 'ĐH Quốc gia HN',
    mapLabel: 'ĐHQG',
    site: 'Khu giảng đường HT1–HT2 · Khu đô thị ĐHQGHN',
    origin: { originLat: 20.99962, originLng: 105.50743 },
    aliases: ['vnu', 'dhqg', 'dhqghn', 'dai hoc quoc gia', 'quoc gia ha noi'],
  },
  {
    // Pin linked by the Academy of Finance's CQ64 handbook, https://maps.app.goo.gl/9ixBM3uYqqapUhrKA
    id: 'aof',
    name: 'Học viện Tài chính',
    shortName: 'HV Tài chính',
    mapLabel: 'HVTC',
    site: 'Cơ sở Hòa Lạc · Đường Thạch Sanh (N18)',
    origin: { originLat: 21.0212183, originLng: 105.5273398 },
    aliases: ['aof', 'hvtc', 'hoc vien tai chinh', 'tai chinh'],
  },
  {
    // HOU admissions locates the faculty at NIC, https://tuyensinh.hou.edu.vn/tuvan/home
    // The anchor is the NIC venue pin from the VIIE venue map, https://plus.codes/7PH72G5J+XG
    id: 'hou',
    name: 'Đại học Mở Hà Nội',
    shortName: 'ĐH Mở Hà Nội',
    mapLabel: 'ĐH Mở',
    site: 'Khoa Điện – Điện tử · Tòa A, NIC Hòa Lạc',
    origin: { originLat: 21.0099375, originLng: 105.5313125 },
    aliases: ['hou', 'dh mo', 'dai hoc mo', 'nic hoa lac'],
  },
];

export const PREDEFINED_LOCATIONS = [
  ...SEARCH_CAMPUSES.map(campus => ({
    ...campus,
    kind: 'campus',
    originLat: campus.origin.originLat,
    originLng: campus.origin.originLng,
  })),
  {
    id: 'cnc',
    name: 'Khu Công nghệ cao Hòa Lạc',
    shortName: 'Khu CNC Hòa Lạc',
    mapLabel: 'Khu CNC',
    site: 'Khu Công nghệ cao Hòa Lạc · Đại lộ Thăng Long',
    kind: 'landmark',
    origin: { originLat: 21.00125, originLng: 105.53482 },
    originLat: 21.00125,
    originLng: 105.53482,
    aliases: ['cnc', 'khu cnc', 'khu cong nghe cao', 'cong nghe cao hoa lac', 'hi-tech'],
  },
  {
    id: 'tanxa',
    name: 'Ngã ba Tân Xã',
    shortName: 'Ngã ba Tân Xã',
    mapLabel: 'Tân Xã',
    site: 'Ngã ba Tân Xã · Thạch Thất',
    kind: 'landmark',
    origin: { originLat: 21.02114, originLng: 105.53371 },
    originLat: 21.02114,
    originLng: 105.53371,
    aliases: ['tan xa', 'nga ba tan xa', 'cho tan xa'],
  },
];

const normalizeSearchText = value =>
  String(value ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .trim();

export function searchCampusForOrigin(origin) {
  return SEARCH_CAMPUSES.find(campus =>
    campus.origin.originLat === origin?.originLat && campus.origin.originLng === origin?.originLng);
}

export function predefinedLocationForOrigin(origin) {
  if (!origin) return null;
  const exact = PREDEFINED_LOCATIONS.find(
    place => place.origin.originLat === origin.originLat && place.origin.originLng === origin.originLng
  );
  if (exact) return exact;
  return PREDEFINED_LOCATIONS.find(
    place =>
      Math.abs(place.origin.originLat - origin.originLat) < 0.00015
      && Math.abs(place.origin.originLng - origin.originLng) < 0.00015
  ) || null;
}

export function matchPredefinedLocations(rawQuery) {
  const query = normalizeSearchText(rawQuery);
  if (!query) return PREDEFINED_LOCATIONS;
  return PREDEFINED_LOCATIONS.filter(place => {
    const haystack = [place.name, place.shortName, place.site, ...(place.aliases || [])]
      .map(normalizeSearchText)
      .join(' ');
    return haystack.includes(query);
  });
}

export function parseSearchOrigin(latitude, longitude) {
  const number = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[-+]?\d+)?$/i;
  if (![latitude, longitude].every(value => value != null && number.test(String(value).trim()))) return null;
  const point = roomCoordinates({ latitude: Number(latitude), longitude: Number(longitude) });
  return point ? { originLat: point[0], originLng: point[1] } : null;
}

export function parseCoordinatePair(raw) {
  const match = String(raw ?? '').trim().match(/^([-+]?(?:\d+(?:\.\d*)?|\.\d+))\s*,\s*([-+]?(?:\d+(?:\.\d*)?|\.\d+))$/);
  if (!match) return null;
  return parseSearchOrigin(match[1], match[2]);
}

export const readSearchOrigin = params => parseSearchOrigin(params.get('originLat'), params.get('originLng'));

export function parseRadiusKm(rawValue) {
  if (rawValue == null || String(rawValue).trim() === '') {
    return { valid: true, value: null, error: '' };
  }
  const normalized = String(rawValue).trim().replace(',', '.');
  if (!/^[-+]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(normalized)) {
    return { valid: false, value: null, error: 'Vui lòng nhập bán kính là số hợp lệ (ví dụ: 1.5 hoặc 4).' };
  }
  const km = Number(normalized);
  if (!Number.isFinite(km) || km <= 0) {
    return { valid: false, value: null, error: 'Bán kính phải lớn hơn 0 km.' };
  }
  if (km > MAX_RADIUS_KM) {
    return { valid: false, value: null, error: `Bán kính không được vượt quá ${MAX_RADIUS_KM} km.` };
  }
  return { valid: true, value: Math.round(km * 100) / 100, error: '' };
}

export function nextSuggestedRadii(currentRadiusKm) {
  if (!Number.isFinite(currentRadiusKm) || currentRadiusKm <= 0) return [];
  const larger = [2, 3, 5, 10, 20].filter(km => km > currentRadiusKm).slice(0, 2);
  return [...larger, null];
}

export function defaultLabelForLocationSource(source) {
  switch (source) {
    case LOCATION_SOURCES.CURRENT_LOCATION:
      return 'Vị trí hiện tại';
    case LOCATION_SOURCES.MAP_PIN:
      return 'Vị trí đã chọn trên bản đồ';
    case LOCATION_SOURCES.SEARCHED_PLACE:
      return 'Địa điểm đã tìm';
    default:
      return 'Vị trí đã chọn';
  }
}

export function describeSelectedLocation(selectedLocation, radiusKm) {
  if (!selectedLocation) return '';
  const name = selectedLocation.label || defaultLabelForLocationSource(selectedLocation.source);
  if (Number.isFinite(radiusKm) && radiusKm > 0) {
    return `${name} · Trong bán kính ${formatRadiusValue(radiusKm)}`;
  }
  return `${name} · Không giới hạn bán kính`;
}

export function resolveGeolocationError(err, { supported = true, isSecureContext = true } = {}) {
  if (!supported) {
    return 'Trình duyệt hoặc thiết bị của bạn không hỗ trợ định vị. Hãy chọn địa điểm nhanh hoặc ghim trên bản đồ.';
  }
  if (isSecureContext === false) {
    return 'Trình duyệt chỉ cho phép lấy vị trí hiện tại trên kết nối HTTPS an toàn. Hãy chọn địa điểm nhanh hoặc chọn trên bản đồ.';
  }
  switch (err?.code) {
    case 1:
      return 'Bạn đã từ chối quyền truy cập vị trí. Hãy cấp quyền trong trình duyệt hoặc chọn địa điểm nhanh / ghim trên bản đồ.';
    case 2:
      return 'Không thể xác định vị trí hiện tại từ thiết bị. Bạn vẫn có thể chọn địa điểm nhanh hoặc ghim trên bản đồ.';
    case 3:
      return 'Hết thời gian chờ khi lấy vị trí hiện tại. Vui lòng thử lại hoặc chọn địa điểm nhanh.';
    default:
      return 'Không thể lấy vị trí hiện tại lúc này. Hãy thử lại hoặc chọn địa điểm nhanh / ghim trên bản đồ.';
  }
}

// Gắn điểm gốc vào liên kết để đi từ tìm kiếm qua yêu thích, so sánh và chi tiết mà vẫn tính cùng khoảng cách.
export function withSearchOrigin(url, origin) {
  if (!origin) return url;
  const [path, hash] = url.split('#');
  const [pathname, query] = path.split('?');
  const params = new URLSearchParams(query);
  params.set('originLat', origin.originLat);
  params.set('originLng', origin.originLng);
  return `${pathname}?${params}${hash ? '#' + hash : ''}`;
}

const distanceFormat = new Intl.NumberFormat('vi-VN', { maximumFractionDigits: 2 });
export const formatDistance = value => Number.isFinite(value) && value >= 0
  ? `${distanceFormat.format(value)} km` : 'Chưa có dữ liệu';
export const formatRadiusValue = value => Number.isFinite(value) && value > 0
  ? `${distanceFormat.format(value)} km` : 'Không giới hạn';
export const availabilityWarning = `Tình trạng phòng đã quá ${AVAILABILITY_FRESHNESS_DAYS} ngày chưa được xác nhận lại.`;
