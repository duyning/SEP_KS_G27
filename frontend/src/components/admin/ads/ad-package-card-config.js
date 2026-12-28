/*
 * Module Quảng cáo và Đẩy nổi bật · Web React (Admin Portal).
 * Ánh xạ 9 minh họa SVG theo loại đối tượng × cấp gói và re-export các hàm thuần cấu hình thẻ gói.
 */
import propertyBasicArt from '../../../assets/advertising/property/basic.svg';
import propertyFeaturedArt from '../../../assets/advertising/property/featured.svg';
import propertyPremiumArt from '../../../assets/advertising/property/premium.svg';
import serviceBasicArt from '../../../assets/advertising/service/basic.svg';
import serviceFeaturedArt from '../../../assets/advertising/service/featured.svg';
import servicePremiumArt from '../../../assets/advertising/service/premium.svg';
import communityBasicArt from '../../../assets/advertising/community/basic.svg';
import communityFeaturedArt from '../../../assets/advertising/community/featured.svg';
import communityPremiumArt from '../../../assets/advertising/community/premium.svg';

export {
  AD_PACKAGE_TIER_THEMES,
  formatCompactVndPrice,
  formatPackageDisplayTitle,
  formatPackageDurationRange,
  resolveAdminPackageTheme,
  resolvePlacementSummary,
} from '../../../services/ad-package-card-helpers.js';

export const AD_PACKAGE_ILLUSTRATIONS = Object.freeze({
  PROPERTY: Object.freeze({
    basic: propertyBasicArt,
    featured: propertyFeaturedArt,
    premium: propertyPremiumArt,
  }),
  SERVICE_POST: Object.freeze({
    basic: serviceBasicArt,
    featured: serviceFeaturedArt,
    premium: servicePremiumArt,
  }),
  COMMUNITY_POST: Object.freeze({
    basic: communityBasicArt,
    featured: communityFeaturedArt,
    premium: communityPremiumArt,
  }),
});

/**
 * Trả về đường dẫn ảnh minh họa SVG khớp chính xác theo (targetType, tierKey).
 */
export function resolvePackageIllustration(targetType, tierKey) {
  const group = AD_PACKAGE_ILLUSTRATIONS[targetType] || AD_PACKAGE_ILLUSTRATIONS.PROPERTY;
  return group[tierKey] || group.basic;
}
