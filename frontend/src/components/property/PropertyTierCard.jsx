/*
 * Module Quảng cáo Nhà trọ · Thẻ nhà trọ gọn gàng cho Grid 3 cột trên Trang chủ.
 * Hỗ trợ đầy đủ 4 cấp độ nhận diện từ Backend: PREMIUM phụ (vàng kim), FEATURED (tím), BASIC (teal), NORMAL (trắng).
 */
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Heart, MapPin } from 'lucide-react';
import { PublicListingImage } from '../PublicPropertyCard.jsx';
import CallHostButton from '../CallHostButton.jsx';
import SponsoredTierBadge from '../advertising/SponsoredTierBadge.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { homeDetailUrl, homeRoomType } from '../../services/public-properties.js';
import { money } from '../../services/room-types.js';

export default function PropertyTierCard({
  property,
  saved,
  onSave,
  saveBusy = false,
}) {
  const cardRef = useRef(null);
  const ad = resolveAdPresentation(property);
  const type = homeRoomType(property);
  const detailUrl = homeDetailUrl(property);
  const price = type?.price ?? property.minPrice;

  useAdImpression(cardRef, {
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

  return (
    <article
      ref={cardRef}
      className={`nh-adcard nh-prop-card ${ad.cardClass}`}
      data-property-id={property.propertyId}
      data-ad-tier={ad.tier}
    >
      {/* Ảnh đại diện nhà trọ + Huy hiệu tài trợ đúng cấp độ */}
      <div className="nh-prop-card-media">
        {detailUrl ? (
          <Link
            to={detailUrl}
            className="nh-prop-card-img-link"
            aria-label={`Xem ${property.name}`}
            onClick={() => trackAdEvent('CLICK')}
          >
            <PublicListingImage
              src={property.photos?.[0]}
              name={property.name}
              className="nh-prop-card-img"
            />
          </Link>
        ) : (
          <div className="nh-prop-card-img-link">
            <PublicListingImage
              src={property.photos?.[0]}
              name={property.name}
              className="nh-prop-card-img"
            />
          </div>
        )}
        <SponsoredTierBadge ad={ad} size="card" className="nh-adbadge--overlay" />
      </div>

      {/* Nội dung gọn: Tên + Yêu thích | Địa chỉ | Giá từ + Nút gọi nhanh */}
      <div className="nh-prop-card-body">
        <div className="nh-prop-card-head">
          <h3 className="nh-prop-card-title" title={property.name}>
            {detailUrl ? (
              <Link to={detailUrl} onClick={() => trackAdEvent('CLICK')}>
                {property.name}
              </Link>
            ) : (
              property.name
            )}
          </h3>
          <button
            type="button"
            className={`nh-prop-fav-btn is-sm${saved ? ' is-active' : ''}`}
            aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${property.name}`}
            aria-pressed={saved}
            disabled={!type || saveBusy}
            aria-busy={saveBusy}
            onClick={e => {
              e.stopPropagation();
              onSave?.();
            }}
          >
            <Heart size={16} fill={saved ? 'currentColor' : 'none'} aria-hidden="true" />
          </button>
        </div>

        <p className="nh-prop-card-address" title={property.address || property.commune || ''}>
          <MapPin size={14} aria-hidden="true" />
          <span>{property.address || property.commune || 'Khu vực Hòa Lạc, Hà Nội'}</span>
        </p>

        <div className="nh-prop-card-footer">
          <div className="nh-prop-card-price">
            {price != null ? (
              <>
                <span className="nh-prop-card-price-prefix">Từ</span>
                <strong>{money(price)}</strong>
                <span className="nh-prop-card-price-unit">/ tháng</span>
              </>
            ) : (
              <strong className="is-muted">Đang cập nhật</strong>
            )}
          </div>

          <CallHostButton
            key={type?.roomTypeId}
            propertyId={property.propertyId}
            roomTypeId={type?.roomTypeId}
            compact
            className="nh-prop-card-call-icon"
            onContactClick={() => trackAdEvent('CONTACT')}
          />
        </div>
      </div>
    </article>
  );
}
