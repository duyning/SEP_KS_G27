/*
 * Module Quảng cáo Phòng trọ · Banner Cao cấp (PREMIUM) cho Trang Tìm phòng (/search).
 * Bố cục ngang 52% ảnh lớn có bộ đếm & chuyển ảnh (1/N) | 48% thông tin chi tiết loại phòng, giá, CTA & so sánh.
 */
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock3,
  Heart,
  MapPin,
  Maximize2,
  Navigation,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { DetailImage } from '../detail/DetailPrototypeParts.jsx';
import CallHostButton from '../CallHostButton.jsx';
import SponsoredTierBadge from '../advertising/SponsoredTierBadge.jsx';
import PremiumGoldDecoration from '../advertising/PremiumGoldDecoration.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { ROOM_AMENITIES } from '../../services/room-types.js';
import { detailMoney } from '../../services/detail-prototype.js';
import {
  formatDistance,
  predefinedLocationForOrigin,
  searchCampusForOrigin,
  withSearchOrigin,
} from '../../services/search-origin.js';
import { accommodationDetailUrl } from '../../services/map-location.js';
import {
  AmenityChipIcon,
  normalizeUniquePhotos,
  resolveUnifiedAvailability,
} from '../property/property-display-helpers.jsx';

export default function RoomPremiumBanner({
  item,
  saved,
  onSave,
  saveBusy = false,
  comparisonControl,
  origin,
  selectedLocation = null,
}) {
  const bannerRef = useRef(null);
  const [photoIndex, setPhotoIndex] = useState(0);

  const ad = resolveAdPresentation(item);
  const photos = normalizeUniquePhotos(item.imageUrls, item.imageUrl);
  useEffect(() => {
    setPhotoIndex(0);
  }, [item.roomTypeId]);

  const activePhoto = photos[photoIndex] || item.imageUrl || null;
  const url = withSearchOrigin(accommodationDetailUrl(item), origin);
  const predefined = predefinedLocationForOrigin(origin);
  const campus = searchCampusForOrigin(origin);
  const originLabel = selectedLocation?.label || predefined?.name || campus?.name || '';
  const amenities = (item.amenities || []).map(key => ({
    key,
    label: ROOM_AMENITIES.find(([id]) => id === key)?.[1] || key,
  }));
  const avail = resolveUnifiedAvailability(item);

  useAdImpression(bannerRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'SEARCH_PROPERTY',
  });

  const trackAdEvent = eventType => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType,
        placementCode: 'SEARCH_PROPERTY',
      });
    }
  };

  const stepPhoto = (delta, event) => {
    event.preventDefault();
    event.stopPropagation();
    if (photos.length <= 1) return;
    setPhotoIndex(prev => (prev + delta + photos.length) % photos.length);
  };

  const AvailIcon =
    avail.tone === 'available'
      ? CircleCheck
      : avail.tone === 'stale' || avail.tone === 'full'
        ? TriangleAlert
        : Clock3;

  return (
    <article
      ref={bannerRef}
      className="nh-adhero nh-room-hero"
      data-id={item.roomTypeId}
      data-ad-tier="PREMIUM"
    >
      {/* BÊN TRÁI (52%): ẢNH PHÒNG LỚN + HUY HIỆU CAO CẤP + TIM + BỘ ĐẾM ẢNH */}
      <div className="nh-adhero-media nh-room-hero-media">
        <Link
          to={url}
          className="nh-room-hero-img-link"
          aria-label={`Xem ${item.propertyName} — ${item.roomTypeName}`}
          onClick={() => trackAdEvent('CLICK')}
        >
          <DetailImage
            src={activePhoto}
            alt={`${item.propertyName} — ${item.roomTypeName}`}
            className="nh-room-hero-img"
            loading="eager"
          />
        </Link>

        <SponsoredTierBadge ad={ad} size="hero" className="nh-adbadge--overlay" />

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
          <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
        </button>

        {photos.length > 1 && (
          <>
            <button
              type="button"
              className="nh-admedia-nav is-prev"
              aria-label="Ảnh trước"
              onClick={e => stepPhoto(-1, e)}
            >
              <ChevronLeft size={18} aria-hidden="true" />
            </button>
            <button
              type="button"
              className="nh-admedia-nav is-next"
              aria-label="Ảnh tiếp theo"
              onClick={e => stepPhoto(1, e)}
            >
              <ChevronRight size={18} aria-hidden="true" />
            </button>
            <span className="nh-admedia-count" aria-label={`Ảnh ${photoIndex + 1} trên ${photos.length}`}>
              {photoIndex + 1}/{photos.length}
            </span>
          </>
        )}
      </div>

      {/* BÊN PHẢI (48%): THÔNG TIN LOẠI PHÒNG CAO CẤP */}
      <div className="nh-adhero-body nh-room-hero-body">
        <PremiumGoldDecoration />
        <div className="nh-adhero-content nh-room-hero-content">
          <h3 className="nh-room-hero-title" title={item.roomTypeName}>
            <Link to={url} onClick={() => trackAdEvent('CLICK')}>
              {item.roomTypeName}
            </Link>
          </h3>

          <div className="nh-room-hero-prop-row">
            <span className="nh-room-hero-prop-name">{item.propertyName}</span>
            {item.verificationStatus === 'APPROVED' && (
              <span className="nh-prop-verified-badge is-inline">
                <ShieldCheck size={14} aria-hidden="true" />
                <span>Đã xác minh</span>
              </span>
            )}
          </div>

          <div className="nh-room-hero-loc-row">
            <span className="nh-room-hero-address" title={item.address || ''}>
              <MapPin size={15} aria-hidden="true" />
              <span>{item.address || 'Chưa cập nhật địa chỉ'}</span>
            </span>
            {origin && item.distanceKm != null && (
              <span className="nh-card-distance-badge" title="Khoảng cách đường chim bay">
                <Navigation size={11} aria-hidden="true" />
                {originLabel ? `Cách ${originLabel}: ` : ''}
                {formatDistance(item.distanceKm)}
              </span>
            )}
          </div>

          {/* Diện tích + tiện ích chính */}
          <div className="nh-prop-hero-amenities">
            <span className="nh-prop-chip">
              <Maximize2 size={14} aria-hidden="true" />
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

          {/* Tình trạng phòng trống thống nhất (không mâu thuẫn) */}
          <p className={`nh-room-avail-line is-${avail.tone}`} title={avail.detail}>
            <AvailIcon size={15} aria-hidden="true" />
            <span>{avail.text}</span>
          </p>

          {/* Giá + 2 nút hành động trên cùng 1 hàng gọn */}
          <div className="nh-room-hero-bottom">
            <div className="nh-room-hero-price">
              <strong>{detailMoney(item.price)}</strong>
              <span>/ tháng</span>
            </div>

            <div className="nh-room-hero-cta">
              <Link
                to={url}
                className="nh-prop-btn-outline is-room"
                onClick={() => trackAdEvent('DETAIL_VIEW')}
              >
                Chi tiết phòng
              </Link>
              <CallHostButton
                propertyId={item.propertyId}
                roomTypeId={item.roomTypeId}
                className="nh-prop-btn-call is-room"
                onContactClick={() => trackAdEvent('CONTACT')}
              />
            </div>
          </div>

          {comparisonControl && (
            <div className="nh-room-hero-compare">{comparisonControl}</div>
          )}
        </div>
      </div>
    </article>
  );
}
