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

const LIST_PAGE_SIZE = 6;
const MAP_PAGE_SIZE = 24;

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
        onChange={e => onChange(e.target.value)}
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

export default function SearchPage({ mapView = false }) {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const locationObj = useLocation();
  const locationState = locationObj.state;
  const reduceMotion = useShouldReduceMotion();
  const filters = readSearchFilters(params);
  const keywordEdit = useNavigationType() === 'REPLACE' && locationState?.searchKeywordEdit === true;
  const [keyword, setKeyword] = useState(filters.q);
  const composingKeyword = useRef(false);
  const notify = useToast();

  // Ephemeral GPS state stays out of the shareable URL while preserving Current Location across List <-> Map switches.
  const [ephemeralGps, setEphemeralGps] = useState(() => locationState?.ephemeralGps || null);
  const [pickMode, setPickMode] = useState(() => Boolean(mapView && locationState?.startPickMode));
  const [locating, setLocating] = useState(false);
  const [locationFeedback, setLocationFeedback] = useState('');

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState(filters);

  const reverseAbortRef = useRef(null);
  const locationSeqRef = useRef(0);
  const routerRef = useRef({ search: locationObj.search, setParams });
  routerRef.current = { search: locationObj.search, setParams };

  // Unified search location state (URL-backed for predefined/searched/map pin; memory-backed for exact GPS)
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

  // Gộp bộ lọc trên URL, phân trang và điểm gốc thành một truy vấn chung cho danh sách và bản đồ.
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

  // Comparison routes expect account-owned favorite IDs, not public room-type IDs.
  const selection = parseComparisonIds(params.get('compare') || '');
  const selected = selection.ids;

  const scrollToResults = useCallback(() => {
    requestAnimationFrame(() => {
      document.getElementById('resultsArea')?.scrollIntoView({
        behavior: reduceMotion ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, [reduceMotion]);

  // Handle one-shot navigation into map pick mode & preserve ephemeralGps on route transitions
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

  useEffect(() => {
    setDraft(readSearchFilters(new URLSearchParams(paramKey)));
  }, [paramKey]);

  useEffect(() => {
    if (data && filters.page > Math.max(1, data.totalPages)) {
      setParams(updateSearchFilters(params, { page: Math.max(1, data.totalPages) }), {
        replace: true,
      });
    }
  }, [data, filters.page, params, setParams]);

  useEffect(() => {
    if (!keywordEdit && !composingKeyword.current) setKeyword(filters.q);
  }, [filters.q, keywordEdit]);

  function change(updates, options = {}) {
    const liveSearch = typeof window !== 'undefined' ? window.location.search : routerRef.current.search;
    const next = updateSearchFilters(new URLSearchParams(liveSearch), updates);
    routerRef.current.setParams(next, {
      replace: options.replace ?? (Object.keys(updates).length === 1 && 'q' in updates),
    });
  }

  function changeKeyword(event) {
    const value = event.currentTarget.value;
    setKeyword(value);
    if (composingKeyword.current || event.nativeEvent.isComposing) return;
    setParams(previous => updateSearchFilters(previous, { q: value }), {
      replace: true,
      state: { ...locationState, searchKeywordEdit: true },
    });
  }

  function handleSelectLocation(loc) {
    locationSeqRef.current += 1;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setLocationFeedback('');
    const predefined = predefinedLocationForOrigin(loc);
    const source = predefined
      ? LOCATION_SOURCES.PREDEFINED_PLACE
      : loc.source || LOCATION_SOURCES.SEARCHED_PLACE;
    // Lần đầu chọn mốc sẽ dùng bán kính mặc định và xếp gần nhất. Khi đổi mốc, giữ bán kính và thứ tự người dùng đang chọn.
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

  function handleSortChange(nextSort) {
    if (ephemeralGps) {
      setEphemeralGps(prev => (prev ? { ...prev, sort: nextSort } : null));
      change({ sort: nextSort === 'nearest' ? null : nextSort });
      return;
    }
    change({ sort: nextSort });
  }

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

  // Khi người dùng ghim trực tiếp trên bản đồ, dùng tọa độ ghim làm mốc tìm phòng.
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

  function reset() {
    locationSeqRef.current += 1;
    reverseAbortRef.current?.abort();
    setEphemeralGps(null);
    setPickMode(false);
    setLocationFeedback('');
    setParams({});
    setDraft(readSearchFilters(new URLSearchParams()));
  }

  function toggleAmenity(key) {
    change({
      amenities: filters.amenities.includes(key)
        ? filters.amenities.filter(id => id !== key)
        : [...filters.amenities, key],
    });
  }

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

  async function save(id) {
    const favoriteId = favorites.items.get(id);
    if ((await favorites.toggle(id)) && favoriteId) {
      select(ids => ids.filter(value => value !== favoriteId));
    }
  }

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
          onChange={() => toggleComparison(id)}
          aria-label={`So sánh ${item.propertyName} — ${item.roomTypeName}`}
        />
        <span>
          {checked
            ? 'Đã chọn so sánh'
            : id
              ? 'Chọn để so sánh'
              : 'Thêm vào yêu thích để so sánh'}
        </span>
      </UIField>
    );
  }

  const chips = [];
  if (filters.q) {
    chips.push({ key: 'q', text: `Từ khóa: “${filters.q}”`, remove: () => change({ q: '' }) });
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
        remove: () => change({ [key]: 'all' }),
      });
    }
  }
  for (const key of filters.amenities) {
    chips.push({
      key,
      text: searchAmenities.find(([id]) => id === key)?.[1],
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
                <Link to="/">Trang chủ</Link>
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
            <SearchHeroBanner totalCount={data?.totalElements} loading={loading} />

            <div className="search-controls-box nh-search-card">
              {/* 2. THANH TÌM KIẾM CHÍNH */}
              <form
                id="searchControlsForm"
                onSubmit={event => {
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
                      onChange={changeKeyword}
                      onCompositionStart={() => { composingKeyword.current = true; }}
                      onCompositionEnd={event => {
                        composingKeyword.current = false;
                        changeKeyword(event);
                      }}
                    />
                    {filters.q && (
                      <button
                        type="button"
                        className="nh-search-clear-input"
                        aria-label="Xóa từ khóa tìm kiếm"
                        onClick={() => change({ q: '' })}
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
                    onChange={value => change({ location: value })}
                  />

                  <SelectField
                    id="selectPrice"
                    label="Mức giá thuê"
                    options={searchPrices}
                    value={filters.price}
                    onChange={value => change({ price: value })}
                  />

                  <SelectField
                    id="selectType"
                    label="Loại phòng"
                    options={searchTypes}
                    value={filters.type}
                    onChange={value => change({ type: value })}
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
                onDismissFeedback={() => setLocationFeedback('')}
                onSelectLocation={handleSelectLocation}
                onRadiusChange={handleRadiusChange}
                onUseCurrentLocation={handleUseCurrentLocation}
                onToggleMapPickMode={handleToggleMapPickMode}
                onResetLocation={clearOrigin}
              />

              {/* 4. BỘ LỌC NHANH + BỘ LỌC NÂNG CAO */}
              <div className="search-secondary-row">
                <div className="quick-filter-pills" role="group" aria-label="Bộ lọc nhanh">
                  <span className="search-quick-label">Lọc nhanh:</span>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${allQuickActive ? ' active' : ''}`}
                    aria-pressed={allQuickActive}
                    onClick={() => change({ amenities: [] })}
                  >
                    Tất cả
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('airConditioner') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('airConditioner')}
                    onClick={() => toggleAmenity('airConditioner')}
                  >
                    <Snowflake size={14} aria-hidden="true" />
                    Có điều hòa
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('flexibleHours') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('flexibleHours')}
                    onClick={() => toggleAmenity('flexibleHours')}
                  >
                    <Clock size={14} aria-hidden="true" />
                    Giờ tự do
                  </UIButton>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${filters.amenities.includes('balcony') ? ' active' : ''}`}
                    aria-pressed={filters.amenities.includes('balcony')}
                    onClick={() => toggleAmenity('balcony')}
                  >
                    <Wind size={14} aria-hidden="true" />
                    Có ban công
                  </UIButton>

                  <UIButton
                    type="button"
                    className="filter-pill-btn nh-pill-verified"
                    onClick={() =>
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
                    onClick={openFilterDrawer}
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
                    onClick={openFilterDrawer}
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
                          onClick={chip.remove}
                          aria-label={`Xóa bộ lọc ${chip.text}`}
                        >
                          <X size={14} />
                        </UIButton>
                      </span>
                    ))}
                    <UIButton type="button" className="btn-clear-all-chips" onClick={reset}>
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
              </div>

              <div className="results-header-actions">
                <nav className="view-switcher-group" aria-label="Chế độ hiển thị">
                  <Link
                    to={listUrl}
                    state={viewSwitchState}
                    className={`view-switch-btn${!mapView ? ' active' : ''}`}
                    aria-current={!mapView ? 'page' : undefined}
                  >
                    <List size={15} aria-hidden="true" />
                    Danh sách
                  </Link>
                  <Link
                    to={mapUrl}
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
                    onChange={e => handleSortChange(e.target.value)}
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
                <UIButton type="button" className="p-button" onClick={() => select([])}>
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
                  onRetry={retry}
                  onOpenFilters={openFilterDrawer}
                  origin={activeOrigin}
                  selectedLocation={selectedLocation}
                  radiusKm={activeRadiusKm}
                  pickMode={pickMode}
                  onExitPickMode={() => setPickMode(false)}
                  onMapPickLocation={handleMapPickLocation}
                  onCampusSelect={handleCampusSelectFromMap}
                  onExpandRadius={handleRadiusChange}
                  onResetLocation={clearOrigin}
                  favorites={favorites}
                  onSaveFavorite={save}
                  onResetFilters={reset}
                />
              </div>
            ) : loading && !listItems.length ? (
              <RoomCardSkeletonGrid count={LIST_PAGE_SIZE} />
            ) : error ? (
              <div className="search-empty-container" role="alert">
                <h3 className="search-empty-title">Không thể tải danh sách nhà trọ</h3>
                <p className="search-empty-desc">{error}</p>
                <UIButton type="button" className="btn-empty-reset" onClick={retry}>
                  Thử lại
                </UIButton>
              </div>
            ) : listItems.length ? (
              <div
                className={`listing-grid-container${showListUpdating ? ' is-updating' : ''}`}
                id="listingGrid"
              >
                {listItems.map(item => (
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
                        onClick={() => handleRadiusChange(nextKm)}
                      >
                        {nextKm ? `Mở rộng bán kính lên ${nextKm} km` : 'Tìm không giới hạn bán kính'}
                      </button>
                    ))}
                  </div>
                )}
                <div className="nh-empty-action-row">
                  {activeOrigin && (
                    <UIButton type="button" className="btn-empty-secondary" onClick={clearOrigin}>
                      <RotateCcw size={15} />
                      Đặt lại vị trí
                    </UIButton>
                  )}
                  <UIButton type="button" className="btn-empty-reset" onClick={reset}>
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
                  onClick={() => change({ page: filters.page - 1 })}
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
                      onClick={() => change({ page: value })}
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
                  onClick={() => change({ page: filters.page + 1 })}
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
            onPickOnMap={() => {
              setDrawerOpen(false);
              if (mapView) {
                setPickMode(true);
                scrollToResults();
              } else {
                handleToggleMapPickMode();
              }
            }}
            onClearOrigin={() =>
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
            onReset={resetDrawerDraft}
            onApply={applyDrawerFilters}
            onClose={() => setDrawerOpen(false)}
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
          onRemove={favId => select(ids => ids.filter(value => value !== favId))}
          onClear={() => select([])}
        />
      </main>
    </DetailPrototypeShell>
  );
}
