/*
 * Module Quảng cáo · Featured Hero Banner kích thước lớn dành riêng cho gói Cao cấp (PREMIUM).
 * Bố cục ngang 55% hình ảnh bên trái | 45% thông tin bên phải trên desktop, tự chuyển dọc trên tablet/mobile.
 */
import SponsoredTierBadge from './SponsoredTierBadge.jsx';
import PremiumDecoration from './PremiumDecoration.jsx';

export default function PremiumHeroCard({
  ad,
  media,
  children,
  cardRef,
  className = '',
  id,
  dataId,
  tabIndex,
}) {
  return (
    <article
      ref={cardRef}
      id={id}
      data-id={dataId}
      tabIndex={tabIndex}
      data-ad-style="GOLD"
      data-ad-tier="PREMIUM"
      data-ad-hero="true"
      className={`nh-adhero${className ? ` ${className}` : ''}`}
    >
      <div className="nh-adhero-media">
        {media}
        <SponsoredTierBadge ad={ad} size="hero" className="nh-adbadge--overlay" />
      </div>

      <div className="nh-adhero-body">
        <PremiumDecoration />
        <div className="nh-adhero-content">{children}</div>
      </div>
    </article>
  );
}
