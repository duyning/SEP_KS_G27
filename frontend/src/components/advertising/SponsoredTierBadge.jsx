/*
 * Module Quảng cáo · Huy hiệu nhận diện cấp độ tài trợ thống nhất cho cả Dịch vụ & Cộng đồng:
 *   - PREMIUM  (Cao cấp): nền navy #0F172A, chữ vàng #FCD34D, icon Crown #FBBF24, viền #FBBF24
 *   - FEATURED (Nổi bật): gradient tím #9333EA -> #7E22CE, chữ & icon Star trắng
 *   - BASIC    (Cơ bản):  nền mint #CCFBF1, chữ #115E59, icon Megaphone #0F766E
 */
import { Crown, Megaphone, Star } from 'lucide-react';

export default function SponsoredTierBadge({ ad, size = 'card', className = '' }) {
  if (!ad || !ad.isSponsored || !ad.badgeLabel) return null;

  const iconSize = size === 'hero' ? 18 : 14;
  let icon = null;
  if (ad.iconName === 'Crown') {
    icon = <Crown size={iconSize} strokeWidth={2.2} aria-hidden="true" />;
  } else if (ad.iconName === 'Star') {
    icon = <Star size={iconSize} strokeWidth={2.1} fill="currentColor" aria-hidden="true" />;
  } else {
    icon = <Megaphone size={iconSize} strokeWidth={2.1} aria-hidden="true" />;
  }

  return (
    <span
      className={`nh-adbadge ${ad.badgeClass}${size === 'hero' ? ' is-hero' : ''}${className ? ` ${className}` : ''}`}
      aria-label={ad.badgeLabel}
    >
      {icon}
      <span>{ad.badgeLabel}</span>
    </span>
  );
}
