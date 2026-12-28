import { Link } from 'react-router-dom';
import {
  Check,
  Droplets,
  Heart,
  MapPin,
  Maximize2,
  Navigation,
  Phone,
  Zap,
} from 'lucide-react';
import { DetailImage } from './detail/DetailPrototypeParts.jsx';
import { ROOM_AMENITIES } from '../services/room-types.js';
import { detailMoney } from '../services/detail-prototype.js';
import { waterMethodMeta } from '../services/utilities-v2.js';
import AvailabilityNotice from './AvailabilityNotice.jsx';
import { formatDistance, predefinedLocationForOrigin, searchCampusForOrigin, withSearchOrigin } from '../services/search-origin.js';
import { accommodationDetailUrl } from '../services/map-location.js';

export default function SearchPrototypeCard({
  item,
  saved,
  onSave,
  saveBusy = false,
  comparisonControl,
  origin,
  selectedLocation = null,
}) {
  const predefined = predefinedLocationForOrigin(origin);
  const campus = searchCampusForOrigin(origin);
  const originLabel = selectedLocation?.label || predefined?.name || campus?.name || '';
  // Mang theo tọa độ gốc trong liên kết để khoảng cách trên trang chi tiết khớp với kết quả tìm kiếm.
  const url = withSearchOrigin(accommodationDetailUrl(item), origin);
  const amenities = (item.amenities || []).map(
    key => ROOM_AMENITIES.find(([id]) => id === key)?.[1] || key
  );
  const hasVacant = item.availableRooms > 0;

  return (
    <article className="room-card nh-market-card" data-id={item.roomTypeId}>
      <div className="room-thumb-wrap">
        <Link
          to={url}
          className="room-thumb-link"
          aria-label={`Xem ${item.propertyName} — ${item.roomTypeName}`}
        >
          <DetailImage
            src={item.imageUrl}
            alt={`${item.propertyName} — ${item.roomTypeName}`}
            className="room-img"
            loading="lazy"
          />
        </Link>

        <span className="room-badge-top">
          <Check size={12} strokeWidth={3} aria-hidden="true" />
          Đã xác minh
        </span>

        <span className={`room-badge-avail${hasVacant ? ' is-open' : ' is-full'}`}>
          {hasVacant ? `Còn ${item.availableRooms} phòng trống` : 'Hết phòng'}
        </span>

        <button
          type="button"
          className={`btn-card-wishlist${saved ? ' active' : ''}`}
          aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${item.propertyName} — ${item.roomTypeName}`}
          aria-pressed={saved}
          title={saved ? 'Bỏ lưu loại phòng' : 'Lưu loại phòng'}
          disabled={saveBusy}
          aria-busy={saveBusy}
          onClick={() => onSave(item.roomTypeId)}
        >
          <Heart size={18} />
        </button>
      </div>

      <div className="room-body">
        <div className="nh-card-meta-top">
          <div className="room-location">
            <MapPin size={14} aria-hidden="true" />
            <span>{item.address || 'Chưa cập nhật địa chỉ'}</span>
          </div>
          {origin && (
            <span className="nh-card-distance-badge" title="Khoảng cách đường chim bay">
              <Navigation size={11} aria-hidden="true" />
              {originLabel ? `Cách ${originLabel}: ` : ''}{formatDistance(item.distanceKm)}
            </span>
          )}
        </div>

        <h3 className="room-title" title={`${item.propertyName} — ${item.roomTypeName}`}>
          <Link to={url}>
            <span className="nh-card-property-name">{item.propertyName}</span>
            <span className="nh-card-room-name">{item.roomTypeName}</span>
          </Link>
        </h3>

        <div className="room-amenities">
          <span className="amenity-pill is-area">
            <Maximize2 size={11} aria-hidden="true" />
            {item.areaSqm} m²
          </span>
          {amenities.slice(0, 3).map((text, index) => (
            <span className="amenity-pill" key={index}>
              {text}
            </span>
          ))}
          {amenities.length > 3 && (
            <span className="amenity-pill is-more">+{amenities.length - 3}</span>
          )}
        </div>

        <AvailabilityNotice value={item} />

        <div className="room-price-row">
          <div className="nh-card-price-block">
            <span className="price-main">{detailMoney(item.price)}</span>
            <span className="price-unit">/tháng</span>
          </div>
          <div className="utility-rates">
            <span>
              <Zap size={12} aria-hidden="true" />
              {Number.isFinite(item.electricityPrice)
                ? `${detailMoney(item.electricityPrice)}/kWh`
                : 'Chưa cập nhật'}
            </span>
            <span>
              <Droplets size={12} aria-hidden="true" />
              {Number.isFinite(item.waterPrice)
                ? `${detailMoney(item.waterPrice)}${waterMethodMeta(item.waterCalculationMethod).unit.slice(1)}`
                : 'Chưa cập nhật'}
            </span>
          </div>
        </div>

        <div className="room-actions">
          <Link to={url} className="btn-card-detail">
            Chi tiết phòng
          </Link>
          <Link to={`${url}#host-contact`} className="btn-card-contact">
            <Phone size={14} aria-hidden="true" />
            <span>Gọi chủ trọ</span>
          </Link>
        </div>
      </div>

      {comparisonControl}
    </article>
  );
}
