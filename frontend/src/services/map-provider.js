/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các thao tác bản đồ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «AccommodationMap.jsx», «GoogleMapCanvas.jsx», «OpenStreetPropertyMap.jsx», «VietMapLayer.jsx», «SearchMapWorkspace.jsx», «mobile-search-map.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «selectMapProvider», «vietmapStyleUrl», «vietmapSatelliteUrl», «vietmapFailureMessage».
 * map-provider.js · F00576 · docs/modules/M05.md.
 */
// Explicit provider selection must never accidentally call another paid provider.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «requested === 'osm'», «requested === 'vietmap'», «vietmap».
 * Nhận «env = {}» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «trim», «Boolean», «env.VITE_VIETMAP_API_KEY.trim», «env.VITE_GOOGLE_MAPS_API_KEY.trim».
 */
export function selectMapProvider(env = {}) {
  const requested = (env.VITE_MAP_PROVIDER || 'auto').trim().toLowerCase();
  const vietmap = Boolean(env.VITE_VIETMAP_API_KEY?.trim());
  const google = Boolean(env.VITE_GOOGLE_MAPS_API_KEY?.trim());
  if (requested === 'osm') return 'osm';
  if (requested === 'vietmap') return vietmap ? 'vietmap' : 'osm';
  if (requested === 'google') return google ? 'google' : 'osm';
  if (requested !== 'auto') return 'osm';
  return vietmap ? 'vietmap' : google ? 'google' : 'osm';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key?.trim()», «view === 'satellite'».
 * Nhận «key», «view = 'street'» từ bên gọi.
 * Điểm gọi chính gồm «key.trim», «encodeURIComponent».
 * Xử lý lỗi qua «Error».
 * H02871 được tham chiếu từ VietMapLayer.
 */
export function vietmapStyleUrl(key, view = 'street') {
  if (!key?.trim()) throw new Error('Chưa cấu hình VietMap API key.');
  const style = view === 'satellite' ? 'hm' : 'tm';
  return `https://maps.vietmap.vn/maps/styles/${style}/style.json?apikey=${encodeURIComponent(key.trim())}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key?.trim()».
 * Nhận «key» từ bên gọi.
 * Điểm gọi chính gồm «key.trim», «encodeURIComponent».
 * Xử lý lỗi qua «Error».
 * H02872 được tham chiếu từ LeafletMapCanvas, SearchMapWorkspace.
 */
export function vietmapSatelliteUrl(key) {
  if (!key?.trim()) throw new Error('Chưa cấu hình VietMap API key.');
  return `https://maps.vietmap.vn/maps/tiles/st/{z}/{x}/{y}.png?apikey=${encodeURIComponent(key.trim())}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 401 || status === 403», «status === 423», «status === 429».
 * Nhận «status» · trạng thái từ bên gọi.
 * H02873 được tham chiếu từ LeafletMapCanvas.
 */
export function vietmapFailureMessage(status) {
  if (status === 401 || status === 403) {
    return 'VietMap từ chối khóa bản đồ. Kiểm tra khóa Tilemap và tên miền được phép.';
  }
  if (status === 423) {
    return 'VietMap từ chối tải dữ liệu đường phố. Kiểm tra quyền Tilemap và hạn mức của khóa.';
  }
  if (status === 429) {
    return 'VietMap đang giới hạn lượt tải bản đồ. Vui lòng thử lại sau.';
  }
  return 'Chưa tải được bản đồ VietMap. Nếu thử lại vẫn lỗi, hãy kiểm tra quyền Tilemap và hạn mức của khóa.';
}

export const MAP_PROVIDER = selectMapProvider(import.meta.env);
export const VIETMAP_KEY = (import.meta.env?.VITE_VIETMAP_API_KEY || '').trim();
