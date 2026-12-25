/*
 * Module Dịch vụ · Thẻ Banner Cao cấp (Featured Hero Card) kích thước lớn trên đầu danh sách Dịch vụ.
 * Chỉ hiển thị khi có ít nhất 1 dịch vụ thuộc gói Cao cấp (PREMIUM / GOLD) khớp bộ lọc ở trang 1.
 * Hỗ trợ chuyển ảnh (nếu có nhiều ảnh), ghi nhận IMPRESSION theo IntersectionObserver >= 50% và tracking CLICK/CONTACT.
 */
import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Image as ImageIcon, MapPin, Phone } from 'lucide-react';
import ServicePhoto from '../ServicePhoto.jsx';
import ServicePrice from '../ServicePrice.jsx';
import UIButton from '../common/Button.jsx';
import PremiumHeroCard from '../advertising/PremiumHeroCard.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { ServiceCategoryIcon } from '../ServiceDiscoveryParts.jsx';
import { serviceCategoryStyle } from '../../services/service-category.js';
import { serviceAreaText } from '../../services/service-areas.js';

export default function ServicePremiumCard({ row, onContact }) {
  const cardRef = useRef(null);
  const [photoIdx, setPhotoIdx] = useState(0);

  const ad = resolveAdPresentation(row);
  const detailUrl = `/services/detail?id=${row.serviceId}`;
  const areaLabel = serviceAreaText(row) || 'Toàn Hòa Lạc';
  const images = Array.isArray(row.imageUrls) && row.imageUrls.length > 0
    ? row.imageUrls
    : row.imageUrl
    ? [row.imageUrl]
    : [];
  const safeIdx = images.length > 0 ? Math.min(photoIdx, images.length - 1) : 0;
  const activeUrl = images[safeIdx] || row.imageUrl;

  useAdImpression(cardRef, {
    campaignId: ad.campaignId,
    enabled: Boolean(ad.isSponsored && ad.campaignId),
    placementCode: 'SERVICE_LIST',
  });

  const trackClick = eventType => {
    if (ad.isSponsored && ad.campaignId) {
      void advertisementApi.trackEvent({
        campaignId: ad.campaignId,
        eventType,
        placementCode: 'SERVICE_LIST',
      });
    }
  };

  const stepPhoto = (delta, event) => {
    event.preventDefault();
    event.stopPropagation();
    if (images.length < 2) return;
    setPhotoIdx(prev => (prev + delta + images.length) % images.length);
  };

  const mediaNode = (
    <>
      <Link
        to={detailUrl}
        className="sv-hero-media-link"
        aria-label={`Xem chi tiết ${row.serviceName}`}
        onClick={() => trackClick('CLICK')}
      >
        <ServicePhoto url={activeUrl} alt={row.serviceName} />
      </Link>
      {images.length > 1 && (
        <>
          <button
            type="button"
            className="nh-admedia-nav is-prev"
            aria-label="Ảnh dịch vụ trước"
            onClick={e => stepPhoto(-1, e)}
          >
            <ChevronLeft size={18} aria-hidden="true" />
          </button>
          <button
            type="button"
            className="nh-admedia-nav is-next"
            aria-label="Ảnh dịch vụ tiếp theo"
            onClick={e => stepPhoto(1, e)}
          >
            <ChevronRight size={18} aria-hidden="true" />
          </button>
          <span className="nh-admedia-count" aria-label={`Ảnh ${safeIdx + 1} trên ${images.length}`}>
            <ImageIcon size={13} aria-hidden="true" />
            <span>{safeIdx + 1}/{images.length}</span>
          </span>
        </>
      )}
    </>
  );

  return (
    <PremiumHeroCard
      ad={ad}
      cardRef={cardRef}
      media={mediaNode}
      className="sv-premium-hero"
    >
      <div className="sv-hero-top-meta">
        <span className="sv-category-pill" style={serviceCategoryStyle(row.categoryName)}>
          <ServiceCategoryIcon name={row.categoryName} size={14} />
          <span>{row.categoryName}</span>
        </span>
      </div>

      <h2 className="sv-hero-title" title={row.serviceName}>
        <Link to={detailUrl} onClick={() => trackClick('CLICK')}>
          {row.serviceName}
        </Link>
      </h2>

      <p className="sv-hero-desc">
        {row.description?.trim() || 'Dịch vụ uy tín phục vụ nhanh chóng tại khu vực Hòa Lạc.'}
      </p>

      <div className="sv-hero-location" title={areaLabel}>
        <MapPin size={16} aria-hidden="true" />
        <span>{areaLabel}</span>
      </div>

      <div className="sv-hero-price">
        <ServicePrice service={row} />
      </div>

      <div className="sv-hero-cta-row">
        <Link
          className="sv-btn sv-btn-outline sv-hero-cta-btn"
          to={detailUrl}
          onClick={() => trackClick('DETAIL_VIEW')}
        >
          <span>Xem chi tiết</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
        <UIButton
          type="button"
          variant="primary"
          className="sv-btn sv-btn-primary sv-hero-cta-btn"
          onClick={() => {
            trackClick('CONTACT');
            onContact(row);
          }}
        >
          <Phone size={16} aria-hidden="true" />
          <span>Liên hệ</span>
        </UIButton>
      </div>
    </PremiumHeroCard>
  );
}
