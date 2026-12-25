/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp các định danh và thao tác dùng cho nhà trọ · bản đồ.
 * Phụ thuộc nội bộ gồm «AccommodationMap.jsx», «MotionUI.jsx», «mobile-search-map.jsx», «property-registration.js», «mobile-property-map.css».
 * Điểm đọc đầu tiên gồm «sendToApp», «PropertyMap», «select», «onUncaughtError».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * mobile-property-map.jsx · F00458 · docs/modules/M05.md.
 */
import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { MapCanvas, LocationMarker } from './components/AccommodationMap.jsx';
import { AppMotionProvider } from './components/motion/MotionUI.jsx';
import { AREA_CENTERS, parsePropertyCoordinates } from './services/property-registration.js';
import './styles/mobile-property-map.css';

/*
 * Điểm gọi chính gồm «window.ReactNativeWebView.postMessage».
 * Nhận «message» từ bên gọi.
 * Điểm gọi trong mã gồm «PropertyMap», «select», «onUncaughtError».
 * H01953 được tham chiếu từ PropertyMap, select.
 */
function sendToApp(message) {
  window.ReactNativeWebView?.postMessage(JSON.stringify(message));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «point».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «parsePropertyCoordinates», «params.get», «sendToApp».
 * Trả về cây giao diện cho React render.
 */
function PropertyMap() {
  const [initialPoint] = useState(() => {
    const params = new URLSearchParams(window.location.search);
    return parsePropertyCoordinates(params.get('lat'), params.get('lng'));
  });
  /* Trạng thái «point» được cập nhật qua «setPoint». K02188 · Nơi đặt lại gồm select. */
  const [point, setPoint] = useState(initialPoint);

  /* Hiệu ứng liên quan đến «sendToApp» với danh sách phụ thuộc rỗng. */
  useEffect(() => sendToApp({ type: 'property-map-ready' }), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!selected».
   * Nhận «latitude», «longitude» từ bên gọi.
   * Điểm gọi chính gồm «parsePropertyCoordinates», «sendToApp».
   * Các lời gọi cập nhật gồm «setPoint».
   * H01955 nhận thao tác từ E02366, E02367.
   */
  function select(latitude, longitude) {
    const selected = parsePropertyCoordinates(latitude, longitude);
    if (!selected) return;
    setPoint(selected);
    sendToApp({ type: 'property-pin', latitude, longitude });
  }

  return (
    <MapCanvas
      points={[initialPoint || AREA_CENTERS['Tân Xã']]}
      markers={point ? [{ id: 'property', point, title: 'Vị trí nhà trọ' }] : []}
      /* «Bản đồ chọn vị trí nhà trọ» · xét !selected · cập nhật qua setPoint. E02366 → H01955. */ onSelect={select}
      nearbyPoint={null}
      label="Bản đồ chọn vị trí nhà trọ"
    >
      <LocationMarker point={point} /* xét !selected · cập nhật qua setPoint. E02367 → H01955. */ onSelect={select} />
    </MapCanvas>
  );
}

const root = document.getElementById('root');
if (new URLSearchParams(window.location.search).get('mode') === 'search') {
  import('./mobile-search-map.jsx')
    .then(({ mountSearchMap }) => mountSearchMap(root, sendToApp))
    .catch(() => sendToApp({ type: 'map-error' }));
} else {
  createRoot(root, {
    /* Điểm gọi chính gồm «sendToApp». */
    onUncaughtError: () => sendToApp({ type: 'property-map-error' }),
  }).render(
    <AppMotionProvider>
      <PropertyMap />
    </AppMotionProvider>,
  );
}
