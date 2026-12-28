/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Component quản lý lớp Tiện ích (POI) trên bản đồ Leaflet / VietMap / OpenStreetMap:
 *   - Hợp nhất 9 địa điểm cố định khu vực Hòa Lạc (HOA_LAC_FIXED_POIS) với POI động từ OSM/API
 *     qua mergeFixedAndDynamicPois(), ưu tiên tọa độ cố định và khử trùng lặp theo ID, tên, category & khoảng cách.
 *   - Ánh xạ từng category sang icon Lucide/SVG & màu sắc riêng:
 *       + cafe         -> Coffee (#92400E)
 *       + restaurant   -> Utensils (#EA580C)
 *       + supermarket  -> ShoppingCart (#059669)
 *       + market       -> Store (#7C3AED)
 *       + fuel         -> Fuel (#2563EB)
 *       + education / transport / health / bank
 *   - Luồng zoom & chống chồng chéo: lắng nghe zoomend của bản đồ; chỉ hiện nhãn tên cạnh marker khi zoom >= 16,
 *     ở mức zoom thấp chỉ hiện icon tròn 34px + Tooltip khi hover (Desktop) và chạm mở Popup (Mobile).
 *   - Luồng click marker -> chặn lan sự kiện xuống bản đồ -> cập nhật selectedPoiId -> mở Popup chi tiết
 *     hiển thị tên, phân loại, khoảng cách đường thẳng tới nhà trọ đang chọn (nếu có), nút Mở Google Maps & Chỉ đường.
 *   - Luồng bật/tắt tiện ích -> công tắc "Tất cả tiện ích" và bộ lọc từng nhóm category; tắt POI không ảnh hưởng marker nhà trọ.
 *   - Chuyển đổi bản đồ thường <-> vệ tinh: lớp Marker POI nằm trong MapContainer nên luôn giữ nguyên khi đổi lớp nền.
 *   - Dọn dẹp toàn bộ AbortController, timeout và markerRefs khi component unmount.
 */
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Marker, Popup, Tooltip, useMap, useMapEvents } from 'react-leaflet';
import {
  Bus,
  Coffee,
  ExternalLink,
  Eye,
  EyeOff,
  Fuel,
  GraduationCap,
  HeartPulse,
  Landmark,
  MapPin,
  Navigation,
  RefreshCw,
  ShoppingCart,
  Store,
  Utensils,
  X,
} from 'lucide-react';
import { MotionButton } from './motion/MotionUI.jsx';
import { nearbyPlaces } from '../services/property-location.js';
import {
  DEFAULT_ENABLED_POI_GROUPS,
  HOA_LAC_FIXED_POIS,
  POI_FILTER_GROUPS,
  buildPoiDirectionsUrl,
  formatStraightLineDistance,
  mergeFixedAndDynamicPois,
} from '../config/hoaLacFixedPois.js';

/* Mức zoom tối thiểu để hiển thị nhãn tên gọn bên cạnh marker tránh chồng chéo dọc Quốc lộ 21. */
const POI_LABEL_MIN_ZOOM = 16;

/* Chặn sự kiện click và cuộn chuột trong bảng Tiện ích lan xuống bản đồ Leaflet. */
const stopMapEvents = element => {
  if (element) {
    L.DomEvent.disableClickPropagation(element);
    L.DomEvent.disableScrollPropagation(element);
  }
};

/* Escape HTML an toàn khi chèn tên địa điểm vào nhãn zoom của Leaflet DivIcon. */
function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

/*
 * Bảng ánh xạ category -> màu viền & đường dẫn SVG (17×17px) cho Leaflet DivIcon.
 */
const POI_SYMBOLS = {
  supermarket: {
    color: '#059669',
    paths:
      '<circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/>',
  },
  market: {
    color: '#7C3AED',
    paths:
      '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/><path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/><path d="M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
  },
  fuel: {
    color: '#2563EB',
    paths:
      '<line x1="3" x2="15" y1="22" y2="22"/><line x1="4" x2="14" y1="9" y2="9"/><path d="M14 22V4a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v18"/><path d="M14 13h2a2 2 0 0 1 2 2v2a2 2 0 0 0 2 2a2 2 0 0 0 2-2V9.83a2 2 0 0 0-.59-1.42L18 5"/>',
  },
  food: {
    color: '#EA580C',
    paths:
      '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
  },
  cafe: {
    color: '#92400E',
    paths:
      '<path d="M10 2v2"/><path d="M14 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/><path d="M6 2v2"/>',
  },
  education: {
    color: '#2563EB',
    paths:
      '<path d="m2 9 10-5 10 5-10 5-10-5Z"/><path d="M6 11v6c4 3 8 3 12 0v-6M22 9v8"/>',
  },
  transport: {
    color: '#0891B2',
    paths:
      '<rect x="4" y="3" width="16" height="16" rx="3"/><path d="M4 11h16M7 19v3M17 19v3M8 15h1M15 15h1"/>',
  },
  health: {
    color: '#DB2777',
    paths: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
  },
  bank: {
    color: '#475569',
    paths:
      '<path d="m3 8 9-5 9 5H3ZM3 21h18M6 10v8M12 10v8M18 10v8"/>',
  },
  other: {
    color: '#0F766E',
    paths:
      '<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2"/>',
  },
};

/* Icon Lucide dùng trực tiếp trong Popup React dạng component thuần an toàn. */
const POPUP_LUCIDE_ICONS = {
  supermarket: ShoppingCart,
  market: Store,
  fuel: Fuel,
  food: Utensils,
  cafe: Coffee,
  education: GraduationCap,
  transport: Bus,
  health: HeartPulse,
  bank: Landmark,
  other: MapPin,
};

const iconCache = new Map();

/**
 * Xác định iconKey, màu viền và SVG paths theo thuộc tính icon / filterGroup của địa điểm.
 */
function resolvePoiVisual(place) {
  const iconKey =
    place?.icon === 'shopping-cart'
      ? 'supermarket'
      : place?.icon === 'store'
      ? 'market'
      : place?.icon === 'fuel'
      ? 'fuel'
      : place?.icon === 'utensils'
      ? 'food'
      : place?.icon === 'coffee'
      ? 'cafe'
      : place?.filterGroup || 'other';
  const symbol = POI_SYMBOLS[iconKey] || POI_SYMBOLS.other;
  return {
    iconKey,
    color: place?.color || symbol.color,
    paths: symbol.paths,
  };
}

/**
 * Tạo và cache Leaflet DivIcon kích thước 34×34px (icon 17×17px bên trong),
 * viền 2px theo màu loại tiện ích, nền trắng (hoặc kem nhạt nhẹ cho quán cà phê).
 * Khi zoom đủ gần (>= 16) với POI cố định, hiển thị nhãn tên gọn bên cạnh marker.
 */
function createPoiDivIcon(place, { selected = false, showLabel = false } = {}) {
  const { iconKey, color, paths } = resolvePoiVisual(place);
  const labelText = showLabel ? String(place?.name || '') : '';
  const cacheKey = `${iconKey}:${color}:${selected ? '1' : '0'}:${labelText}`;
  if (!iconCache.has(cacheKey)) {
    const labelMarkup = labelText
      ? `<span class="nh-poi-zoom-label">${escapeHtml(labelText)}</span>`
      : '';
    iconCache.set(
      cacheKey,
      L.divIcon({
        className: `nh-poi-marker${selected ? ' is-selected' : ''}${showLabel ? ' has-label' : ''}`,
        html: `<div class="nh-poi-marker-wrap"><span class="nh-poi-badge" data-category="${iconKey}" style="color:${color};border-color:${color}"><svg xmlns="http://www.w3.org/2000/svg" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg></span>${labelMarkup}</div>`,
        iconSize: [34, 34],
        iconAnchor: [17, 17],
        popupAnchor: [0, -18],
      })
    );
  }
  return iconCache.get(cacheKey);
}

export default function NearbyMapPlaces({
  point,
  selectedRoomPoint = null,
  selectedRoomLabel = '',
  includeFixedPois = true,
}) {
  const map = useMap();
  const key = point?.join(',') || '';

  // panelOpen: mở/đóng bảng bộ lọc Tiện ích ở góc trên phải
  const [panelOpen, setPanelOpen] = useState(false);
  // allPoisEnabled: công tắc "Tất cả tiện ích" (mặc định bật để hiển thị 9 địa điểm cố định Hòa Lạc)
  const [allPoisEnabled, setAllPoisEnabled] = useState(true);
  // enabledGroups: trạng thái checkbox bật/tắt từng nhóm tiện ích
  const [enabledGroups, setEnabledGroups] = useState(() => ({
    ...DEFAULT_ENABLED_POI_GROUPS,
    other: true,
  }));
  // selectedPoiId: định danh POI đang được chọn/mở popup để highlight
  const [selectedPoiId, setSelectedPoiId] = useState(null);
  // currentZoom: mức zoom hiện tại để quyết định có hiển thị nhãn tên bên cạnh marker hay không
  const [currentZoom, setCurrentZoom] = useState(() => map.getZoom());
  // state: dữ liệu POI động từ OpenStreetMap / Backend API
  const [state, setState] = useState({
    key: '',
    data: null,
    loading: false,
    error: '',
  });

  const requestRef = useRef(null);
  const markerRefs = useRef(new Map());

  // Lắng nghe sự kiện zoom bản đồ (useMapEvents tự động dọn listener khi component unmount)
  useMapEvents({
    zoomend() {
      setCurrentZoom(map.getZoom());
    },
  });

  // Dọn dẹp AbortController và tham chiếu marker khi component unmount
  useEffect(() => {
    const markers = markerRefs.current;
    return () => {
      requestRef.current?.abort();
      markers.clear();
    };
  }, []);

  // Tự động nạp thêm POI động xung quanh điểm đang xem; không xóa POI cố định nếu API lỗi hay đổi lọc phòng
  useEffect(() => {
    requestRef.current?.abort();
    if (!point) return undefined;
    const timer = setTimeout(() => void loadDynamicPois(false), 650);
    return () => {
      clearTimeout(timer);
      requestRef.current?.abort();
    };
  }, [key]);

  /*
   * Gọi service nearbyPlaces(lat, lng) -> GET /api/properties/location/nearby lấy POI động (OSM).
   * Nếu API lỗi, 9 POI cố định Hòa Lạc vẫn hiển thị đầy đủ trên bản đồ.
   */
  async function loadDynamicPois(openPanel = true) {
    if (!point) return;
    requestRef.current?.abort();
    const controller = new AbortController();
    requestRef.current = controller;
    if (openPanel) setPanelOpen(true);
    setState(prev => ({
      ...prev,
      key,
      loading: true,
      error: '',
    }));
    try {
      const data = await nearbyPlaces(point[0], point[1], controller.signal);
      if (!controller.signal.aborted) {
        setState({ key, data, loading: false, error: '' });
      }
    } catch (error) {
      if (!controller.signal.aborted) {
        setState(prev => ({
          key,
          data: prev.key === key ? prev.data : null,
          loading: false,
          error: error.message,
        }));
      }
    }
  }

  const dynamicPlaces =
    state.key === key && state.data?.places ? state.data.places : [];
  const hasOsmPlaces = dynamicPlaces.length > 0;

  // Giữ nguyên OpenStreetMap attribution khi có POI động từ OSM
  useEffect(() => {
    if (!hasOsmPlaces) return undefined;
    const credit =
      'Tiện ích: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    map.attributionControl.addAttribution(credit);
    return () => map.attributionControl.removeAttribution(credit);
  }, [map, hasOsmPlaces]);

  // Hợp nhất 9 POI cố định Hòa Lạc + POI động OSM, khử trùng lặp và tính khoảng cách đường thẳng từ nhà trọ đang chọn
  const selectedRoomKey = selectedRoomPoint ? selectedRoomPoint.join(',') : '';
  const mergedPois = useMemo(
    () =>
      mergeFixedAndDynamicPois(
        includeFixedPois ? HOA_LAC_FIXED_POIS : [],
        dynamicPlaces,
        selectedRoomPoint
      ),
    [includeFixedPois, dynamicPlaces, selectedRoomKey]
  );

  // Đếm số địa điểm thực tế trong từng nhóm bộ lọc
  const countByGroup = useMemo(() => {
    const counts = {};
    for (const poi of mergedPois) {
      counts[poi.filterGroup] = (counts[poi.filterGroup] || 0) + 1;
    }
    return counts;
  }, [mergedPois]);

  // Lọc danh sách POI hiển thị theo công tắc tổng và từng nhóm tiện ích
  const visiblePois = useMemo(() => {
    if (!allPoisEnabled) return [];
    return mergedPois.filter(poi => enabledGroups[poi.filterGroup] !== false);
  }, [allPoisEnabled, mergedPois, enabledGroups]);

  /*
   * Handler bật/tắt "Tất cả tiện ích":
   * - Khi tắt: ẩn toàn bộ marker POI và bỏ chọn selectedPoiId, giữ nguyên marker nhà trọ.
   * - Khi bật lại: khôi phục hiển thị toàn bộ nhóm tiện ích đang chọn.
   */
  function handleToggleAllPois() {
    setAllPoisEnabled(prev => {
      const next = !prev;
      if (!next) {
        setSelectedPoiId(null);
      } else {
        setEnabledGroups({ ...DEFAULT_ENABLED_POI_GROUPS, other: true });
      }
      return next;
    });
  }

  /*
   * Handler bật/tắt 1 nhóm tiện ích (Quán cà phê, Nhà hàng / Ăn uống, Siêu thị, Chợ, Trạm xăng...):
   * - Chỉ ẩn hoặc hiện các marker thuộc nhóm đó, không ảnh hưởng các nhóm khác hay marker nhà trọ.
   */
  function handleToggleGroup(groupKey) {
    if (!allPoisEnabled) {
      setAllPoisEnabled(true);
      setEnabledGroups(prev => ({ ...prev, [groupKey]: true }));
      return;
    }
    setEnabledGroups(prev => ({
      ...prev,
      [groupKey]: !prev[groupKey],
    }));
  }

  /*
   * Handler click vào 1 địa điểm từ danh sách trong panel Tiện ích:
   * - Đánh dấu selectedPoiId và mở Popup ngay tại tọa độ marker mà không tự ý đổi tâm bản đồ đột ngột.
   */
  function handleFocusPoiFromPanel(poi) {
    setSelectedPoiId(poi.id);
    const marker = markerRefs.current.get(poi.id);
    if (marker) {
      marker.openPopup();
    }
  }

  const showZoomLabels = currentZoom >= POI_LABEL_MIN_ZOOM;

  return (
    <>
      {/* Nút "Tiện ích" cố định góc trên bên phải bản đồ */}
      <div className="nh-nearby-control" ref={stopMapEvents}>
        <MotionButton
          type="button"
          className={panelOpen || allPoisEnabled ? 'active' : ''}
          aria-expanded={panelOpen}
          aria-label="Bộ lọc tiện ích quanh khu vực"
          onClick={event => {
            event.stopPropagation();
            if (panelOpen) {
              setPanelOpen(false);
            } else {
              setPanelOpen(true);
              if (point && !state.data && !state.loading) {
                void loadDynamicPois(true);
              }
            }
          }}
        >
          <MapPin size={16} aria-hidden="true" />
          <span>Tiện ích</span>
          {allPoisEnabled && visiblePois.length > 0 && (
            <span className="nh-nearby-badge">{visiblePois.length}</span>
          )}
        </MotionButton>
      </div>

      {/* Bảng bộ lọc Tiện ích: công tắc "Tất cả tiện ích", checkbox/chip từng nhóm và danh sách POI */}
      {panelOpen && (
        <div
          className="nh-nearby-panel"
          ref={stopMapEvents}
          onClick={event => event.stopPropagation()}
          onDoubleClick={event => event.stopPropagation()}
          onPointerDown={event => event.stopPropagation()}
          onWheel={event => event.stopPropagation()}
        >
          <header className="nh-nearby-panel-head">
            <div>
              <strong>Tiện ích khu vực Hòa Lạc</strong>
              <small>
                {allPoisEnabled
                  ? `Đang hiển thị ${visiblePois.length} địa điểm`
                  : 'Đã ẩn toàn bộ tiện ích'}
              </small>
            </div>
            <div className="nh-nearby-head-actions">
              <button
                type="button"
                className={`nh-nearby-master-btn${allPoisEnabled ? ' is-on' : ''}`}
                title={allPoisEnabled ? 'Ẩn tất cả tiện ích' : 'Hiện tất cả tiện ích'}
                aria-pressed={allPoisEnabled}
                onClick={handleToggleAllPois}
              >
                {allPoisEnabled ? <Eye size={14} /> : <EyeOff size={14} />}
                <span>Tất cả tiện ích</span>
              </button>
              <MotionButton
                type="button"
                className="nh-nearby-close-btn"
                aria-label="Đóng bảng tiện ích"
                onClick={() => setPanelOpen(false)}
              >
                <X size={15} />
              </MotionButton>
            </div>
          </header>

          {/* Bộ lọc checkbox/chip theo từng nhóm tiện ích */}
          <div
            className="nh-poi-filter-grid"
            role="group"
            aria-label="Lọc nhóm tiện ích trên bản đồ"
          >
            {POI_FILTER_GROUPS.map(group => {
              const active = allPoisEnabled && enabledGroups[group.key] !== false;
              const groupCount = countByGroup[group.key] || 0;
              return (
                <label
                  key={group.key}
                  className={`nh-poi-filter-chip${active ? ' is-active' : ''}`}
                  style={{ '--poi-chip-color': group.color }}
                >
                  <input
                    type="checkbox"
                    className="nh-poi-chip-checkbox"
                    checked={active}
                    onChange={() => handleToggleGroup(group.key)}
                  />
                  <span className="nh-poi-chip-dot" aria-hidden="true" />
                  <span className="nh-poi-chip-label">{group.label}</span>
                  {groupCount > 0 && (
                    <span className="nh-poi-chip-count">{groupCount}</span>
                  )}
                </label>
              );
            })}
          </div>

          {/* Cảnh báo nhẹ khi API OSM lỗi (không ảnh hưởng 9 POI cố định) */}
          {state.error && (
            <div className="nh-nearby-osm-note" role="alert">
              <span>Chưa tải thêm được tiện ích OSM.</span>
              <button type="button" onClick={() => loadDynamicPois(true)}>
                <RefreshCw size={12} /> Thử lại
              </button>
            </div>
          )}

          {/* Danh sách các tiện ích đang bật */}
          {visiblePois.length > 0 ? (
            <ul className="nh-nearby-list">
              {visiblePois.map(place => {
                const visual = resolvePoiVisual(place);
                const distanceText =
                  place.straightLineMeters != null
                    ? formatStraightLineDistance(place.straightLineMeters)
                    : '';
                return (
                  <li
                    key={place.id}
                    className={selectedPoiId === place.id ? 'is-selected' : ''}
                  >
                    <button
                      type="button"
                      className="nh-nearby-list-btn"
                      onClick={() => handleFocusPoiFromPanel(place)}
                    >
                      <span
                        className="nh-nearby-list-dot"
                        style={{ backgroundColor: visual.color }}
                        aria-hidden="true"
                      />
                      <span className="nh-nearby-list-copy">
                        <strong>{place.name}</strong>
                        <span>
                          {place.categoryLabel}
                          {distanceText ? ` · ${distanceText}` : ''}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <p className="nh-nearby-empty">
              {allPoisEnabled
                ? 'Chưa có địa điểm thuộc các nhóm tiện ích đang bật.'
                : 'Bật lại Tất cả tiện ích để xem siêu thị, chợ, cà phê, quán ăn và trạm xăng.'}
            </p>
          )}

          <footer>
            Tọa độ thực tế khu vực Hòa Lạc{hasOsmPlaces ? ' & OpenStreetMap' : ''}. Khoảng cách tính theo đường thẳng.
          </footer>
        </div>
      )}

      {/* Render các Marker POI trên bản đồ Leaflet với tọa độ [latitude, longitude] */}
      {visiblePois.map(place => {
        const isSelected = selectedPoiId === place.id;
        const visual = resolvePoiVisual(place);
        const PopupIcon = POPUP_LUCIDE_ICONS[visual.iconKey] || MapPin;
        const distanceText =
          place.straightLineMeters != null
            ? formatStraightLineDistance(place.straightLineMeters)
            : '';
        const googleMapsHref = place.googleMapsUrl;
        const directionsHref = buildPoiDirectionsUrl(
          place.latitude,
          place.longitude,
          selectedRoomPoint
        );

        return (
          <Marker
            key={place.id}
            ref={node => {
              if (node) markerRefs.current.set(place.id, node);
              else markerRefs.current.delete(place.id);
            }}
            position={[place.latitude, place.longitude]}
            icon={createPoiDivIcon(place, {
              selected: isSelected,
              showLabel: showZoomLabels && place.fixed,
            })}
            title={place.name}
            alt={`${place.categoryLabel}: ${place.name}`}
            /* Giữ zIndexOffset thấp hơn ghim giá nhà trọ (0 / 650 / 1000) để ưu tiên marker nhà trọ */
            zIndexOffset={isSelected ? 120 : -120}
            eventHandlers={{
              /* Click / chạm marker -> chặn lan sự kiện xuống bản đồ, highlight marker và mở Popup */
              click(event) {
                L.DomEvent.stopPropagation(event);
                setSelectedPoiId(place.id);
              },
              popupopen() {
                setSelectedPoiId(place.id);
              },
              popupclose() {
                setSelectedPoiId(prev => (prev === place.id ? null : prev));
              },
            }}
          >
            {/* Tooltip hiển thị tên địa điểm khi hover trên Desktop */}
            <Tooltip direction="top" offset={[0, -18]} opacity={0.96}>
              {place.name}
            </Tooltip>

            {/* Popup chi tiết địa điểm (240–300px, border-radius 12px, nút đóng X mặc định của Leaflet) */}
            <Popup
              className="nh-poi-leaflet-popup"
              minWidth={240}
              maxWidth={300}
            >
              <div className="nh-poi-popup-card">
                <div className="nh-poi-popup-head">
                  <span
                    className="nh-poi-popup-icon"
                    style={{
                      color: visual.color,
                      backgroundColor: `${visual.color}16`,
                      borderColor: `${visual.color}40`,
                    }}
                    aria-hidden="true"
                  >
                    <PopupIcon size={16} />
                  </span>
                  <div className="nh-poi-popup-titles">
                    <strong>{place.name}</strong>
                    <span>{place.categoryLabel}</span>
                    <small className="nh-poi-popup-tagline">
                      Tiện ích xung quanh nhà trọ
                    </small>
                  </div>
                </div>

                {/* Chỉ hiển thị khoảng cách đường thẳng khi người dùng đã chọn nhà trọ có tọa độ hợp lệ */}
                {distanceText && (
                  <p className="nh-poi-popup-distance">
                    Cách {selectedRoomLabel || 'nhà trọ đang chọn'}:{' '}
                    <strong>{distanceText}</strong>{' '}
                    <small>(đường thẳng)</small>
                  </p>
                )}

                {/* Nút Mở Google Maps & Chỉ đường (mở tab mới an toàn noopener noreferrer, không cần API Key) */}
                <div className="nh-poi-popup-actions">
                  {googleMapsHref && (
                    <a
                      className="nh-poi-popup-btn is-secondary"
                      href={googleMapsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={13} aria-hidden="true" />
                      <span>Mở Google Maps</span>
                    </a>
                  )}
                  {directionsHref && (
                    <a
                      className="nh-poi-popup-btn is-primary"
                      href={directionsHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Navigation size={13} aria-hidden="true" />
                      <span>Chỉ đường</span>
                    </a>
                  )}
                </div>
              </div>
            </Popup>
          </Marker>
        );
      })}
    </>
  );
}
