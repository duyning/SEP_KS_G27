/*
 * Module Quảng cáo và Đẩy nổi bật · Web React (Admin Portal).
 * Thẻ hiển thị từng gói quảng cáo theo bố cục 3 phần:
 *   1. Header có gradient pastel theo cấp gói, icon + tên gói + đơn giá/ngày bên trái và ảnh minh họa SVG bên phải.
 *   2. Body nền trắng gồm 3 dòng thông tin chuẩn: Độ ưu tiên, Thời hạn và Vị trí hiển thị.
 *   3. Footer cố định ở đáy gồm công tắc Toggle Switch bật/tắt trạng thái và nút Chỉnh sửa.
 */
import {
  CalendarDays,
  Crown,
  Layers,
  MapPin,
  Megaphone,
  Pencil,
  Star,
} from 'lucide-react';
import { isPerDayPackage } from '../../../services/ad-pricing.js';
import {
  formatCompactVndPrice,
  formatPackageDisplayTitle,
  formatPackageDurationRange,
  resolveAdminPackageTheme,
  resolvePackageIllustration,
  resolvePlacementSummary,
} from './ad-package-card-config.js';

const TIER_ICONS = {
  Megaphone,
  Star,
  Crown,
};

export default function AdvertisingPackageCard({
  pkg,
  placements,
  isBusy = false,
  onToggleActive,
  onEdit,
}) {
  const theme = resolveAdminPackageTheme(pkg);
  const TierIcon = TIER_ICONS[theme.iconKey] || Megaphone;
  const illustrationUrl = resolvePackageIllustration(pkg?.targetType, theme.tierKey);
  const displayTitle = formatPackageDisplayTitle(pkg);
  const perDay = isPerDayPackage(pkg);
  const durationLabel = formatPackageDurationRange(pkg);
  const placementLabel = resolvePlacementSummary(pkg, placements);
  const isActive = Boolean(pkg?.active);
  const priorityValue = Number.isFinite(Number(pkg?.priorityWeight))
    ? Number(pkg.priorityWeight)
    : 0;

  return (
    <article
      className={`nh-adpkg-card ${theme.cardModifier}${isActive ? '' : ' is-disabled'}`}
      style={{ '--adpkg-card-border': theme.borderColor }}
    >
      {/* Phần A: Header có gradient màu cấp độ & minh họa vector bên phải */}
      <div
        className="nh-adpkg-card-head"
        style={{ background: theme.headerGradient }}
      >
        <div className="nh-adpkg-card-head-copy">
          <div className="nh-adpkg-card-title-row">
            <span
              className="nh-adpkg-tier-icon"
              style={{ color: theme.iconColor }}
              aria-hidden="true"
            >
              <TierIcon size={23} strokeWidth={2} />
            </span>
            <h3 className="nh-adpkg-card-title" title={pkg?.name || displayTitle}>
              {displayTitle}
            </h3>
          </div>

          <div className="nh-adpkg-card-price-row">
            <span className="nh-adpkg-card-price">
              {formatCompactVndPrice(pkg?.price)}
            </span>
            {perDay && <span className="nh-adpkg-card-unit">/ ngày</span>}
          </div>
        </div>

        <div className="nh-adpkg-card-art-wrap" aria-hidden="true">
          <img
            src={illustrationUrl}
            alt=""
            className="nh-adpkg-card-art"
            loading="eager"
            decoding="async"
          />
        </div>
      </div>

      {/* Phần B: Nội dung 3 dòng thông tin (Độ ưu tiên, Thời hạn, Vị trí hiển thị) */}
      <div className="nh-adpkg-card-body">
        <div className="nh-adpkg-info-row">
          <span className="nh-adpkg-info-label">
            <Layers size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Độ ưu tiên</span>
          </span>
          <span
            className="nh-adpkg-prio-badge"
            style={{
              backgroundColor: theme.badgeBg,
              color: theme.badgeColor,
            }}
          >
            {priorityValue}
          </span>
        </div>

        <div className="nh-adpkg-info-row">
          <span className="nh-adpkg-info-label">
            <CalendarDays size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Thời hạn</span>
          </span>
          <span className="nh-adpkg-info-value">{durationLabel}</span>
        </div>

        <div className="nh-adpkg-info-row is-placement-row">
          <span className="nh-adpkg-info-label">
            <MapPin size={18} strokeWidth={1.75} aria-hidden="true" />
            <span>Vị trí hiển thị</span>
          </span>
          <span className="nh-adpkg-info-value is-placement">{placementLabel}</span>
        </div>
      </div>

      {/* Phần C: Footer cố định đáy với công tắc trạng thái & nút Chỉnh sửa */}
      <footer className="nh-adpkg-card-foot">
        <div className="nh-adpkg-toggle-group">
          <button
            type="button"
            role="switch"
            aria-checked={isActive}
            aria-label={`${isActive ? 'Tắt' : 'Bật'} gói ${pkg?.name || displayTitle}`}
            disabled={isBusy}
            className={`nh-adpkg-switch${isActive ? ' is-on' : ''}`}
            onClick={() => onToggleActive(pkg)}
          >
            <span className="nh-adpkg-switch-thumb" />
          </button>
          <span className={`nh-adpkg-toggle-text${isActive ? ' is-on' : ''}`}>
            {isBusy ? 'Đang lưu...' : isActive ? 'Đang bật' : 'Đang tắt'}
          </span>
        </div>

        <button
          type="button"
          className="nh-adpkg-edit-btn"
          onClick={() => onEdit(pkg)}
        >
          <Pencil size={15} strokeWidth={1.9} aria-hidden="true" />
          <span>Chỉnh sửa</span>
        </button>
      </footer>
    </article>
  );
}
