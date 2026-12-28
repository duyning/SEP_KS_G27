/*
 * Module Quảng cáo Nhà trọ · Banner Cao cấp (PREMIUM) cho khu vực "Nhà trọ nổi bật" trên Trang chủ.
 * Bố cục ngang 60% thư viện ảnh thực tế (1 ảnh lớn + 2 ảnh nhỏ không lặp) | 40% thông tin & CTA.
 * Ghi nhận impression bằng IntersectionObserver (>= 50% viewport) và click/contact đúng chiến dịch.
 */
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin, Maximize2, ShieldCheck } from 'lucide-react';
import { PublicListingImage, publicAmenityLabel } from '../PublicPropertyCard.jsx';
import CallHostButton from '../CallHostButton.jsx';
import SponsoredTierBadge from '../advertising/SponsoredTierBadge.jsx';
import PremiumGoldDecoration from '../advertising/PremiumGoldDecoration.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { homeDetailUrl, homeRoomType } from '../../services/public-properties.js';
import { money } from '../../services/room-types.js';
import { AmenityChipIcon, normalizeUniquePhotos } from './property-display-helpers.jsx';

export default function PropertyPremiumBanner({
  property,
  saved,
  onSave,
  saveBusy = false,
}) {
  const bannerRef = useRef(null);
  const ad = resolveAdPresentation(property);
  const type = homeRoomType(property);
  const detailUrl = homeDetailUrl(property);
  const price = type?.price ?? property.minPrice;
  const photos = normalizeUniquePhotos(property.photos);
  const isRoomTypeTargeted = ad.targetType === 'ROOM_TYPE' && type?.name;

  const amenityKeys = [...new Set([...(type?.amenities || []), ...(property.amenities || [])])];

  // Ghi nhận lượt hiển thị thực tế khi Banner Cao cấp xuất hiện >= 50% trong vùng nhìn
  useAdImpression(bannerRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'HOME_PROPERTY',
  });

  const trackAdEvent = eventType => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType,
        placementCode: 'HOME_PROPERTY',
      });
    }
  };

  // Xác định layout thư viện ảnh thực tế: 3+ ảnh (70/30), 2 ảnh (50/50), 1 ảnh (full), 0 ảnh (placeholder)
  const galleryMode =
    photos.length >= 3
      ? 'is-three'
      : photos.length === 2
        ? 'is-two'
        : 'is-one';
  const extraPhotoCount = Math.max(0, photos.length - 3);

  const renderGalleryContent = () => {
    if (photos.length === 0) {
      return (
        <div className="nh-prop-hero-main-photo">
          <PublicListingImage src={null} name={property.name} className="nh-prop-hero-img" />
        </div>
      );
    }
    if (photos.length === 1) {
      return (
        <div className="nh-prop-hero-main-photo">
          <PublicListingImage src={photos[0]} name={property.name} className="nh-prop-hero-img" />
        </div>
      );
    }
    if (photos.length === 2) {
      return (
        <>
          <div className="nh-prop-hero-main-photo">
            <PublicListingImage src={photos[0]} name={property.name} className="nh-prop-hero-img" />
          </div>
          <div className="nh-prop-hero-main-photo">
            <PublicListingImage src={photos[1]} name={property.name} className="nh-prop-hero-img" />
          </div>
        </>
      );
    }
    return (
      <>
        <div className="nh-prop-hero-main-photo">
          <PublicListingImage src={photos[0]} name={property.name} className="nh-prop-hero-img" />
        </div>
        <div className="nh-prop-hero-side-photos">
          <div className="nh-prop-hero-sub-photo">
            <PublicListingImage src={photos[1]} name={property.name} className="nh-prop-hero-img" />
          </div>
          <div className="nh-prop-hero-sub-photo">
            <PublicListingImage src={photos[2]} name={property.name} className="nh-prop-hero-img" />
            {extraPhotoCount > 0 && (
              <span className="nh-prop-hero-more-overlay">+{extraPhotoCount} ảnh</span>
            )}
          </div>
        </div>
      </>
    );
  };

  return (
    <article
      ref={bannerRef}
      className="nh-adhero nh-prop-hero"
      data-property-id={property.propertyId}
      data-ad-tier="PREMIUM"
    >
      {/* BÊN TRÁI (60%): THƯ VIỆN ẢNH THỰC TẾ + HUY HIỆU CAO CẤP */}
      <div className={`nh-prop-hero-gallery ${galleryMode}`}>
        {detailUrl ? (
          <Link
            to={detailUrl}
            className="nh-prop-hero-gallery-link"
            aria-label={`Xem ${property.name}`}
            onClick={() => trackAdEvent('CLICK')}
          >
            {renderGalleryContent()}
          </Link>
        ) : (
          <div className="nh-prop-hero-gallery-link">{renderGalleryContent()}</div>
        )}
        <SponsoredTierBadge ad={ad} size="hero" className="nh-adbadge--overlay" />
      </div>

      {/* BÊN PHẢI (40%): THÔNG TIN NHÀ TRỌ + GIÁ + 2 NÚT HÀNH ĐỘNG */}
      <div className="nh-adhero-body nh-prop-hero-body">
        <PremiumGoldDecoration />
        <div className="nh-adhero-content nh-prop-hero-content">
          <div className="nh-prop-hero-head">
            <div className="nh-prop-hero-titles">
              <h3 className="nh-prop-hero-title" title={property.name}>
                {detailUrl ? (
                  <Link to={detailUrl} onClick={() => trackAdEvent('CLICK')}>
                    {property.name}
                  </Link>
                ) : (
                  property.name
                )}
              </h3>
              {isRoomTypeTargeted && (
                <span className="nh-prop-hero-room-tag">{type.name}</span>
              )}
            </div>

            <button
              type="button"
              className={`nh-prop-fav-btn${saved ? ' is-active' : ''}`}
              aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${property.name}`}
              aria-pressed={saved}
              disabled={!type || saveBusy}
              aria-busy={saveBusy}
              onClick={e => {
                e.stopPropagation();
                onSave?.();
              }}
            >
              <Heart size={18} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
            </button>
          </div>

          <p className="nh-prop-hero-address" title={property.address || property.commune || ''}>
            <MapPin size={16} aria-hidden="true" />
            <span>{property.address || property.commune || 'Khu vực Hòa Lạc, Hà Nội'}</span>
          </p>

          {/* Trạng thái xác minh độc lập hoàn toàn với huy hiệu quảng cáo */}
          <div className="nh-prop-verified-row">
            <span className="nh-prop-verified-badge">
              <ShieldCheck size={15} aria-hidden="true" />
              <span>Đã xác minh</span>
            </span>
          </div>

          {/* Tiện ích nổi bật */}
          <div className="nh-prop-hero-amenities">
            {type?.area != null && (
              <span className="nh-prop-chip">
                <Maximize2 size={14} aria-hidden="true" />
                <span>{type.area} m²</span>
              </span>
            )}
            {amenityKeys.slice(0, 2).map(key => {
              const label = publicAmenityLabel(key);
              return (
                <span className="nh-prop-chip" key={key}>
                  <AmenityChipIcon amenityKey={key} label={label} />
                  <span>{label}</span>
                </span>
              );
            })}
            {amenityKeys.length > 2 && (
              <span className="nh-prop-chip is-more">+{amenityKeys.length - 2}</span>
            )}
          </div>

          {/* Giá thuê thấp nhất hợp lệ */}
          <div className="nh-prop-hero-price">
            {price != null ? (
              <>
                <span className="nh-prop-price-prefix">Từ</span>
                <strong className="nh-prop-price-val">{money(price)}</strong>
                <span className="nh-prop-price-unit">/ tháng</span>
              </>
            ) : (
              <span className="nh-prop-price-val is-muted">Đang cập nhật</span>
            )}
          </div>

          {/* 2 nút hành động cân đối */}
          <div className="nh-prop-hero-actions">
            {detailUrl ? (
              <Link
                to={detailUrl}
                className="nh-prop-btn-outline"
                onClick={() => trackAdEvent('DETAIL_VIEW')}
              >
                Xem nhà trọ
              </Link>
            ) : (
              <button type="button" className="nh-prop-btn-outline" disabled>
                Xem nhà trọ
              </button>
            )}
            <CallHostButton
              key={type?.roomTypeId}
              propertyId={property.propertyId}
              roomTypeId={type?.roomTypeId}
              className="nh-prop-btn-call"
              onContactClick={() => trackAdEvent('CONTACT')}
            />
          </div>
        </div>
      </div>
    </article>
  );
}
