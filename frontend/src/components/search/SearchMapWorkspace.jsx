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

const money = value => new Intl.NumberFormat('vi-VN').format(value);
const stopPropagation = el => {
  if (el) {
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }
};

function createPropertyPinIcon(group, { selected = false, hovered = false } = {}) {
  const priceText = formatPinPriceLabel(group.rooms);
  const countBadge = group.rooms.length > 1 ? `<span class="nh-pin-count">${group.rooms.length}</span>` : '';
  const stateClass = `${selected ? ' is-selected' : ''}${hovered ? ' is-hovered' : ''}`;
  return L.divIcon({
    className: `nh-search-pin-marker${stateClass}`,
    html: `<div class="nh-search-pin-pill">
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

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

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

function isInteractiveMapTarget(target) {
  if (!target || typeof target.closest !== 'function') return false;
  return Boolean(
    target.closest(
      '.leaflet-marker-icon, .leaflet-popup, .leaflet-control, .nh-map-actions, .nh-map-layers, .nh-map-pick-banner, .nh-map-area-search, button, a'
    )
  );
}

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
  const pointsKey = useMemo(() => JSON.stringify(points), [points]);
  const latestPoints = useRef(points);
  latestPoints.current = points;
  const pickModeRef = useRef(pickMode);
  pickModeRef.current = pickMode;
  const onMapPickRef = useRef(onMapPickLocation);
  onMapPickRef.current = onMapPickLocation;

  useEffect(() => {
    onMapReady?.(map);
  }, [map, onMapReady]);

  useMapEvents({
    click(event) {
      if (!pickModeRef.current || !onMapPickRef.current) return;
      if (isInteractiveMapTarget(event.originalEvent?.target)) return;
      const wrapped = event.latlng.wrap();
      onMapPickRef.current(wrapped.lat, wrapped.lng);
    },
    zoomend() {
      onZoomChange(map.getZoom());
      if (programmaticMoveRef.current) {
        programmaticMoveRef.current = false;
        return;
      }
      onUserViewportMoved(map.getBounds());
    },
    dragend() {
      programmaticMoveRef.current = false;
      onUserViewportMoved(map.getBounds());
    },
    popupopen() {
      onPopupStateChange?.(true);
    },
    popupclose() {
      onPopupStateChange?.(false);
    },
  });

  useEffect(() => {
    programmaticMoveRef.current = true;
    focusMapPoints(map, latestPoints.current, false);
    onZoomChange(map.getZoom());
    const resetTimer = setTimeout(() => {
      programmaticMoveRef.current = false;
    }, 350);
    return () => clearTimeout(resetTimer);
  }, [map, pointsKey, onZoomChange, programmaticMoveRef]);

  useEffect(() => {
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ pan: false });
    });
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);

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
        onClick={() => onLocateUser(map)}
      >
        {locating ? <LoaderCircle size={18} className="spin" /> : <Crosshair size={18} />}
      </button>
      <button
        type="button"
        className="nh-map-ctrl-btn"
        title="Xem toàn bộ các ghim phòng"
        aria-label="Xem toàn bộ các ghim phòng"
        onClick={() => {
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
        onClick={onExpand}
      >
        {expanded ? <Minimize size={18} /> : <Expand size={18} />}
      </button>
      <div className="nh-map-zoom">
        <button
          type="button"
          className="nh-map-ctrl-btn"
          aria-label="Phóng to bản đồ"
          onClick={() => map.zoomIn(1, { animate: !reduce })}
        >
          <Plus size={19} />
        </button>
        <button
          type="button"
          className="nh-map-ctrl-btn"
          aria-label="Thu nhỏ bản đồ"
          onClick={() => map.zoomOut(1, { animate: !reduce })}
        >
          <Minus size={19} />
        </button>
      </div>
    </div>
  );
}

function RoomThumb({ room }) {
  const [failed, setFailed] = useState(false);
  if (!room.imageUrl || failed) {
    return (
      <span className="nh-room-photo-placeholder" aria-hidden="true">
        <Building2 size={22} />
      </span>
    );
  }
  return <img src={room.imageUrl} alt="" loading="lazy" onError={() => setFailed(true)} />;
}

function RoomPopupCard({ group, selectedId, origin, selectedLocation, onSelectRoom }) {
  const activeIndex = Math.max(0, group.rooms.findIndex(room => room.roomTypeId === selectedId));
  const [localIndex, setLocalIndex] = useState(activeIndex);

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
              onClick={e => {
                e.stopPropagation();
                stepRoom(-1);
              }}
            >
              <ChevronLeft size={15} />
            </button>
            <button
              type="button"
              aria-label="Loại phòng tiếp theo"
              onClick={e => {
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
            onError={event => {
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
        <Link className="nh-popup-cta" to={detailUrl}>
          Xem chi tiết
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </div>
  );
}

function SearchMapCanvas({ google, children }) {
  if (!google) return children;
  return (
    <div className="nh-map-canvas-wrap accommodation-map">
      <GoogleMapCanvas {...google} browse fallback={children} />
    </div>
  );
}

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
  const [selectedId, setSelectedId] = useState(null);
  const [hoveredGroupId, setHoveredGroupId] = useState(null);
  const [cardSelectSignal, setCardSelectSignal] = useState({ seq: 0, id: null, groupId: null, point: null });
  const [mapZoom, setMapZoom] = useState(14);
  const [pendingBounds, setPendingBounds] = useState(null);
  const [activeBounds, setActiveBounds] = useState(null);
  const [popupOpen, setPopupOpen] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [showGoogleMap, setShowGoogleMap] = useState(googleMapsEnabled);
  const { transition: motionTransition } = useMotionTokens();

  // Tile layer & error states
  const useVietmap = MAP_PROVIDER === 'vietmap';
  const [tileState, setTileState] = useState('loading');
  const [vietmapFailed, setVietmapFailed] = useState({});
  const [view, setView] = useState(
    (useVietmap || satelliteAvailable) && import.meta.env.VITE_MAP_DEFAULT_VIEW === 'satellite'
      ? 'satellite'
      : 'street'
  );
  const [showLabels, setShowLabels] = useState(true);
  const [tileRevision, setTileRevision] = useState(0);

  // Geolocation state
  const [userLocation, setUserLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [geoError, setGeoError] = useState('');

  const mapInstanceRef = useRef(null);
  const markerRefs = useRef(new Map());
  const cardRefs = useRef(new Map());
  const programmaticMoveRef = useRef(false);
  const tileTimerRef = useRef();
  const tileFailuresRef = useRef(false);
  const shellRef = useRef(null);
  const reduceMotion = useShouldReduceMotion();

  useEffect(() => () => clearTimeout(tileTimerRef.current), []);

  const originKey = [origin?.originLat, origin?.originLng, radiusKm].join(':');
  // A new search origin or result set invalidates the last viewport filter.
  const roomIdsSignature = useMemo(() => rooms.map(r => r.roomTypeId).join(','), [rooms]);
  useEffect(() => {
    setActiveBounds(null);
    setPendingBounds(null);
  }, [originKey, roomIdsSignature]);

  // Exit pick mode cleanly with Escape key; force Leaflet canvas while pick mode is active
  useEffect(() => {
    if (!pickMode) return undefined;
    if (showGoogleMap) setShowGoogleMap(false);
    const onKey = event => {
      if (event.key === 'Escape' && !expanded) onExitPickMode?.();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [pickMode, expanded, showGoogleMap, onExitPickMode]);

  // Fullscreen keyboard Escape handling
  useEffect(() => {
    if (!expanded) return undefined;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = event => {
      if (event.key === 'Escape') setExpanded(false);
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener('keydown', onKey);
    };
  }, [expanded]);

  const locatedRooms = useMemo(() => rooms.filter(roomCoordinates), [rooms]);
  const visibleRooms = useMemo(
    () => (activeBounds ? filterRoomsInBounds(locatedRooms, activeBounds) : locatedRooms),
    [locatedRooms, activeBounds]
  );

  const groups = useMemo(() => groupRoomsByCoordinate(visibleRooms), [visibleRooms]);
  // Gom các ghim theo mức thu phóng để các nhà trọ nằm gần nhau vẫn dễ chọn trên bản đồ.
  const clusters = useMemo(() => clusterCoordinateGroups(groups, mapZoom), [groups, mapZoom]);

  const roomToGroupKey = useMemo(() => {
    const map = new Map();
    for (const group of groups) {
      for (const room of group.rooms) {
        map.set(room.roomTypeId, group.id);
      }
    }
    return map;
  }, [groups]);

  const selectedRoom = useMemo(
    () => locatedRooms.find(room => room.roomTypeId === selectedId) || null,
    [locatedRooms, selectedId]
  );

  const propertyCount = useMemo(
    () => new Set(visibleRooms.map(room => room.propertyId)).size,
    [visibleRooms]
  );

  const campus = searchCampusForOrigin(origin);
  const predefined = predefinedLocationForOrigin(origin);
  const activeLocationLabel = selectedLocation?.label || predefined?.name || campus?.name || 'Vị trí đã chọn trên bản đồ';
  const originPoint = origin ? [origin.originLat, origin.originLng] : null;
  const radiusArea = originPoint && radiusKm ? { center: originPoint, meters: radiusKm * 1000 } : null;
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
          <button type="button" onClick={() => onCampusSelect?.(place)}>
            Tìm phòng quanh đây
          </button>
        )}
      </div>
    ),
  }));
  const fitPoints = useMemo(() => {
    if (origin && radiusKm) {
      const bounds = L.latLng(origin.originLat, origin.originLng).toBounds(radiusKm * 2000);
      return [bounds.getSouthWest(), bounds.getNorthEast()].map(({ lat, lng }) => [lat, lng]);
    }
    const points = groups.map(group => group.point);
    if (origin) return [[origin.originLat, origin.originLng], ...points];
    return [...SEARCH_CAMPUSES.map(school => [school.origin.originLat, school.origin.originLng]), ...points];
  }, [groups, origin, radiusKm]);

  const handleMapReady = useCallback(map => {
    mapInstanceRef.current = map;
  }, []);

  const handleUserViewportMoved = useCallback(bounds => {
    if (!bounds) return;
    setPendingBounds({
      north: bounds.getNorth(),
      south: bounds.getSouth(),
      east: bounds.getEast(),
      west: bounds.getWest(),
    });
  }, []);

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

  const tileEvents = useMemo(
    () => ({
      loading: startTileLoading,
      load: () => {
        clearTimeout(tileTimerRef.current);
        setTileState(tileFailuresRef.current ? 'error' : 'ready');
      },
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
        popup: <RoomPopupCard group={group} selectedId={selectedId} origin={origin} selectedLocation={selectedLocation} onSelectRoom={setSelectedId} />,
      })),
    ],
    selectedKey: roomToGroupKey.get(selectedId),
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
          <button type="button" className="p-button" onClick={() => setShowGoogleMap(value => !value)}>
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
            onClick={() => setMobileSheetOpen(v => !v)}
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
                onClick={() => {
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
                        onClick={() => onExpandRadius(nextKm)}
                      >
                        {nextKm ? `Mở rộng ${nextKm} km` : 'Không giới hạn'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="nh-map-empty-actions">
                  <button type="button" className="nh-map-sidebar-reset" onClick={error ? onRetry : onOpenFilters}>
                    {error ? 'Thử tải phòng lại' : 'Chỉnh bộ lọc'}
                  </button>
                  {!error && origin && onResetLocation && (
                    <button type="button" className="nh-map-sidebar-reset subtle" onClick={onResetLocation}>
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
                    onClick={() => {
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
                      onClick={onResetFilters}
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
                    onMouseEnter={() => setHoveredGroupId(groupKey || null)}
                    onMouseLeave={() => setHoveredGroupId(prev => (prev === groupKey ? null : prev))}
                  >
                    <button
                      type="button"
                      className="nh-map-list-card-btn"
                      aria-pressed={isSelected}
                      aria-label={`Xem vị trí ${room.propertyName} – ${room.roomTypeName}`}
                      onClick={() => handleSelectCard(room)}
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
                        onClick={event => {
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
                  onLoading={() => setTileState('loading')}
                  onReady={() => setTileState('ready')}
                  onFailure={() => {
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
                onMapPickLocation={onMapPickLocation}
                onZoomChange={setMapZoom}
                onUserViewportMoved={handleUserViewportMoved}
                onPopupStateChange={setPopupOpen}
                programmaticMoveRef={programmaticMoveRef}
                onMapReady={handleMapReady}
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
                        click(event) {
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
                    click(event) {
                      L.DomEvent.stopPropagation(event);
                    },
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
                        click: event => {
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
                      click: event => {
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
                        onSelectRoom={id => setSelectedId(id)}
                      />
                    </Popup>
                  </Marker>
                );
              })}

              <NearbyMapPlaces point={selectedRoom ? roomCoordinates(selectedRoom) : (originPoint ?? fitPoints[0])} />

              <MapControlBar
                points={fitPoints}
                expanded={expanded}
                onExpand={() => setExpanded(v => !v)}
                onLocateUser={handleLocateUser}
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
                onClick={() => {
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
                  onClick={() => {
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
                  onClick={() => setShowLabels(v => !v)}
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
                    onClick={() => onExitPickMode?.()}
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
                  onClick={() => {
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
                <button type="button" aria-label="Đóng thông báo" onClick={() => setGeoError('')}>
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
                  onClick={() => {
                    startTileLoading();
                    setTileRevision(v => v + 1);
                  }}
                >
                  Thử lại tải bản đồ
                </button>
                {view === 'satellite' && (
                  <button
                    type="button"
                    onClick={() => {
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
              to={withSearchOrigin(accommodationDetailUrl(selectedRoom), origin)}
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
