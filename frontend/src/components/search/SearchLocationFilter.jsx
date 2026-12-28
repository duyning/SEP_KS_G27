import { useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crosshair,
  LoaderCircle,
  MapPin,
  MapPinned,
  Navigation,
  RotateCcw,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionTokens, useShouldReduceMotion } from '@animate-ui/react/utils/motion';
import { publicLocationApi } from '../../services/public-location.js';
import {
  FPT_ORIGIN,
  LOCATION_SOURCES,
  MAX_RADIUS_KM,
  PREDEFINED_LOCATIONS,
  RADIUS_PRESETS,
  describeSelectedLocation,
  matchPredefinedLocations,
  parseCoordinatePair,
  parseRadiusKm,
} from '../../services/search-origin.js';

const SEARCH_DEBOUNCE_MS = 280;
const CUSTOM_RADIUS_DEBOUNCE_MS = 350;

export default function SearchLocationFilter({
  selectedLocation = null,
  radiusKm = null,
  pickMode = false,
  locating = false,
  locationFeedback = '',
  onDismissFeedback,
  onSelectLocation,
  onRadiusChange,
  onUseCurrentLocation,
  onToggleMapPickMode,
  onResetLocation,
}) {
  const listboxId = useId();
  const customRadiusInputId = useId();
  const placeInputId = useId();
  const comboboxRef = useRef(null);
  const customInputRef = useRef(null);
  const reduceMotion = useShouldReduceMotion();
  const { transition } = useMotionTokens();

  const [placeQuery, setPlaceQuery] = useState('');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [remoteSuggestions, setRemoteSuggestions] = useState([]);
  const [searchingRemote, setSearchingRemote] = useState(false);
  const [resolvingId, setResolvingId] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [highlightedIndex, setHighlightedIndex] = useState(-1);

  const isPresetRadius = radiusKm != null && RADIUS_PRESETS.includes(radiusKm);
  const [customMode, setCustomMode] = useState(() => radiusKm != null && !isPresetRadius);
  const [customInput, setCustomInput] = useState(() => (radiusKm != null && !isPresetRadius ? String(radiusKm) : ''));
  const [radiusError, setRadiusError] = useState('');
  const [radiusHint, setRadiusHint] = useState('');
  const prevRadiusKmRef = useRef(radiusKm);

  // Keep custom radius UI synchronized when URL / external state changes (e.g. Back button, empty-state expand/unlimited)
  useEffect(() => {
    if (prevRadiusKmRef.current === radiusKm) return;
    prevRadiusKmRef.current = radiusKm;
    if (radiusKm == null || RADIUS_PRESETS.includes(radiusKm)) {
      setCustomMode(false);
      setCustomInput('');
      setRadiusError('');
    } else {
      setCustomMode(true);
      setCustomInput(prev => {
        const parsed = parseRadiusKm(prev);
        return parsed.valid && parsed.value === radiusKm ? prev : String(radiusKm);
      });
      setRadiusError('');
    }
  }, [radiusKm]);

  // Clear hint once a location is chosen
  useEffect(() => {
    if (selectedLocation) setRadiusHint('');
  }, [selectedLocation]);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    if (!dropdownOpen) return undefined;
    const handlePointerDown = event => {
      if (comboboxRef.current && !comboboxRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [dropdownOpen]);

  const trimmedQuery = placeQuery.trim();
  const coordinateMatch = useMemo(() => parseCoordinatePair(trimmedQuery), [trimmedQuery]);
  const localMatches = useMemo(() => {
    if (!trimmedQuery) return [];
    return matchPredefinedLocations(trimmedQuery);
  }, [trimmedQuery]);

  // Debounced remote place search with AbortController
  useEffect(() => {
    if (!dropdownOpen || trimmedQuery.length < 2 || coordinateMatch) {
      setRemoteSuggestions([]);
      setSearchingRemote(false);
      setSearchError('');
      return undefined;
    }
    const controller = new AbortController();
    setSearchingRemote(true);
    setSearchError('');
    const focus = selectedLocation
      ? [selectedLocation.originLat, selectedLocation.originLng]
      : [FPT_ORIGIN.originLat, FPT_ORIGIN.originLng];
    const timer = setTimeout(() => {
      publicLocationApi
        .search(trimmedQuery, focus, controller.signal)
        .then(items => {
          if (!controller.signal.aborted) {
            setRemoteSuggestions(items);
            setSearchingRemote(false);
          }
        })
        .catch(err => {
          if (!controller.signal.aborted) {
            setRemoteSuggestions([]);
            setSearchingRemote(false);
            setSearchError(err?.message || 'Không thể tìm kiếm địa điểm lúc này.');
          }
        });
    }, SEARCH_DEBOUNCE_MS);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [dropdownOpen, trimmedQuery, coordinateMatch, selectedLocation?.originLat, selectedLocation?.originLng]);

  // Combine suggestions cleanly without duplicates
  const combinedSuggestions = useMemo(() => {
    const list = [];
    if (coordinateMatch) {
      list.push({
        key: `coord:${coordinateMatch.originLat},${coordinateMatch.originLng}`,
        kind: 'coordinate',
        label: `${coordinateMatch.originLat.toFixed(5)}, ${coordinateMatch.originLng.toFixed(5)}`,
        sublabel: 'Tọa độ trực tiếp',
        originLat: coordinateMatch.originLat,
        originLng: coordinateMatch.originLng,
      });
    }
    for (const place of localMatches) {
      list.push({
        key: `local:${place.id}`,
        kind: 'predefined',
        id: place.id,
        label: place.name,
        sublabel: place.site,
        originLat: place.origin.originLat,
        originLng: place.origin.originLng,
      });
    }
    const localLabels = new Set(localMatches.map(item => item.name.toLowerCase()));
    for (const item of remoteSuggestions) {
      if (localLabels.has(item.display.toLowerCase())) continue;
      list.push({
        key: `remote:${item.id}`,
        kind: 'remote',
        refId: item.refId,
        label: item.display,
        sublabel: item.commune ? `Khu vực ${item.commune}` : 'Địa điểm tìm kiếm',
        originLat: item.latitude,
        originLng: item.longitude,
      });
    }
    return list;
  }, [coordinateMatch, localMatches, remoteSuggestions]);

  useEffect(() => {
    setHighlightedIndex(-1);
  }, [trimmedQuery, combinedSuggestions.length]);

  // Debounced auto-apply for valid custom radius
  useEffect(() => {
    if (!customMode) return undefined;
    const raw = customInput.trim();
    if (!raw) {
      setRadiusError('');
      return undefined;
    }
    const parsed = parseRadiusKm(raw);
    if (!parsed.valid) {
      setRadiusError(parsed.error);
      return undefined;
    }
    setRadiusError('');
    if (!selectedLocation) {
      setRadiusHint('Chọn địa điểm ở trên để áp dụng bán kính tìm kiếm.');
      return undefined;
    }
    if (parsed.value === radiusKm) return undefined;
    const timer = setTimeout(() => {
      onRadiusChange(parsed.value);
    }, CUSTOM_RADIUS_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [customMode, customInput, selectedLocation, radiusKm, onRadiusChange]);

  async function pickSuggestion(item) {
    setSearchError('');
    if (item.kind === 'predefined') {
      onSelectLocation({
        id: item.id,
        label: item.label,
        address: item.sublabel,
        originLat: item.originLat,
        originLng: item.originLng,
        source: LOCATION_SOURCES.PREDEFINED_PLACE,
      });
      setPlaceQuery(item.label);
      setDropdownOpen(false);
      return;
    }
    if (item.kind === 'coordinate' || (Number.isFinite(item.originLat) && Number.isFinite(item.originLng))) {
      onSelectLocation({
        id: null,
        label: item.label,
        address: item.sublabel,
        originLat: item.originLat,
        originLng: item.originLng,
        source: LOCATION_SOURCES.SEARCHED_PLACE,
      });
      setPlaceQuery(item.label);
      setDropdownOpen(false);
      return;
    }
    if (item.refId) {
      setResolvingId(item.key);
      try {
        // Gợi ý có mã refId. Khi người dùng chọn, tra tọa độ chính xác để làm mốc tính khoảng cách.
        const resolved = await publicLocationApi.place(item.refId);
        onSelectLocation({
          id: null,
          label: resolved.display || item.label,
          address: resolved.display || item.label,
          originLat: resolved.latitude,
          originLng: resolved.longitude,
          source: LOCATION_SOURCES.SEARCHED_PLACE,
        });
        setPlaceQuery(resolved.display || item.label);
        setDropdownOpen(false);
      } catch (err) {
        setSearchError(err?.message || 'Không thể lấy tọa độ địa điểm này. Vui lòng thử địa điểm khác.');
      } finally {
        setResolvingId(null);
      }
    }
  }

  function handlePlaceKeyDown(event) {
    if (!dropdownOpen && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
      setDropdownOpen(true);
      return;
    }
    if (event.key === 'Escape') {
      setDropdownOpen(false);
      return;
    }
    if (!dropdownOpen) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (combinedSuggestions.length) {
        setHighlightedIndex(prev => (prev + 1) % combinedSuggestions.length);
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (combinedSuggestions.length) {
        setHighlightedIndex(prev => (prev <= 0 ? combinedSuggestions.length - 1 : prev - 1));
      }
    } else if (event.key === 'Enter') {
      if (highlightedIndex >= 0 && combinedSuggestions[highlightedIndex]) {
        event.preventDefault();
        pickSuggestion(combinedSuggestions[highlightedIndex]);
      } else if (combinedSuggestions.length === 1) {
        event.preventDefault();
        pickSuggestion(combinedSuggestions[0]);
      }
    }
  }

  function handlePresetRadiusClick(km) {
    setCustomMode(false);
    setCustomInput('');
    setRadiusError('');
    if (!selectedLocation) {
      setRadiusHint('Hãy chọn một địa điểm trước để áp dụng bán kính tìm kiếm.');
      return;
    }
    setRadiusHint('');
    onRadiusChange(km);
  }

  function handleCustomRadiusToggle() {
    setCustomMode(true);
    setRadiusError('');
    if (!selectedLocation) {
      setRadiusHint('Hãy chọn một địa điểm trước để áp dụng bán kính tùy chỉnh.');
    }
    requestAnimationFrame(() => customInputRef.current?.focus());
  }

  function handleReset() {
    setPlaceQuery('');
    setDropdownOpen(false);
    setRemoteSuggestions([]);
    setSearchError('');
    setCustomMode(false);
    setCustomInput('');
    setRadiusError('');
    setRadiusHint('');
    onResetLocation();
  }

  const activeSummary = describeSelectedLocation(selectedLocation, radiusKm);
  const showDropdown = dropdownOpen && trimmedQuery.length >= 1;
  const collapseMotion = reduceMotion
    ? { initial: { opacity: 1 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: -4 },
        animate: { opacity: 1, y: 0, transition: transition.fade },
        exit: { opacity: 0, y: -4, transition: transition.dismiss },
      };

  return (
    <section
      className={`nh-location-filter${selectedLocation ? ' has-location' : ''}${pickMode ? ' is-picking' : ''}`}
      aria-labelledby="nhLocationFilterHeading"
    >
      {/* Header row + compact active status */}
      <div className="nh-location-header">
        <div className="nh-location-title-group">
          <span className="nh-location-badge-icon" aria-hidden="true">
            <MapPinned size={18} />
          </span>
          <div className="nh-location-title-copy">
            <h2 id="nhLocationFilterHeading">Tìm phòng quanh địa điểm</h2>
            <p>Chọn địa điểm và khoảng cách để tìm phòng phù hợp</p>
          </div>
        </div>

        <div className="nh-location-header-status">
          <AnimatePresence initial={false}>
            {selectedLocation && (
              <motion.div
                key="location-summary"
                className="nh-location-active-pill"
                role="status"
                aria-live="polite"
                title="Khoảng cách được tính theo đường chim bay từ địa điểm đã chọn"
                {...collapseMotion}
              >
                <Navigation size={13} aria-hidden="true" />
                <span className="nh-location-active-text">{activeSummary}</span>
                <span className="nh-location-air-note">(đường chim bay)</span>
                <button
                  type="button"
                  className="nh-location-active-clear"
                  aria-label="Xóa địa điểm đang chọn"
                  onClick={handleReset}
                >
                  <X size={13} />
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {(selectedLocation || pickMode) && (
            <button
              type="button"
              className="nh-location-reset-btn"
              onClick={handleReset}
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Đặt lại vị trí</span>
            </button>
          )}
        </div>
      </div>

      {/* Place Search + Current Location + Pick on Map */}
      <div className="nh-location-controls-row">
        <div className="nh-location-combobox" ref={comboboxRef}>
          <label htmlFor={placeInputId} className="search-sr-only">
            Tìm tên địa điểm, trường học hoặc địa chỉ
          </label>
          <span className="nh-location-input-icon" aria-hidden="true">
            {searchingRemote ? <LoaderCircle size={15} className="spin" /> : <Search size={15} />}
          </span>
          <input
            id={placeInputId}
            type="text"
            className="nh-location-search-input"
            role="combobox"
            aria-expanded={showDropdown}
            aria-controls={listboxId}
            aria-autocomplete="list"
            aria-activedescendant={
              highlightedIndex >= 0 && combinedSuggestions[highlightedIndex]
                ? `${listboxId}-opt-${highlightedIndex}`
                : undefined
            }
            maxLength={200}
            autoComplete="off"
            placeholder="Tìm tên địa điểm, trường học hoặc địa chỉ..."
            value={placeQuery}
            onFocus={() => setDropdownOpen(true)}
            onChange={event => {
              setPlaceQuery(event.target.value);
              setDropdownOpen(true);
            }}
            onKeyDown={handlePlaceKeyDown}
          />
          {placeQuery && (
            <button
              type="button"
              className="nh-location-input-clear"
              aria-label="Xóa từ khóa địa điểm"
              onClick={() => {
                setPlaceQuery('');
                setRemoteSuggestions([]);
                setSearchError('');
              }}
            >
              <X size={14} />
            </button>
          )}

          <AnimatePresence>
            {showDropdown && (
              <motion.div
                id={listboxId}
                role="listbox"
                aria-label="Gợi ý địa điểm"
                className="nh-location-suggestions"
                {...collapseMotion}
              >
                {searchingRemote && !combinedSuggestions.length ? (
                  <div className="nh-location-suggestion-state" role="status">
                    <LoaderCircle size={14} className="spin" aria-hidden="true" />
                    <span>Đang tìm địa điểm...</span>
                  </div>
                ) : combinedSuggestions.length > 0 ? (
                  <>
                    {combinedSuggestions.map((item, idx) => {
                      const isHighlighted = idx === highlightedIndex;
                      const isBusy = resolvingId === item.key;
                      return (
                        <button
                          key={item.key}
                          id={`${listboxId}-opt-${idx}`}
                          type="button"
                          role="option"
                          aria-selected={isHighlighted}
                          disabled={Boolean(resolvingId)}
                          className={`nh-location-suggestion-item${isHighlighted ? ' is-highlighted' : ''}`}
                          onClick={() => pickSuggestion(item)}
                        >
                          <span className="nh-location-suggestion-icon" aria-hidden="true">
                            {isBusy ? <LoaderCircle size={14} className="spin" /> : <MapPin size={14} />}
                          </span>
                          <span className="nh-location-suggestion-copy">
                            <strong>{item.label}</strong>
                            <span>{item.sublabel}</span>
                          </span>
                        </button>
                      );
                    })}
                    {searchingRemote && (
                      <div className="nh-location-suggestion-state subtle">
                        <LoaderCircle size={13} className="spin" aria-hidden="true" />
                        <span>Đang tìm thêm địa chỉ...</span>
                      </div>
                    )}
                  </>
                ) : searchError ? (
                  <div className="nh-location-suggestion-state is-error" role="alert">
                    {searchError}
                  </div>
                ) : (
                  <div className="nh-location-suggestion-state" role="status">
                    Không tìm thấy địa điểm “{trimmedQuery}”. Bạn có thể chọn địa điểm nhanh bên dưới hoặc chọn trực tiếp trên bản đồ.
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        <div className="nh-location-action-btns">
          <button
            type="button"
            className={`nh-location-action-btn${selectedLocation?.source === LOCATION_SOURCES.CURRENT_LOCATION ? ' is-active' : ''}`}
            disabled={locating}
            aria-pressed={selectedLocation?.source === LOCATION_SOURCES.CURRENT_LOCATION}
            onClick={onUseCurrentLocation}
          >
            {locating ? (
              <LoaderCircle size={15} className="spin" aria-hidden="true" />
            ) : (
              <Crosshair size={15} aria-hidden="true" />
            )}
            <span>{locating ? 'Đang định vị...' : 'Vị trí hiện tại'}</span>
          </button>

          <button
            type="button"
            className={`nh-location-action-btn${pickMode ? ' is-picking' : selectedLocation?.source === LOCATION_SOURCES.MAP_PIN ? ' is-active' : ''}`}
            aria-pressed={pickMode}
            onClick={onToggleMapPickMode}
          >
            <MapPin size={15} aria-hidden="true" />
            <span>{pickMode ? 'Đang chọn trên bản đồ' : 'Chọn trên bản đồ'}</span>
          </button>
        </div>
      </div>

      {/* Quick Predefined Landmarks */}
      <div className="nh-location-quick-row">
        <span className="nh-location-row-label">Địa điểm nhanh:</span>
        <div className="nh-location-chips" role="group" aria-label="Danh sách địa điểm nhanh tại Hòa Lạc">
          {PREDEFINED_LOCATIONS.map(place => {
            const active = selectedLocation?.id === place.id;
            return (
              <button
                key={place.id}
                type="button"
                className={`nh-location-chip${active ? ' is-active' : ''}`}
                aria-pressed={active}
                title={place.site}
                onClick={() => {
                  setPlaceQuery('');
                  setDropdownOpen(false);
                  onSelectLocation({
                    id: place.id,
                    label: place.name,
                    address: place.site,
                    originLat: place.origin.originLat,
                    originLng: place.origin.originLng,
                    source: LOCATION_SOURCES.PREDEFINED_PLACE,
                  });
                }}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>{place.name}</span>
                {active && <Check size={13} strokeWidth={2.8} aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Radius Selector Row */}
      <div className="nh-location-radius-row">
        <span className="nh-location-row-label">Bán kính:</span>
        <div className="nh-radius-controls">
          <div className="nh-radius-pills" role="group" aria-label="Chọn bán kính tìm kiếm">
            {RADIUS_PRESETS.map(km => {
              const active = Boolean(selectedLocation) && !customMode && radiusKm === km;
              return (
                <button
                  key={km}
                  type="button"
                  className={`nh-radius-pill${active ? ' is-active' : ''}`}
                  aria-pressed={active}
                  onClick={() => handlePresetRadiusClick(km)}
                >
                  {km} km
                </button>
              );
            })}
            <button
              type="button"
              className={`nh-radius-pill${Boolean(selectedLocation) && !customMode && radiusKm == null ? ' is-active' : ''}`}
              aria-pressed={Boolean(selectedLocation) && !customMode && radiusKm == null}
              onClick={() => handlePresetRadiusClick(null)}
            >
              Không giới hạn
            </button>
            <button
              type="button"
              className={`nh-radius-pill${customMode ? ' is-active' : ''}`}
              aria-pressed={customMode}
              onClick={handleCustomRadiusToggle}
            >
              <SlidersHorizontal size={12} aria-hidden="true" />
              <span>Tùy chỉnh</span>
            </button>
          </div>

          <AnimatePresence initial={false}>
            {customMode && (
              <motion.div className="nh-radius-custom-wrap" {...collapseMotion}>
                <label htmlFor={customRadiusInputId} className="search-sr-only">
                  Nhập bán kính tùy chỉnh từ 0,1 đến {MAX_RADIUS_KM} km
                </label>
                <input
                  ref={customInputRef}
                  id={customRadiusInputId}
                  type="text"
                  inputMode="decimal"
                  className={`nh-radius-custom-input${radiusError ? ' is-invalid' : ''}`}
                  aria-invalid={Boolean(radiusError)}
                  placeholder={`0.5 – ${MAX_RADIUS_KM}`}
                  value={customInput}
                  onChange={event => setCustomInput(event.target.value)}
                />
                <span className="nh-radius-custom-unit">km</span>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Inline validation / hint / geolocation error messages */}
      <AnimatePresence initial={false}>
        {radiusError && (
          <motion.p key="radius-error" className="nh-location-message is-error" role="alert" {...collapseMotion}>
            {radiusError}
          </motion.p>
        )}
        {!radiusError && radiusHint && !selectedLocation && (
          <motion.p key="radius-hint" className="nh-location-message is-info" role="status" {...collapseMotion}>
            {radiusHint}
          </motion.p>
        )}
        {locationFeedback && (
          <motion.div key="geo-feedback" className="nh-location-message is-error is-dismissible" role="alert" {...collapseMotion}>
            <span>{locationFeedback}</span>
            {onDismissFeedback && (
              <button type="button" aria-label="Đóng thông báo vị trí" onClick={onDismissFeedback}>
                <X size={14} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
