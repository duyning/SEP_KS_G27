/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho tìm kiếm.
 * Phụ thuộc nội bộ gồm «ComparisonBar.jsx», «FavoriteNotice.jsx», «PortalUI.jsx», «SearchPrototypeCard.jsx», «Button.jsx», «Field.jsx», «DetailPrototypeShell.jsx».
 * Được tham chiếu từ «PortalScreens.jsx», «MapSearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SelectField», «SearchPage», «selectedLocation», «scrollToResults», «select», «toggleComparison», «change».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SearchPage.jsx · F00514 · docs/modules/M04.md. Mở qua /search. Công khai. Các thao tác có thể đi qua A00005.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import {
  Clock,
  Filter,
  List,
  LoaderCircle,
  Map as MapIcon,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Wind,
  X,
} from 'lucide-react';
import { useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import UIField from '../../components/common/Field.jsx';
import UIButton from '../../components/common/Button.jsx';
import { useFavoriteActions } from '../../context/FavoritesContext.jsx';
import FavoriteNotice from '../../components/FavoriteNotice.jsx';
import ComparisonBar from '../../components/ComparisonBar.jsx';
import { MAX_COMPARE_ROOMS, parseComparisonIds } from '../../services/room-comparison.js';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import SearchPrototypeCard from '../../components/SearchPrototypeCard.jsx';
import RoomPremiumBanner from '../../components/room/RoomPremiumBanner.jsx';
import { resolveAdPresentation, splitHeroAndGridItems } from '../../components/advertising/AdvertisementTierConfig.js';
import { useToast } from '../../components/PortalUI.jsx';
import SearchHeroBanner from '../../components/search/SearchHeroBanner.jsx';
import SearchLocationFilter from '../../components/search/SearchLocationFilter.jsx';
import SearchFilterDrawer from '../../components/search/SearchFilterDrawer.jsx';
import SearchMapWorkspace from '../../components/search/SearchMapWorkspace.jsx';
import { RoomCardSkeletonGrid } from '../../components/search/SearchSkeletonGrid.jsx';
import {
  DEFAULT_LOCATION_RADIUS_KM,
  LOCATION_SOURCES,
  defaultLabelForLocationSource,
  formatRadiusValue,
  nextSuggestedRadii,
  parseSearchOrigin,
  predefinedLocationForOrigin,
  resolveGeolocationError,
} from '../../services/search-origin.js';
import { publicLocationApi } from '../../services/public-location.js';
import useAccommodations from '../../hooks/useAccommodations.js';
import { accommodationQuery } from '../../services/accommodations.js';
import { paginationRange } from '../../services/pagination.js';
import {
  DEFAULT_SEARCH_SORT,
  buildSelectedLocationFromFilters,
  countActiveDrawerExtras,
  readSearchFilters,
  searchAmenities,
  searchLocations,
  searchPrices,
  searchSorts,
  searchTypes,
  updateSearchFilters,
} from '../../services/search-prototype.js';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/search-prototype.css';
import '../../styles/search-prototype-integration.css';
import '../../styles/room-comparison.css';
import '../../styles/accommodation-map.css';
import '../../styles/search-redesign.css';
import '../../styles/advertising-tiers.css';
import '../../styles/property-room-ads.css';

const LIST_PAGE_SIZE = 12;
const MAP_PAGE_SIZE = 24;

/*
 * Điểm gọi chính gồm «options.map».
 * Nhận «{ id, label, options, value, onChange }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
function SelectField({ id, label, options, value, onChange }) {
  return (
    <div className="search-field-select">
      <UIField className="search-sr-only" htmlFor={id}>
        {label}
      </UIField>
      <select
        id={id}
        className="search-select-dropdown"
        value={value}
        /* onChange của select chuyển tới onChange. E03377. */ onChange={e => onChange(e.target.value)}
      >
        {options.map(([key, text]) => (
          <option value={key} key={key}>
            {text}
          </option>
        ))}
      </select>
    </div>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedLocation», «ephemeralGps», «params.get('sort') === 'nearest'».
 * Nhận «{ mapView = false }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [ filters.originLat, filters.originLng, filters.locationSource, filters.originName, ephemeralGps, ]», «useCallback [reduceMotion]», «useEffect [mapView, locationState, locationObj.pathname, locationObj.search, navigate, scrollToResults]».
 * Điểm gọi chính gồm «useSearchParams», «useNavigate», «useLocation», «useShouldReduceMotion», «readSearchFilters», «useNavigationType».
 * Các lời gọi cập nhật gồm «setEphemeralGps», «setPickMode», «setDraft», «setParams», «setKeyword».
 * Trả về cây giao diện cho React render.
 */
export default function SearchPage({ mapView = false }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const locationObj = useLocation();
  const locationState = locationObj.state;
  const reduceMotion = useShouldReduceMotion();
  const filters = readSearchFilters(params);
  const keywordEdit = useNavigationType() === 'REPLACE' && locationState?.searchKeywordEdit === true;
  /* Trạng thái «keyword» · từ khóa được cập nhật qua «setKeyword» trong «SearchPage». K03060 · Nơi đặt lại gồm changeKeyword. */
  const [keyword, setKeyword] = useState(filters.q);
  /* Giữ «composingKeyword» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const composingKeyword = useRef(false);
  const notify = useToast();

  // Ephemeral GPS state stays out of the shareable URL while preserving Current Location across List <-> Map switches.
  /* Trạng thái «ephemeralGps» được cập nhật qua «setEphemeralGps» trong «SearchPage». K03063 · Nơi đặt lại gồm handleSelectLocation, handleRadiusChange, handleSortChange. */
  const [ephemeralGps, setEphemeralGps] = useState(() => locationState?.ephemeralGps || null);
  /* Trạng thái «pickMode» được cập nhật qua «setPickMode» trong «SearchPage». K03064 · Nơi đặt lại gồm clearOrigin, handleUseCurrentLocation, handleToggleMapPickMode. */
  const [pickMode, setPickMode] = useState(() => Boolean(mapView && locationState?.startPickMode));
  /* Trạng thái «locating» được cập nhật qua «setLocating». K03065 · Nơi đặt lại gồm handleUseCurrentLocation. */
  const [locating, setLocating] = useState(false);
  /* Trạng thái «locationFeedback» được cập nhật qua «setLocationFeedback». K03066 · Nơi đặt lại gồm handleSelectLocation, handleRadiusChange, clearOrigin. */
  const [locationFeedback, setLocationFeedback] = useState('');

  /* Trạng thái «drawerOpen» được cập nhật qua «setDrawerOpen». K03067 · Nơi đặt lại gồm openFilterDrawer, applyDrawerFilters. */
  const [drawerOpen, setDrawerOpen] = useState(false);
  /* Trạng thái «draft» được cập nhật qua «setDraft» trong «SearchPage». K03068 · Nơi đặt lại gồm reset, openFilterDrawer, resetDrawerDraft. */
  const [draft, setDraft] = useState(filters);

  /* Giữ «reverseAbortRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const reverseAbortRef = useRef(null);
  /* Giữ «locationSeqRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const locationSeqRef = useRef(0);
  /* Giữ «routerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const routerRef = useRef({ search: locationObj.search, setParams });
  routerRef.current = { search: locationObj.search, setParams };

  // Unified search location state (URL-backed for predefined/searched/map pin; memory-backed for exact GPS)
  /* Tính lại «selectedLocation» khi phụ thuộc thay đổi, gồm «filters.originLat», «filters.originLng», «filters.locationSource», «filters.originName», «ephemeralGps». */
  /* Điểm gọi chính gồm «buildSelectedLocationFromFilters». */
  const selectedLocation = useMemo(
    () => buildSelectedLocationFromFilters(filters, ephemeralGps),
    [
      filters.originLat,
      filters.originLng,
      filters.locationSource,
      filters.originName,
      ephemeralGps,
    ]
  );
  const activeOrigin = selectedLocation
    ? { originLat: selectedLocation.originLat, originLng: selectedLocation.originLng }
    : null;
  const activeRadiusKm = selectedLocation
    ? ephemeralGps
      ? ephemeralGps.radiusKm
      : (filters.radiusKm ?? null)
    : null;
  const activeSort = ephemeralGps
    ? (ephemeralGps.sort || (params.get('sort') === 'nearest' ? 'nearest' : filters.sort))
    : filters.sort;
  const pageSize = mapView ? MAP_PAGE_SIZE : LIST_PAGE_SIZE;

  const query = accommodationQuery({
    ...filters,
    ...(activeOrigin || {}),
    radiusKm: activeRadiusKm ?? undefined,
    sort: activeSort,
    page: filters.page - 1,
    size: pageSize,
    amenities: filters.amenities.join(','),
    availableOnly: filters.availableOnly,
  });

  const { data, previousData, loading, error, retry } = useAccommodations(query);
  const paramKey = params.toString();

  // Keep showing previous rooms softly during filter updates so the Leaflet map never unmounts and list doesn't flash blank
  const mapRooms = data?.items ?? (loading ? previousData?.items ?? [] : []);
  const listItems = data?.items ?? (loading && previousData?.items ? previousData.items : []);
  const showListUpdating = loading && !data && Boolean(previousData?.items?.length);
  const activeItemsForFavorites = (data?.items || mapRooms || []).map(item => item.roomTypeId);
  const favorites = useFavoriteActions(activeItemsForFavorites);

  // Tách tối đa 1 phòng Cao cấp (isHero) trên trang 1 làm Banner lớn; các phòng còn lại xuống Grid 3 cột (không nhân bản)
  const { heroItem: heroRoom, gridItems: gridRooms } = useMemo(
    () => splitHeroAndGridItems(listItems, { allowHero: !mapView && filters.page === 1 }),
    [listItems, mapView, filters.page]
  );
  const hasAnySponsored = useMemo(
    () => listItems.some(item => resolveAdPresentation(item).isSponsored),
    [listItems]
  );

  // Comparison routes expect account-owned favorite IDs, not public room-type IDs.
  const selection = parseComparisonIds(params.get('compare') || '');
  const selected = selection.ids;

  /* Giữ tham chiếu hàm «scrollToResults» khi phụ thuộc thay đổi, gồm «reduceMotion». */
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reduceMotion».
   * Điểm gọi chính gồm «requestAnimationFrame», «scrollIntoView», «document.getElementById».
   * Điểm gọi trong mã gồm «SearchPage», «handleToggleMapPickMode».
   */
  const scrollToResults = useCallback(() => {
    requestAnimationFrame(() => {
      document.getElementById('resultsArea')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, [reduceMotion]);

  // Handle one-shot navigation into map pick mode & preserve ephemeralGps on route transitions
  /* Hiệu ứng liên quan đến «setEphemeralGps», «setPickMode», «scrollToResults» khi phụ thuộc thay đổi, gồm «mapView», «locationState», «locationObj.pathname», «locationObj.search», «navigate», «scrollToResults». */
  useEffect(() => {
    if (locationState?.ephemeralGps && !ephemeralGps) {
      setEphemeralGps(locationState.ephemeralGps);
    }
    if (mapView && locationState?.startPickMode) {
      setPickMode(true);
      scrollToResults();
      const { startPickMode: _ignored, ...restState } = locationState;
      navigate(`${locationObj.pathname}${locationObj.search}`, {
        replace: true,
        state: Object.keys(restState).length ? restState : null,
      });
    } else if (!mapView && pickMode) {
      setPickMode(false);
    }
  }, [mapView, locationState, locationObj.pathname, locationObj.search, navigate, scrollToResults]);

  useEffect(() => () => reverseAbortRef.current?.abort(), []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value === 'function'», «ids.length».
   * Nhận «value» từ bên gọi.
   * Điểm gọi chính gồm «parseComparisonIds», «previous.get», «value», «next.set», «ids.join», «next.delete».
   * Các lời gọi cập nhật gồm «setParams».
   * Điểm gọi trong mã gồm «toggleComparison», «save».
   * H02460 nhận thao tác từ E03406, E03429, E03430.
   */
  function select(value) {
    setParams(
      previous => {
        const next = new URLSearchParams(previous);
        const current = parseComparisonIds(previous.get('compare') || '').ids;
        const ids = typeof value === 'function' ? value(current) : value;
        if (ids.length) next.set('compare', ids.join(','));
        else next.delete('compare');
        return next;
      },
      { replace: true }
    );
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «ids.includes(id)», «ids.length < MAX_COMPARE_ROOMS».
   * Nhận «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «select», «ids.includes», «ids.filter».
   * H02461 nhận thao tác từ E03378.
   */
  function toggleComparison(id) {
    select(ids =>
      ids.includes(id)
        ? ids.filter(value => value !== id)
        : ids.length < MAX_COMPARE_ROOMS
          ? [...ids, id]
          : ids
    );
  }

  useEffect(() => {
    document.title = mapView
      ? 'Bản đồ tìm phòng trọ Hòa Lạc | NestHub'
      : 'Tìm kiếm phòng trọ Hòa Lạc | NestHub';
  }, [mapView]);

  /* Hiệu ứng liên quan đến «setDraft», «readSearchFilters» khi phụ thuộc thay đổi, gồm «paramKey». */
  useEffect(() => {
    setDraft(readSearchFilters(new URLSearchParams(paramKey)));
  }, [paramKey]);

  /* Hiệu ứng liên quan đến «Math.max», «setParams», «updateSearchFilters» khi phụ thuộc thay đổi, gồm «data», «filters.page», «params», «setParams». */
  useEffect(() => {
    if (data && filters.page > Math.max(1, data.totalPages)) {
      setParams(updateSearchFilters(params, { page: Math.max(1, data.totalPages) }), {
        replace: true,
      });
    }
  }, [data, filters.page, params, setParams]);

  /* Hiệu ứng liên quan đến «setKeyword» khi phụ thuộc thay đổi, gồm «filters.q», «keywordEdit». */
  useEffect(() => {
    if (!keywordEdit && !composingKeyword.current) setKeyword(filters.q);
  }, [filters.q, keywordEdit]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof window !== 'undefined'».
   * Nhận «updates», «options = {}» từ bên gọi.
   * Điểm gọi chính gồm «updateSearchFilters», «routerRef.current.setParams».
   * Điểm gọi trong mã gồm «handleSelectLocation», «handleRadiusChange», «handleSortChange».
   * H02462 nhận thao tác từ E03384, E03385, E03386.
   */
  function change(updates, options = {}) {
    const liveSearch = typeof window !== 'undefined' ? window.location.search : routerRef.current.search;
    const next = updateSearchFilters(new URLSearchParams(liveSearch), updates);
    routerRef.current.setParams(next, {
      replace: options.replace ?? (Object.keys(updates).length === 1 && 'q' in updates),
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «composingKeyword.current || event.nativeEvent.isComposing».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «updateSearchFilters».
   * Các lời gọi cập nhật gồm «setKeyword», «setParams».
   * H02463 nhận thao tác từ E03381, E03383.
   */
  function changeKeyword(event) {
    const value = event.currentTarget.value;
    setKeyword(value);
    if (composingKeyword.current || event.nativeEvent.isComposing) return;
    setParams(previous => updateSearchFilters(previous, { q: value }), {
      replace: true,
      state: { ...locationState, searchKeywordEdit: true },
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «predefined», «activeOrigin», «source === LOCATION_SOURCES.PREDEFINED_PLACE».
   * Nhận «loc» từ bên gọi.
   * Điểm gọi chính gồm «reverseAbortRef.current.abort», «predefinedLocationForOrigin», «change», «slice».
   * Các lời gọi cập nhật gồm «setEphemeralGps», «setLocationFeedback».
   * Điểm gọi trong mã gồm «handleCampusSelectFromMap».
   * H02464 nhận thao tác từ E03389.
   */
  function handleSelectLocation(loc) {
    locationSeqRef.current += 1;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setLocationFeedback('');
    const predefined = predefinedLocationForOrigin(loc);
    const source = predefined
      ? LOCATION_SOURCES.PREDEFINED_PLACE
      : loc.source || LOCATION_SOURCES.SEARCHED_PLACE;
    const nextRadius = activeOrigin ? activeRadiusKm : DEFAULT_LOCATION_RADIUS_KM;
    const nextSort = activeOrigin ? activeSort : 'nearest';
    change({
      originLat: loc.originLat,
      originLng: loc.originLng,
      radiusKm: nextRadius,
      locationSource: source,
      originName: source === LOCATION_SOURCES.PREDEFINED_PLACE ? null : (loc.label || '').slice(0, 120),
      sort: nextSort,
    });
  }

  /*
   * Điểm gọi chính gồm «handleSelectLocation».
   * Nhận «place» từ bên gọi.
   * H02465 nhận thao tác từ E03411.
   */
  function handleCampusSelectFromMap(place) {
    handleSelectLocation({
      id: place.id,
      label: place.name,
      address: place.site,
      originLat: place.origin.originLat,
      originLng: place.origin.originLng,
      source: LOCATION_SOURCES.PREDEFINED_PLACE,
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!activeOrigin», «ephemeralGps», «prev».
   * Nhận «nextRadiusKm» từ bên gọi.
   * Điểm gọi chính gồm «change».
   * Các lời gọi cập nhật gồm «setLocationFeedback», «setEphemeralGps».
   * H02466 nhận thao tác từ E03390, E03412, E03418.
   */
  function handleRadiusChange(nextRadiusKm) {
    if (!activeOrigin) return;
    setLocationFeedback('');
    if (ephemeralGps) {
      setEphemeralGps(prev => (prev ? { ...prev, radiusKm: nextRadiusKm } : null));
      if (filters.page > 1) change({ page: 1 }, { replace: true });
      return;
    }
    change({ radiusKm: nextRadiusKm });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «ephemeralGps», «prev», «nextSort === 'nearest'».
   * Nhận «nextSort» từ bên gọi.
   * Điểm gọi chính gồm «change».
   * Các lời gọi cập nhật gồm «setEphemeralGps».
   * H02467 nhận thao tác từ E03405.
   */
  function handleSortChange(nextSort) {
    if (ephemeralGps) {
      setEphemeralGps(prev => (prev ? { ...prev, sort: nextSort } : null));
      change({ sort: nextSort === 'nearest' ? null : nextSort });
      return;
    }
    change({ sort: nextSort });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «activeSort === 'nearest'».
   * Điểm gọi chính gồm «reverseAbortRef.current.abort», «change».
   * Các lời gọi cập nhật gồm «setEphemeralGps», «setPickMode», «setLocationFeedback».
   * H02468 nhận thao tác từ E03393, E03413, E03419.
   */
  function clearOrigin() {
    locationSeqRef.current += 1;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setPickMode(false);
    setLocationFeedback('');
    change({
      originLat: null,
      originLng: null,
      radiusKm: null,
      locationSource: null,
      originName: null,
      sort: activeSort === 'nearest' ? null : filters.sort,
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «typeof navigator === 'undefined' || !navigator.geolocation», «typeof window !== 'undefined' && window.isSecureContext === false», «activeOrigin».
   * Điểm gọi chính gồm «resolveGeolocationError», «navigator.geolocation.getCurrentPosition», «Number», «position.coords.latitude.toFixed», «position.coords.longitude.toFixed», «defaultLabelForLocationSource».
   * Các lời gọi cập nhật gồm «setLocationFeedback», «setLocating», «setEphemeralGps», «setPickMode».
   * H02469 nhận thao tác từ E03391.
   */
  function handleUseCurrentLocation() {
    setLocationFeedback('');
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setLocationFeedback(resolveGeolocationError(null, { supported: false }));
      return;
    }
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      setLocationFeedback(resolveGeolocationError(null, { supported: true, isSecureContext: false }));
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocating(false);
        const seq = ++locationSeqRef.current;
        const lat = Number(position.coords.latitude.toFixed(6));
        const lng = Number(position.coords.longitude.toFixed(6));
        const nextRadius = activeOrigin ? activeRadiusKm : DEFAULT_LOCATION_RADIUS_KM;
        const nextSort = activeOrigin ? activeSort : 'nearest';

        // Keep exact GPS coordinates in memory only (never auto-inserted into shareable URL).
        setEphemeralGps({
          originLat: lat,
          originLng: lng,
          label: defaultLabelForLocationSource(LOCATION_SOURCES.CURRENT_LOCATION),
          address: null,
          radiusKm: nextRadius,
          sort: nextSort,
        });
        setPickMode(false);
        change(
          {
            originLat: null,
            originLng: null,
            radiusKm: null,
            locationSource: null,
            originName: null,
            sort: nextSort === 'nearest' ? null : nextSort,
          },
          { replace: true }
        );

        // Non-blocking reverse geocode for friendly display without leaking coordinates to URL
        reverseAbortRef.current?.abort();
        const controller = new AbortController();
        reverseAbortRef.current = controller;
        publicLocationApi
          .reverse(lat, lng, controller.signal)
          .then(resolved => {
            if (!controller.signal.aborted && locationSeqRef.current === seq && resolved?.display) {
              setEphemeralGps(prev =>
                prev && prev.originLat === lat && prev.originLng === lng
                  ? { ...prev, address: resolved.display }
                  : prev
              );
            }
          })
          .catch(() => {
            // Keep default "Vị trí hiện tại" label if reverse geocoding is unavailable.
          });
      },
      err => {
        setLocating(false);
        setLocationFeedback(resolveGeolocationError(err, { supported: true, isSecureContext: true }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «mapView», «next», «qs».
   * Điểm gọi chính gồm «scrollToResults», «nextParams.delete», «nextParams.toString», «navigate».
   * Các lời gọi cập nhật gồm «setLocationFeedback», «setPickMode».
   * H02470 nhận thao tác từ E03392, E03424.
   */
  function handleToggleMapPickMode() {
    setLocationFeedback('');
    if (mapView) {
      setPickMode(prev => {
        const next = !prev;
        if (next) scrollToResults();
        return next;
      });
      return;
    }
    // Switch from List -> Map preserving filters + GPS state and start pick mode
    const nextParams = new URLSearchParams(params);
    nextParams.delete('page');
    const qs = nextParams.toString();
    navigate(qs ? `/map?${qs}` : '/map', {
      state: { startPickMode: true, ephemeralGps },
    });
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!parsed», «activeOrigin», «controller.signal.aborted || locationSeqRef.current !== seq || !resolved?.display».
   * Nhận «rawLat», «rawLng» từ bên gọi.
   * Điểm gọi chính gồm «parseSearchOrigin», «rawLat.toFixed», «rawLng.toFixed», «reverseAbortRef.current.abort», «defaultLabelForLocationSource», «change».
   * Các lời gọi cập nhật gồm «setEphemeralGps», «setLocationFeedback».
   * H02471 nhận thao tác từ E03410.
   */
  function handleMapPickLocation(rawLat, rawLng) {
    const parsed = parseSearchOrigin(rawLat.toFixed(6), rawLng.toFixed(6));
    if (!parsed) return;
    const seq = ++locationSeqRef.current;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setLocationFeedback('');

    const fallbackLabel = defaultLabelForLocationSource(LOCATION_SOURCES.MAP_PIN);
    const nextRadius = activeOrigin ? activeRadiusKm : DEFAULT_LOCATION_RADIUS_KM;
    const nextSort = activeOrigin ? activeSort : 'nearest';
    change({
      originLat: parsed.originLat,
      originLng: parsed.originLng,
      radiusKm: nextRadius,
      locationSource: LOCATION_SOURCES.MAP_PIN,
      originName: fallbackLabel,
      sort: nextSort,
    });

    const controller = new AbortController();
    reverseAbortRef.current = controller;
    publicLocationApi
      .reverse(parsed.originLat, parsed.originLng, controller.signal)
      .then(resolved => {
        if (controller.signal.aborted || locationSeqRef.current !== seq || !resolved?.display) return;
        const liveSearch = typeof window !== 'undefined' ? window.location.search : routerRef.current.search;
        const liveParams = new URLSearchParams(liveSearch);
        const currentLat = Number(liveParams.get('originLat'));
        const currentLng = Number(liveParams.get('originLng'));
        if (
          liveParams.get('locationSource') !== LOCATION_SOURCES.MAP_PIN
          || Math.abs(currentLat - parsed.originLat) >= 1e-5
          || Math.abs(currentLng - parsed.originLng) >= 1e-5
        ) {
          return;
        }
        liveParams.set('originName', resolved.display.slice(0, 120));
        routerRef.current.setParams(liveParams, { replace: true });
      })
      .catch(() => {
        // Keep "Vị trí đã chọn trên bản đồ" when reverse geocoding fails.
      });
  }

  /*
   * Điểm gọi chính gồm «reverseAbortRef.current.abort», «readSearchFilters».
   * Các lời gọi cập nhật gồm «setEphemeralGps», «setPickMode», «setLocationFeedback», «setParams», «setDraft».
   * H02472 nhận thao tác từ E03402, E03415, E03420.
   */
  function reset() {
    locationSeqRef.current += 1;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setPickMode(false);
    setLocationFeedback('');
    setParams({});
    setDraft(readSearchFilters(new URLSearchParams()));
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «filters.amenities.includes(key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «change», «filters.amenities.includes», «filters.amenities.filter».
   * Điểm gọi trong mã gồm «remove».
   * H02473 nhận thao tác từ E03395, E03396, E03397.
   */
  function toggleAmenity(key) {
    change({
      amenities: filters.amenities.includes(key)
        ? filters.amenities.filter(id => id !== key)
        : [...filters.amenities, key],
    });
  }

  /*
   * Xử lý «openFilterDrawer» trong phạm vi tìm kiếm.
   * Các lời gọi cập nhật gồm «setDraft», «setDrawerOpen».
   * H02474 nhận thao tác từ E03399, E03400, E03408.
   */
  function openFilterDrawer() {
    setDraft({
      ...filters,
      ...(activeOrigin || {}),
      radiusKm: activeRadiusKm ?? undefined,
      originName: selectedLocation?.label || '',
      locationSource: selectedLocation?.source || undefined,
      sort: activeSort,
    });
    setDrawerOpen(true);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isKeepingGps», «prev», «draft.sort === 'nearest'».
   * Điểm gọi chính gồm «parseSearchOrigin», «Boolean», «change», «predefinedLocationForOrigin».
   * Các lời gọi cập nhật gồm «setEphemeralGps», «setDrawerOpen».
   * H02475 nhận thao tác từ E03427.
   */
  function applyDrawerFilters() {
    const draftOrigin = parseSearchOrigin(draft.originLat, draft.originLng);
    const isKeepingGps =
      Boolean(ephemeralGps)
      && draftOrigin
      && Math.abs(draftOrigin.originLat - ephemeralGps.originLat) < 1e-5
      && Math.abs(draftOrigin.originLng - ephemeralGps.originLng) < 1e-5;

    if (isKeepingGps) {
      setEphemeralGps(prev =>
        prev
          ? {
              ...prev,
              radiusKm: draft.radiusKm ?? null,
              sort: draft.sort || prev.sort,
            }
          : null
      );
      change({
        location: draft.location,
        price: draft.price,
        type: draft.type,
        amenities: draft.amenities,
        availableOnly: draft.availableOnly,
        sort: draft.sort === 'nearest' ? null : draft.sort,
      });
    } else {
      setEphemeralGps(null);
      const predefined = predefinedLocationForOrigin(draftOrigin);
      change({
        location: draft.location,
        price: draft.price,
        type: draft.type,
        amenities: draft.amenities,
        availableOnly: draft.availableOnly,
        originLat: draftOrigin?.originLat,
        originLng: draftOrigin?.originLng,
        radiusKm: draftOrigin ? (draft.radiusKm ?? null) : null,
        locationSource: draftOrigin
          ? predefined
            ? LOCATION_SOURCES.PREDEFINED_PLACE
            : draft.locationSource || LOCATION_SOURCES.MAP_PIN
          : null,
        originName: draftOrigin && !predefined ? draft.originName || null : null,
        sort: draftOrigin ? draft.sort : (draft.sort === 'nearest' ? DEFAULT_SEARCH_SORT : draft.sort),
      });
    }
    setDrawerOpen(false);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.sort === 'nearest'».
   * Các lời gọi cập nhật gồm «setDraft».
   * H02476 nhận thao tác từ E03426.
   */
  function resetDrawerDraft() {
    setDraft(prev => ({
      ...prev,
      location: 'all',
      price: 'all',
      type: 'all',
      amenities: [],
      availableOnly: false,
      originLat: null,
      originLng: null,
      radiusKm: null,
      locationSource: null,
      originName: '',
      sort: prev.sort === 'nearest' ? DEFAULT_SEARCH_SORT : prev.sort,
    }));
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «(await favorites.toggle(id)) && favoriteId».
   * Nhận «id» · định danh từ bên gọi.
   * Điểm gọi chính gồm «favorites.items.get», «favorites.toggle», «select», «ids.filter».
   * H02477 nhận thao tác từ E03414, E03417.
   */
  async function save(id) {
    const favoriteId = favorites.items.get(id);
    if ((await favorites.toggle(id)) && favoriteId) {
      select(ids => ids.filter(value => value !== favoriteId));
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «checked», «id».
   * Nhận «item» từ bên gọi.
   * Điểm gọi chính gồm «favorites.items.get», «selected.includes», «favorites.busy».
   * Trả về cây giao diện cho React render.
   * Điểm gọi trong mã gồm «SearchPage».
   * H02478 được tham chiếu từ SearchPage.
   */
  function comparisonControl(item) {
    const id = favorites.items.get(item.roomTypeId);
    const checked = selected.includes(id);
    return (
      <UIField className={`comparison-select${checked ? ' is-selected' : ''}`}>
        <input
          type="checkbox"
          checked={checked}
          disabled={
            !id
            || favorites.busy(item.roomTypeId)
            || (!checked && selected.length >= MAX_COMPARE_ROOMS)
          }
          /* khóa khi !id || favorites.busy(item.roomTypeId) || (!checked && selected.length >= MAX_COMPARE_ROOMS) · xét ids.includes(id). E03378 → H02461. */ onChange={() => toggleComparison(id)}
          aria-label={`So sánh ${item.propertyName} — ${item.roomTypeName}`}
        />
        <span>
          {checked
            ? 'Đã chọn'
            : id
              ? 'So sánh'
              : 'Lưu để so sánh'}
        </span>
      </UIField>
    );
  }

  const chips = [];
  if (filters.q) {
    chips.push({ key: 'q', text: `Từ khóa: “${filters.q}”`, /* Điểm gọi chính gồm «change». */ remove: () => change({ q: '' }) });
  }
  for (const [key, options, label] of [
    ['location', searchLocations, 'Khu vực'],
    ['price', searchPrices, 'Giá'],
    ['type', searchTypes, 'Loại phòng'],
  ]) {
    if (filters[key] !== 'all') {
      chips.push({
        key,
        text: `${label}: ${options.find(([id]) => id === filters[key])?.[1]}`,
        /* Điểm gọi chính gồm «change». */
        remove: () => change({ [key]: 'all' }),
      });
    }
  }
  for (const key of filters.amenities) {
    chips.push({
      key,
      text: searchAmenities.find(([id]) => id === key)?.[1],
      /* Điểm gọi chính gồm «toggleAmenity». */
      remove: () => toggleAmenity(key),
    });
  }
  if (selectedLocation) {
    chips.push({
      key: 'origin',
      text:
        selectedLocation.label
        + (activeRadiusKm ? ` · ≤ ${formatRadiusValue(activeRadiusKm)}` : ' · Không giới hạn'),
      remove: clearOrigin,
    });
  }
  if (filters.availableOnly) {
    chips.push({
      key: 'availableOnly',
      text: 'Chỉ phòng còn trống',
      /* Điểm gọi chính gồm «change». */
      remove: () => change({ availableOnly: false }),
    });
  }

  const extraFilterCount = countActiveDrawerExtras(filters);
  const allQuickActive = !filters.amenities.length;
  const emptySuggestedRadii = activeOrigin && activeRadiusKm ? nextSuggestedRadii(activeRadiusKm) : [];

  // Preserve all search filters when toggling List <-> Map (reset page because page size differs)
  const viewSwitchParams = new URLSearchParams(params);
  viewSwitchParams.delete('page');
  const viewSwitchQuery = viewSwitchParams.toString();
  const listUrl = viewSwitchQuery ? `/search?${viewSwitchQuery}` : '/search';
  const mapUrl = viewSwitchQuery ? `/map?${viewSwitchQuery}` : '/map';
  const viewSwitchState = ephemeralGps ? { ephemeralGps } : undefined;

  return (
    <DetailPrototypeShell className="prototype-search nh-search-page">
      <main className={selected.length ? 'has-comparison-selection' : undefined}>
        {/* BREADCRUMB */}
        <div className="search-breadcrumb-bar">
          <div className="container search-breadcrumb-inner">
            <ul className="search-breadcrumb-list">
              <li>
                <Link /* «Trang chủ» · Đích «/». E03379. */ to="/">Trang chủ</Link>
              </li>
              <li className="search-breadcrumb-sep" aria-hidden="true">
                /
              </li>
              <li className="search-breadcrumb-active">Tìm kiếm phòng trọ Hòa Lạc</li>
            </ul>
            <span className="search-breadcrumb-note">
              <ShieldCheck size={14} aria-hidden="true" />
              Dữ liệu niêm yết trực tiếp chính chủ
            </span>
          </div>
        </div>

        {/* 1. BANNER + 2. MAIN SEARCH + 3. INLINE LOCATION FILTER + 4. QUICK FILTERS */}
        <section className="search-header-section nh-search-top-section">
          <div className="container">
            <SearchHeroBanner
              mapView={mapView}
              mapUrl={mapUrl}
              listUrl={listUrl}
              viewSwitchState={viewSwitchState}
            />

            <div className="search-controls-box nh-search-card">
              {/* 2. THANH TÌM KIẾM CHÍNH */}
              <form
                id="searchControlsForm"
                /* onSubmit của form chuyển tới event.preventDefault, scrollIntoView, document.getElementById. E03380. */ onSubmit={event => {
                  /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
                  event.preventDefault();
                  if (!composingKeyword.current) {
                    document.getElementById('resultsArea')?.scrollIntoView({ block: 'start' });
                  }
                }}
              >
                <div className="search-main-inputs-row">
                  <div className="search-input-field">
                    <span className="search-input-icon" aria-hidden="true">
                      <Search size={18} />
                    </span>
                    <UIField className="search-sr-only" htmlFor="searchInput">
                      Tìm kiếm phòng trọ
                    </UIField>
                    <input
                      type="search"
                      id="searchInput"
                      className="search-text-input"
                      maxLength={200}
                      placeholder="Tên nhà trọ, loại phòng hoặc địa chỉ..."
                      value={keyword}
                      /* «Tên nhà trọ, loại phòng hoặc địa chỉ...» · xét composingKeyword.current || event.nativeEvent.isComposing · cập nhật qua setKeyword, setParams. E03381 → H02463. */ onChange={changeKeyword}
                      /* «Tên nhà trọ, loại phòng hoặc địa chỉ...» · điểm xử lý xử lý nội tuyến. E03382. */ onCompositionStart={() => { composingKeyword.current = true; }}
                      /* «Tên nhà trọ, loại phòng hoặc địa chỉ...» · xét composingKeyword.current || event.nativeEvent.isComposing · cập nhật qua setKeyword, setParams. E03383 → H02463. */ onCompositionEnd={event => {
                        composingKeyword.current = false;
                        changeKeyword(event);
                      }}
                    />
                    {filters.q && (
                      <button
                        type="button"
                        className="nh-search-clear-input"
                        aria-label="Xóa từ khóa tìm kiếm"
                        /* «Xóa từ khóa tìm kiếm» · hiển thị phụ thuộc filters.q · xét typeof window !== 'undefined'. E03384 → H02462. */ onClick={() => change({ q: '' })}
                      >
                        <X size={15} />
                      </button>
                    )}
                  </div>

                  <SelectField
                    id="selectLocation"
                    label="Khu vực"
                    options={searchLocations}
                    value={filters.location}
                    /* «Khu vực» · xét typeof window !== 'undefined'. E03385 → H02462. */ onChange={value => change({ location: value })}
                  />

                  <SelectField
                    id="selectPrice"
                    label="Mức giá thuê"
                    options={searchPrices}
                    value={filters.price}
                    /* «Mức giá thuê» · xét typeof window !== 'undefined'. E03386 → H02462. */ onChange={value => change({ price: value })}
                  />

                  <SelectField
                    id="selectType"
                    label="Loại phòng"
                    options={searchTypes}
                    value={filters.type}
                    /* «Loại phòng» · xét typeof window !== 'undefined'. E03387 → H02462. */ onChange={value => change({ type: value })}
                  />

                  <div className="search-submit-actions">
                    <UIButton type="submit" className="btn-search-trigger">
                      <Search size={16} aria-hidden="true" />
                      <span>Tìm kiếm</span>
                    </UIButton>
                  </div>
                </div>
              </form>

              {/* 3. BỘ LỌC TÌM PHÒNG QUANH ĐỊA ĐIỂM (INLINE) */}
              <SearchLocationFilter
                selectedLocation={selectedLocation}
                radiusKm={activeRadiusKm}
                pickMode={pickMode}
                locating={locating}
                locationFeedback={locationFeedback}
                /* cập nhật qua setLocationFeedback. E03388. Setter cục bộ, xem effect khi giá trị đổi. */ onDismissFeedback={() => setLocationFeedback('')}
                /* xét predefined · cập nhật qua setEphemeralGps, setLocationFeedback. E03389 → H02464. */ onSelectLocation={handleSelectLocation}
                /* xét !activeOrigin · cập nhật qua setLocationFeedback, setEphemeralGps. E03390 → H02466. */ onRadiusChange={handleRadiusChange}
                /* xét typeof navigator === 'undefined' || !navigator.geolocation · cập nhật qua setLocationFeedback, setLocating, setEphemeralGps. E03391 → H02469. Đích có thể có A00005. */ onUseCurrentLocation={handleUseCurrentLocation}
                /* xét mapView · cập nhật qua setLocationFeedback, setPickMode. E03392 → H02470. */ onToggleMapPickMode={handleToggleMapPickMode}
                /* xét activeSort === 'nearest' · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03393 → H02468. */ onResetLocation={clearOrigin}
              />

              {/* 4. BỘ LỌC NHANH + BỘ LỌC NÂNG CAO */}
              <div className="search-secondary-row">
                <div className="quick-filter-pills" role="group" aria-label="Bộ lọc nhanh">
                  <span className="search-quick-label">Lọc nhanh:</span>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${allQuickActive ? ' active' : ''}`}
                    aria-pressed={allQuickActive}
                    /* «Tất cả» · xét typeof window !== 'undefined'. E03394 → H02462. */ onClick={() => change({ amenities: [] })}
                  >
                    Tất cả
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('airConditioner') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('airConditioner')}
                    /* «Có điều hòa» · xét filters.amenities.includes(key). E03395 → H02473. */ onClick={() => toggleAmenity('airConditioner')}
                  >
                    <Snowflake size={14} aria-hidden="true" />
                    Có điều hòa
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('flexibleHours') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('flexibleHours')}
                    /* «Giờ tự do» · xét filters.amenities.includes(key). E03396 → H02473. */ onClick={() => toggleAmenity('flexibleHours')}
                  >
                    <Clock size={14} aria-hidden="true" />
                    Giờ tự do
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('balcony') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('balcony')}
                    /* «Có ban công» · xét filters.amenities.includes(key). E03397 → H02473. */ onClick={() => toggleAmenity('balcony')}
                  >
                    <Wind size={14} aria-hidden="true" />
                    Có ban công
                  </UIButton>

                  <UIButton
                    type="button"
                    className="filter-pill-btn nh-pill-verified"
                    /* «Đã xác minh» · điểm xử lý notify. E03398. */ onClick={() =>
                      notify('Toàn bộ danh sách trên NestHub đều là nhà trọ đã được thẩm định và đang công khai.')
                    }
                  >
                    <ShieldCheck size={14} aria-hidden="true" />
                    Đã xác minh
                  </UIButton>
                </div>

                <div className="search-filter-actions">
                  <UIButton
                    type="button"
                    className={`btn-toggle-advanced${drawerOpen || extraFilterCount > 0 ? ' active' : ''}`}
                    id="btnToggleAdv"
                    aria-expanded={drawerOpen}
                    aria-haspopup="dialog"
                    /* cập nhật qua setDraft, setDrawerOpen. E03399 → H02474. */ onClick={openFilterDrawer}
                  >
                    <SlidersHorizontal size={15} aria-hidden="true" />
                    <span>Bộ lọc nâng cao</span>
                    {extraFilterCount > 0 && (
                      <span className="nh-filter-count-badge">{extraFilterCount}</span>
                    )}
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`btn-toggle-advanced${drawerOpen || extraFilterCount > 0 ? ' active' : ''}`}
                    id="btnOpenMobileFilter"
                    aria-expanded={drawerOpen}
                    aria-haspopup="dialog"
                    /* cập nhật qua setDraft, setDrawerOpen. E03400 → H02474. */ onClick={openFilterDrawer}
                  >
                    <Filter size={15} aria-hidden="true" />
                    <span>Bộ lọc</span>
                    {extraFilterCount > 0 && (
                      <span className="nh-filter-count-badge">{extraFilterCount}</span>
                    )}
                  </UIButton>
                </div>
              </div>

              {/* ACTIVE FILTER CHIPS */}
              <div className="active-chips-wrapper" id="activeChipsContainer">
                {!!chips.length && (
                  <>
                    <span className="chips-label">Đang lọc theo:</span>
                    {chips.map(chip => (
                      <span className="chip-tag" key={chip.key}>
                        <span>{chip.text}</span>
                        <UIButton
                          type="button"
                          /* hiển thị phụ thuộc !!chips.length. E03401. */ onClick={chip.remove}
                          aria-label={`Xóa bộ lọc ${chip.text}`}
                        >
                          <X size={14} />
                        </UIButton>
                      </span>
                    ))}
                    <UIButton type="button" className="btn-clear-all-chips" /* «Xóa tất cả» · hiển thị phụ thuộc !!chips.length · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03402 → H02472. */ onClick={reset}>
                      Xóa tất cả
                    </UIButton>
                  </>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 5. THANH THÔNG TIN KẾT QUẢ & 6. DANH SÁCH HOẶC BẢN ĐỒ */}
        <section className="listing-results-section" id="resultsArea" aria-busy={loading}>
          <div className="container">
            <div className="results-meta-header">
              <div className="results-title-cluster">
                <h2 className="results-count-title" id="resultsCount" aria-live="polite">
                  {loading && !data && !previousData ? (
                    'Đang tìm kiếm phòng trọ phù hợp...'
                  ) : data ? (
                    <>
                      Tìm thấy <strong>{data.totalElements}</strong> loại phòng phù hợp
                    </>
                  ) : previousData ? (
                    <>
                      Tìm thấy <strong>{previousData.totalElements}</strong> loại phòng phù hợp
                    </>
                  ) : (
                    'Kết quả tìm kiếm'
                  )}
                </h2>
                {showListUpdating && !mapView && (
                  <span className="nh-results-updating-pill" role="status">
                    <LoaderCircle size={13} className="spin" aria-hidden="true" />
                    Đang cập nhật kết quả...
                  </span>
                )}
                {!mapView && hasAnySponsored && (
                  <p className="nh-search-priority-note">Tin tài trợ phù hợp được ưu tiên hiển thị.</p>
                )}
              </div>

              <div className="results-header-actions">
                <nav className="view-switcher-group" aria-label="Chế độ hiển thị">
                  <Link
                    /* «Danh sách» · Đích theo to. E03403. */ to={listUrl}
                    state={viewSwitchState}
                    className={`view-switch-btn${!mapView ? ' active' : ''}`}
                    aria-current={!mapView ? 'page' : undefined}
                  >
                    <List size={15} aria-hidden="true" />
                    Danh sách
                  </Link>
                  <Link
                    /* «Bản đồ» · Đích theo to. E03404. */ to={mapUrl}
                    state={viewSwitchState}
                    className={`view-switch-btn${mapView ? ' active' : ''}`}
                    aria-current={mapView ? 'page' : undefined}
                  >
                    <MapIcon size={15} aria-hidden="true" />
                    Bản đồ
                  </Link>
                </nav>

                <div className="sort-controls-group">
                  <UIField htmlFor="sortSelect" className="sort-label">
                    Sắp xếp theo:
                  </UIField>
                  <select
                    id="sortSelect"
                    className="sort-select"
                    value={activeSort}
                    /* xét ephemeralGps · cập nhật qua setEphemeralGps. E03405 → H02467. */ onChange={e => handleSortChange(e.target.value)}
                  >
                    {activeOrigin && <option value="nearest">Gần nhất</option>}
                    {searchSorts.map(([key, text]) => (
                      <option key={key} value={key}>
                        {text}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <FavoriteNotice favorites={favorites} />

            {selection.error && (
              <p className="favorite-notice" role="alert">
                {selection.error}
                <UIButton type="button" className="p-button" /* «Đặt lại lựa chọn» · hiển thị phụ thuộc selection.error · xét typeof value === 'function' · cập nhật qua setParams. E03406 → H02460. */ onClick={() => select([])}>
                  Đặt lại lựa chọn
                </UIButton>
              </p>
            )}

            {!mapView && (
              <p className="comparison-hint">
                Thêm phòng vào danh sách yêu thích, sau đó chọn từ 2 đến 4 phòng để so sánh chi tiết.
              </p>
            )}

            {/* CONTENT: SINGLE MAP WORKSPACE OR LIST VIEW */}
            {mapView ? (
              <div className="listing-map-container" id="listingGrid">
                <SearchMapWorkspace
                  rooms={mapRooms}
                  loading={loading}
                  error={error}
                  /* hiển thị phụ thuộc nhánh của mapView. E03407. */ onRetry={retry}
                  /* hiển thị phụ thuộc nhánh của mapView · cập nhật qua setDraft, setDrawerOpen. E03408 → H02474. */ onOpenFilters={openFilterDrawer}
                  origin={activeOrigin}
                  selectedLocation={selectedLocation}
                  radiusKm={activeRadiusKm}
                  pickMode={pickMode}
                  /* hiển thị phụ thuộc nhánh của mapView · cập nhật qua setPickMode. E03409. Setter cục bộ, xem effect khi giá trị đổi. */ onExitPickMode={() => setPickMode(false)}
                  /* hiển thị phụ thuộc nhánh của mapView · xét !parsed · cập nhật qua setEphemeralGps, setLocationFeedback. E03410 → H02471. Đích có thể có A00005. */ onMapPickLocation={handleMapPickLocation}
                  /* hiển thị phụ thuộc nhánh của mapView. E03411 → H02465. */ onCampusSelect={handleCampusSelectFromMap}
                  /* hiển thị phụ thuộc nhánh của mapView · xét !activeOrigin · cập nhật qua setLocationFeedback, setEphemeralGps. E03412 → H02466. */ onExpandRadius={handleRadiusChange}
                  /* hiển thị phụ thuộc nhánh của mapView · xét activeSort === 'nearest' · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03413 → H02468. */ onResetLocation={clearOrigin}
                  favorites={favorites}
                  /* hiển thị phụ thuộc nhánh của mapView · xét (await favorites.toggle(id)) && favoriteId. E03414 → H02477. */ onSaveFavorite={save}
                  /* hiển thị phụ thuộc nhánh của mapView · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03415 → H02472. */ onResetFilters={reset}
                />
              </div>
            ) : loading && !listItems.length ? (
              <RoomCardSkeletonGrid count={LIST_PAGE_SIZE} />
            ) : error ? (
              <div className="search-empty-container" role="alert">
                <h3 className="search-empty-title">Không thể tải danh sách nhà trọ</h3>
                <p className="search-empty-desc">{error}</p>
                <UIButton type="button" className="btn-empty-reset" /* «Thử lại» · hiển thị phụ thuộc nhánh của error. E03416. */ onClick={retry}>
                  Thử lại
                </UIButton>
              </div>
            ) : listItems.length ? (
              <div className={showListUpdating ? 'is-updating' : undefined}>
                {/* Banner Cao cấp (PREMIUM) chỉ hiển thị tối đa 1 kết quả ở trang đầu tiên */}
                {heroRoom && (
                  <RoomPremiumBanner
                    key={`hero-${heroRoom.roomTypeId}`}
                    item={heroRoom}
                    origin={activeOrigin}
                    selectedLocation={selectedLocation}
                    saved={favorites.isSaved(heroRoom.roomTypeId)}
                    saveBusy={favorites.busy(heroRoom.roomTypeId)}
                    onSave={save}
                    comparisonControl={comparisonControl(heroRoom)}
                  />
                )}

                {gridRooms.length > 0 && (
                  <div
                    className={`listing-grid-container nh-room-ad-grid${showListUpdating ? ' is-updating' : ''}`}
                    id="listingGrid"
                  >
                    {gridRooms.map(item => (
                      <SearchPrototypeCard
                        key={item.roomTypeId}
                        item={item}
                        origin={activeOrigin}
                        selectedLocation={selectedLocation}
                        saved={favorites.isSaved(item.roomTypeId)}
                        saveBusy={favorites.busy(item.roomTypeId)}
                        onSave={save}
                        comparisonControl={comparisonControl(item)}
                      />
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="search-empty-container">
                <div className="search-empty-icon">
                  <Search size={30} />
                </div>
                <h3 className="search-empty-title">
                  {activeOrigin && activeRadiusKm
                    ? `Không tìm thấy phòng trong bán kính ${formatRadiusValue(activeRadiusKm)}`
                    : 'Không tìm thấy phòng trọ phù hợp'}
                </h3>
                <p className="search-empty-desc">
                  {activeOrigin && activeRadiusKm
                    ? `Hiện chưa có phòng phù hợp quanh ${selectedLocation.label} trong bán kính ${formatRadiusValue(activeRadiusKm)} (đường chim bay). Bạn có thể mở rộng bán kính tìm kiếm hoặc điều chỉnh các bộ lọc khác.`
                    : 'Không có kết quả nào thỏa mãn toàn bộ tiêu chí tìm kiếm hiện tại. Bạn vui lòng thử điều chỉnh lại bộ lọc, nới rộng khoảng giá hoặc xóa bớt tiện ích.'}
                </p>
                {emptySuggestedRadii.length > 0 && (
                  <div className="nh-empty-radius-suggestions">
                    {emptySuggestedRadii.map(nextKm => (
                      <button
                        key={String(nextKm)}
                        type="button"
                        className="nh-empty-radius-btn"
                        /* hiển thị phụ thuộc emptySuggestedRadii.length > 0 · xét !activeOrigin · cập nhật qua setLocationFeedback, setEphemeralGps. E03418 → H02466. */ onClick={() => handleRadiusChange(nextKm)}
                      >
                        {nextKm ? `Mở rộng bán kính lên ${nextKm} km` : 'Tìm không giới hạn bán kính'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="nh-empty-action-row">
                  {activeOrigin && (
                    <UIButton type="button" className="btn-empty-secondary" /* «Đặt lại vị trí» · hiển thị phụ thuộc activeOrigin · xét activeSort === 'nearest' · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03419 → H02468. */ onClick={clearOrigin}>
                      <RotateCcw size={15} />
                      Đặt lại vị trí
                    </UIButton>
                  )}
                  <UIButton type="button" className="btn-empty-reset" /* «Xóa toàn bộ bộ lọc» · hiển thị phụ thuộc nhánh của listItems.length · cập nhật qua setEphemeralGps, setPickMode, setLocationFeedback. E03420 → H02472. */ onClick={reset}>
                    <RotateCcw size={16} />
                    Xóa toàn bộ bộ lọc
                  </UIButton>
                </div>
              </div>
            )}

            {/* PAGINATION */}
            {!loading && !error && data?.totalPages > 1 && (
              <nav
                className="pagination-wrapper"
                id="paginationWrapper"
                aria-label="Phân trang kết quả"
              >
                <UIButton
                  type="button"
                  className="page-btn"
                  disabled={filters.page <= 1}
                  /* «← Trước» · khóa khi filters.page <= 1 · hiển thị phụ thuộc !loading && !error && data?.totalPages > 1 · xét typeof window !== 'undefined'. E03421 → H02462. */ onClick={() => change({ page: filters.page - 1 })}
                >
                  ← Trước
                </UIButton>
                {paginationRange(filters.page, data.totalPages).map(value =>
                  typeof value === 'number' ? (
                    <UIButton
                      type="button"
                      key={value}
                      className={`page-btn${filters.page === value ? ' active' : ''}`}
                      aria-label={`Trang ${value}`}
                      aria-current={filters.page === value ? 'page' : undefined}
                      /* hiển thị phụ thuộc nhánh của typeof value === 'number' · xét typeof window !== 'undefined'. E03422 → H02462. */ onClick={() => change({ page: value })}
                    >
                      {value}
                    </UIButton>
                  ) : (
                    <span className="nh-page-ellipsis" key={value}>
                      …
                    </span>
                  )
                )}
                <UIButton
                  type="button"
                  className="page-btn"
                  disabled={filters.page >= data.totalPages}
                  /* «Sau →» · khóa khi filters.page >= data.totalPages · hiển thị phụ thuộc !loading && !error && data?.totalPages > 1 · xét typeof window !== 'undefined'. E03423 → H02462. */ onClick={() => change({ page: filters.page + 1 })}
                >
                  Sau →
                </UIButton>
              </nav>
            )}
          </div>
        </section>

        {/* ADVANCED FILTER DRAWER */}
        {drawerOpen && (
          <SearchFilterDrawer
            draft={draft}
            setDraft={setDraft}
            /* hiển thị phụ thuộc drawerOpen · xét reduceMotion · cập nhật qua setDrawerOpen, setPickMode, setLocationFeedback. E03424 → H02459, H02470. */ onPickOnMap={() => {
              setDrawerOpen(false);
              if (mapView) {
                setPickMode(true);
                scrollToResults();
              } else {
                handleToggleMapPickMode();
              }
            }}
            /* hiển thị phụ thuộc drawerOpen · cập nhật qua setDraft. E03425. Setter cục bộ, xem effect khi giá trị đổi. */ onClearOrigin={() =>
              setDraft(value => ({
                ...value,
                originLat: null,
                originLng: null,
                radiusKm: null,
                locationSource: null,
                originName: '',
                sort: value.sort === 'nearest' ? DEFAULT_SEARCH_SORT : value.sort,
              }))
            }
            /* hiển thị phụ thuộc drawerOpen · xét prev.sort === 'nearest' · cập nhật qua setDraft. E03426 → H02476. */ onReset={resetDrawerDraft}
            /* hiển thị phụ thuộc drawerOpen · xét isKeepingGps · cập nhật qua setEphemeralGps, setDrawerOpen. E03427 → H02475. */ onApply={applyDrawerFilters}
            /* hiển thị phụ thuộc drawerOpen · cập nhật qua setDrawerOpen. E03428. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setDrawerOpen(false)}
          />
        )}

        <ComparisonBar
          ids={selected}
          items={(data?.items || mapRooms || [])
            .map(item => {
              const favoriteId = favorites.items.get(item.roomTypeId);
              return favoriteId ? { ...item, favoriteId } : null;
            })
            .filter(Boolean)}
          origin={activeOrigin}
          /* xét typeof value === 'function' · cập nhật qua setParams. E03429 → H02460. */ onRemove={favId => select(ids => ids.filter(value => value !== favId))}
          /* xét typeof value === 'function' · cập nhật qua setParams. E03430 → H02460. */ onClear={() => select([])}
        />
      </main>
    </DetailPrototypeShell>
  );
}
