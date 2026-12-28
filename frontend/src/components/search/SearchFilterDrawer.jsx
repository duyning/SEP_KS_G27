/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý tìm kiếm.
 * Phụ thuộc nội bộ gồm «Button.jsx», «useAccommodations.js», «accommodations.js», «search-origin.js», «search-prototype.js».
 * Được tham chiếu từ «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SearchFilterDrawer», «onKeyDown», «toggleAmenity».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SearchFilterDrawer.jsx · F00391 · docs/modules/M04.md.
 */
import { useEffect, useRef } from 'react';
import { Check, MapPin, RotateCcw, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import UIButton from '../common/Button.jsx';
import useAccommodations from '../../hooks/useAccommodations.js';
import { accommodationQuery } from '../../services/accommodations.js';
import {
  DEFAULT_LOCATION_RADIUS_KM,
  LOCATION_SOURCES,
  PREDEFINED_LOCATIONS,
  RADIUS_PRESETS,
  formatRadiusValue,
  parseSearchOrigin,
  predefinedLocationForOrigin,
} from '../../services/search-origin.js';
import {
  BUILDING_SECURITY_KEYS,
  ROOM_EQUIPMENT_KEYS,
  searchAmenities,
  searchLocations,
  searchPrices,
  searchTypes,
  countActiveAdvancedFilters,
} from '../../services/search-prototype.js';

const amenityLabelMap = new Map(searchAmenities);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «activeDraftCount > 0», «loading», «error».
 * Nhận «{ draft, setDraft, onPickOnMap, onClearOrigin, onReset, onApply, onClose, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useRef», «parseSearchOrigin», «predefinedLocationForOrigin», «useAccommodations», «accommodationQuery», «draft.amenities.join».
 * Trả về cây giao diện cho React render.
 */
export default function SearchFilterDrawer({
  draft,
  setDraft,
  onPickOnMap,
  onClearOrigin,
  onReset,
  onApply,
  onClose,
}) {
  /* Giữ «closeButtonRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const closeButtonRef = useRef(null);
  /* Giữ «close» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const close = useRef(onClose);
  close.current = onClose;
  const origin = parseSearchOrigin(draft.originLat, draft.originLng);
  const predefined = predefinedLocationForOrigin(origin);
  const originLabel = predefined?.name || draft.originName || 'Vị trí đã chọn';
  const { data, loading, error } = useAccommodations(accommodationQuery({
    ...draft, page: 0, size: 1, amenities: draft.amenities.join(','),
  }));

  /* Hiệu ứng liên quan đến «document.querySelector», «close.current», «document.addEventListener» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K01861 · Có nhánh dọn tài nguyên qua document.removeEventListener. */
  useEffect(() => {
    const trigger = document.activeElement;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape' && !document.querySelector('dialog[open]')».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «document.querySelector», «close.current».
     */
    const onKeyDown = event => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) close.current();
    };
    document.addEventListener('keydown', onKeyDown);
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
      trigger?.focus({ preventScroll: true });
    };
  }, []);

  const activeDraftCount = countActiveAdvancedFilters(draft, origin);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «prev.amenities.includes(key)».
   * Nhận «key» từ bên gọi.
   * Điểm gọi chính gồm «prev.amenities.includes», «prev.amenities.filter».
   * Các lời gọi cập nhật gồm «setDraft».
   * H01662 nhận thao tác từ E02082, E02083.
   */
  function toggleAmenity(key) {
    setDraft(prev => ({
      ...prev,
      amenities: prev.amenities.includes(key)
        ? prev.amenities.filter(item => item !== key)
        : [...prev.amenities, key],
    }));
  }

  return (
    <div
      className="nh-filter-drawer-backdrop"
      role="presentation"
      /* onClick của div chuyển tới onClose. E02073. Tra nơi truyền E03428. */ onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <aside
        className="nh-filter-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="nh-filter-drawer-title"
      >
        <header className="nh-filter-drawer-header">
          <div className="nh-filter-drawer-heading">
            <span className="nh-filter-drawer-icon" aria-hidden="true">
              <SlidersHorizontal size={18} />
            </span>
            <div>
              <h2 id="nh-filter-drawer-title">Bộ lọc nâng cao</h2>
              <p>
                {activeDraftCount > 0
                  ? `Đang chọn ${activeDraftCount} tiêu chí lọc`
                  : 'Tùy chỉnh tiêu chí tìm phòng theo nhu cầu'}
              </p>
              <p role="status">{loading ? 'Đang đếm kết quả…' : error ? 'Chưa đếm được kết quả.' : data && data.totalElements + ' loại phòng phù hợp'}</p>
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="nh-filter-drawer-close"
            aria-label="Đóng bộ lọc nâng cao"
            /* «Đóng bộ lọc nâng cao» · điểm xử lý onClose. E02074. Tra nơi truyền E03428. */ onClick={onClose}
          >
            <X size={20} />
          </button>
        </header>

        <div className="nh-filter-drawer-body">
          <section className="nh-drawer-section">
            <h3 className="nh-drawer-section-title">Tiêu chí cơ bản</h3>
            <div className="nh-drawer-selects">
              <label className="nh-drawer-field" htmlFor="drawer-location">
                <span>Khu vực</span>
                <select
                  id="drawer-location"
                  value={draft.location}
                  /* cập nhật qua setDraft. E02075. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setDraft(v => ({ ...v, location: e.target.value }))}
                >
                  {searchLocations.map(([key, text]) => (
                    <option key={key} value={key}>{text}</option>
                  ))}
                </select>
              </label>

              <label className="nh-drawer-field" htmlFor="drawer-price">
                <span>Khoảng giá thuê / tháng</span>
                <select
                  id="drawer-price"
                  value={draft.price}
                  /* cập nhật qua setDraft. E02076. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setDraft(v => ({ ...v, price: e.target.value }))}
                >
                  {searchPrices.map(([key, text]) => (
                    <option key={key} value={key}>{text}</option>
                  ))}
                </select>
              </label>

              <label className="nh-drawer-field" htmlFor="drawer-type">
                <span>Loại phòng</span>
                <select
                  id="drawer-type"
                  value={draft.type}
                  /* cập nhật qua setDraft. E02077. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setDraft(v => ({ ...v, type: e.target.value }))}
                >
                  {searchTypes.map(([key, text]) => (
                    <option key={key} value={key}>{text}</option>
                  ))}
                </select>
              </label>
            </div>
          </section>

          <section className="nh-drawer-section">
            <h3 className="nh-drawer-section-title">Khoảng cách &amp; Địa điểm</h3>
            <div className="nh-drawer-origin-box">
              <div className="nh-drawer-origin-info">
                <MapPin size={17} aria-hidden="true" />
                <div>
                  <strong>
                    {origin
                      ? draft.radiusKm
                        ? `${originLabel} · Trong bán kính ${formatRadiusValue(draft.radiusKm)}`
                        : `${originLabel} · Không giới hạn bán kính`
                      : 'Chưa chọn địa điểm tính khoảng cách'}
                  </strong>
                  <span>Khoảng cách được tính theo đường chim bay.</span>
                </div>
              </div>
              <div className="nh-drawer-origin-actions">
                {onPickOnMap && (
                  <button
                    type="button"
                    className="nh-drawer-inline-btn"
                    /* «Chọn trên bản đồ» · hiển thị phụ thuộc onPickOnMap. E02078. Tra nơi truyền E03424. */ onClick={onPickOnMap}
                  >
                    Chọn trên bản đồ
                  </button>
                )}
                {origin && (
                  <button
                    type="button"
                    className="nh-drawer-inline-btn subtle"
                    /* «Đặt lại vị trí» · hiển thị phụ thuộc origin. E02079. Tra nơi truyền E03425. */ onClick={onClearOrigin}
                  >
                    Đặt lại vị trí
                  </button>
                )}
              </div>
              <div className="nh-drawer-selects">
                <label className="nh-drawer-field">
                  <span>Địa điểm nhanh</span>
                  <select
                    value={predefined?.id ?? ''}
                    /* cập nhật qua setDraft. E02080. Tra nơi truyền E03425. */ onChange={event => {
                      const place = PREDEFINED_LOCATIONS.find(item => item.id === event.target.value);
                      if (!place) {
                        onClearOrigin();
                        return;
                      }
                      setDraft(value => ({
                        ...value,
                        originLat: place.origin.originLat,
                        originLng: place.origin.originLng,
                        locationSource: LOCATION_SOURCES.PREDEFINED_PLACE,
                        originName: place.name,
                        radiusKm: origin ? value.radiusKm : DEFAULT_LOCATION_RADIUS_KM,
                        sort: 'nearest',
                      }));
                    }}
                  >
                    <option value="">
                      {origin && !predefined ? originLabel : 'Chọn địa điểm nhanh'}
                    </option>
                    {PREDEFINED_LOCATIONS.map(place => (
                      <option key={place.id} value={place.id}>{place.name}</option>
                    ))}
                  </select>
                </label>
                {origin && (
                  <label className="nh-drawer-field">
                    <span>Bán kính</span>
                    <select
                      value={draft.radiusKm ?? ''}
                      /* hiển thị phụ thuộc origin · cập nhật qua setDraft. E02081. */ onChange={event => {
                        const radiusKm = event.target.value ? Number(event.target.value) : null;
                        setDraft(value => ({ ...value, radiusKm }));
                      }}
                    >
                      <option value="">Không giới hạn</option>
                      {[...new Set([...RADIUS_PRESETS, ...(draft.radiusKm ? [draft.radiusKm] : [])])]
                        .sort((a, b) => a - b)
                        .map(km => (
                          <option key={km} value={km}>{formatRadiusValue(km)}</option>
                        ))}
                    </select>
                  </label>
                )}
              </div>
            </div>
          </section>

          <section className="nh-drawer-section">
            <h3 className="nh-drawer-section-title">Tiện ích trong phòng</h3>
            <div className="nh-drawer-amenity-grid">
              {ROOM_EQUIPMENT_KEYS.map(key => {
                const selected = draft.amenities.includes(key);
                return (
                  <button
                    type="button"
                    key={key}
                    className={`nh-amenity-toggle${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    /* xét prev.amenities.includes(key) · cập nhật qua setDraft. E02082 → H01662. */ onClick={() => toggleAmenity(key)}
                  >
                    <span className="nh-amenity-check" aria-hidden="true">
                      {selected && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span>{amenityLabelMap.get(key)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="nh-drawer-section">
            <h3 className="nh-drawer-section-title">Tiện ích tòa nhà &amp; An ninh</h3>
            <div className="nh-drawer-amenity-grid">
              {BUILDING_SECURITY_KEYS.map(key => {
                const selected = draft.amenities.includes(key);
                return (
                  <button
                    type="button"
                    key={key}
                    className={`nh-amenity-toggle${selected ? ' is-selected' : ''}`}
                    aria-pressed={selected}
                    /* xét prev.amenities.includes(key) · cập nhật qua setDraft. E02083 → H01662. */ onClick={() => toggleAmenity(key)}
                  >
                    <span className="nh-amenity-check" aria-hidden="true">
                      {selected && <Check size={13} strokeWidth={3} />}
                    </span>
                    <span>{amenityLabelMap.get(key)}</span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="nh-drawer-section">
            <h3 className="nh-drawer-section-title">Trạng thái &amp; Xác minh</h3>
            <label className="nh-drawer-switch-row" htmlFor="drawer-available-only">
              <input
                id="drawer-available-only"
                type="checkbox"
                checked={draft.availableOnly}
                /* cập nhật qua setDraft. E02084. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setDraft(v => ({ ...v, availableOnly: e.target.checked }))}
              />
              <div>
                <strong>Chỉ hiển thị phòng còn trống</strong>
                <span>Ưu tiên các loại phòng đang có phòng trống sẵn sàng vào ở ngay.</span>
              </div>
            </label>

            <div className="nh-drawer-verified-note">
              <ShieldCheck size={16} aria-hidden="true" />
              <span>Toàn bộ kết quả trên NestHub đều là nhà trọ đã được thẩm định và phê duyệt công khai.</span>
            </div>
          </section>
        </div>

        <footer className="nh-filter-drawer-footer">
          <UIButton type="button" className="nh-drawer-btn-reset" /* «Đặt lại» · điểm xử lý onReset. E02085. Tra nơi truyền E03426. */ onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" />
            Đặt lại
          </UIButton>
          <UIButton type="button" className="nh-drawer-btn-apply" /* «Áp dụng bộ lọc» · điểm xử lý onApply. E02086. Tra nơi truyền E03427. */ onClick={onApply}>
            Áp dụng bộ lọc{activeDraftCount > 0 ? ` (${activeDraftCount})` : ''}
          </UIButton>
        </footer>
      </aside>
    </div>
  );
}
