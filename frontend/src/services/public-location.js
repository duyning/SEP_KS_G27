/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp các thao tác vị trí cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «map-location.js».
 * Được tham chiếu từ «SearchLocationFilter.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «readCache», «writeCache», «clearPublicLocationCache», «publicLocationRequest», «search», «place», «reverse».
 * public-location.js · F00593 · docs/modules/M09.md.
 */
import { request } from './auth.js';
import { roomCoordinates } from './map-location.js';

const CACHE_TTL_MS = 5 * 60 * 1000;
const MAX_CACHE_SIZE = 100;
const responseCache = new Map();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!entry», «Date.now() - entry.at > CACHE_TTL_MS».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «responseCache.get», «Date.now», «responseCache.delete», «responseCache.set».
 * Điểm gọi trong mã gồm «search», «place», «reverse».
 * H03020 được tham chiếu từ publicLocationApi.search, publicLocationApi.place.
 */
function readCache(key) {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.at > CACHE_TTL_MS) {
    responseCache.delete(key);
    return null;
  }
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry.value;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «responseCache.has(key)», «responseCache.size > MAX_CACHE_SIZE».
 * Nhận «key», «value» từ bên gọi.
 * Điểm gọi chính gồm «responseCache.has», «responseCache.delete», «responseCache.set», «Date.now», «next», «responseCache.keys».
 * Điểm gọi trong mã gồm «search», «place», «reverse».
 * H03021 được tham chiếu từ publicLocationApi.search, publicLocationApi.place.
 */
function writeCache(key, value) {
  if (responseCache.has(key)) responseCache.delete(key);
  responseCache.set(key, { at: Date.now(), value });
  if (responseCache.size > MAX_CACHE_SIZE) {
    responseCache.delete(responseCache.keys().next().value);
  }
}

/* Điểm gọi chính gồm «responseCache.clear». */
export function clearPublicLocationCache() {
  responseCache.clear();
}

/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi trong mã gồm «search», «place», «reverse».
 * H03023 được tham chiếu từ publicLocationApi.search, publicLocationApi.place.
 */
const publicLocationRequest = (path, signal) =>
  request(path, { basePath: '/api/properties/location', authenticated: false, signal });

export const publicLocationApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «text.length < 2», «Array.isArray(focusPoint) && focusPoint.length === 2», «cached».
   * Nhận «query» · truy vấn, «focusPoint», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/properties/location/search → AccommodationController.searchLocation. «String», «text.slice», «params.set», «params.toString», «readCache».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03024 · A00003.
   */
  async search(query, focusPoint, signal) {
    const text = String(query ?? '').trim();
    if (text.length < 2) return [];
    const params = new URLSearchParams({ q: text.slice(0, 200) });
    if (Array.isArray(focusPoint) && focusPoint.length === 2) {
      params.set('latitude', String(focusPoint[0]));
      params.set('longitude', String(focusPoint[1]));
    }
    const cacheKey = `search:${params.toString()}`;
    const cached = readCache(cacheKey);
    if (cached) return cached;
    const data = await publicLocationRequest(`/search?${params.toString()}`, signal);
    if (!Array.isArray(data)) return [];
    const normalized = data
      .filter(item => item && typeof item.display === 'string' && item.display.trim())
      .map(item => ({
        id: String(item.id || item.refId || item.display),
        refId: typeof item.refId === 'string' ? item.refId : null,
        display: item.display.trim(),
        latitude: Number.isFinite(item.latitude) ? item.latitude : null,
        longitude: Number.isFinite(item.longitude) ? item.longitude : null,
        commune: typeof item.commune === 'string' ? item.commune : null,
        provider: typeof item.provider === 'string' ? item.provider : 'PUBLIC',
      }));
    writeCache(cacheKey, normalized);
    return normalized;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!key», «cached», «!point».
   * Nhận «refId», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/properties/location/place → AccommodationController.resolveLocation. «String», «readCache», «publicLocationRequest», «params.toString», «roomCoordinates».
   * Xử lý lỗi qua «Error».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03025 được tham chiếu từ pickSuggestion · A00004.
   */
  async place(refId, signal) {
    const key = String(refId ?? '').trim();
    if (!key) throw new Error('Mã địa điểm không hợp lệ.');
    const cacheKey = `place:${key}`;
    const cached = readCache(cacheKey);
    if (cached) return cached;
    const params = new URLSearchParams({ refId: key });
    const data = await publicLocationRequest(`/place?${params.toString()}`, signal);
    const point = roomCoordinates(data);
    if (!point) throw new Error('Không đọc được tọa độ của địa điểm đã chọn.');
    const resolved = {
      latitude: point[0],
      longitude: point[1],
      display: typeof data.display === 'string' && data.display.trim() ? data.display.trim() : null,
      commune: typeof data.commune === 'string' ? data.commune : null,
      attribution: typeof data.attribution === 'string' ? data.attribution : null,
    };
    writeCache(cacheKey, resolved);
    return resolved;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!point», «cached», «typeof data?.display === 'string' && data.display.trim()».
   * Nhận «latitude», «longitude», «signal» · tín hiệu hủy từ bên gọi.
   * Gọi GET /api/properties/location/reverse → AccommodationController.reverseLocation. «point.toFixed», «readCache», «String», «publicLocationRequest», «params.toString».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H03026 · A00005.
   */
  async reverse(latitude, longitude, signal) {
    const point = roomCoordinates({ latitude, longitude });
    if (!point) return { latitude, longitude, display: null, commune: null, attribution: null };
    const cacheKey = `reverse:${point[0].toFixed(5)},${point[1].toFixed(5)}`;
    const cached = readCache(cacheKey);
    if (cached) return cached;
    const params = new URLSearchParams({
      latitude: String(point[0]),
      longitude: String(point[1]),
    });
    const data = await publicLocationRequest(`/reverse?${params.toString()}`, signal);
    const resolved = {
      latitude: point[0],
      longitude: point[1],
      display: typeof data?.display === 'string' && data.display.trim() ? data.display.trim() : null,
      commune: typeof data?.commune === 'string' ? data.commune : null,
      attribution: typeof data?.attribution === 'string' ? data.attribution : null,
    };
    if (resolved.display) writeCache(cacheKey, resolved);
    return resolved;
  },
};
