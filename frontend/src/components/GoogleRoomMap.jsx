/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý Google · phòng · bản đồ.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «google-maps.js».
 * Được tham chiếu từ «GoogleMapCanvas.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «latLng», «loadMapSdk», «useGoogleLocationPicker», «select», «onDragEnd», «PricePin», «GoogleMapHost».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * GoogleRoomMap.jsx · F00177 · docs/modules/M05.md.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import GoogleMapReact from 'google-map-react';
import { Expand, Focus, Map as MapIcon, Minimize, Satellite, X } from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import { GOOGLE_MAPS_MAP_ID, loadGoogleMaps } from '../services/google-maps.js';

const mapOptions = {
  clickableIcons: true,
  fullscreenControl: false,
  gestureHandling: 'cooperative',
  mapTypeControl: false,
  maxZoom: 19,
  streetViewControl: false,
  styles: [],
  zoomControl: true,
};
const markerLayerStyle = { pointerEvents: 'none' };
/*
 * Xử lý «latLng» trong phạm vi Google · phòng · bản đồ.
 * Nhận «[lat, lng]» từ bên gọi.
 * Điểm gọi trong mã gồm «useGoogleLocationPicker», «GoogleRoomMap», «fit».
 * H00532 được tham chiếu từ useGoogleLocationPicker, GoogleRoomMap.
 */
const latLng = ([lat, lng]) => ({ lat, lng });
const pickerOptions = { ...mapOptions, styles: undefined, mapId: GOOGLE_MAPS_MAP_ID };

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «pickingLocation».
 * Nhận «pickingLocation» từ bên gọi.
 * Điểm gọi chính gồm «loadGoogleMaps», «Promise.all», «maps.importLibrary».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «GoogleRoomMap».
 * H00533 được tham chiếu từ GoogleRoomMap.
 */
async function loadMapSdk(pickingLocation) {
  const maps = await loadGoogleMaps();
  const [, mapLibrary, markers] = await Promise.all([
    maps.importLibrary('core'),
    maps.importLibrary('maps'),
    pickingLocation ? maps.importLibrary('marker') : null,
  ]);
  return { maps, Circle: mapLibrary.Circle, AdvancedMarkerElement: markers?.AdvancedMarkerElement };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ready || !picking», «!event.placeId», «!ready || !picking || !hasPosition».
 * Nhận «{ api, ready, AdvancedMarkerElement, position, onSelect, onError }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [api, onError, picking, ready]», «useEffect [AdvancedMarkerElement, api, hasPosition, onError, picking, ready]», «useEffect [hasPosition, latitude, longitude, onError, ready]».
 * Điểm gọi chính gồm «useRef», «api.map.addListener», «select», «onError», «latLng», «pin.addEventListener».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «GoogleRoomMap».
 * H00534 được tham chiếu từ GoogleRoomMap.
 */
function useGoogleLocationPicker({ api, ready, AdvancedMarkerElement, position, onSelect, onError }) {
  /* Giữ «marker» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const marker = useRef(null);
  /* Giữ «current» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const current = useRef(null);
  current.current = { onSelect, position };
  const picking = typeof onSelect === 'function';
  const [latitude, longitude] = position ?? [];
  const hasPosition = latitude != null && longitude != null;

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!point», «typeof point.lat === 'function'», «typeof point.lng === 'function'».
   * Nhận «point» từ bên gọi.
   * Điểm gọi chính gồm «point.lat», «point.lng», «current.current.onSelect».
   * Điểm gọi trong mã gồm «useGoogleLocationPicker», «onDragEnd».
   * H00535 được tham chiếu từ useGoogleLocationPicker, onDragEnd.
   */
  function select(point) {
    if (!point) return;
    const lat = typeof point.lat === 'function' ? point.lat() : point.lat;
    const lng = typeof point.lng === 'function' ? point.lng() : point.lng;
    if (Number.isFinite(lat) && Number.isFinite(lng)) current.current.onSelect?.(lat, lng);
  }

  /* Hiệu ứng liên quan đến «api.map.addListener», «select», «listener.remove» khi phụ thuộc thay đổi, gồm «api», «onError», «picking», «ready». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!ready || !picking) return;
    try {
      const listener = api.map.addListener('click', event => {
        if (!event.placeId) select(event.latLng);
      });
      return () => {
        try { listener.remove(); } catch { /* Google may already have cleared it. */ }
      };
    } catch {
      onError();
    }
  }, [api, onError, picking, ready]);

  /* Hiệu ứng liên quan đến «select», «latLng», «pin.addEventListener» khi phụ thuộc thay đổi, gồm «AdvancedMarkerElement», «api», «hasPosition», «onError», «picking», «ready». Hàm trả về phụ trách dọn dẹp. K00347 · Có nhánh dọn tài nguyên qua pin.removeEventListener. */
  useEffect(() => {
    if (!ready || !picking || !hasPosition) return;
    let pin;
    /* Điểm gọi chính gồm «select». */
    const onDragEnd = () => select(pin.position);
    try {
      pin = new AdvancedMarkerElement({
        map: api.map,
        position: latLng(current.current.position),
        title: 'Vị trí nhà trọ',
        gmpDraggable: true,
      });
      pin.addEventListener('gmp-dragend', onDragEnd);
      marker.current = pin;
    } catch {
      onError();
    }
    return () => {
      marker.current = null;
      if (!pin) return;
      try { pin.removeEventListener('gmp-dragend', onDragEnd); } catch { /* Map may have been released. */ }
      try { pin.map = null; } catch { /* Map may have been released. */ }
    };
  }, [AdvancedMarkerElement, api, hasPosition, onError, picking, ready]);

  /* Hiệu ứng liên quan đến «onError» khi phụ thuộc thay đổi, gồm «hasPosition», «latitude», «longitude», «onError», «ready». */
  useEffect(() => {
    if (!ready || !hasPosition || !marker.current) return;
    try {
      marker.current.position = { lat: latitude, lng: longitude };
    } catch {
      onError();
    }
  }, [hasPosition, latitude, longitude, onError, ready]);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «marker.landmarkLabel», «selected».
 * Nhận «{ marker, selected, onChoose }» từ bên gọi.
 * Điểm gọi chính gồm «Boolean».
 * Trả về cây giao diện cho React render.
 */
function PricePin({ marker, selected, onChoose }) {
  return (
    <button
      type="button"
      className={marker.landmarkLabel
        ? `nh-map-landmark-label${selected ? ' is-selected' : ''}`
        : `nh-google-pin nh-google-price nh-google-react-pin${selected ? ' is-selected' : ''}`}
      aria-label={marker.landmarkLabel ? marker.title : `Xem ${marker.title}, ${marker.price}`}
      aria-pressed={Boolean(selected)}
      /* onClick của button chuyển tới event.stopPropagation, onChoose. E00289. */ onClick={event => {
        /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
        event.stopPropagation();
        onChoose(marker, event.currentTarget);
      }}
    >
      {marker.landmarkLabel ?? marker.price}
    </button>
  );
}

// google-map-react 2.2.5 disposes its overlay during StrictMode's development
// remount without resetting its initialization flag. Keep that widget in its own root.
/*
 * Điểm gọi chính gồm «useRef», «document.createElement», «host.current.append», «createRoot», «widget.current.render».
 * Nhận «{ children, onError }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [onError]», «useEffect [children]».
 * Trả về cây giao diện cho React render.
 */
function GoogleMapHost({ children, onError }) {
  /* Giữ «host» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const host = useRef(null);
  /* Giữ «widget» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const widget = useRef(null);

  /* Hiệu ứng liên quan đến «document.createElement», «host.current.append», «createRoot» khi phụ thuộc thay đổi, gồm «onError». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const mount = document.createElement('div');
    mount.className = 'nh-google-react-mount';
    host.current.append(mount);
    const root = createRoot(mount, { onUncaughtError: onError });
    widget.current = root;
    return () => {
      widget.current = null;
      mount.remove();
      queueMicrotask(() => root.unmount());
    };
  }, [onError]);

  useEffect(() => { widget.current?.render(children); }, [children]);
  return <div ref={host} className="nh-google-react-mount" />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «pickingLocation», «active», «failed».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useCallback []», «useEffect [pickingLocation]», «useEffect [failed]».
 * Điểm gọi chính gồm «useRef», «useState», «latLng», «Boolean», «markers.find», «useGoogleLocationPicker».
 * Các lời gọi cập nhật gồm «setFailed», «setSdk», «setTimeout», «setPopupKey».
 * Xử lý lỗi qua «catch».
 * Trả về cây giao diện cho React render.
 */
export default function GoogleRoomMap({
  points,
  markers,
  selectedKey,
  onMarkerSelect,
  onSelect,
  focusPoint,
  focusRequest,
  radiusArea,
  legend,
  label,
  fallback,
}) {
  /* Giữ «host» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const host = useRef(null);
  /* Giữ «stage» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const stage = useRef(null);
  /* Giữ «popupRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const popupRef = useRef(null);
  /* Giữ «trigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const trigger = useRef(null);
  const [initialCenter] = useState(() => latLng(points[0]));
  /* Trạng thái «sdk» được cập nhật qua «setSdk» trong «GoogleRoomMap». */
  const [sdk, setSdk] = useState(null);
  /* Trạng thái «api» được cập nhật qua «setApi». */
  const [api, setApi] = useState(null);
  /* Trạng thái «tilesReady» được cập nhật qua «setTilesReady». */
  const [tilesReady, setTilesReady] = useState(false);
  /* Trạng thái «failed» được cập nhật qua «setFailed» trong «GoogleRoomMap». K00361 · Nơi đặt lại gồm fail, fit, changeLayer. */
  const [failed, setFailed] = useState(false);
  /* Giữ tham chiếu hàm «markFailed» với danh sách phụ thuộc rỗng. */
  /*
   * Đồng bộ hoặc cập nhật «markFailed» trong phạm vi Google · phòng · bản đồ.
   * Các lời gọi cập nhật gồm «setFailed».
   * Điểm gọi trong mã gồm «GoogleRoomMap».
   */
  const markFailed = useCallback(() => setFailed(true), []);
  /* Trạng thái «view» được cập nhật qua «setView». K00363 · Nơi đặt lại gồm changeLayer. */
  const [view, setView] = useState('roadmap');
  /* Trạng thái «popupKey» được cập nhật qua «setPopupKey» trong «GoogleRoomMap». K00364 · Nơi đặt lại gồm chooseMarker, closePopup. */
  const [popupKey, setPopupKey] = useState(null);
  /* Trạng thái «fullScreen» được cập nhật qua «setFullScreen». K00365 · Nơi đặt lại gồm update. */
  const [fullScreen, setFullScreen] = useState(false);
  const pickingLocation = typeof onSelect === 'function';
  const ready = Boolean(api && tilesReady && !failed);
  const popup = markers.find(marker => marker.id === popupKey);
  const pointsKey = JSON.stringify(points);
  const [radiusLat, radiusLng] = radiusArea?.center ?? [];
  const radiusMeters = radiusArea?.meters;

  useGoogleLocationPicker({
    api,
    ready,
    AdvancedMarkerElement: sdk?.AdvancedMarkerElement,
    position: pickingLocation ? markers[0]?.point : null,
    onSelect,
    onError: markFailed,
  });

  /* Hiệu ứng liên quan đến «catch», «then», «loadMapSdk» khi phụ thuộc thay đổi, gồm «pickingLocation». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    let active = true;
    loadMapSdk(pickingLocation).then(value => {
      if (active) setSdk(value);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [pickingLocation]);

  /* Hiệu ứng liên quan đến «setFailed», «canvas.querySelector», «fail» khi phụ thuộc thay đổi, gồm «failed». Hàm trả về phụ trách dọn dẹp. K00368 · Có nhánh dọn tài nguyên qua observer.disconnect, window.removeEventListener. */
  useEffect(() => {
    if (failed) return;
    /*
     * Xử lý «fail» trong phạm vi Google · phòng · bản đồ.
     * Các lời gọi cập nhật gồm «setFailed».
     * H00541 được tham chiếu từ GoogleRoomMap.
     */
    const fail = () => setFailed(true);
    const canvas = host.current;
    const observer = new MutationObserver(() => {
      if (canvas.querySelector('.gm-err-container')) fail();
    });
    observer.observe(canvas, { childList: true, subtree: true });
    window.addEventListener('hlrcs:google-maps-auth-error', fail);
    return () => {
      observer.disconnect();
      window.removeEventListener('hlrcs:google-maps-auth-error', fail);
    };
  }, [failed]);

  /* Hiệu ứng liên quan đến «setTimeout», «setFailed», «clearTimeout» khi phụ thuộc thay đổi, gồm «ready», «failed». Hàm trả về phụ trách dọn dẹp. K00369 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (ready || failed) return;
    const timeout = setTimeout(() => setFailed(true), 20000);
    return () => clearTimeout(timeout);
  }, [ready, failed]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!api || !points.length», «points.length === 1».
   * Điểm gọi chính gồm «map.setCenter», «latLng», «map.setZoom», «bounds.extend», «map.fitBounds».
   * Các lời gọi cập nhật gồm «setFailed».
   * Xử lý lỗi qua «catch».
   * Điểm gọi trong mã gồm «GoogleRoomMap».
   * H00542 nhận thao tác từ E00296.
   */
  function fit() {
    if (!api || !points.length) return;
    try {
      const { map, maps } = api;
      if (points.length === 1) {
        map.setCenter(latLng(points[0]));
        map.setZoom(16);
        return;
      }
      const bounds = new maps.LatLngBounds();
      for (const point of points) bounds.extend(latLng(point));
      map.fitBounds(bounds, { top: 88, right: 60, bottom: 64, left: 60 });
    } catch {
      setFailed(true);
    }
  }

  /* Hiệu ứng liên quan đến «fit» khi phụ thuộc thay đổi, gồm «api», «pointsKey». */
  useEffect(() => { fit(); }, [api, pointsKey]);

  /* Hiệu ứng liên quan đến «markFailed» khi phụ thuộc thay đổi, gồm «api», «markFailed», «radiusLat», «radiusLng», «radiusMeters», «ready», «sdk». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!ready || !radiusMeters) return;
    let circle;
    try {
      circle = new sdk.Circle({
        map: api.map,
        center: { lat: radiusLat, lng: radiusLng },
        radius: radiusMeters,
        clickable: false,
        strokeColor: '#6d348c',
        fillColor: '#a777c7',
        fillOpacity: 0.13,
      });
    } catch {
      markFailed();
    }
    return () => {
      try { circle?.setMap(null); } catch { /* The map may already be released. */ }
    };
  }, [api, markFailed, radiusLat, radiusLng, radiusMeters, ready, sdk]);

  /* Hiệu ứng liên quan đến «setPopupKey», «api.map.setCenter», «latLng» khi phụ thuộc thay đổi, gồm «api», «focusRequest». */
  useEffect(() => {
    if (!api || !focusRequest || !focusPoint) return;
    setPopupKey(null);
    try {
      api.map.setCenter(latLng(focusPoint));
      api.map.setZoom(Math.max(15, api.map.getZoom() ?? 15));
    } catch {
      setFailed(true);
    }
  }, [api, focusRequest]);

  useEffect(() => {
    if (popup) popupRef.current?.focus({ preventScroll: true });
  }, [popup?.id]);

  /* Hiệu ứng liên quan đến «setFullScreen», «document.addEventListener», «document.removeEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K00374 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    /*
     * Đồng bộ hoặc cập nhật «update» trong phạm vi Google · phòng · bản đồ.
     * Các lời gọi cập nhật gồm «setFullScreen».
     */
    const update = () => setFullScreen(document.fullscreenElement === stage.current);
    document.addEventListener('fullscreenchange', update);
    return () => document.removeEventListener('fullscreenchange', update);
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «fullScreen».
   * Điểm gọi chính gồm «document.exitFullscreen», «stage.current.requestFullscreen».
   * Xử lý lỗi qua «catch».
   * H00544 nhận thao tác từ E00297.
   */
  async function toggleFullScreen() {
    try {
      if (fullScreen) await document.exitFullscreen();
      else await stage.current.requestFullscreen();
    } catch {
      // The browser may decline fullscreen while the map stays usable.
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!api».
   * Nhận «layer» từ bên gọi.
   * Điểm gọi chính gồm «api.map.setMapTypeId».
   * Các lời gọi cập nhật gồm «setView», «setFailed».
   * Xử lý lỗi qua «catch».
   * H00545 nhận thao tác từ E00294, E00295.
   */
  function changeLayer(layer) {
    if (!api) return;
    try {
      api.map.setMapTypeId(layer);
      setView(layer);
    } catch {
      setFailed(true);
    }
  }

  /*
   * Điểm gọi chính gồm «onMarkerSelect».
   * Nhận «marker», «element» từ bên gọi.
   * Các lời gọi cập nhật gồm «setPopupKey».
   * H00546 nhận thao tác từ E00293.
   */
  function chooseMarker(marker, element) {
    trigger.current = element;
    onMarkerSelect?.(marker.id);
    setPopupKey(marker.id);
  }

  /*
   * Điểm gọi chính gồm «trigger.current.focus».
   * Các lời gọi cập nhật gồm «setPopupKey».
   * H00547 nhận thao tác từ E00298, E00299.
   */
  function closePopup() {
    setPopupKey(null);
    trigger.current?.focus({ preventScroll: true });
  }

  if (failed) return fallback;
  return (
    <div className="accommodation-map nh-google-map" role="region" aria-label={label || 'Bản đồ nhà trọ Google Maps'}>
      <div className="nh-map-stage" ref={stage}>
        <div className="nh-google-canvas" ref={host}>
          {sdk && <GoogleMapHost /* hiển thị phụ thuộc sdk · cập nhật qua setFailed. E00290 → H00540. */ onError={markFailed}><GoogleMapReact
            googleMapLoader={() => Promise.resolve(sdk.maps)}
            defaultCenter={initialCenter}
            defaultZoom={16}
            options={pickingLocation ? pickerOptions : mapOptions}
            overlayViewDivStyle={markerLayerStyle}
            yesIWantToUseGoogleMapApiInternals
            /* hiển thị phụ thuộc sdk · cập nhật qua setApi, setFailed. E00291 → H00540. */ onGoogleApiLoaded={({ map, maps }) => {
              if (map && maps) setApi({ map, maps });
              else markFailed();
            }}
            /* hiển thị phụ thuộc sdk · cập nhật qua setTilesReady. E00292. Setter cục bộ, xem effect khi giá trị đổi. */ onTilesLoaded={() => setTilesReady(true)}
          >
            {ready && !pickingLocation && markers.map(marker => (
              <PricePin
                key={marker.id}
                lat={marker.point[0]}
                lng={marker.point[1]}
                marker={marker}
                selected={marker.active ?? marker.id === selectedKey}
                /* hiển thị phụ thuộc ready && !pickingLocation · cập nhật qua setPopupKey. E00293 → H00546. */ onChoose={chooseMarker}
              />
            ))}
          </GoogleMapReact></GoogleMapHost>}
        </div>
        <div className="nh-map-layers" aria-label="Lớp nền bản đồ">
          <MotionButton type="button" disabled={!ready} aria-pressed={view === 'roadmap'} className={view === 'roadmap' ? 'active' : ''} /* «Bản đồ» · khóa khi !ready · xét !api · cập nhật qua setView, setFailed. E00294 → H00545. */ onClick={() => changeLayer('roadmap')}>
            <MapIcon size={17} aria-hidden="true" /> Bản đồ
          </MotionButton>
          <MotionButton type="button" disabled={!ready} aria-pressed={view === 'hybrid'} className={view === 'hybrid' ? 'active' : ''} /* «Vệ tinh» · khóa khi !ready · xét !api · cập nhật qua setView, setFailed. E00295 → H00545. */ onClick={() => changeLayer('hybrid')}>
            <Satellite size={17} aria-hidden="true" /> Vệ tinh
          </MotionButton>
          <MotionButton type="button" disabled={!ready} aria-label="Xem vị trí các ghim" /* «Xem vị trí các ghim» · khóa khi !ready · xét !api || !points.length · cập nhật qua setFailed. E00296 → H00542. */ onClick={fit}>
            <Focus size={17} aria-hidden="true" />
          </MotionButton>
          {document.fullscreenEnabled && (
            <MotionButton type="button" disabled={!ready} aria-label={fullScreen ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'} /* «fullScreen ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'» · khóa khi !ready · hiển thị phụ thuộc document.fullscreenEnabled · xét fullScreen. E00297 → H00544. */ onClick={toggleFullScreen}>
              {fullScreen ? <Minimize size={17} aria-hidden="true" /> : <Expand size={17} aria-hidden="true" />}
            </MotionButton>
          )}
        </div>
        {popup ? (
          <section
            className="nh-google-room-popup"
            ref={popupRef}
            aria-label={`Phòng tại ${popup.title}`}
            tabIndex={-1}
            /* hiển thị phụ thuộc nhánh của popup · cập nhật qua setPopupKey. E00298 → H00547. */ onKeyDown={event => {
              if (event.key === 'Escape') closePopup();
            }}
          >
            <header>
              <strong>{popup.title}</strong>
              <MotionButton type="button" aria-label="Đóng thông tin nhà trọ" /* «Đóng thông tin nhà trọ» · hiển thị phụ thuộc nhánh của popup · cập nhật qua setPopupKey. E00299 → H00547. */ onClick={closePopup}>
                <X size={17} aria-hidden="true" />
              </MotionButton>
            </header>
            {popup.popup}
          </section>
        ) : <div className="nh-map-hint">
          {legend ?? (pickingLocation ? 'Nhấn bản đồ hoặc kéo ghim để chọn vị trí' : 'Chọn ghim giá để xem nhà trọ')}
        </div>}
        {!ready && <div className="nh-map-loading" role="status">Đang kết nối Google Maps…</div>}
      </div>
    </div>
  );
}
