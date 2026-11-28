import { useEffect, useRef } from 'react';
import { Check, MapPin, RotateCcw, ShieldCheck, SlidersHorizontal, X } from 'lucide-react';
import UIButton from '../common/Button.jsx';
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

export default function SearchFilterDrawer({
  open,
  draft,
  setDraft,
  origin,
  onOpenOrigin,
  onClearOrigin,
  onReset,
  onApply,
  onClose,
}) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = event => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    const raf = requestAnimationFrame(() => closeButtonRef.current?.focus({ preventScroll: true }));
    return () => {
      cancelAnimationFrame(raf);
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const activeDraftCount = countActiveAdvancedFilters(draft, origin);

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
      onClick={event => {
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
            </div>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="nh-filter-drawer-close"
            aria-label="Đóng bộ lọc nâng cao"
            onClick={onClose}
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
                  onChange={e => setDraft(v => ({ ...v, location: e.target.value }))}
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
                  onChange={e => setDraft(v => ({ ...v, price: e.target.value }))}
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
                  onChange={e => setDraft(v => ({ ...v, type: e.target.value }))}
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
                        ? `Trong bán kính ${draft.radiusKm} km quanh địa điểm đã chọn`
                        : 'Đang sắp xếp khoảng cách từ địa điểm đã chọn'
                      : 'Chưa chọn địa điểm tính khoảng cách'}
                  </strong>
                  <span>Chọn trường học, cơ quan hoặc vị trí hiện tại để đo khoảng cách thực tế.</span>
                </div>
              </div>
              <div className="nh-drawer-origin-actions">
                <button
                  type="button"
                  className="nh-drawer-inline-btn"
                  onClick={() => {
                    onClose();
                    onOpenOrigin();
                  }}
                >
                  {origin ? 'Đổi địa điểm' : 'Chọn địa điểm'}
                </button>
                {origin && (
                  <button
                    type="button"
                    className="nh-drawer-inline-btn subtle"
                    onClick={onClearOrigin}
                  >
                    Xóa điểm mốc
                  </button>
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
                    onClick={() => toggleAmenity(key)}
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
                    onClick={() => toggleAmenity(key)}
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
                onChange={e => setDraft(v => ({ ...v, availableOnly: e.target.checked }))}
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
          <UIButton type="button" className="nh-drawer-btn-reset" onClick={onReset}>
            <RotateCcw size={15} aria-hidden="true" />
            Đặt lại
          </UIButton>
          <UIButton type="button" className="nh-drawer-btn-apply" onClick={onApply}>
            Áp dụng bộ lọc{activeDraftCount > 0 ? ` (${activeDraftCount})` : ''}
          </UIButton>
        </footer>
      </aside>
    </div>
  );
}
