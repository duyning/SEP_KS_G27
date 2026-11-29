import { useState } from 'react';
import { Crosshair, LoaderCircle, MapPin } from 'lucide-react';
import { MapCanvas, LocationMarker } from './AccommodationMap.jsx';
import { Modal } from './PortalUI.jsx';
import { CAMPUS_RADIUS_KM, FPT_ORIGIN, MAX_RADIUS_KM, parseSearchOrigin, searchCampusForOrigin } from '../services/search-origin.js';
import { HOA_LAC_LANDMARKS } from '../services/search-prototype.js';

const RADIUS_PRESETS = [
  { label: '1 km', value: '1' },
  { label: '2 km', value: '2' },
  { label: '3 km', value: '3' },
  { label: '5 km', value: '5' },
  { label: 'Không giới hạn', value: '' },
];

export default function SearchOriginDialog({ origin, radiusKm, onApply, onClose }) {
  const [selectedOrigin, setSelectedOrigin] = useState(origin);
  const [radius, setRadius] = useState(String(radiusKm ?? ''));
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);

  const point = selectedOrigin ? [selectedOrigin.originLat, selectedOrigin.originLng] : null;

  const radiusArea = point && Number(radius) > 0 && Number(radius) <= MAX_RADIUS_KM
    ? { center: point, meters: Number(radius) * 1000 }
    : null;

  function select(lat, lng) {
    setSelectedOrigin(parseSearchOrigin(lat.toFixed(7), lng.toFixed(7)));
    setError('');
  }

  function selectLandmark(landmark) {
    select(landmark.originLat, landmark.originLng);
    if (!selectedOrigin && searchCampusForOrigin(landmark)) setRadius(String(CAMPUS_RADIUS_KM));
  }

  function useCurrentLocation() {
    if (!navigator.geolocation) {
      setError('Trình duyệt của bạn không hỗ trợ lấy vị trí hiện tại.');
      return;
    }
    setLocating(true);
    setError('');
    navigator.geolocation.getCurrentPosition(
      position => {
        setLocating(false);
        select(position.coords.latitude, position.coords.longitude);
      },
      err => {
        setLocating(false);
        setError(
          err.code === 1
            ? 'Bạn đã từ chối quyền định vị. Vui lòng chọn trực tiếp trên bản đồ hoặc địa điểm gợi ý.'
            : 'Không thể lấy vị trí hiện tại. Vui lòng thử lại hoặc chọn trên bản đồ.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 }
    );
  }

  function submit(event) {
    event.preventDefault();
    if (!selectedOrigin) {
      setError('Hãy chọn một địa điểm gợi ý, vị trí hiện tại hoặc nhấn vào bản đồ.');
      return;
    }
    const km = radius.trim() ? Number(radius) : null;
    if (km !== null && (!Number.isFinite(km) || km <= 0 || km > MAX_RADIUS_KM)) {
      setError('Bán kính phải lớn hơn 0 và tối đa 50 km.');
      return;
    }
    onApply(selectedOrigin, km);
  }

  return (
    <Modal title="Tìm phòng quanh địa điểm" onClose={onClose} className="nh-origin-modal">
      <form className="location-search-form nh-origin-form" onSubmit={submit}>
        <p className="nh-origin-intro">
          Chọn nhanh địa điểm quen thuộc tại Hòa Lạc, dùng vị trí hiện tại hoặc nhấn trực tiếp lên bản đồ để tính khoảng cách.
        </p>

        <div className="nh-origin-presets">
          <button
            type="button"
            className="nh-origin-geo-btn"
            disabled={locating}
            onClick={useCurrentLocation}
          >
            {locating ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Crosshair size={15} aria-hidden="true" />}
            <span>{locating ? 'Đang định vị...' : 'Vị trí hiện tại'}</span>
          </button>
          {HOA_LAC_LANDMARKS.map(landmark => {
            const active =
              selectedOrigin
              && Math.abs(selectedOrigin.originLat - landmark.originLat) < 0.0002
              && Math.abs(selectedOrigin.originLng - landmark.originLng) < 0.0002;
            return (
              <button
                type="button"
                key={landmark.id}
                className={`nh-origin-preset-chip${active ? ' active' : ''}`}
                aria-pressed={active}
                onClick={() => selectLandmark(landmark)}
              >
                <MapPin size={13} aria-hidden="true" />
                <span>{landmark.label}</span>
              </button>
            );
          })}
        </div>

        <MapCanvas
          osmOnly
          radiusArea={radiusArea}
          legend="Ghim địa điểm tìm phòng"
          label="Bản đồ chọn địa điểm tính khoảng cách"
          onSelect={select}
          nearbyPoint={null}
          points={[point || [FPT_ORIGIN.originLat, FPT_ORIGIN.originLng]]}
          markers={point ? [{ id: 'search-origin', point, title: 'Địa điểm tính khoảng cách' }] : []}
        >
          <LocationMarker
            point={point}
            onSelect={select}
            title="Địa điểm tính khoảng cách"
            hint="Kéo ghim để đổi địa điểm tính khoảng cách."
          />
        </MapCanvas>

        <div className="nh-origin-radius-block">
          <span className="nh-origin-radius-label">Bán kính tìm kiếm (km)</span>
          <div className="nh-origin-radius-pills">
            {RADIUS_PRESETS.map(preset => (
              <button
                type="button"
                key={preset.label}
                className={`nh-origin-radius-pill${radius === preset.value ? ' active' : ''}`}
                aria-pressed={radius === preset.value}
                onClick={() => {
                  setRadius(preset.value);
                  setError('');
                }}
              >
                {preset.label}
              </button>
            ))}
          </div>
          <label className="nh-origin-custom-radius">
            <span>Hoặc nhập bán kính tùy chỉnh (tối đa {MAX_RADIUS_KM} km)</span>
            <input
              type="number"
              step="any"
              min="0.1"
              max={MAX_RADIUS_KM}
              placeholder="Không giới hạn"
              value={radius}
              onChange={event => {
                setRadius(event.target.value);
                setError('');
              }}
            />
          </label>
        </div>

        {error && (
          <p className="portal-form-alert" role="alert">
            {error}
          </p>
        )}

        <div className="location-search-actions">
          <button type="button" className="p-button" onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="p-button primary">
            Áp dụng địa điểm
          </button>
        </div>
      </form>
    </Modal>
  );
}
