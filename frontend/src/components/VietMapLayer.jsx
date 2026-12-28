/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý bản đồ.
 * Phụ thuộc nội bộ gồm «map-provider.js».
 * Được tham chiếu từ «AccommodationMap.jsx», «SearchMapWorkspace.jsx», «mobile-search-map.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «loadSdk», «VietMapLayer», «fail», «ready», «contextLost», «error».
 * VietMapLayer.jsx · F00269 · docs/modules/M09.md.
 */
import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { useMap } from 'react-leaflet';
import { VIETMAP_KEY, vietmapStyleUrl } from '../services/map-provider.js';

let sdk;
/*
 * Điểm gọi chính gồm «catch», «Promise.all».
 * Xử lý lỗi qua «throw».
 * Điểm gọi trong mã gồm «VietMapLayer».
 * H01138 được tham chiếu từ VietMapLayer.
 */
function loadSdk() {
  // Load the official binding on demand; OSM/Google do not download this SDK.
  sdk ??= Promise.all([
    import('@vietmap/vietmap-gl-leaflet'),
    import('@vietmap/vietmap-gl-js/dist/vietmap-gl.css'),
  ]).catch(error => { sdk = undefined; throw error; });
  return sdk;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!active».
 * Nhận «{ view, revision, onLoading, onReady, onFailure }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [map, view, revision]».
 * Điểm gọi chính gồm «useMap», «useRef», «callbacks.current.onLoading», «loadSdk», «L.vietmapGL», «vietmapStyleUrl».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Xử lý lỗi qua «catch».
 */
export default function VietMapLayer({ view, revision, onLoading, onReady, onFailure }) {
  /* Giữ «callbacks» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const map = useMap(), callbacks = useRef();
  callbacks.current = { onLoading, onReady, onFailure };
  /* Hiệu ứng liên quan đến «clearTimeout», «callbacks.current.onFailure», «callbacks.current.onReady» khi phụ thuộc thay đổi, gồm «map», «view», «revision». Hàm trả về phụ trách dọn dẹp. K01243 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    let active = true, layer, gl, timer, loaded = false, failed = false;
    const credit = '&copy; <a href="https://vietmap.vn/" target="_blank" rel="noopener noreferrer">VIETMAP</a>';
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!active || failed».
     * Nhận «status» · trạng thái từ bên gọi.
     * Điểm gọi chính gồm «clearTimeout», «callbacks.current.onFailure».
     * Điểm gọi trong mã gồm «VietMapLayer», «contextLost», «error».
     * H01140 được tham chiếu từ VietMapLayer, contextLost.
     */
    const fail = status => {
      if (!active || failed) return;
      failed = true;
      clearTimeout(timer);
      callbacks.current.onFailure(status);
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!active || failed».
     * Điểm gọi chính gồm «clearTimeout», «callbacks.current.onReady».
     */
    const ready = () => {
      if (!active || failed) return;
      loaded = true;
      clearTimeout(timer);
      callbacks.current.onReady();
    };
    /* Điểm gọi chính gồm «fail». */
    const contextLost = () => fail();
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!loaded || [401,403,423,429].includes(status) || /\/tiles\//.test(event.error?.message || '')».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «includes», «test», «fail».
     */
    const error = event => {
      // Never forward SDK error messages/URLs containing the browser key to UI/logs.
      const status = event.error?.status;
      if (!loaded || [401,403,423,429].includes(status) || /\/tiles\//.test(event.error?.message || '')) fail(status);
    };
    callbacks.current.onLoading();
    timer = setTimeout(fail, 20000);
    (async () => {
      try {
        await loadSdk();
        if (!active) return;
        layer = L.vietmapGL({ style: vietmapStyleUrl(VIETMAP_KEY, view), interactive: false });
        const remove = layer.onRemove;
        // A WebGL constructor can fail before the SDK map exists. Leaflet must
        // still finish detaching that partially initialized layer on fallback.
        layer.onRemove = function (leafletMap) {
          try { remove.call(this, leafletMap); }
          catch { this.getContainer()?.remove(); }
        };
        layer.addTo(map);
        map.attributionControl.addAttribution(credit);
        gl = layer.getVietmapMap();
        gl.on('load', ready);
        gl.on('error', error);
        gl.on('webglcontextlost', contextLost);
      } catch { fail(); }
    })();
    return () => {
      active = false; clearTimeout(timer);
      gl?.off('load', ready); gl?.off('error', error); gl?.off('webglcontextlost', contextLost);
      if (layer && map.hasLayer(layer)) map.removeLayer(layer);
      map.attributionControl.removeAttribution(credit);
    };
  }, [map, view, revision]);
  return null;
}
