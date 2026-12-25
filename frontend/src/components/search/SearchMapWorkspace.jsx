/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý tìm kiếm · bản đồ.
 * Phụ thuộc nội bộ gồm «GoogleMapCanvas.jsx», «NearbyMapPlaces.jsx», «VietMapLayer.jsx», «SearchSkeletonGrid.jsx», «map-clustering.js», «map-location.js», «map-provider.js».
 * Được tham chiếu từ «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «money», «stopPropagation», «createPropertyPinIcon», «createClusterIcon», «escapeHtml», «createSearchOriginIcon», «focusMapPoints».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SearchMapWorkspace.jsx · F00394 · docs/modules/M09.md. Các thao tác có thể đi qua A00005.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import L from 'leaflet';
import {
  Circle,
  CircleMarker,
  MapContainer,
  Marker,
  Popup,
  TileLayer,
  useMap,
  useMapEvents,
} from 'react-leaflet';
import {
  ArrowUpRight,
  Building2,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Crosshair,
  Expand,
  Focus,
  Heart,
  LoaderCircle,
  Map as MapIcon,
  MapPin,
  Minimize,
  Minus,
  Plus,
  RotateCcw,
  Satellite,
  ScanSearch,
  ShieldCheck,
  Tags,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import NearbyMapPlaces from '../NearbyMapPlaces.jsx';
import VietMapLayer from '../VietMapLayer.jsx';
import GoogleMapCanvas, { googleMapsEnabled } from '../GoogleMapCanvas.jsx';
import { MapListSkeleton } from './SearchSkeletonGrid.jsx';
import { AREA_CENTERS } from '../../services/property-registration.js';
import { accommodationDetailUrl, roomCoordinates } from '../../services/map-location.js';
import {
  PREDEFINED_LOCATIONS,
  SEARCH_CAMPUSES,
  availabilityWarning,
  formatDistance,
  formatRadiusValue,
  nextSuggestedRadii,
  predefinedLocationForOrigin,
  resolveGeolocationError,
  searchCampusForOrigin,
  withSearchOrigin,
} from '../../services/search-origin.js';
import { MAP_PROVIDER, VIETMAP_KEY, vietmapSatelliteUrl } from '../../services/map-provider.js';
import {
  clusterCoordinateGroups,
  filterRoomsInBounds,
  formatPinPriceLabel,
  formatShortPrice,
  groupRoomsByCoordinate,
} from '../../services/map-clustering.js';
import 'leaflet/dist/leaflet.css';

const streetUrl = import.meta.env.VITE_MAP_TILE_URL || 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
const streetAttribution =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
  + (import.meta.env.VITE_MAP_TILE_ATTRIBUTION ? ` | ${import.meta.env.VITE_MAP_TILE_ATTRIBUTION}` : '');
const satelliteUrl = import.meta.env.VITE_MAP_SATELLITE_URL;
const satelliteAttribution = import.meta.env.VITE_MAP_SATELLITE_ATTRIBUTION;
const satelliteAvailable = Boolean(satelliteUrl && satelliteAttribution);
const labelsUrl = import.meta.env.VITE_MAP_LABELS_URL;
const labelsAttribution = import.meta.env.VITE_MAP_LABELS_ATTRIBUTION || '';

/*
 * Điểm gọi chính gồm «format».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «RoomPopupCard», «SearchMapWorkspace».
 * H01675 được tham chiếu từ RoomPopupCard, SearchMapWorkspace.
 */
const money = value => new Intl.NumberFormat('vi-VN').format(value);
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «el».
 * Nhận «el» từ bên gọi.
 * Điểm gọi chính gồm «L.DomEvent.disableClickPropagation», «L.DomEvent.disableScrollPropagation».
 */
const stopPropagation = el => {
  if (el) {
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «group.rooms.length > 1», «selected», «hovered».
 * Nhận «group», «{ selected = false, hovered = false } = {}» từ bên gọi.
 * Điểm gọi chính gồm «formatPinPriceLabel», «L.divIcon».
 * Điểm gọi trong mã gồm «SearchMapWorkspace».
 * H01677 được tham chiếu từ SearchMapWorkspace.
 */
function createPropertyPinIcon(group, { selected = false, hovered = false } = {}) {
  const priceText = formatPinPriceLabel(group.rooms);
  const isSponsored = group.rooms.some(room => Boolean(room.sponsored));
  const countBadge = group.rooms.length > 1 ? `<span class="nh-pin-count">${group.rooms.length}</span>` : '';
  const sponsoredTag = isSponsored ? '<span class="nh-pin-sponsored-dot" title="Được tài trợ">★</span>' : '';
  const stateClass = `${selected ? ' is-selected' : ''}${hovered ? ' is-hovered' : ''}${isSponsored ? ' is-sponsored' : ''}`;
  return L.divIcon({
    className: `nh-search-pin-marker${stateClass}`,
    html: `<div class="nh-search-pin-pill">
      ${sponsoredTag}
      <span class="nh-pin-home-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1Z"/>
          <path d="M9 21v-7h6v7"/>
        </svg>
      </span>
      <span class="nh-pin-price">${priceText}</span>
      ${countBadge}
    </div>`,
    iconSize: [116, 40],
    iconAnchor: [58, 42],
    popupAnchor: [0, -48],
  });
}

/*
 * Điểm gọi chính gồm «L.divIcon», «formatShortPrice».
 * Nhận «cluster» từ bên gọi.
 * Điểm gọi trong mã gồm «SearchMapWorkspace».
 * H01678 được tham chiếu từ SearchMapWorkspace.
 */
function createClusterIcon(cluster) {
  return L.divIcon({
    className: 'nh-search-cluster-marker',
    html: `<div class="nh-search-cluster-pill">
      <span class="nh-cluster-count">${cluster.propertyCount}</span>
      <span class="nh-cluster-price">Từ ${formatShortPrice(cluster.minPrice)}</span>
    </div>`,
    iconSize: [108, 40],
    iconAnchor: [54, 20],
  });
}

/*
 * Điểm gọi chính gồm «replace», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «createSearchOriginIcon».
 * H01679 được tham chiếu từ createSearchOriginIcon.
 */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/*
 * Điểm gọi chính gồm «slice», «String», «L.divIcon», «escapeHtml».
 * Nhận «label» từ bên gọi.
 * Điểm gọi trong mã gồm «SearchMapWorkspace», «originMarkerIcon».
 * H01680 được tham chiếu từ SearchMapWorkspace.
 */
function createSearchOriginIcon(label) {
  const shortLabel = String(label || 'Điểm tìm kiếm').slice(0, 26);
  return L.divIcon({
    className: 'nh-search-origin-marker',
    html: `<div class="nh-origin-pin-wrap">
      <span class="nh-origin-pin-label">${escapeHtml(shortLabel)}</span>
      <span class="nh-origin-pin-dot" aria-hidden="true">
        <span class="nh-origin-pin-core"></span>
      </span>
    </div>`,
    iconSize: [160, 56],
    iconAnchor: [80, 46],
    popupAnchor: [0, -44],
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «points.length === 1», «points.length > 1».
 * Nhận «map», «points», «animate = false» từ bên gọi.
 * Điểm gọi chính gồm «map.setView», «map.fitBounds».
 * Điểm gọi trong mã gồm «MapRuntimeController».
 * H01681 nhận thao tác từ E02103.
 */
function focusMapPoints(map, points, animate = false) {
  if (points.length === 1) {
    map.setView(points[0], 16, { animate });
  } else if (points.length > 1) {
    map.fitBounds(points, {
      paddingTopLeft: [48, 72],
      paddingBottomRight: [64, 52],
      maxZoom: 16,
      animate,
    });
  } else {
    map.setView(AREA_CENTERS['Tân Xã'], 14, { animate });
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!target || typeof target.closest !== 'function'».
 * Nhận «target» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «target.closest».
 * Điểm gọi trong mã gồm «click».
 * H01682 được tham chiếu từ click.
 */
function isInteractiveMapTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(
    target.closest(
      '.leaflet-marker-icon, .leaflet-popup, .leaflet-control, .nh-map-actions, .nh-map-layers, .nh-map-pick-banner, .nh-map-area-search, .nh-nearby-control, .nh-nearby-panel, button, a'
    )
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!cardSelectSignal?.seq || !cardSelectSignal.point», «marker».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [points]», «useEffect [map, onMapReady]», «useEffect [map, pointsKey, onZoomChange, programmaticMoveRef]».
 * Điểm gọi chính gồm «useMap», «useShouldReduceMotion», «useRef», «onMapReady», «useMapEvents», «focusMapPoints».
 * Các lời gọi cập nhật gồm «setTimeout».
 */
function MapRuntimeController({
  points,
  cardSelectSignal,
  markerRefs,
  pickMode,
  onMapPickLocation,
  onZoomChange,
  onUserViewportMoved,
  onPopupStateChange,
  programmaticMoveRef,
  onMapReady,
}) {
  const map = useMap();
  const reduceMotion = useShouldReduceMotion();
  /* Tính lại «pointsKey» khi phụ thuộc thay đổi, gồm «points». */
  /* Xử lý «pointsKey» trong phạm vi tìm kiếm · bản đồ. */
  const pointsKey = useMemo(() => JSON.stringify(points), [points]);
  /* Giữ «latestPoints» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const latestPoints = useRef(points);
  latestPoints.current = points;
  /* Giữ «pickModeRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pickModeRef = useRef(pickMode);
  pickModeRef.current = pickMode;
  /* Giữ «onMapPickRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const onMapPickRef = useRef(onMapPickLocation);
  onMapPickRef.current = onMapPickLocation;

  useEffect(() => {
    onMapReady?.(map);
  }, [map, onMapReady]);

  useMapEvents({
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!pickModeRef.current || !onMapPickRef.current», «isInteractiveMapTarget(event.originalEvent?.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «isInteractiveMapTarget», «event.latlng.wrap», «onMapPickRef.current».
     */
    click(event) {
      if (!pickModeRef.current || !onMapPickRef.current) return;
      if (isInteractiveMapTarget(event.originalEvent?.target)) return;
      const wrapped = event.latlng.wrap();
      onMapPickRef.current(wrapped.lat, wrapped.lng);
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «programmaticMoveRef.current».
     * Điểm gọi chính gồm «onZoomChange», «map.getZoom», «onUserViewportMoved», «map.getBounds».
     */
    zoomend() {
      onZoomChange(map.getZoom());
      if (programmaticMoveRef.current) {
        programmaticMoveRef.current = false;
        return;
      }
      onUserViewportMoved(map.getBounds());
    },
    /* Điểm gọi chính gồm «onUserViewportMoved», «map.getBounds». */
    dragend() {
      programmaticMoveRef.current = false;
      onUserViewportMoved(map.getBounds());
    },
    /* Điểm gọi chính gồm «onPopupStateChange». */
    popupopen() {
      onPopupStateChange?.(true);
    },
    /* Điểm gọi chính gồm «onPopupStateChange». */
    popupclose() {
      onPopupStateChange?.(false);
    },
  });

  /* Hiệu ứng liên quan đến «focusMapPoints», «onZoomChange», «map.getZoom» khi phụ thuộc thay đổi, gồm «map», «pointsKey», «onZoomChange», «programmaticMoveRef». Hàm trả về phụ trách dọn dẹp. K01898 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    programmaticMoveRef.current = true;
    focusMapPoints(map, latestPoints.current, false);
    onZoomChange(map.getZoom());
    const resetTimer = setTimeout(() => {
      programmaticMoveRef.current = false;
    }, 350);
    return () => clearTimeout(resetTimer);
  }, [map, pointsKey, onZoomChange, programmaticMoveRef]);

  /* Hiệu ứng liên quan đến «map.invalidateSize», «observer.observe», «map.getContainer» khi phụ thuộc thay đổi, gồm «map». Hàm trả về phụ trách dọn dẹp. K01899 · Có nhánh dọn tài nguyên qua observer.disconnect. */
  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

  /* Hiệu ứng liên quan đến «Math.max», «map.getZoom», «map.setView» khi phụ thuộc thay đổi, gồm «map», «cardSelectSignal», «markerRefs», «onZoomChange», «programmaticMoveRef», «reduceMotion». Hàm trả về phụ trách dọn dẹp. K01900 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (!cardSelectSignal?.seq || !cardSelectSignal.point) return undefined;
    programmaticMoveRef.current = true;
    const targetZoom = Math.max(map.getZoom(), 16);
    map.setView(cardSelectSignal.point, targetZoom, { animate: false });
    onZoomChange(targetZoom);

    const openTimer = setTimeout(() => {
      const marker = markerRefs.current.get(cardSelectSignal.groupId);
      if (marker) marker.openPopup();
      setTimeout(() => {
        programmaticMoveRef.current = false;
      }, 250);
    }, 60);

    return () => clearTimeout(openTimer);
  }, [map, cardSelectSignal, markerRefs, onZoomChange, programmaticMoveRef, reduceMotion]);

  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «locating», «expanded».
 * Nhận «{ points, expanded, onExpand, onLocateUser, locating, programmaticMoveRef, }» từ bên gọi.
 * Điểm gọi chính gồm «useMap», «useShouldReduceMotion».
 * Trả về cây giao diện cho React render.
 */
function MapControlBar({
  points,
  expanded,
  onExpand,
  onLocateUser,
  locating,
  programmaticMoveRef,
}) {
  const map = useMap();
  const reduce = useShouldReduceMotion();

  return (
    <div className="nh-map-actions" ref={stopPropagation}>
      <button
        type="button"
        className="nh-map-ctrl-btn"
        title="Vị trí hiện tại của bạn"
        aria-label="Vị trí hiện tại của bạn"
        disabled={locating}
        /* «Vị trí hiện tại của bạn» · khóa khi locating. E02102. */ onClick={() => onLocateUser(map)}
      >
        {locating ? <LoaderCircle size={18} className="spin" /> : <Crosshair size={18} />}
      </button>
      <button
        type="button"
        className="nh-map-ctrl-btn"
        title="Xem toàn bộ các ghim phòng"
        aria-label="Xem toàn bộ các ghim phòng"
        /* «Xem toàn bộ các ghim phòng» · xét points.length === 1. E02103 → H01681. */ onClick={() => {
          programmaticMoveRef.current = true;
          focusMapPoints(map, points, !reduce);
        }}
      >
        <Focus size={18} />
      </button>
      <button
        type="button"
        className="nh-map-ctrl-btn"
        title={expanded ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'}
        aria-label={expanded ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'}
        /* «expanded ? 'Thu gọn bản đồ' : 'Mở rộng bản đồ'» · điểm xử lý onExpand. E02104. */ onClick={onExpand}
      >
        {expanded ? <Minimize size={18} /> : <Expand size={18} />}
      </button>
      <div className="nh-map-zoom">
        <button
          type="button"
          className="nh-map-ctrl-btn"
          aria-label="Phóng to bản đồ"
          /* «Phóng to bản đồ» · điểm xử lý map.zoomIn. E02105. */ onClick={() => map.zoomIn(1, { animate: !reduce })}
        >
          <Plus size={19} />
        </button>
        <button
          type="button"
          className="nh-map-ctrl-btn"
          aria-label="Thu nhỏ bản đồ"
          /* «Thu nhỏ bản đồ» · điểm xử lý map.zoomOut. E02106. */ onClick={() => map.zoomOut(1, { animate: !reduce })}
        >
          <Minus size={19} />
        </button>
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!room.imageUrl || failed».
 * Nhận «{ room }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
function RoomThumb({ room }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);
  if (!room.imageUrl || failed) {
    return (
      <span className="nh-room-photo-placeholder" aria-hidden="true">
        <Building2 size={22} />
      </span>
    );
  }
  return <img src={room.imageUrl} alt="" loading="lazy" /* cập nhật qua setFailed. E02107. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «idx >= 0», «room.imageUrl», «room.availableRooms > 0».
 * Nhận «{ group, selectedId, origin, selectedLocation, onSelectRoom }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [selectedId, group.rooms]».
 * Điểm gọi chính gồm «group.rooms.findIndex», «useState», «withSearchOrigin», «accommodationDetailUrl», «predefinedLocationForOrigin», «searchCampusForOrigin».
 * Các lời gọi cập nhật gồm «setLocalIndex».
 * Trả về cây giao diện cho React render.
 */
function RoomPopupCard({ group, selectedId, origin, selectedLocation, onSelectRoom }) {
  const activeIndex = Math.max(0, group.rooms.findIndex(room => room.roomTypeId === selectedId));
  /* Trạng thái «localIndex» được cập nhật qua «setLocalIndex» trong «RoomPopupCard». K01904 · Nơi đặt lại gồm stepRoom. */
  const [localIndex, setLocalIndex] = useState(activeIndex);

  /* Hiệu ứng liên quan đến «group.rooms.findIndex», «setLocalIndex» khi phụ thuộc thay đổi, gồm «selectedId», «group.rooms». */
  useEffect(() => {
    const idx = group.rooms.findIndex(room => room.roomTypeId === selectedId);
    if (idx >= 0) setLocalIndex(idx);
  }, [selectedId, group.rooms]);

  const safeIndex = Math.min(localIndex, group.rooms.length - 1);
  const room = group.rooms[safeIndex];
  const detailUrl = withSearchOrigin(accommodationDetailUrl(room), origin);
  const predefined = predefinedLocationForOrigin(origin);
  const originLabel = selectedLocation?.label || predefined?.name || searchCampusForOrigin(origin)?.name || '';
  const total = group.rooms.length;

  /*
   * Điểm gọi chính gồm «onSelectRoom».
   * Nhận «delta» từ bên gọi.
   * Các lời gọi cập nhật gồm «setLocalIndex».
   * H01693 nhận thao tác từ E02108, E02109.
   */
  function stepRoom(delta) {
    const nextIdx = (safeIndex + delta + total) % total;
    setLocalIndex(nextIdx);
    onSelectRoom(group.rooms[nextIdx].roomTypeId);
  }

  return (
    <div className="nh-popup-card">
      {total > 1 && (
        <div className="nh-popup-switcher">
          <span className="nh-popup-switcher-label">
            Loại phòng {safeIndex + 1} / {total} tại địa chỉ này
          </span>
          <div className="nh-popup-switcher-btns">
            <button
              type="button"
              aria-label="Loại phòng trước"
              /* «Loại phòng trước» · hiển thị phụ thuộc total > 1 · cập nhật qua setLocalIndex. E02108 → H01693. */ onClick={e => {
                /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                e.stopPropagation();
                stepRoom(-1);
              }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              aria-label="Loại phòng tiếp theo"
              /* «Loại phòng tiếp theo» · hiển thị phụ thuộc total > 1 · cập nhật qua setLocalIndex. E02109 → H01693. */ onClick={e => {
                /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                e.stopPropagation();
                stepRoom(1);
              }}
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      )}

      <div className="nh-popup-media">
        {room.imageUrl ? (
          <img
            src={room.imageUrl}
            alt={`${room.propertyName} – ${room.roomTypeName}`}
            loading="lazy"
            /* hiển thị phụ thuộc nhánh của room.imageUrl. E02110. */ onError={event => {
              event.currentTarget.style.display = 'none';
            }}
          />
        ) : (
          <div className="nh-popup-media-fallback" aria-hidden="true">
            <Building2 size={28} />
          </div>
        )}
        <span className={`nh-popup-avail${room.availableRooms > 0 ? ' is-open' : ''}`}>
          {room.availableRooms > 0 ? `Còn ${room.availableRooms} phòng` : 'Hết phòng'}
        </span>
      </div>

      <div className="nh-popup-body">
        <div className="nh-popup-property">{room.propertyName}</div>
        <div className="nh-popup-room-type">{room.roomTypeName}</div>
        <div className="nh-popup-price">
          <strong>{money(room.price)} đ</strong>
          <span>/tháng</span>
          {Number.isFinite(room.areaSqm) && <span className="nh-popup-area">· {room.areaSqm} m²</span>}
        </div>
        {room.address && (
          <p className="nh-popup-address">
            <MapPin size={12} aria-hidden="true" />
            <span>{room.address}</span>
          </p>
        )}
        {origin && (
          <p className="nh-popup-distance" title="Khoảng cách đường chim bay">
            {originLabel ? `Cách ${originLabel}` : 'Khoảng cách'}: <strong>{formatDistance(room.distanceKm)}</strong>{' '}
            <small>(đường chim bay)</small>
          </p>
        )}
        <Link className="nh-popup-cta" /* «Xem chi tiết» · Đích theo to. E02111. */ to={detailUrl}>
          Xem chi tiết
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!google».
 * Nhận «{ google, children }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function SearchMapCanvas({ google, children }) {
  if (!google) return children;
  return (
    <div className="nh-map-canvas-wrap accommodation-map">
      <GoogleMapCanvas {...google} browse fallback={children} />
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «(useVietmap || satelliteAvailable) && import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite'», «!pickMode», «showGoogleMap».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useMemo [rooms]», «useEffect [originKey, roomIdsSignature]».
 * Điểm gọi chính gồm «useState», «useMotionTokens», «useRef», «useShouldReduceMotion», «join», «rooms.map».
 * Các lời gọi cập nhật gồm «setActiveBounds», «setPendingBounds», «setShowGoogleMap», «setSelectedId», «setCardSelectSignal», «setMobileSheetOpen».
 * Trả về cây giao diện cho React render.
 */
export default function SearchMapWorkspace({
  rooms = [],
  loading = false,
  origin = null,
  selectedLocation = null,
  radiusKm = null,
  pickMode = false,
  onExitPickMode = null,
  onMapPickLocation = null,
  onCampusSelect,
  onExpandRadius = null,
  onResetLocation = null,
  favorites = null,
  onSaveFavorite = null,
  onResetFilters = null,
  error = '',
  onRetry,
  onOpenFilters,
}) {
  /* Trạng thái «selectedId» được cập nhật qua «setSelectedId» trong «SearchMapWorkspace». */
  const [selectedId, setSelectedId] = useState(null);
  /* Trạng thái «hoveredGroupId» được cập nhật qua «setHoveredGroupId». */
  const [hoveredGroupId, setHoveredGroupId] = useState(null);
  /* Trạng thái «cardSelectSignal» được cập nhật qua «setCardSelectSignal» trong «SearchMapWorkspace». */
  const [cardSelectSignal, setCardSelectSignal] = useState({ seq: 0, id: null, groupId: null, point: null });
  /* Trạng thái «mapZoom» được cập nhật qua «setMapZoom». */
  const [mapZoom, setMapZoom] = useState(14);
  /* Trạng thái «pendingBounds» được cập nhật qua «setPendingBounds» trong «SearchMapWorkspace». */
  const [pendingBounds, setPendingBounds] = useState(null);
  /* Trạng thái «activeBounds» được cập nhật qua «setActiveBounds» trong «SearchMapWorkspace». */
  const [activeBounds, setActiveBounds] = useState(null);
  /* Trạng thái «popupOpen» được cập nhật qua «setPopupOpen». */
  const [popupOpen, setPopupOpen] = useState(false);
  /* Trạng thái «expanded» được cập nhật qua «setExpanded». K01913 · Ban đầu false. true là mở rộng, false là thu gọn. Nơi đặt lại gồm onKey. */
  const [expanded, setExpanded] = useState(false);
  /* Trạng thái «mobileSheetOpen» được cập nhật qua «setMobileSheetOpen» trong «SearchMapWorkspace». */
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  /* Trạng thái «showGoogleMap» được cập nhật qua «setShowGoogleMap» trong «SearchMapWorkspace». */
  const [showGoogleMap, setShowGoogleMap] = useState(googleMapsEnabled);
  const { transition: motionTransition } = useMotionTokens();

  // Tile layer & error states
  const useVietmap = MAP_PROVIDER === 'vietmap';
  /* Trạng thái «tileState» được cập nhật qua «setTileState» trong «SearchMapWorkspace». K01917 · Nơi đặt lại gồm load, tileerror. */
  const [tileState, setTileState] = useState('loading');
  /* Trạng thái «vietmapFailed» được cập nhật qua «setVietmapFailed» trong «SearchMapWorkspace». K01918 · Nơi đặt lại gồm tileerror. */
  const [vietmapFailed, setVietmapFailed] = useState({});
  /* Trạng thái «view» được cập nhật qua «setView» trong «SearchMapWorkspace». K01919 · Nơi đặt lại gồm tileerror. */
  const [view, setView] = useState(
    (useVietmap || satelliteAvailable) && import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite'
      ? 'satellite'
      : 'street'
  );
  /* Trạng thái «showLabels» được cập nhật qua «setShowLabels». */
  const [showLabels, setShowLabels] = useState(true);
  /* Trạng thái «tileRevision» được cập nhật qua «setTileRevision». */
  const [tileRevision, setTileRevision] = useState(0);

  // Geolocation state
  /* Trạng thái «userLocation» được cập nhật qua «setUserLocation» trong «SearchMapWorkspace». */
  const [userLocation, setUserLocation] = useState(null);
  /* Trạng thái «locating» được cập nhật qua «setLocating» trong «SearchMapWorkspace». */
  const [locating, setLocating] = useState(false);
  /* Trạng thái «geoError» được cập nhật qua «setGeoError» trong «SearchMapWorkspace». */
  const [geoError, setGeoError] = useState('');

  /* Giữ «mapInstanceRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mapInstanceRef = useRef(null);
  /* Giữ «markerRefs» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const markerRefs = useRef(new Map());
  /* Giữ «cardRefs» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const cardRefs = useRef(new Map());
  /* Giữ «programmaticMoveRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const programmaticMoveRef = useRef(false);
  /* Giữ «tileTimerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tileTimerRef = useRef();
  /* Giữ «tileFailuresRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const tileFailuresRef = useRef(false);
  /* Giữ «shellRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const shellRef = useRef(null);
  const reduceMotion = useShouldReduceMotion();

  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. K01933 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => () => clearTimeout(tileTimerRef.current), []);

  const originKey = [origin?.originLat, origin?.originLng, radiusKm].join(':');
  // A new search origin or result set invalidates the last viewport filter.
  /* Tính lại «roomIdsSignature» khi phụ thuộc thay đổi, gồm «rooms». */
  /* Điểm gọi chính gồm «join», «rooms.map». */
  const roomIdsSignature = useMemo(() => rooms.map(r => r.roomTypeId).join(','), [rooms]);
  /* Hiệu ứng liên quan đến «setActiveBounds», «setPendingBounds» khi phụ thuộc thay đổi, gồm «originKey», «roomIdsSignature». */
  useEffect(() => {
    setActiveBounds(null);
    setPendingBounds(null);
  }, [originKey, roomIdsSignature]);

  // Exit pick mode cleanly with Escape key; force Leaflet canvas while pick mode is active
  /* Hiệu ứng liên quan đến «setShowGoogleMap», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «pickMode», «expanded», «showGoogleMap», «onExitPickMode». Hàm trả về phụ trách dọn dẹp. K01936 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!pickMode) return undefined;
    if (showGoogleMap) setShowGoogleMap(false);
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape' && !expanded».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «onExitPickMode».
     */
    const onKey = event => {
      if (event.key === 'Escape' && !expanded) onExitPickMode?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pickMode, expanded, showGoogleMap, onExitPickMode]);

  // Fullscreen keyboard Escape handling
  /* Hiệu ứng liên quan đến «setExpanded», «document.addEventListener», «document.removeEventListener» khi phụ thuộc thay đổi, gồm «expanded». Hàm trả về phụ trách dọn dẹp. K01937 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    if (!expanded) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Các lời gọi cập nhật gồm «setExpanded».
     */
    const onKey = event => {
      if (event.key === 'Escape') setExpanded(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  /* Tính lại «locatedRooms» khi phụ thuộc thay đổi, gồm «rooms». */
  /* Điểm gọi chính gồm «rooms.filter». */
  const locatedRooms = useMemo(() => rooms.filter(roomCoordinates), [rooms]);
  /* Tính lại «visibleRooms» khi phụ thuộc thay đổi, gồm «locatedRooms», «activeBounds». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «activeBounds».
   * Điểm gọi chính gồm «filterRoomsInBounds».
   */
  const visibleRooms = useMemo(
    () => (activeBounds ? filterRoomsInBounds(locatedRooms, activeBounds) : locatedRooms),
    [locatedRooms, activeBounds]
  );

  /* Tính lại «groups» khi phụ thuộc thay đổi, gồm «visibleRooms». */
  /* Điểm gọi chính gồm «groupRoomsByCoordinate». */
  const groups = useMemo(() => groupRoomsByCoordinate(visibleRooms), [visibleRooms]);
  /* Tính lại «clusters» khi phụ thuộc thay đổi, gồm «groups», «mapZoom». */
  /* Điểm gọi chính gồm «clusterCoordinateGroups». */
  const clusters = useMemo(() => clusterCoordinateGroups(groups, mapZoom), [groups, mapZoom]);

  /* Tính lại «roomToGroupKey» khi phụ thuộc thay đổi, gồm «groups». */
  /* Điểm gọi chính gồm «map.set». */
  const roomToGroupKey = useMemo(() => {
    const map = new Map();
    for (const group of groups) {
      for (const room of group.rooms) {
        map.set(room.roomTypeId, group.id);
      }
    }
    return map;
  }, [groups]);

  /* Tính lại «selectedRoom» khi phụ thuộc thay đổi, gồm «locatedRooms», «selectedId». */
  /* Điểm gọi chính gồm «locatedRooms.find». */
  const selectedRoom = useMemo(
    () => locatedRooms.find(room => room.roomTypeId === selectedId) || null,
    [locatedRooms, selectedId]
  );

  /* Tính lại «propertyCount» khi phụ thuộc thay đổi, gồm «visibleRooms». */
  /* Điểm gọi chính gồm «visibleRooms.map». */
  const propertyCount = useMemo(
    () => new Set(visibleRooms.map(room => room.propertyId)).size,
    [visibleRooms]
  );

  const campus = searchCampusForOrigin(origin);
  const predefined = predefinedLocationForOrigin(origin);
  const activeLocationLabel = selectedLocation?.label || predefined?.name || campus?.name || 'Vị trí đã chọn trên bản đồ';
  const originPoint = origin ? [origin.originLat, origin.originLng] : null;
  const radiusArea = originPoint && radiusKm ? { center: originPoint, meters: radiusKm * 1000 } : null;
  /* Tính lại «originMarkerIcon» khi phụ thuộc thay đổi, gồm «biểu thức», «activeLocationLabel». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «originPoint».
   * Điểm gọi chính gồm «createSearchOriginIcon».
   */
  const originMarkerIcon = useMemo(
    () => (originPoint ? createSearchOriginIcon(activeLocationLabel) : null),
    [originPoint ? `${originPoint[0]},${originPoint[1]}` : '', activeLocationLabel]
  );
  const campusMarkers = PREDEFINED_LOCATIONS.map(place => ({
    id: place.id,
    point: [place.origin.originLat, place.origin.originLng],
    title: place.name,
    landmarkLabel: place.mapLabel,
    active: place.id === predefined?.id,
    popup: (
      <div className="nh-map-landmark-popup">
        <p>{place.site}</p>
        {place.id === predefined?.id ? (
          <span>Đang dùng làm mốc tìm phòng</span>
        ) : (
          <button type="button" /* «Tìm phòng quanh đây» · hiển thị phụ thuộc nhánh của place.id === predefined?.id. E02112. Tra nơi truyền E03411. */ onClick={() => onCampusSelect?.(place)}>
            Tìm phòng quanh đây
          </button>
        )}
      </div>
    ),
  }));
  /* Tính lại «fitPoints» khi phụ thuộc thay đổi, gồm «groups», «origin», «radiusKm». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «origin && radiusKm», «origin».
   * Điểm gọi chính gồm «toBounds», «L.latLng», «map», «bounds.getSouthWest», «bounds.getNorthEast», «groups.map».
   */
  const fitPoints = useMemo(() => {
    if (origin && radiusKm) {
      const bounds = L.latLng(origin.originLat, origin.originLng).toBounds(radiusKm * 2000);
      return [bounds.getSouthWest(), bounds.getNorthEast()].map(({ lat, lng }) => [lat, lng]);
    }
    const points = groups.map(group => group.point);
    if (origin) return [[origin.originLat, origin.originLng], ...points];
    return [...SEARCH_CAMPUSES.map(school => [school.origin.originLat, school.origin.originLng]), ...points];
  }, [groups, origin, radiusKm]);

  /* Giữ tham chiếu hàm «handleMapReady» với danh sách phụ thuộc rỗng. */
  /*
   * Xử lý thao tác «handleMapReady» trong phạm vi bản đồ.
   * Nhận «map» từ bên gọi.
   */
  const handleMapReady = useCallback(map => {
    mapInstanceRef.current = map;
  }, []);

  /* Giữ tham chiếu hàm «handleUserViewportMoved» với danh sách phụ thuộc rỗng. */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!bounds».
   * Nhận «bounds» từ bên gọi.
   * Điểm gọi chính gồm «bounds.getNorth», «bounds.getSouth», «bounds.getEast», «bounds.getWest».
   * Các lời gọi cập nhật gồm «setPendingBounds».
   */
  const handleUserViewportMoved = useCallback(bounds => {
    if (!bounds) return;
    setPendingBounds({
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    });
  }, []);

  /* Giữ tham chiếu hàm «handleSelectCard» khi phụ thuộc thay đổi, gồm «roomToGroupKey». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «point && groupId».
   * Nhận «room» từ bên gọi.
   * Điểm gọi chính gồm «roomCoordinates», «roomToGroupKey.get».
   * Các lời gọi cập nhật gồm «setPendingBounds», «setSelectedId», «setCardSelectSignal», «setMobileSheetOpen».
   */
  const handleSelectCard = useCallback(
    room => {
      const point = roomCoordinates(room);
      const groupId = roomToGroupKey.get(room.roomTypeId);
      setPendingBounds(null);
      setSelectedId(room.roomTypeId);
      if (point && groupId) {
        setCardSelectSignal(prev => ({
          seq: prev.seq + 1,
          id: room.roomTypeId,
          groupId,
          point,
        }));
      }
      setMobileSheetOpen(false);
    },
    [roomToGroupKey]
  );

  /* Giữ tham chiếu hàm «handleMarkerClick» khi phụ thuộc thay đổi, gồm «selectedId», «reduceMotion». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «alreadyInGroup», «cardEl», «reduceMotion».
   * Nhận «group» từ bên gọi.
   * Điểm gọi chính gồm «group.rooms.find», «cardRefs.current.get», «cardEl.scrollIntoView».
   * Các lời gọi cập nhật gồm «setSelectedId».
   * Điểm gọi trong mã gồm «onMarkerSelect», «click».
   */
  const handleMarkerClick = useCallback(
    group => {
      const alreadyInGroup = group.rooms.find(r => r.roomTypeId === selectedId);
      const nextId = alreadyInGroup ? alreadyInGroup.roomTypeId : group.rooms[0].roomTypeId;
      setSelectedId(nextId);
      const cardEl = cardRefs.current.get(nextId);
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest' });
      }
    },
    [selectedId, reduceMotion]
  );

  /* Giữ tham chiếu hàm «handleClusterClick» khi phụ thuộc thay đổi, gồm «reduceMotion». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!map».
   * Nhận «cluster» từ bên gọi.
   * Điểm gọi chính gồm «map.fitBounds».
   * Điểm gọi trong mã gồm «click».
   */
  const handleClusterClick = useCallback(
    cluster => {
      const map = mapInstanceRef.current;
      if (!map) return;
      programmaticMoveRef.current = true;
      map.fitBounds(cluster.bounds, {
        padding: [56, 56],
        maxZoom: 16,
        animate: !reduceMotion,
      });
    },
    [reduceMotion]
  );

  /* Giữ tham chiếu hàm «handleLocateUser» khi phụ thuộc thay đổi, gồm «reduceMotion». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!navigator.geolocation», «typeof window !== 'undefined' && window.isSecureContext === false».
   * Nhận «map» từ bên gọi.
   * Điểm gọi chính gồm «resolveGeolocationError», «navigator.geolocation.getCurrentPosition», «map.setView».
   * Các lời gọi cập nhật gồm «setGeoError», «setLocating», «setUserLocation».
   */
  const handleLocateUser = useCallback(
    map => {
      if (!navigator.geolocation) {
        setGeoError(resolveGeolocationError(null, { supported: false }));
        return;
      }
      if (typeof window !== 'undefined' && window.isSecureContext === false) {
        setGeoError(resolveGeolocationError(null, { supported: true, isSecureContext: false }));
        return;
      }
      setLocating(true);
      setGeoError('');
      navigator.geolocation.getCurrentPosition(
        pos => {
          setLocating(false);
          const next = {
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
            accuracy: Math.min(pos.coords.accuracy || 60, 500),
          };
          setUserLocation(next);
          programmaticMoveRef.current = true;
          map.setView([next.lat, next.lng], 15, { animate: !reduceMotion });
        },
        err => {
          setLocating(false);
          setGeoError(resolveGeolocationError(err, { supported: true, isSecureContext: true }));
        },
        { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
      );
    },
    [reduceMotion]
  );

  const vietmapActive = useVietmap && !vietmapFailed[view];
  const hasSatellite = (useVietmap && !vietmapFailed.satellite) || satelliteAvailable;

  /* Giữ tham chiếu hàm «startTileLoading» khi phụ thuộc thay đổi, gồm «vietmapActive», «view». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «vietmapActive», «view === 'satellite'».
   * Điểm gọi chính gồm «clearTimeout».
   * Các lời gọi cập nhật gồm «setTileState», «setTimeout», «setVietmapFailed», «setView».
   * K01953 · Có nhánh dọn tài nguyên qua clearTimeout.
   */
  const startTileLoading = useCallback(() => {
    clearTimeout(tileTimerRef.current);
    tileFailuresRef.current = false;
    setTileState('loading');
    tileTimerRef.current = setTimeout(() => {
      if (vietmapActive) {
        setVietmapFailed(prev => ({ ...prev, [view]: true }));
        if (view === 'satellite') setView('street');
      } else {
        setTileState('error');
      }
    }, 15000);
  }, [vietmapActive, view]);

  /* Tính lại «tileEvents» khi phụ thuộc thay đổi, gồm «startTileLoading», «vietmapActive», «view». */
  /* Xử lý «tileEvents» trong phạm vi tìm kiếm · bản đồ. */
  const tileEvents = useMemo(
    () => ({
      loading: startTileLoading,
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «tileFailuresRef.current».
       * Điểm gọi chính gồm «clearTimeout».
       * Các lời gọi cập nhật gồm «setTileState».
       */
      load: () => {
        clearTimeout(tileTimerRef.current);
        setTileState(tileFailuresRef.current ? 'error' : 'ready');
      },
      /*
       * Các điều kiện ảnh hưởng đến kết quả gồm «vietmapActive», «view === 'satellite'».
       * Điểm gọi chính gồm «clearTimeout».
       * Các lời gọi cập nhật gồm «setVietmapFailed», «setView», «setTileState».
       */
      tileerror: () => {
        tileFailuresRef.current = true;
        clearTimeout(tileTimerRef.current);
        if (vietmapActive) {
          setVietmapFailed(prev => ({ ...prev, [view]: true }));
          if (view === 'satellite') setView('street');
          setTileState('loading');
        } else {
          setTileState('error');
        }
      },
    }),
    [startTileLoading, vietmapActive, view]
  );

  const activeTileUrl =
    view === 'satellite'
      ? vietmapActive
        ? vietmapSatelliteUrl(VIETMAP_KEY)
        : satelliteUrl
      : streetUrl;
  const activeAttribution = vietmapActive
    ? '&copy; <a href="https://vietmap.vn/">VIETMAP</a>'
    : view === 'satellite'
      ? satelliteAttribution
      : streetAttribution;

  const googleMapProps = showGoogleMap && !pickMode ? {
    points: fitPoints,
    markers: [
      ...campusMarkers,
      ...(originPoint && !predefined ? [{ id: 'search-origin', point: originPoint, title: activeLocationLabel, landmarkLabel: 'Mốc tìm', active: true }] : []),
      ...groups.map(group => ({
        id: group.id,
        point: group.point,
        title: group.title,
        price: formatPinPriceLabel(group.rooms),
        popup: <RoomPopupCard group={group} selectedId={selectedId} origin={origin} selectedLocation={selectedLocation} /* hiển thị phụ thuộc nhánh của showGoogleMap && !pickMode · cập nhật qua setSelectedId. E02113. Setter cục bộ, xem effect khi giá trị đổi. */ onSelectRoom={setSelectedId} />,
      })),
    ],
    selectedKey: roomToGroupKey.get(selectedId),
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «group».
     * Nhận «id» · định danh từ bên gọi.
     * Điểm gọi chính gồm «groups.find», «handleMarkerClick».
     */
    onMarkerSelect: id => {
      const group = groups.find(item => item.id === id);
      if (group) handleMarkerClick(group);
    },
    focusRequest: cardSelectSignal.seq,
    focusPoint: cardSelectSignal.point,
    radiusArea,
    legend: 'Chọn ghim địa điểm để tìm phòng xung quanh, hoặc chọn ghim giá để xem nhà trọ.',
  } : null;

  const suggestedRadii = origin && radiusKm ? nextSuggestedRadii(radiusKm) : [];

  return (
    <section
      ref={shellRef}
      className={`nh-map-explorer nh-map-redesign${expanded ? ' is-expanded' : ''}`}
      aria-label="Bản đồ khám phá phòng trọ Hòa Lạc"
    >
      <div className="nh-map-search-heading">
        <h3>
          {origin
            ? `Phòng trọ quanh ${activeLocationLabel}${radiusKm ? ` · ${formatRadiusValue(radiusKm)}` : ''}`
            : 'Bản đồ nhà trọ Hòa Lạc'}
        </h3>
        {googleMapsEnabled && !pickMode && (
          <button type="button" className="p-button" /* hiển thị phụ thuộc googleMapsEnabled && !pickMode · cập nhật qua setShowGoogleMap. E02114. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowGoogleMap(value => !value)}>
            {showGoogleMap ? 'Dùng OpenStreetMap' : 'Dùng Google Maps'}
          </button>
        )}
      </div>
      <div className="nh-map-split-layout">
        {/* LEFT SIDEBAR: ROOM LIST (33% on desktop, bottom sheet on mobile) */}
        <aside
          className={`nh-map-sidebar${mobileSheetOpen ? ' is-sheet-open' : ''}`}
          aria-label="Danh sách phòng trên bản đồ"
        >
          <button
            type="button"
            className="nh-mobile-sheet-handle"
            aria-expanded={mobileSheetOpen}
            /* cập nhật qua setMobileSheetOpen. E02115. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMobileSheetOpen(v => !v)}
          >
            <span className="nh-sheet-pill" aria-hidden="true" />
            <span className="nh-sheet-handle-row">
              <strong>
                {loading
                  ? 'Đang cập nhật phòng...'
                  : `${visibleRooms.length} loại phòng · ${propertyCount} nhà trọ`}
              </strong>
              <span className="nh-sheet-toggle-text">
                {mobileSheetOpen ? (
                  <>Thu gọn <ChevronDown size={15} /></>
                ) : (
                  <>Xem danh sách <ChevronUp size={15} /></>
                )}
              </span>
            </span>
          </button>

          <div className="nh-map-sidebar-header">
            <div>
              <strong>Danh sách phòng trên bản đồ</strong>
              <span className="nh-map-sidebar-sub">
                {activeBounds
                  ? `${visibleRooms.length} / ${locatedRooms.length} phòng trong vùng đang xem`
                  : `${propertyCount} nhà trọ · ${locatedRooms.length} loại phòng có tọa độ`}
              </span>
            </div>
            {activeBounds && (
              <button
                type="button"
                className="nh-map-clear-bounds"
                /* «Hiện tất cả» · hiển thị phụ thuộc activeBounds · cập nhật qua setActiveBounds, setPendingBounds. E02116. */ onClick={() => {
                  setActiveBounds(null);
                  setPendingBounds(null);
                }}
              >
                Hiện tất cả
              </button>
            )}
          </div>

          <div className="nh-map-sidebar-list">
            {loading && !visibleRooms.length ? (
              <MapListSkeleton count={4} />
            ) : error || !rooms.length ? (
              <div className="nh-map-sidebar-empty" role={error ? 'alert' : 'status'}>
                <strong>{error ? 'Không thể tải danh sách nhà trọ' : 'Không tìm thấy phòng trọ phù hợp'}</strong>
                <p>
                  {error
                    || (origin && radiusKm
                      ? `Không có phòng trọ nào trong bán kính ${formatRadiusValue(radiusKm)} quanh ${activeLocationLabel}. Hãy thử mở rộng bán kính hoặc điều chỉnh bộ lọc.`
                      : 'Thử mở rộng tiêu chí tìm kiếm hoặc chọn vị trí khác.')}
                </p>
                {!error && suggestedRadii.length > 0 && onExpandRadius && (
                  <div className="nh-empty-radius-suggestions">
                    {suggestedRadii.map(nextKm => (
                      <button
                        key={String(nextKm)}
                        type="button"
                        className="nh-empty-radius-btn"
                        /* hiển thị phụ thuộc !error && suggestedRadii.length > 0 && onExpandRadius. E02117. Tra nơi truyền E03412. */ onClick={() => onExpandRadius(nextKm)}
                      >
                        {nextKm ? `Mở rộng ${nextKm} km` : 'Không giới hạn'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="nh-map-empty-actions">
                  <button type="button" className="nh-map-sidebar-reset" /* hiển thị phụ thuộc nhánh của error || !rooms.length. E02118. */ onClick={error ? onRetry : onOpenFilters}>
                    {error ? 'Thử tải phòng lại' : 'Chỉnh bộ lọc'}
                  </button>
                  {!error && origin && onResetLocation && (
                    <button type="button" className="nh-map-sidebar-reset subtle" /* «Đặt lại vị trí» · hiển thị phụ thuộc !error && origin && onResetLocation. E02119. Tra nơi truyền E03413. */ onClick={onResetLocation}>
                      Đặt lại vị trí
                    </button>
                  )}
                </div>
              </div>
            ) : !visibleRooms.length ? (
              <div className="nh-map-sidebar-empty">
                <MapPin size={24} aria-hidden="true" />
                <p>
                  {activeBounds
                    ? 'Không có phòng nào trong khung bản đồ hiện tại.'
                    : 'Chưa có phòng nào có tọa độ bản đồ khớp bộ lọc này.'}
                </p>
                {activeBounds ? (
                  <button
                    type="button"
                    className="nh-map-sidebar-reset"
                    /* «Xem lại toàn bộ khu vực» · hiển thị phụ thuộc nhánh của activeBounds · cập nhật qua setActiveBounds, setPendingBounds. E02120. */ onClick={() => {
                      setActiveBounds(null);
                      setPendingBounds(null);
                    }}
                  >
                    <RotateCcw size={14} /> Xem lại toàn bộ khu vực
                  </button>
                ) : (
                  onResetFilters && (
                    <button
                      type="button"
                      className="nh-map-sidebar-reset"
                      /* «Xóa bộ lọc» · hiển thị phụ thuộc onResetFilters. E02121. Tra nơi truyền E03415. */ onClick={onResetFilters}
                    >
                      <RotateCcw size={14} /> Xóa bộ lọc
                    </button>
                  )
                )}
              </div>
            ) : (
              visibleRooms.map(room => {
                const isSelected = selectedId === room.roomTypeId;
                const groupKey = roomToGroupKey.get(room.roomTypeId);
                const isSaved = favorites ? favorites.isSaved(room.roomTypeId) : false;
                const saveBusy = favorites ? favorites.busy(room.roomTypeId) : false;
                return (
                  <article
                    key={room.roomTypeId}
                    ref={node => {
                      if (node) cardRefs.current.set(room.roomTypeId, node);
                      else cardRefs.current.delete(room.roomTypeId);
                    }}
                    className={`nh-map-list-card${isSelected ? ' is-selected' : ''}`}
                    data-room-id={room.roomTypeId}
                    /* hiển thị phụ thuộc nhánh của !visibleRooms.length · cập nhật qua setHoveredGroupId. E02122. Setter cục bộ, xem effect khi giá trị đổi. */ onMouseEnter={() => setHoveredGroupId(groupKey || null)}
                    /* hiển thị phụ thuộc nhánh của !visibleRooms.length · cập nhật qua setHoveredGroupId. E02123. Setter cục bộ, xem effect khi giá trị đổi. */ onMouseLeave={() => setHoveredGroupId(prev => (prev === groupKey ? null : prev))}
                  >
                    <button
                      type="button"
                      className="nh-map-list-card-btn"
                      aria-pressed={isSelected}
                      aria-label={`Xem vị trí ${room.propertyName} – ${room.roomTypeName}`}
                      /* hiển thị phụ thuộc nhánh của !visibleRooms.length · xét point && groupId · cập nhật qua setPendingBounds, setSelectedId, setCardSelectSignal. E02124 → H01710. */ onClick={() => handleSelectCard(room)}
                    >
                      <span className="nh-map-list-thumb">
                        <RoomThumb room={room} />
                        {isSelected && (
                          <span className="nh-map-list-chosen" aria-hidden="true">
                            <Check size={12} strokeWidth={3} />
                          </span>
                        )}
                      </span>

                      <span className="nh-map-list-content">
                        <span className="nh-map-list-badges">
                          <span className="nh-map-verified-pill">
                            <ShieldCheck size={11} aria-hidden="true" />
                            Đã xác minh
                          </span>
                          <span className={`nh-map-avail-pill${room.availableRooms > 0 ? ' is-open' : ''}`}>
                            {room.availableRooms > 0 ? `Còn ${room.availableRooms} phòng` : 'Hết phòng'}
                          </span>
                        </span>

                        <span className="nh-map-list-property">{room.propertyName}</span>
                        <span className="nh-map-list-type">{room.roomTypeName}</span>

                        <span className="nh-map-list-address">
                          <MapPin size={12} aria-hidden="true" />
                          <span>{room.address || 'Khu vực Hòa Lạc'}</span>
                        </span>

                        {origin && (
                          <span className="nh-map-list-distance" title="Khoảng cách đường chim bay">
                            Cách {activeLocationLabel}: {formatDistance(room.distanceKm)}
                          </span>
                        )}

                        {room.availabilityStale === true && (
                          <span className="nh-map-list-stale">{availabilityWarning}</span>
                        )}

                        <span className="nh-map-list-price">
                          <strong>{money(room.price)} đ</strong>
                          <small>/tháng</small>
                          {Number.isFinite(room.areaSqm) && (
                            <span className="nh-map-list-area">· {room.areaSqm} m²</span>
                          )}
                        </span>
                      </span>
                    </button>

                    {onSaveFavorite && (
                      <button
                        type="button"
                        className={`nh-map-fav-btn${isSaved ? ' active' : ''}`}
                        aria-label={`${isSaved ? 'Bỏ lưu' : 'Lưu'} ${room.propertyName} – ${room.roomTypeName}`}
                        aria-pressed={isSaved}
                        disabled={saveBusy}
                        title={isSaved ? 'Bỏ yêu thích' : 'Lưu vào yêu thích'}
                        /* «isSaved ? 'Bỏ yêu thích' : 'Lưu vào yêu thích'» · khóa khi saveBusy · hiển thị phụ thuộc onSaveFavorite. E02125. Tra nơi truyền E03414. */ onClick={event => {
                          /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                          event.stopPropagation();
                          onSaveFavorite(room.roomTypeId);
                        }}
                      >
                        <Heart size={16} />
                      </button>
                    )}
                  </article>
                );
              })
            )}
          </div>

          <footer className="nh-map-sidebar-footer">
            <span className="nh-map-legend-dot" aria-hidden="true" />
            <span>
              Hiển thị {visibleRooms.length}/{rooms.length} loại phòng có tọa độ
            </span>
          </footer>
        </aside>


        <SearchMapCanvas google={googleMapProps}>
        <div className="nh-map-canvas-wrap accommodation-map">
          <div className={`nh-map-stage${pickMode ? ' is-pick-mode' : ''}`}>
            <MapContainer
              center={AREA_CENTERS['Tân Xã']}
              zoom={14}
              minZoom={7}
              maxZoom={19}
              maxBounds={[
                [-85.051129, -180],
                [85.051129, 180],
              ]}
              maxBoundsViscosity={1}
              scrollWheelZoom
              zoomControl={false}
            >
              {vietmapActive && view === 'street' ? (
                <VietMapLayer
                  view={view}
                  revision={tileRevision}
                  /* hiển thị phụ thuộc nhánh của vietmapActive && view === 'street' · cập nhật qua setTileState. E02126. Setter cục bộ, xem effect khi giá trị đổi. */ onLoading={() => setTileState('loading')}
                  /* hiển thị phụ thuộc nhánh của vietmapActive && view === 'street' · cập nhật qua setTileState. E02127. Setter cục bộ, xem effect khi giá trị đổi. */ onReady={() => setTileState('ready')}
                  /* hiển thị phụ thuộc nhánh của vietmapActive && view === 'street' · cập nhật qua setVietmapFailed, setTileState. E02128. */ onFailure={() => {
                    setVietmapFailed(prev => ({ ...prev, street: true }));
                    setTileState('loading');
                  }}
                />
              ) : (
                <TileLayer
                  key={`${vietmapActive ? 'vietmap' : 'osm'}-${view}-${tileRevision}`}
                  url={activeTileUrl}
                  attribution={activeAttribution}
                  maxZoom={19}
                  keepBuffer={2}
                  eventHandlers={tileEvents}
                />
              )}

              {!vietmapActive && view === 'satellite' && showLabels && labelsUrl && (
                <TileLayer
                  key={`labels-${tileRevision}`}
                  url={labelsUrl}
                  attribution={labelsAttribution}
                  maxZoom={19}
                  keepBuffer={1}
                  zIndex={2}
                />
              )}

              <MapRuntimeController
                points={fitPoints}
                cardSelectSignal={cardSelectSignal}
                markerRefs={markerRefs}
                pickMode={pickMode}
                /* onMapPickLocation của MapRuntimeController chuyển tới onMapPickLocation. E02129. Tra nơi truyền E03410. Đích có thể có A00005. */ onMapPickLocation={onMapPickLocation}
                /* cập nhật qua setMapZoom. E02130. Setter cục bộ, xem effect khi giá trị đổi. */ onZoomChange={setMapZoom}
                /* xét !bounds · cập nhật qua setPendingBounds. E02131 → H01709. */ onUserViewportMoved={handleUserViewportMoved}
                /* cập nhật qua setPopupOpen. E02132. Setter cục bộ, xem effect khi giá trị đổi. */ onPopupStateChange={setPopupOpen}
                programmaticMoveRef={programmaticMoveRef}
                /* onMapReady của MapRuntimeController chuyển tới handleMapReady. E02133 → H01708. */ onMapReady={handleMapReady}
              />

              {/* NestHub Teal Radius Circle (hidden when radiusKm is null / Unlimited) */}
              {radiusArea && (
                <Circle
                  center={radiusArea.center}
                  radius={radiusArea.meters}
                  pathOptions={{
                    color: '#0d9488',
                    fillColor: '#0d9488',
                    fillOpacity: 0.12,
                    weight: 2,
                  }}
                  interactive={false}
                />
              )}

              {/* Predefined Hòa Lạc landmarks (active one is shown via the distinct draggable origin marker) */}
              {campusMarkers
                .filter(marker => !marker.active)
                .map(marker => {
                  const label = document.createElement('span');
                  label.className = 'nh-map-landmark-label';
                  label.textContent = marker.landmarkLabel;
                  const icon = L.divIcon({
                    className: 'nh-map-landmark-marker',
                    html: label,
                    iconSize: [64, 30],
                    iconAnchor: [32, 30],
                  });
                  return (
                    <Marker
                      key={marker.id}
                      position={marker.point}
                      icon={icon}
                      title={marker.title}
                      alt={marker.title}
                      zIndexOffset={500}
                      eventHandlers={{
                        /*
                         * Điểm gọi chính gồm «L.DomEvent.stopPropagation».
                         * Nhận «event» · sự kiện từ bên gọi.
                         */
                        click(event) {
                          /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                          L.DomEvent.stopPropagation(event);
                        },
                      }}
                    >
                      <Popup>
                        <strong>{marker.title}</strong>
                        {marker.popup}
                      </Popup>
                    </Marker>
                  );
                })}

              {/* Distinct draggable search-origin marker */}
              {originPoint && originMarkerIcon && (
                <Marker
                  key="active-search-origin"
                  position={originPoint}
                  icon={originMarkerIcon}
                  draggable={Boolean(onMapPickLocation)}
                  title={activeLocationLabel}
                  alt={activeLocationLabel}
                  zIndexOffset={950}
                  eventHandlers={{
                    /*
                     * Điểm gọi chính gồm «L.DomEvent.stopPropagation».
                     * Nhận «event» · sự kiện từ bên gọi.
                     */
                    click(event) {
                      /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                      L.DomEvent.stopPropagation(event);
                    },
                    /*
                     * Điểm gọi chính gồm «wrap», «event.target.getLatLng», «onMapPickLocation».
                     * Nhận «event» · sự kiện từ bên gọi.
                     */
                    dragend(event) {
                      const wrapped = event.target.getLatLng().wrap();
                      onMapPickLocation?.(wrapped.lat, wrapped.lng);
                    },
                  }}
                >
                  <Popup>
                    <div className="nh-origin-popup">
                      <strong>{activeLocationLabel}</strong>
                      <span>
                        {radiusKm
                          ? `Bán kính ${formatRadiusValue(radiusKm)} (đường chim bay)`
                          : 'Không giới hạn bán kính'}
                      </span>
                      {onMapPickLocation && <small>Kéo ghim để thay đổi vị trí tìm phòng.</small>}
                    </div>
                  </Popup>
                </Marker>
              )}

              {/* Current user geolocation marker */}
              {userLocation && (
                <>
                  <Circle
                    center={[userLocation.lat, userLocation.lng]}
                    radius={userLocation.accuracy}
                    pathOptions={{ color: '#0284C7', fillColor: '#38BDF8', fillOpacity: 0.14, weight: 1.5 }}
                  />
                  <CircleMarker
                    center={[userLocation.lat, userLocation.lng]}
                    radius={7}
                    pathOptions={{ color: '#FFFFFF', fillColor: '#0284C7', fillOpacity: 1, weight: 3 }}
                  >
                    <Popup>
                      <div className="nh-origin-popup">
                        <strong>Vị trí hiện tại của bạn</strong>
                      </div>
                    </Popup>
                  </CircleMarker>
                </>
              )}

              {/* Clustered & Individual Property Markers */}
              {clusters.map(item => {
                if (item.kind === 'cluster') {
                  return (
                    <Marker
                      key={item.id}
                      position={item.point}
                      icon={createClusterIcon(item)}
                      title={`${item.propertyCount} nhà trọ trong khu vực này`}
                      zIndexOffset={300}
                      eventHandlers={{
                        /*
                         * Điểm gọi chính gồm «L.DomEvent.stopPropagation», «handleClusterClick».
                         * Nhận «event» · sự kiện từ bên gọi.
                         */
                        click: event => {
                          /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                          L.DomEvent.stopPropagation(event);
                          handleClusterClick(item);
                        },
                      }}
                    />
                  );
                }

                const { group } = item;
                const isSelected = group.rooms.some(r => r.roomTypeId === selectedId);
                const isHovered = hoveredGroupId === group.id;

                return (
                  <Marker
                    key={group.id}
                    ref={node => {
                      if (node) markerRefs.current.set(group.id, node);
                      else markerRefs.current.delete(group.id);
                    }}
                    position={group.point}
                    icon={createPropertyPinIcon(group, { selected: isSelected, hovered: isHovered })}
                    title={group.title}
                    zIndexOffset={isSelected ? 1000 : isHovered ? 650 : 0}
                    eventHandlers={{
                      /*
                       * Điểm gọi chính gồm «L.DomEvent.stopPropagation», «handleMarkerClick».
                       * Nhận «event» · sự kiện từ bên gọi.
                       */
                      click: event => {
                        /* Chặn sự kiện lan lên phần tử cha để tránh chạy thêm thao tác của vùng bao ngoài. */
                        L.DomEvent.stopPropagation(event);
                        handleMarkerClick(group);
                      },
                    }}
                  >
                    <Popup
                      className="nh-room-leaflet-popup"
                      maxWidth={292}
                      minWidth={256}
                      autoPanPaddingTopLeft={[28, 72]}
                      autoPanPaddingBottomRight={[64, 28]}
                    >
                      <RoomPopupCard
                        group={group}
                        selectedId={selectedId}
                        origin={origin}
                        selectedLocation={selectedLocation}
                        /* cập nhật qua setSelectedId. E02134. Setter cục bộ, xem effect khi giá trị đổi. */ onSelectRoom={id => setSelectedId(id)}
                      />
                    </Popup>
                  </Marker>
                );
              })}

              <NearbyMapPlaces
                point={selectedRoom ? roomCoordinates(selectedRoom) : (originPoint ?? fitPoints[0] ?? AREA_CENTERS['Tân Xã'])}
                selectedRoomPoint={selectedRoom ? roomCoordinates(selectedRoom) : null}
                selectedRoomLabel={selectedRoom?.propertyName || ''}
              />

              <MapControlBar
                points={fitPoints}
                expanded={expanded}
                /* cập nhật qua setExpanded. E02135. Setter cục bộ, xem effect khi giá trị đổi. */ onExpand={() => setExpanded(v => !v)}
                /* xét !navigator.geolocation · cập nhật qua setGeoError, setLocating, setUserLocation. E02136 → H01713. */ onLocateUser={handleLocateUser}
                locating={locating}
                programmaticMoveRef={programmaticMoveRef}
              />
            </MapContainer>

            {/* Top-left Layer Switcher */}
            <div className={`nh-map-layers${!hasSatellite ? ' nh-map-layers-street' : ''}`} aria-label="Lớp nền bản đồ">
              <button
                type="button"
                aria-pressed={view === 'street'}
                className={view === 'street' ? 'active' : ''}
                /* «Bản đồ» · cập nhật qua setView, setTileState. E02137. */ onClick={() => {
                  if (view !== 'street') {
                    setView('street');
                    setTileState('loading');
                  }
                }}
              >
                <MapIcon size={15} aria-hidden="true" />
                Bản đồ
              </button>
              {hasSatellite && (
                <button
                  type="button"
                  aria-pressed={view === 'satellite'}
                  className={view === 'satellite' ? 'active' : ''}
                  /* «Vệ tinh» · hiển thị phụ thuộc hasSatellite · cập nhật qua setView, setTileState. E02138. */ onClick={() => {
                    if (view !== 'satellite') {
                      setView('satellite');
                      setTileState('loading');
                    }
                  }}
                >
                  <Satellite size={15} aria-hidden="true" />
                  Vệ tinh
                </button>
              )}
              {!vietmapActive && view === 'satellite' && labelsUrl && (
                <button
                  type="button"
                  aria-pressed={showLabels}
                  /* «Nhãn» · hiển thị phụ thuộc !vietmapActive && view === 'satellite' && labelsUrl · cập nhật qua setShowLabels. E02139. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShowLabels(v => !v)}
                >
                  <Tags size={15} aria-hidden="true" />
                  Nhãn
                </button>
              )}
            </div>

            {/* Top-center Pick Mode Floating Banner */}
            <AnimatePresence>
              {pickMode && (
                <motion.div
                  key="pick-mode-banner"
                  className="nh-map-pick-banner"
                  role="status"
                  aria-live="polite"
                  initial={reduceMotion ? { opacity: 1 } : { opacity: 0, y: -8 }}
                  animate={reduceMotion ? { opacity: 1 } : { opacity: 1, y: 0, transition: motionTransition.fade }}
                  exit={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -8, transition: motionTransition.dismiss }}
                >
                  <MapPin size={15} aria-hidden="true" />
                  <span>Nhấn vào bản đồ để chọn địa điểm tìm phòng</span>
                  <button
                    type="button"
                    className="nh-map-pick-exit"
                    /* «Thoát chọn vị trí» · hiển thị phụ thuộc pickMode. E02140. Tra nơi truyền E03409. */ onClick={() => onExitPickMode?.()}
                  >
                    <X size={13} aria-hidden="true" />
                    Thoát chọn vị trí
                  </button>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Top-center Floating "Search in this map area" button (hidden while popup open or pick mode active) */}
            {pendingBounds && !popupOpen && !pickMode && (
              <div className="nh-map-area-search">
                <button
                  type="button"
                  className="nh-map-area-btn"
                  /* «Tìm phòng trong vùng bản đồ này» · hiển thị phụ thuộc pendingBounds && !popupOpen && !pickMode · cập nhật qua setActiveBounds, setPendingBounds. E02141. */ onClick={() => {
                    setActiveBounds(pendingBounds);
                    setPendingBounds(null);
                  }}
                >
                  <ScanSearch size={15} aria-hidden="true" />
                  Tìm phòng trong vùng bản đồ này
                </button>
              </div>
            )}

            {/* Loading status pill */}
            {(loading || tileState === 'loading') && (
              <div className="nh-map-loading" role="status">
                <LoaderCircle size={14} className="spin" aria-hidden="true" />
                {loading ? 'Đang cập nhật phòng trọ...' : 'Đang tải bản đồ...'}
              </div>
            )}

            {/* Geolocation error toast inside map */}
            {geoError && (
              <div className="nh-map-geo-alert" role="alert">
                <span>{geoError}</span>
                <button type="button" aria-label="Đóng thông báo" /* «Đóng thông báo» · hiển thị phụ thuộc geoError · cập nhật qua setGeoError. E02142. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setGeoError('')}>
                  <X size={14} />
                </button>
              </div>
            )}
          </div>

          {tileState === 'error' && (
            <div className="accommodation-map-status" role="alert">
              <span>Chưa tải được đầy đủ nền bản đồ OpenStreetMap.</span>
              <div>
                <button
                  type="button"
                  /* «Thử lại tải bản đồ» · hiển thị phụ thuộc tileState === 'error' · xét vietmapActive · cập nhật qua setTileRevision, setTileState, setTimeout. E02143 → H01714. */ onClick={() => {
                    startTileLoading();
                    setTileRevision(v => v + 1);
                  }}
                >
                  Thử lại tải bản đồ
                </button>
                {view === 'satellite' && (
                  <button
                    type="button"
                    /* «Dùng bản đồ đường phố» · hiển thị phụ thuộc view === 'satellite' · cập nhật qua setView, setTileState. E02144. */ onClick={() => {
                      setView('street');
                      setTileState('loading');
                    }}
                  >
                    Dùng bản đồ đường phố
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
        </SearchMapCanvas>

      </div>

      {/* SELECTED ROOM SUMMARY BAR */}
      <div className="nh-map-selected-bar" aria-live="polite">
        {selectedRoom ? (
          <div className="nh-map-selected-inner">
            <span className="nh-map-selected-icon" aria-hidden="true">
              <MapPin size={19} />
            </span>
            <div className="nh-map-selected-info">
              <span className="nh-map-selected-label">ĐANG CHỌN TRÊN BẢN ĐỒ</span>
              <div className="nh-map-selected-title">
                <strong>{selectedRoom.propertyName}</strong>
                <span className="nh-map-selected-sep">·</span>
                <span>{selectedRoom.roomTypeName}</span>
                <span className="nh-map-selected-price">{money(selectedRoom.price)} đ/tháng</span>
              </div>
            </div>
            <Link
              className="nh-map-selected-cta"
              /* «Chi tiết phòng» · Đích theo to · hiển thị phụ thuộc nhánh của selectedRoom. E02145 → H03382, H02869. */ to={withSearchOrigin(accommodationDetailUrl(selectedRoom), origin)}
            >
              Chi tiết phòng
              <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="nh-map-selected-placeholder">
            <Focus size={17} aria-hidden="true" />
            <span>Chọn một thẻ phòng bên trái hoặc chạm ghim giá trên bản đồ để xem chi tiết vị trí.</span>
          </div>
        )}
      </div>
    </section>
  );
}
