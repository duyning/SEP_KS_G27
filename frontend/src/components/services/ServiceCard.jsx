/*
 * Module Dịch vụ · Thẻ dịch vụ trong lưới 3 cột hỗ trợ phân cấp quảng cáo (Cao cấp phụ / Nổi bật / Cơ bản / Thường):
 *   - PREMIUM  (GOLD):   viền vàng #F59E0B 2px, nền trắng -> vàng kem, badge navy #0F172A + Crown
 *   - FEATURED (PURPLE): viền tím #A855F7 1.5px, nền trắng -> tím lavender, badge tím gradient + Star
 *   - BASIC    (TEAL):   viền teal #0D9488 1px, nền trắng, badge mint #CCFBF1 + Megaphone
 *   - NORMAL   (Thường): nền trắng, viền xám #E2E8F0, không gắn huy hiệu tài trợ
 * ServiceCard.jsx · F00396 · docs/modules/M04.md.
 */
import { useRef } from 'react';
import { Link } from 'react-router-dom';
import { Crown, Image as ImageIcon, MapPin, Megaphone, Phone, Star } from 'lucide-react';
import ServicePhoto from '../ServicePhoto.jsx';
import ServicePrice from '../ServicePrice.jsx';
import UIButton from '../common/Button.jsx';
import SponsoredCard from '../advertising/SponsoredCard.jsx';
import SponsoredTierBadge from '../advertising/SponsoredTierBadge.jsx';
import { resolveAdPresentation } from '../advertising/AdvertisementTierConfig.js';
import { useAdImpression } from '../ads/SponsoredBadge.jsx';
import { advertisementApi } from '../../services/advertisements.js';
import { resolveServiceAdTier } from '../../services/service-ad-tier.js';
import { serviceAreaText } from '../../services/service-areas.js';

export default function ServiceCard({ row, onContact }) {
  const cardRef = useRef(null);
  const detailUrl = `/services/detail?id=${row.serviceId}`;
  const areaLabel = serviceAreaText(row) || 'Toàn Hòa Lạc';
  const photoCount = Array.isArray(row.imageUrls) ? row.imageUrls.length : row.imageUrl ? 1 : 0;

  // Đọc cấp độ quảng cáo trực tiếp từ dữ liệu API trả về (không hardcode tên gói/ID/giá)
  const ad = resolveAdPresentation(row);
  const legacyTier = resolveServiceAdTier(row);
  const isSponsored = ad.isSponsored;
  const campaignId = ad.campaignId;

  // Ghi nhận IMPRESSION chỉ khi thẻ tài trợ nằm >= 50% trong viewport
  useAdImpression(cardRef, {
    campaignId,
    enabled: Boolean(isSponsored && campaignId),
    placementCode: 'SERVICE_LIST',
  });

  const trackClick = eventType => {
    if (isSponsored && campaignId) {
      void advertisementApi.trackEvent({
        campaignId,
        eventType,
        placementCode: 'SERVICE_LIST',
      });
    }
  };

  return (
    <SponsoredCard
      ad={ad}
      cardRef={cardRef}
      className={`sv-card${legacyTier ? ` ${legacyTier.cardClass}` : ''}`}
    >
      <Link
        to={detailUrl}
        className="sv-card-media"
        aria-label={`Xem chi tiết ${row.serviceName}`}
        onClick={() => trackClick('CLICK')}
      >
        <ServicePhoto url={row.imageUrl} alt={row.serviceName} />
        {isSponsored && (
          <SponsoredTierBadge
            ad={ad}
            size="card"
            className={`nh-adbadge--overlay sv-ad-badge ${legacyTier ? legacyTier.badgeClass : ''}`}
          />
        )}
        {photoCount > 1 && (
          <span className="nh-admedia-count" aria-hidden="true">
            <ImageIcon size={12} />
            <span>1/{photoCount}</span>
          </span>
        )}
      </Link>

      <div className="sv-card-body">
        <h2 className="sv-card-title" title={row.serviceName}>
          <Link to={detailUrl} onClick={() => trackClick('CLICK')}>
            {row.serviceName}
          </Link>
        </h2>

        <div className="sv-card-price-inline">
          <ServicePrice service={row} />
        </div>

        <div className="sv-card-bottom-row">
          <span className="sv-card-location" title={areaLabel}>
            <MapPin size={15} aria-hidden="true" />
            <span>{areaLabel}</span>
          </span>
          <UIButton
            type="button"
            variant="secondary"
            className="sv-btn sv-btn-outline sv-card-contact-btn"
            onClick={e => {
              e.stopPropagation();
              trackClick('CONTACT');
              onContact(row);
            }}
          >
            <Phone size={15} aria-hidden="true" />
            <span>Liên hệ</span>
          </UIButton>
        </div>
      </div>

      {/* Giữ tham chiếu icon phân cấp tường minh cho tree-shaking & audit */}
      <span className="sv-sr-only" aria-hidden="true">
        {ad.iconName === 'Crown' ? <Crown size={1} /> : ad.iconName === 'Star' ? <Star size={1} /> : ad.iconName === 'Megaphone' ? <Megaphone size={1} /> : null}
      </span>
    </SponsoredCard>
  );
}
