/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các định danh và thao tác dùng cho tìm kiếm · bản đồ.
 * Phụ thuộc nội bộ gồm «VietMapLayer.jsx», «map-provider.js», «mobile-search-map-bridge.js», «property-registration.js», «mobile-search-map.css».
 * Được tham chiếu từ «mobile-property-map.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SatelliteLayer», «loading», «tileload», «load», «SearchMapLayers», «setLayer», «ready».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * mobile-search-map.jsx · F00459 · docs/modules/M05.md.
 */
import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapContainer, TileLayer, useMap } from 'react-leaflet';
import VietMapLayer from './components/VietMapLayer.jsx';
import { VIETMAP_KEY, vietmapSatelliteUrl } from './services/map-provider.js';
import { bindMobileSearchMap } from './services/mobile-search-map-bridge.js';
import { AREA_CENTERS } from './services/property-registration.js';
import 'leaflet/dist/leaflet.css';
import './styles/mobile-search-map.css';

const center = AREA_CENTERS['Tân Xã'];
const zoom = 14;
const initialView = import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite' ? 'satellite' : 'street';

/*
 * Điểm gọi chính gồm «useRef», «vietmapSatelliteUrl».
 * Nhận «{ onReady, onFailure }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [onFailure]».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Trả về cây giao diện cho React render.
 */
function SatelliteLayer({ onReady, onFailure }) {
  /* Giữ «timer» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const timer = useRef(null);
  /* Giữ «firstTile» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const firstTile = useRef(false);
  /* Hiệu ứng liên quan đến «setTimeout», «clearTimeout» khi phụ thuộc thay đổi, gồm «onFailure». Hàm trả về phụ trách dọn dẹp. K02192 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    timer.current = setTimeout(onFailure, 15_000);
    return () => clearTimeout(timer.current);
  }, [onFailure]);
  return (
    <TileLayer
      url={vietmapSatelliteUrl(VIETMAP_KEY)}
      attribution="&copy; <a href='https://vietmap.vn/'>VIETMAP</a>"
      maxZoom={19}
      eventHandlers={{
        /* Đọc hoặc tra cứu «loading» trong phạm vi tìm kiếm · bản đồ. */
        loading: () => { firstTile.current = false; },
        /* Xử lý «tileload» trong phạm vi tìm kiếm · bản đồ. */
        tileload: () => { firstTile.current = true; },
        /*
         * Các điều kiện ảnh hưởng đến kết quả gồm «firstTile.current».
         * Điểm gọi chính gồm «clearTimeout», «onReady», «onFailure».
         */
        load: () => {
          clearTimeout(timer.current);
          if (firstTile.current) onReady();
          else onFailure();
        },
      }}
    />
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «layer.view === 'satellite'».
 * Nhận «{ send }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [map, send]».
 * Điểm gọi chính gồm «useMap», «useState», «map.attributionControl.setPosition», «bindMobileSearchMap», «send».
 */
function SearchMapLayers({ send }) {
  const map = useMap();
  /* Trạng thái «layer» được cập nhật qua «setLayer». K02194 · Nơi đặt lại gồm setLayer, fail. */
  const [layer, setLayer] = useState({ view: initialView, fallback: false });
  /* Hiệu ứng liên quan đến «map.attributionControl.setPosition», «bindMobileSearchMap», «setLayer» khi phụ thuộc thay đổi, gồm «map», «send». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    map.attributionControl.setPosition('topleft');
    window.__NESThubMap = bindMobileSearchMap(map, {
      center, zoom, send,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «view === 'street' || view === 'satellite'».
       * Nhận «view» từ bên gọi.
       * Các lời gọi cập nhật gồm «setLayer».
       * H01962 được tham chiếu từ fail.
       */
      setLayer: view => {
        if (view === 'street' || view === 'satellite') setLayer({ view, fallback: false });
      },
    });
    send({ type: 'ready', mode: initialView });
    return () => { delete window.__NESThubMap; };
  }, [map, send]);

  /* Điểm gọi chính gồm «send». H01963 nhận thao tác từ E02368, E02371. */
  const ready = () => send({ type: 'tiles-loaded', mode: layer.view });
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «layer.fallback», «layer.view === 'street'».
   * Điểm gọi chính gồm «send».
   * Các lời gọi cập nhật gồm «setLayer».
   * H01964 nhận thao tác từ E02369, E02372.
   */
  const fail = () => {
    if (layer.fallback) {
      send({ type: 'map-error' });
      return;
    }
    const nextView = layer.view === 'street' ? 'satellite' : 'street';
    send({ type: 'layer-fallback', mode: nextView });
    setLayer({ view: nextView, fallback: true });
  };
  return layer.view === 'satellite'
    ? <SatelliteLayer /* hiển thị phụ thuộc nhánh của layer.view === 'satellite'. E02368 → H01963. */ onReady={ready} /* hiển thị phụ thuộc nhánh của layer.view === 'satellite' · xét layer.fallback · cập nhật qua setLayer. E02369 → H01964. */ onFailure={fail} />
    : <VietMapLayer view="street" revision={0} /* hiển thị phụ thuộc nhánh của layer.view === 'satellite'. E02370. */ onLoading={() => {}} /* hiển thị phụ thuộc nhánh của layer.view === 'satellite'. E02371 → H01963. */ onReady={ready} /* hiển thị phụ thuộc nhánh của layer.view === 'satellite' · xét layer.fallback · cập nhật qua setLayer. E02372 → H01964. */ onFailure={fail} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!VIETMAP_KEY».
 * Nhận «root», «send» từ bên gọi.
 * Điểm gọi chính gồm «send», «render», «createRoot».
 */
export function mountSearchMap(root, send) {
  if (!VIETMAP_KEY) {
    send({ type: 'map-error', reason: 'missing-vietmap-config' });
    return;
  }
  createRoot(root, { /* Điểm gọi chính gồm «send». */ onUncaughtError: () => send({ type: 'map-error' }) }).render(
    <MapContainer
      className="mobile-search-map"
      center={center}
      zoom={zoom}
      minZoom={5}
      maxZoom={19}
      maxBounds={[[-85.051129, -180], [85.051129, 180]]}
      maxBoundsViscosity={1}
      zoomControl={false}
    >
      <SearchMapLayers send={send} />
    </MapContainer>
  );
}
