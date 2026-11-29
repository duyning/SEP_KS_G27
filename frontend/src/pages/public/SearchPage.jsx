import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigationType, useSearchParams } from 'react-router-dom';
import {
  Check,
  Clock,
  Filter,
  GraduationCap,
  List,
  Map as MapIcon,
  MapPin,
  MessageCircle,
  RotateCcw,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Snowflake,
  Wind,
  X,
} from 'lucide-react';
import UIField from '../../components/common/Field.jsx';
import UIButton from '../../components/common/Button.jsx';
import { useFavoriteActions } from '../../context/FavoritesContext.jsx';
import FavoriteNotice from '../../components/FavoriteNotice.jsx';
import ComparisonBar from '../../components/ComparisonBar.jsx';
import { MAX_COMPARE_ROOMS, parseComparisonIds } from '../../services/room-comparison.js';
import DetailPrototypeShell from '../../components/detail/DetailPrototypeShell.jsx';
import SearchPrototypeCard from '../../components/SearchPrototypeCard.jsx';
import { useToast } from '../../components/PortalUI.jsx';
import SearchOriginDialog from '../../components/SearchOriginDialog.jsx';
import AccommodationRecommendations from '../../components/AccommodationRecommendations.jsx';
import SearchHeroBanner from '../../components/search/SearchHeroBanner.jsx';
import SearchFilterDrawer from '../../components/search/SearchFilterDrawer.jsx';
import SearchMapWorkspace from '../../components/search/SearchMapWorkspace.jsx';
import { RoomCardSkeletonGrid } from '../../components/search/SearchSkeletonGrid.jsx';
import troMayAvatar from '../../assets/tro-may.webp';
import { CAMPUS_RADIUS_KM, FPT_ORIGIN, SEARCH_CAMPUSES, formatDistance, parseSearchOrigin, readSearchOrigin, searchCampusForOrigin } from '../../services/search-origin.js';
import useAccommodations from '../../hooks/useAccommodations.js';
import { accommodationQuery } from '../../services/accommodations.js';
import { paginationRange } from '../../services/pagination.js';
import {
  countActiveDrawerExtras,
  isFptOneKmActive,
  readSearchFilters,
  searchAmenities,
  searchLocations,
  searchPrices,
  searchSorts,
  searchTypes,
  updateSearchFilters,
} from '../../services/search-prototype.js';
import '../../styles/location-search.css';
import '../../styles/home-prototype.css';
import '../../styles/home-prototype-integration.css';
import '../../styles/search-prototype.css';
import '../../styles/search-prototype-integration.css';
import '../../styles/room-comparison.css';
import '../../styles/accommodation-map.css';
import '../../styles/search-redesign.css';
import '../../styles/search-campus.css';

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
  const filters = readSearchFilters(params);
  const { state: locationState } = useLocation();
  const keywordEdit = useNavigationType() === 'REPLACE' && locationState?.searchKeywordEdit === true;
  const [keyword, setKeyword] = useState(filters.q);
  const composingKeyword = useRef(false);
  const notify = useToast();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [draft, setDraft] = useState(filters);
  const [locationDialog, setLocationDialog] = useState(false);
  const [aiDialog, setAiDialog] = useState(false);
  const [aiDescription, setAiDescription] = useState('');

  const origin = readSearchOrigin(params);
  const campus = searchCampusForOrigin(origin);
  const draftOrigin = parseSearchOrigin(draft.originLat, draft.originLng);
  const pageSize = mapView ? MAP_PAGE_SIZE : LIST_PAGE_SIZE;

  const query = accommodationQuery({
    ...filters,
    page: filters.page - 1,
    size: pageSize,
    amenities: filters.amenities.join(','),
    availableOnly: filters.availableOnly,
  });

  const { data, previousData, loading, error, retry } = useAccommodations(query);
  const paramKey = params.toString();

  // In map view, keep showing previous rooms gently during filter fetches so the Leaflet map never unmounts
  const mapRooms = data?.items ?? (loading ? previousData?.items ?? [] : []);
  const activeItemsForFavorites = (data?.items || mapRooms || []).map(item => item.roomTypeId);
  const favorites = useFavoriteActions(activeItemsForFavorites);

  // Comparison routes expect account-owned favorite IDs, not public room-type IDs.
  const selection = parseComparisonIds(params.get('compare') || '');
  const selected = selection.ids;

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

  function change(updates) {
    setParams(updateSearchFilters(params, updates), {
      replace: Object.keys(updates).length === 1 && 'q' in updates,
    });
  }

  function changeKeyword(event) {
    const value = event.currentTarget.value;
    setKeyword(value);
    if (composingKeyword.current || event.nativeEvent.isComposing) return;
    setParams(updateSearchFilters(params, { q: value }), {
      replace: true,
      state: { ...locationState, searchKeywordEdit: true },
    });
  }

  function chooseCampus(school) {
    chooseOrigin(school.origin, campus ? filters.radiusKm : CAMPUS_RADIUS_KM);
  }

  function chooseOrigin(point, radiusKm) {
    change({ ...point, radiusKm, sort: 'nearest' });
    setLocationDialog(false);
  }

  function clearOrigin() {
    change({
      originLat: null,
      originLng: null,
      radiusKm: null,
      sort: filters.sort === 'nearest' ? null : filters.sort,
    });
  }

  function reset() {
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

  const fptOneKmActive = isFptOneKmActive(origin, filters.radiusKm);

  function toggleFptOneKm() {
    if (fptOneKmActive) {
      clearOrigin();
    } else {
      chooseOrigin(FPT_ORIGIN, 1);
    }
  }

  function openFilterDrawer() {
    setDraft(filters);
    setDrawerOpen(true);
  }

  function applyDrawerFilters() {
    change({
      location: draft.location,
      price: draft.price,
      type: draft.type,
      amenities: draft.amenities,
      availableOnly: draft.availableOnly,
      originLat: draftOrigin?.originLat,
      originLng: draftOrigin?.originLng,
      radiusKm: draftOrigin ? draft.radiusKm : null,
      sort: draft.sort,
    });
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
      sort: prev.sort === 'nearest' ? null : prev.sort,
    }));
  }

  function openFiltersFromAssistant(description) {
    setAiDescription(description);
    setAiDialog(false);
    setDraft(filters);
    setDrawerOpen(true);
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
  if (origin) {
    chips.push({
      key: 'origin',
      text: (campus?.name ?? 'Ghim đã chọn') + (filters.radiusKm ? ' · ≤ ' + formatDistance(filters.radiusKm) : ''),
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
  const allQuickActive = !filters.amenities.length && !fptOneKmActive;

  // Preserve all search filters when toggling List <-> Map (reset page because page size differs)
  const viewSwitchParams = new URLSearchParams(params);
  viewSwitchParams.delete('page');
  const viewSwitchQuery = viewSwitchParams.toString();
  const listUrl = viewSwitchQuery ? `/search?${viewSwitchQuery}` : '/search';
  const mapUrl = viewSwitchQuery ? `/map?${viewSwitchQuery}` : '/map';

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

        {/* HERO + SEARCH CARD */}
        <section className="search-header-section nh-search-top-section">
          <div className="container">
            <SearchHeroBanner totalCount={data?.totalElements} loading={loading} />

            <div className="search-controls-box nh-search-card">
              <form
                id="searchControlsForm"
                onSubmit={event => {
                  event.preventDefault();
                  if (!composingKeyword.current) document.getElementById('resultsArea')?.scrollIntoView({ block: 'start' });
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
                    <UIButton
                      type="button"
                      className={`search-origin-trigger${origin ? ' is-active' : ''}`}
                      onClick={() => setLocationDialog(true)}
                      aria-haspopup="dialog"
                    >
                      <MapPin size={16} aria-hidden="true" />
                      <span>{origin ? 'Đổi địa điểm' : 'Tìm quanh địa điểm'}</span>
                    </UIButton>
                  </div>
                </div>
              </form>

              <section className="search-campus-strip" aria-labelledby="searchCampusHeading">
                <div className="search-campus-heading">
                  <span className="search-campus-icon"><GraduationCap size={21} aria-hidden="true" /></span>
                  <div>
                    <h2 id="searchCampusHeading">Tìm quanh trường</h2>
                    <p>{campus ? campus.name : 'Chọn trường để tìm trong ' + CAMPUS_RADIUS_KM + ' km'}</p>
                  </div>
                </div>
                <div className="search-campus-options">
                  {SEARCH_CAMPUSES.map(school => (
                    <button type="button" key={school.id} aria-pressed={campus?.id === school.id} onClick={() => chooseCampus(school)}>
                      <span>{school.name}</span>{campus?.id === school.id && <Check size={15} aria-hidden="true" />}
                    </button>
                  ))}
                </div>
              </section>

              {/* QUICK CHIPS + ADVANCED FILTER DRAWER TRIGGER */}
              <div className="search-secondary-row">
                <div className="quick-filter-pills" role="group" aria-label="Bộ lọc nhanh">
                  <span className="search-quick-label">Lọc nhanh:</span>

                  <UIButton
                    type="button"
                    className={`filter-pill-btn${allQuickActive ? ' active' : ''}`}
                    aria-pressed={allQuickActive}
                    onClick={() => {
                      const next = { amenities: [] };
                      if (fptOneKmActive) {
                        next.originLat = null;
                        next.originLng = null;
                        next.radiusKm = null;
                        if (filters.sort === 'nearest') next.sort = null;
                      }
                      change(next);
                    }}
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
                    className={`filter-pill-btn${fptOneKmActive ? ' active' : ''}`}
                    aria-pressed={fptOneKmActive}
                    onClick={toggleFptOneKm}
                  >
                    <GraduationCap size={14} aria-hidden="true" />
                    Trong 1 km từ ĐH FPT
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

        {/* RESULTS AREA */}
        <section className="listing-results-section" id="resultsArea" aria-busy={loading}>
          <div className="container">
            <div className="results-meta-header">
              <h2 className="results-count-title" id="resultsCount" aria-live="polite">
                {loading && !data ? (
                  'Đang tìm kiếm phòng trọ phù hợp...'
                ) : data ? (
                  <>
                    Tìm thấy <strong>{data.totalElements}</strong> loại phòng phù hợp
                  </>
                ) : (
                  'Kết quả tìm kiếm'
                )}
              </h2>

              <div className="results-header-actions">
                <nav className="view-switcher-group" aria-label="Chế độ hiển thị">
                  <Link
                    to={listUrl}
                    className={`view-switch-btn${!mapView ? ' active' : ''}`}
                    aria-current={!mapView ? 'page' : undefined}
                  >
                    <List size={15} aria-hidden="true" />
                    Danh sách
                  </Link>
                  <Link
                    to={mapUrl}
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
                    value={filters.sort}
                    onChange={e => change({ sort: e.target.value })}
                  >
                    {origin && <option value="nearest">Gần địa điểm đã chọn nhất</option>}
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

            {/* CONTENT: MAP VIEW OR LIST VIEW */}
            {mapView ? (
              <div className="listing-map-container" id="listingGrid">
                <SearchMapWorkspace
                  rooms={mapRooms}
                  loading={loading}
                  error={error}
                  onRetry={retry}
                  onOpenFilters={openFilterDrawer}
                  origin={origin}
                  radiusKm={filters.radiusKm}
                  onCampusSelect={chooseCampus}
                  favorites={favorites}
                  onSaveFavorite={save}
                  onResetFilters={reset}
                />
              </div>
            ) : loading ? (
              <RoomCardSkeletonGrid count={LIST_PAGE_SIZE} />
            ) : error ? (
              <div className="search-empty-container" role="alert">
                <h3 className="search-empty-title">Không thể tải danh sách nhà trọ</h3>
                <p className="search-empty-desc">{error}</p>
                <UIButton type="button" className="btn-empty-reset" onClick={retry}>
                  Thử lại
                </UIButton>
              </div>
            ) : data?.items.length ? (
              <div className="listing-grid-container" id="listingGrid">
                {data.items.map(item => (
                  <SearchPrototypeCard
                    key={item.roomTypeId}
                    item={item}
                    origin={origin}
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
                <h3 className="search-empty-title">Không tìm thấy phòng trọ phù hợp</h3>
                <p className="search-empty-desc">
                  Không có kết quả nào thỏa mãn toàn bộ tiêu chí tìm kiếm hiện tại. Bạn vui lòng thử điều chỉnh lại bộ lọc, nới rộng khoảng giá hoặc xóa bớt tiện ích.
                </p>
                <UIButton type="button" className="btn-empty-reset" onClick={reset}>
                  <RotateCcw size={16} />
                  Xóa toàn bộ bộ lọc
                </UIButton>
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
        {drawerOpen && <SearchFilterDrawer
          draft={draft}
          setDraft={setDraft}
          onOpenOrigin={() => setLocationDialog(true)}
          onClearOrigin={() => setDraft(value => ({ ...value, originLat: null, originLng: null, radiusKm: null, sort: value.sort === 'nearest' ? null : value.sort }))}
          onReset={resetDrawerDraft}
          onApply={applyDrawerFilters}
          onClose={() => setDrawerOpen(false)}
        />}

        {/* ORIGIN LOCATION DIALOG */}
        {locationDialog && (
          <SearchOriginDialog
            origin={drawerOpen ? draftOrigin : origin}
            radiusKm={drawerOpen ? draft.radiusKm : filters.radiusKm}
            onApply={drawerOpen ? (point, radiusKm) => {
              setDraft(value => ({ ...value, ...point, radiusKm, sort: 'nearest' }));
              setLocationDialog(false);
            } : chooseOrigin}
            onClose={() => setLocationDialog(false)}
          />
        )}

        {/* TRỌ MÂY AI ASSISTANT */}
        {aiDialog && (
          <AccommodationRecommendations
            origin={origin}
            initialDescription={aiDescription}
            onClose={() => {
              setAiDialog(false);
              setAiDescription('');
            }}
            onUseFilters={openFiltersFromAssistant}
          />
        )}

        {/* FLOATING ACTIONS: TRỌ MÂY & COMPARISON BAR */}
        <div className="search-floating-actions">
          <button
            className="search-assistant-launcher"
            type="button"
            aria-haspopup="dialog"
            onClick={() => setAiDialog(true)}
          >
            <span className="search-assistant-label">
              <MessageCircle size={16} aria-hidden="true" />
              Hỏi Trọ Mây
            </span>
            <span className="search-assistant-avatar">
              <img src={troMayAvatar} alt="" width="56" height="56" />
            </span>
          </button>
          <ComparisonBar ids={selected} origin={origin} onClear={() => select([])} />
        </div>
      </main>
    </DetailPrototypeShell>
  );
}
