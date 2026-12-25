/*
 * Cấu hình dữ liệu 9 địa điểm tiện ích cố định tại khu vực Hòa Lạc (NestHub Map)
 * và các tiện ích GIS: phân loại category, hợp nhất POI cố định + POI động (OSM),
 * khử trùng lặp thông minh (không gộp nhầm 2 cửa hàng khác nhau nằm gần nhau),
 * tính khoảng cách đường thẳng (Haversine) và tạo URL Google Maps / Chỉ đường.
 *
 * Nguồn tọa độ thực tế chuẩn WGS84 [latitude, longitude] cho Leaflet:
 *   --- Đợt 1 (3 địa điểm cố định giữ nguyên) ---
 *   1. Siêu thị Big Trend           : (21.0090919, 105.517973)   — supermarket (#059669)
 *   2. Trạm xăng dầu Petrolimex     : (21.011602,  105.5184466)  — fuel        (#2563EB)
 *   3. Nhà hàng Gà Ri Phú Bình 2    : (21.0042827, 105.5193727)  — restaurant  (#EA580C)
 *
 *   --- Đợt 2 (6 địa điểm cố định mới bổ sung) ---
 *   4. Mây Lang Thang Cafe          : (21.0008138, 105.520821)   — cafe        (#92400E)
 *   5. KoKi ChicKen                 : (21.0146861, 105.5190971)  — restaurant  (#EA580C)
 *   6. Nhà hàng 379 Minh Nga 1      : (21.0207577, 105.5201907)  — restaurant  (#EA580C)
 *   7. Ohio BBQ Hòa Lạc             : (21.0237685, 105.5200895)  — restaurant  (#EA580C)
 *   8. Siêu thị T-Mart              : (21.0252486, 105.5197357)  — supermarket (#059669)
 *   9. Chợ Hòa Lạc                  : (21.0270926, 105.5187454)  — market      (#7C3AED)
 */

export const HOA_LAC_FIXED_POIS = Object.freeze([
  // --- 3 địa điểm cố định đã bổ sung trước đó (giữ nguyên) ---
  {
    id: 'poi-big-trend',
    name: 'Siêu thị Big Trend',
    category: 'supermarket',
    categoryLabel: 'Siêu thị',
    latitude: 21.0090919,
    longitude: 105.517973,
    icon: 'shopping-cart',
    color: '#059669',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0090919,105.517973',
    fixed: true,
  },
  {
    id: 'poi-petrolimex',
    name: 'Trạm xăng dầu Petrolimex',
    category: 'fuel',
    categoryLabel: 'Trạm xăng',
    latitude: 21.011602,
    longitude: 105.5184466,
    icon: 'fuel',
    color: '#2563EB',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.011602,105.5184466',
    fixed: true,
  },
  {
    id: 'poi-ga-ri-phu-binh-2',
    name: 'Nhà hàng Gà Ri Phú Bình 2',
    category: 'restaurant',
    categoryLabel: 'Ăn uống',
    latitude: 21.0042827,
    longitude: 105.5193727,
    icon: 'utensils',
    color: '#EA580C',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0042827,105.5193727',
    fixed: true,
  },

  // --- 6 địa điểm tiện ích cố định mới bổ sung tại khu vực Hòa Lạc ---
  {
    id: 'poi-may-lang-thang-cafe',
    name: 'Mây Lang Thang Cafe',
    category: 'cafe',
    categoryLabel: 'Quán cà phê',
    latitude: 21.0008138,
    longitude: 105.520821,
    icon: 'coffee',
    color: '#92400E',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0008138,105.520821',
    fixed: true,
  },
  {
    id: 'poi-koki-chicken',
    name: 'KoKi ChicKen',
    category: 'restaurant',
    categoryLabel: 'Ăn uống',
    latitude: 21.0146861,
    longitude: 105.5190971,
    icon: 'utensils',
    color: '#EA580C',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0146861,105.5190971',
    fixed: true,
  },
  {
    id: 'poi-nha-hang-379-minh-nga-1',
    name: 'Nhà hàng 379 Minh Nga 1',
    category: 'restaurant',
    categoryLabel: 'Nhà hàng',
    latitude: 21.0207577,
    longitude: 105.5201907,
    icon: 'utensils',
    color: '#EA580C',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0207577,105.5201907',
    fixed: true,
  },
  {
    id: 'poi-ohio-bbq-hoa-lac',
    name: 'Ohio BBQ Hòa Lạc',
    category: 'restaurant',
    categoryLabel: 'Nhà hàng',
    latitude: 21.0237685,
    longitude: 105.5200895,
    icon: 'utensils',
    color: '#EA580C',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0237685,105.5200895',
    fixed: true,
  },
  {
    id: 'poi-t-mart',
    name: 'Siêu thị T-Mart',
    category: 'supermarket',
    categoryLabel: 'Siêu thị',
    latitude: 21.0252486,
    longitude: 105.5197357,
    icon: 'shopping-cart',
    color: '#059669',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0252486,105.5197357',
    fixed: true,
  },
  {
    id: 'poi-cho-hoa-lac',
    name: 'Chợ Hòa Lạc',
    category: 'market',
    categoryLabel: 'Chợ',
    latitude: 21.0270926,
    longitude: 105.5187454,
    icon: 'store',
    color: '#7C3AED',
    googleMapsUrl:
      'https://www.google.com/maps/search/?api=1&query=21.0270926,105.5187454',
    fixed: true,
  },
]);

/*
 * Danh mục nhóm tiện ích dùng cho bộ lọc trong nút "Tiện ích" trên bản đồ.
 * Phân tách rõ Siêu thị và Chợ, không tạo category trùng lặp.
 */
export const POI_FILTER_GROUPS = Object.freeze([
  {
    key: 'education',
    label: 'Trường học',
    color: '#2563EB',
    categories: ['school', 'university', 'college', 'library', 'driver_training'],
  },
  {
    key: 'transport',
    label: 'Trạm xe buýt',
    color: '#0891B2',
    categories: ['bus_stop'],
  },
  {
    key: 'food',
    label: 'Nhà hàng / Ăn uống',
    color: '#EA580C',
    categories: ['restaurant', 'fast_food', 'food_court'],
  },
  {
    key: 'cafe',
    label: 'Quán cà phê',
    color: '#92400E',
    categories: ['cafe'],
  },
  {
    key: 'supermarket',
    label: 'Siêu thị',
    color: '#059669',
    categories: ['supermarket', 'convenience', 'mall', 'bakery'],
  },
  {
    key: 'market',
    label: 'Chợ',
    color: '#7C3AED',
    categories: ['market', 'marketplace'],
  },
  {
    key: 'fuel',
    label: 'Trạm xăng',
    color: '#2563EB',
    categories: ['fuel'],
  },
  {
    key: 'health',
    label: 'Y tế & Nhà thuốc',
    color: '#DB2777',
    categories: ['pharmacy', 'hospital', 'clinic'],
  },
  {
    key: 'bank',
    label: 'Ngân hàng & ATM',
    color: '#475569',
    categories: ['bank', 'atm'],
  },
]);

export const DEFAULT_ENABLED_POI_GROUPS = Object.freeze(
  POI_FILTER_GROUPS.reduce((acc, group) => {
    acc[group.key] = true;
    return acc;
  }, {})
);

/* Nhãn hiển thị theo từng category chi tiết (bao gồm OSM & tiện ích cố định). */
export const POI_CATEGORY_LABELS = Object.freeze({
  supermarket: 'Siêu thị',
  market: 'Chợ',
  marketplace: 'Chợ',
  fuel: 'Trạm xăng',
  restaurant: 'Nhà hàng',
  fast_food: 'Ăn nhanh',
  food_court: 'Khu ẩm thực',
  cafe: 'Quán cà phê',
  library: 'Thư viện',
  driver_training: 'Đào tạo lái xe',
  school: 'Trường học',
  university: 'Đại học',
  college: 'Cao đẳng',
  pharmacy: 'Nhà thuốc',
  hospital: 'Bệnh viện',
  clinic: 'Phòng khám',
  convenience: 'Cửa hàng tiện lợi',
  mall: 'Trung tâm mua sắm',
  bakery: 'Tiệm bánh',
  bus_stop: 'Trạm xe buýt',
  bank: 'Ngân hàng',
  atm: 'ATM',
  gym: 'Phòng gym',
});

/**
 * Ánh xạ category chi tiết (supermarket, market, cafe, restaurant, fuel, bus_stop...) sang nhóm bộ lọc.
 */
export function resolvePoiFilterGroup(category) {
  const normalized = String(category || '').trim().toLowerCase();
  const matched = POI_FILTER_GROUPS.find(group =>
    group.categories.includes(normalized)
  );
  return matched ? matched.key : 'other';
}

/**
 * Chuẩn hóa tên địa điểm (bỏ dấu tiếng Việt, chữ thường, bỏ ký tự đặc biệt) để so khớp khử trùng lặp.
 */
export function normalizePoiName(name) {
  return String(name || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tính khoảng cách đường thẳng (đường chim bay) giữa 2 cặp tọa độ WGS84 bằng công thức Haversine (đơn vị: mét).
 * Không gọi API chỉ đường có tính phí.
 */
export function haversineDistanceMeters(lat1, lng1, lat2, lng2) {
  const values = [lat1, lng1, lat2, lng2].map(Number);
  if (values.some(v => !Number.isFinite(v))) return null;
  const [aLat, aLng, bLat, bLng] = values;
  const R = 6371000;
  const toRad = deg => (deg * Math.PI) / 180;
  const dLat = toRad(bLat - aLat);
  const dLng = toRad(bLng - aLng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h =
    sinLat * sinLat +
    Math.cos(toRad(aLat)) * Math.cos(toRad(bLat)) * sinLng * sinLng;
  return 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

/**
 * Định dạng khoảng cách đường thẳng:
 * - Dưới 1.000 m: hiển thị theo mét (làm tròn nguyên).
 * - Từ 1.000 m trở lên: hiển thị theo km (1 chữ số thập phân chuẩn tiếng Việt).
 */
export function formatStraightLineDistance(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters < 1000) {
    return `${Math.round(meters)} m`;
  }
  const km = (meters / 1000).toFixed(1).replace('.', ',');
  return `${km} km`;
}

/**
 * Tạo liên kết mở vị trí địa điểm trên Google Maps theo tọa độ chính xác (không cần Google Maps API Key).
 */
export function buildPoiGoogleMapsUrl(poi) {
  if (poi?.googleMapsUrl && /^https:\/\/www\.google\.com\/maps\//.test(poi.googleMapsUrl)) {
    return poi.googleMapsUrl;
  }
  const lat = Number(poi?.latitude);
  const lng = Number(poi?.longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
}

/**
 * Tạo liên kết Chỉ đường Google Maps:
 * - Nếu người dùng đang chọn nhà trọ có tọa độ hợp lệ: truyền origin=${propertyLat},${propertyLng}&destination=${lat},${lng}.
 * - Nếu chưa chọn nhà trọ: chỉ truyền destination=${lat},${lng} để Google Maps tự xử lý điểm xuất phát.
 */
export function buildPoiDirectionsUrl(latitude, longitude, originPoint = null) {
  const lat = Number(latitude);
  const lng = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  if (
    Array.isArray(originPoint) &&
    originPoint.length === 2 &&
    Number.isFinite(Number(originPoint[0])) &&
    Number.isFinite(Number(originPoint[1]))
  ) {
    return `https://www.google.com/maps/dir/?api=1&origin=${Number(originPoint[0])},${Number(originPoint[1])}&destination=${lat},${lng}`;
  }
  return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
}

/**
 * Kiểm tra xem 2 tên chuẩn hóa có chỉ cùng một địa điểm hay không (trùng khớp hoặc chứa tên cốt lõi của nhau).
 */
function arePoiNamesMatching(a, b) {
  if (!a || !b) return false;
  if (a === b) return true;
  const shorter = a.length <= b.length ? a : b;
  const longer = a.length <= b.length ? b : a;
  return shorter.length >= 6 && longer.includes(shorter);
}

/**
 * Hợp nhất danh sách POI cố định (9 địa điểm Hòa Lạc) với danh sách POI động từ API/OSM.
 * Quy tắc ưu tiên & khử trùng lặp:
 *   1. Đưa toàn bộ POI cố định vào trước để luôn ưu tiên tọa độ thực tế đã xác minh.
 *   2. Khi thêm từng POI động, kiểm tra trùng lặp theo tổ hợp ID, tên chuẩn hóa, category và khoảng cách:
 *      - Trùng ID địa điểm.
 *      - Trùng tên chuẩn hóa (hoặc chứa nhau) trong cùng nhóm tiện ích hoặc cách nhau <= 250 m.
 *      - Cùng category chi tiết và gần như trùng khít tọa độ (<= 10 m) — chống lặp node/way OSM.
 *      - KHÔNG chỉ dựa vào khoảng cách để gộp 2 cửa hàng có tên khác nhau nằm sát nhau (ví dụ dọc QL21).
 *   3. Chỉ tính straightLineMeters khi có tọa độ nhà trọ đang chọn (selectedRoomPoint); tuyệt đối không chế khoảng cách giả.
 */
export function mergeFixedAndDynamicPois(
  fixedPois = HOA_LAC_FIXED_POIS,
  dynamicPois = [],
  selectedRoomPoint = null
) {
  const merged = [];
  const seenIds = new Set();

  const normalizeEntry = (raw, isFixed) => {
    const lat = Number(raw?.latitude);
    const lng = Number(raw?.longitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
    if (Math.abs(lat) > 90 || Math.abs(lng) > 180) return null;

    const category = String(raw?.category || 'place').trim().toLowerCase();
    const filterGroup = resolvePoiFilterGroup(category);
    const id = String(raw?.id || `poi-${category}-${lat.toFixed(6)}-${lng.toFixed(6)}`);
    const fallbackLabel = POI_CATEGORY_LABELS[category] || 'Địa điểm tiện ích';
    const rawName = String(raw?.name || '').trim();
    const name = rawName || fallbackLabel;
    const normalizedName = normalizePoiName(name);
    const isGenericName =
      !rawName || normalizedName === normalizePoiName(fallbackLabel);
    const straightLineMeters =
      Array.isArray(selectedRoomPoint) && selectedRoomPoint.length === 2
        ? haversineDistanceMeters(selectedRoomPoint[0], selectedRoomPoint[1], lat, lng)
        : null;

    return {
      ...raw,
      id,
      name,
      normalizedName,
      isGenericName,
      category,
      categoryLabel: raw?.categoryLabel || fallbackLabel,
      filterGroup,
      latitude: lat,
      longitude: lng,
      fixed: Boolean(isFixed || raw?.fixed),
      straightLineMeters,
      googleMapsUrl: buildPoiGoogleMapsUrl({ ...raw, latitude: lat, longitude: lng }),
    };
  };

  // Bước 1: Thêm các địa điểm cố định trước (độ ưu tiên cao nhất)
  for (const raw of Array.isArray(fixedPois) ? fixedPois : []) {
    const entry = normalizeEntry(raw, true);
    if (!entry || seenIds.has(entry.id)) continue;
    seenIds.add(entry.id);
    merged.push(entry);
  }

  // Bước 2: Gộp POI động từ API/OSM và lọc trùng lặp theo ID + tên + category + khoảng cách
  for (const raw of Array.isArray(dynamicPois) ? dynamicPois : []) {
    const candidate = normalizeEntry(raw, false);
    if (!candidate || seenIds.has(candidate.id)) continue;

    const isDuplicate = merged.some(existing => {
      const dist = haversineDistanceMeters(
        existing.latitude,
        existing.longitude,
        candidate.latitude,
        candidate.longitude
      );
      const sameGroup = existing.filterGroup === candidate.filterGroup;
      const sameCategory = existing.category === candidate.category;
      const namesMatch = arePoiNamesMatching(
        existing.normalizedName,
        candidate.normalizedName
      );

      // 1. Trùng tên trong cùng nhóm tiện ích hoặc nằm gần nhau (<= 250 m)
      if (namesMatch && (sameGroup || (dist != null && dist <= 250))) {
        return true;
      }
      // 2. Bản ghi OSM không có tên riêng nằm sát ngay cạnh POI cùng nhóm (<= 45 m)
      if (candidate.isGenericName && sameGroup && dist != null && dist <= 45) {
        return true;
      }
      // 3. Trùng khít gần như cùng một điểm (<= 10 m) và cùng category chi tiết
      if (sameCategory && dist != null && dist <= 10) {
        return true;
      }
      return false;
    });

    if (!isDuplicate) {
      seenIds.add(candidate.id);
      merged.push(candidate);
    }
  }

  return merged;
}
