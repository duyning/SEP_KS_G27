/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Thẻ phòng trọ cho Grid 3 cột Trang Tìm phòng, đồng bộ nhận diện 4 cấp độ quảng cáo:
 *   - PREMIUM phụ (viền vàng kim, nền kem vàng, huy hiệu Crown "Tài trợ · Cao cấp")
 *   - FEATURED    (viền tím lavender, nền tím nhạt, huy hiệu Star "Tài trợ · Nổi bật")
 *   - BASIC       (viền xanh teal, nền trắng, huy hiệu Megaphone "Tài trợ · Cơ bản")
 *   - NORMAL      (viền xám nhạt, nền trắng, không huy hiệu quảng cáo)
 */
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  CircleCheck,
  Clock3,
  Droplets,
  Heart,
  MapPin,
  Maximize2,
  Navigation,
  ShieldCheck,
  TriangleAlert,
  Zap,
} from 'lucide-react';
import { DetailImage } from './detail/DetailPrototypeParts.jsx';
import { useAdImpression } from './ads/SponsoredBadge.jsx';
import SponsoredTierBadge from './advertising/SponsoredTierBadge.jsx';
import { resolveAdPresentation } from './advertising/AdvertisementTierConfig.js';
import { advertisementApi } from '../services/advertisements.js';
import { ROOM_AMENITIES } from '../services/room-types.js';
import { detailMoney } from '../services/detail-prototype.js';
import { waterMethodMeta } from '../services/utilities-v2.js';
import CallHostButton from './CallHostButton.jsx';
import {
  formatDistance,
  predefinedLocationForOrigin,
  searchCampusForOrigin,
  withSearchOrigin,
} from '../services/search-origin.js';
import { accommodationDetailUrl } from '../services/map-location.js';
import {
  AmenityChipIcon,
  normalizeUniquePhotos,
  resolveUnifiedAvailability,
} from './property/property-display-helpers.jsx';

export default function SearchPrototypeCard({
  item,
  saved,
  onSave,
  saveBusy = false,
  comparisonControl,
  origin,
  selectedLocation = null,
}) {
  const cardRef = useRef(null);
  const ad = resolveAdPresentation(item);
  const predefined = predefinedLocationForOrigin(origin);
  const campus = searchCampusForOrigin(origin);
  const originLabel = selectedLocation?.label || predefined?.name || campus?.name || '';
  const url = withSearchOrigin(accommodationDetailUrl(item), origin);
  const photos = normalizeUniquePhotos(item.imageUrls, item.imageUrl);
  const amenities = (item.amenities || []).map(key => ({
    key,
    label: ROOM_AMENITIES.find(([id]) => id === key)?.[1] || key,
  }));
  const avail = resolveUnifiedAvailability(item);

  // Ghi nhận impression thực tế khi thẻ xuất hiện >= 50% trong viewport
  useAdImpression(cardRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'SEARCH_PROPERTY',
  });

  const trackPropertyAdClick = eventType => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType,
        placementCode: 'SEARCH_PROPERTY',
      });
    }
  };

  const AvailIcon =
    avail.tone === 'available'
      ? CircleCheck
      : avail.tone === 'stale' || avail.tone === 'full'
        ? TriangleAlert
        : Clock3;

  return (
    <article
      ref={cardRef}
      className={`nh-adcard nh-room-card ${ad.cardClass}`}
      data-id={item.roomTypeId}
      data-ad-tier={ad.tier}
    >
      {/* Ảnh đại diện loại phòng + Huy hiệu đúng cấp độ + Nút Yêu thích (không chồng chéo) */}
      <div className="nh-room-card-media">
        <Link
          to={url}
          className="room-thumb-link"
          aria-label={`Xem ${item.propertyName} — ${item.roomTypeName}`}
          onClick={() => trackPropertyAdClick('CLICK')}
        >
          <DetailImage
            src={photos[0] || item.imageUrl}
            alt={`${item.propertyName} — ${item.roomTypeName}`}
            className="room-img"
            loading="lazy"
          />
        </Link>

        <SponsoredTierBadge ad={ad} size="card" className="nh-adbadge--overlay" />

        <button
          type="button"
          className={`nh-room-fav-overlay${saved ? ' is-active' : ''}`}
          aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${item.propertyName} — ${item.roomTypeName}`}
          aria-pressed={saved}
          title={saved ? 'Bỏ lưu loại phòng' : 'Lưu loại phòng'}
          disabled={saveBusy}
          aria-busy={saveBusy}
          onClick={e => {
            e.stopPropagation();
            onSave?.(item.roomTypeId);
          }}
        >
          <Heart size={17} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {photos.length > 1 && (
          <span className="nh-admedia-count" aria-label={`${photos.length} ảnh`}>
            1/{photos.length}
          </span>
        )}
      </div>

      {/* Nội dung thẻ phòng trọ gọn, đều chiều cao giữa các card cùng hàng */}
      <div className="nh-room-card-body">
        <h3 className="nh-room-card-title" title={`${item.roomTypeName} — ${item.propertyName}`}>
          <Link to={url} onClick={() => trackPropertyAdClick('CLICK')}>
            {item.roomTypeName}
          </Link>
        </h3>

        <div className="nh-room-card-prop-row">
          <span className="nh-room-card-prop-name" title={item.propertyName}>
            {item.propertyName}
          </span>
          {item.verificationStatus === 'APPROVED' && (
            <span className="nh-room-verified-mini" title="Nhà trọ đã xác minh">
              <ShieldCheck size={14} aria-hidden="true" />
            </span>
          )}
        </div>

        <p className="nh-room-card-address" title={item.address || ''}>
          <MapPin size={14} aria-hidden="true" />
          <span>{item.address || 'Chưa cập nhật địa chỉ'}</span>
        </p>

        {origin && item.distanceKm != null && (
          <div>
            <span className="nh-card-distance-badge" title="Khoảng cách đường chim bay">
              <Navigation size={11} aria-hidden="true" />
              {originLabel ? `Cách ${originLabel}: ` : ''}
              {formatDistance(item.distanceKm)}
            </span>
          </div>
        )}

        {/* Diện tích + 2 tiện ích nổi bật + "+N" */}
        <div className="nh-room-card-amenities">
          <span className="nh-prop-chip">
            <Maximize2 size={12} aria-hidden="true" />
            <span>{item.areaSqm} m²</span>
          </span>
          {amenities.slice(0, 2).map(a => (
            <span className="nh-prop-chip" key={a.key}>
              <AmenityChipIcon amenityKey={a.key} label={a.label} />
              <span>{a.label}</span>
            </span>
          ))}
          {amenities.length > 2 && (
            <span className="nh-prop-chip is-more">+{amenities.length - 2}</span>
          )}
        </div>

        {/* Tình trạng phòng trống nhất quán (không mâu thuẫn) + giá điện nước gọn */}
        <div className="nh-room-card-meta-row">
          <span className={`nh-room-card-avail is-${avail.tone}`} title={avail.detail}>
            <AvailIcon size={13} aria-hidden="true" />
            <span>{avail.text}</span>
          </span>

          {(Number.isFinite(item.electricityPrice) || Number.isFinite(item.waterPrice)) && (
            <span
              className="nh-room-utility-hint"
              title={`Điện: ${Number.isFinite(item.electricityPrice) ? `${detailMoney(item.electricityPrice)}/kWh` : 'Chưa cập nhật'} · Nước: ${Number.isFinite(item.waterPrice) ? `${detailMoney(item.waterPrice)}${waterMethodMeta(item.waterCalculationMethod).unit.slice(1)}` : 'Chưa cập nhật'}`}
            >
              {Number.isFinite(item.electricityPrice) && (
                <span>
                  <Zap size={11} aria-hidden="true" />
                  {detailMoney(item.electricityPrice)}
                </span>
              )}
              {Number.isFinite(item.waterPrice) && (
                <span>
                  <Droplets size={11} aria-hidden="true" />
                  {detailMoney(item.waterPrice)}
                </span>
              )}
            </span>
          )}
        </div>

        {/* Giá thuê + So sánh cùng 1 hàng */}
        <div className="nh-room-card-price-row">
          <div className="nh-room-card-price">
            <strong>{detailMoney(item.price)}</strong>
            <span>/ tháng</span>
          </div>
          {comparisonControl && (
            <div className="nh-room-card-compare-inline">{comparisonControl}</div>
          )}
        </div>

        {/* 2 nút hành động luôn căn đáy card */}
        <div className="nh-room-card-actions">
          <Link
            to={url}
            className="nh-prop-btn-outline"
            onClick={() => trackPropertyAdClick('DETAIL_VIEW')}
          >
            Chi tiết phòng
          </Link>
          <CallHostButton
            propertyId={item.propertyId}
            roomTypeId={item.roomTypeId}
            className="nh-prop-btn-call"
            onContactClick={() => trackPropertyAdClick('CONTACT')}
          />
        </div>
      </div>
    </article>
  );
}
