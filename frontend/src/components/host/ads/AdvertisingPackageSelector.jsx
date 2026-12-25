/*
 * Module Quảng cáo Nhà trọ · Bộ chọn 3 gói quảng cáo dạng card ngang (Cơ bản / Nổi bật / Cao cấp)
 * kèm hình minh họa ngôi nhà dạng line-art tinh tế và 1 dòng tóm tắt quyền lợi động bên dưới.
 */
import { useState } from 'react';
import { Check, CircleCheck, Crown, Megaphone, Star } from 'lucide-react';
import { isPerDayPackage } from '../../../services/ad-pricing.js';
import { formatCompactVndPrice } from '../../../services/ad-package-card-helpers.js';
import { resolvePropertyPackageCardMeta } from './property-ad-checkout-helpers.js';

function TierIcon({ name, size = 18 }) {
  if (name === 'Crown') return <Crown size={size} strokeWidth={2.1} aria-hidden="true" />;
  if (name === 'Star') return <Star size={size} strokeWidth={2.1} aria-hidden="true" />;
  return <Megaphone size={size} strokeWidth={2.1} aria-hidden="true" />;
}

/** Minh họa ngôi nhà line-art tinh tế ở góc dưới phải từng card gói (không che chữ). */
function TierHouseLineArt({ tierKey }) {
  if (tierKey === 'premium') {
    return (
      <svg className="pad-pkg-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
        <path d="M8 58H80" stroke="#D97706" strokeOpacity="0.4" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="20" y="34" width="24" height="24" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.3" />
        <rect x="25" y="40" width="5" height="6" rx="1" stroke="#D97706" strokeOpacity="0.5" strokeWidth="1.1" />
        <rect x="34" y="40" width="5" height="6" rx="1" stroke="#D97706" strokeOpacity="0.5" strokeWidth="1.1" />
        <rect x="44" y="14" width="28" height="44" rx="1.5" fill="#FEF3C7" stroke="#D97706" strokeOpacity="0.6" strokeWidth="1.35" />
        <rect x="50" y="21" width="6" height="6" rx="1" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.1" />
        <rect x="60" y="21" width="6" height="6" rx="1" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.1" />
        <rect x="50" y="32" width="6" height="6" rx="1" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.1" />
        <rect x="60" y="32" width="6" height="6" rx="1" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.1" />
        <rect x="54" y="45" width="8" height="13" rx="1" stroke="#D97706" strokeOpacity="0.55" strokeWidth="1.2" />
      </svg>
    );
  }
  if (tierKey === 'featured') {
    return (
      <svg className="pad-pkg-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
        <path d="M8 58H80" stroke="#9333EA" strokeOpacity="0.38" strokeWidth="1.4" strokeLinecap="round" />
        <rect x="28" y="28" width="20" height="30" rx="1.5" fill="#F3E8FF" stroke="#9333EA" strokeOpacity="0.5" strokeWidth="1.3" />
        <rect x="48" y="16" width="24" height="42" rx="1.5" fill="#F3E8FF" stroke="#9333EA" strokeOpacity="0.55" strokeWidth="1.35" />
        <rect x="33" y="35" width="5" height="6" rx="1" stroke="#9333EA" strokeOpacity="0.45" strokeWidth="1.1" />
        <rect x="53" y="23" width="5" height="6" rx="1" stroke="#9333EA" strokeOpacity="0.5" strokeWidth="1.1" />
        <rect x="62" y="23" width="5" height="6" rx="1" stroke="#9333EA" strokeOpacity="0.5" strokeWidth="1.1" />
        <rect x="53" y="35" width="5" height="6" rx="1" stroke="#9333EA" strokeOpacity="0.5" strokeWidth="1.1" />
        <rect x="62" y="35" width="5" height="6" rx="1" stroke="#9333EA" strokeOpacity="0.5" strokeWidth="1.1" />
        <circle cx="18" cy="46" r="7" fill="#EDE9FE" stroke="#9333EA" strokeOpacity="0.45" strokeWidth="1.2" />
        <path d="M18 53V58" stroke="#9333EA" strokeOpacity="0.45" strokeWidth="1.3" />
      </svg>
    );
  }
  return (
    <svg className="pad-pkg-art" viewBox="0 0 88 64" fill="none" aria-hidden="true">
      <path d="M8 58H80" stroke="#0D9488" strokeOpacity="0.38" strokeWidth="1.4" strokeLinecap="round" />
      <polygon points="34,26 56,16 74,26 74,58 34,58" fill="#CCFBF1" fillOpacity="0.5" stroke="#0D9488" strokeOpacity="0.55" strokeWidth="1.35" strokeLinejoin="round" />
      <rect x="42" y="32" width="8" height="8" rx="1" stroke="#0D9488" strokeOpacity="0.55" strokeWidth="1.15" />
      <rect x="56" y="32" width="8" height="8" rx="1" stroke="#0D9488" strokeOpacity="0.55" strokeWidth="1.15" />
      <rect x="50" y="45" width="9" height="13" rx="1" stroke="#0D9488" strokeOpacity="0.55" strokeWidth="1.2" />
      <circle cx="22" cy="45" r="7.5" fill="#CCFBF1" fillOpacity="0.7" stroke="#0D9488" strokeOpacity="0.48" strokeWidth="1.2" />
      <path d="M22 52.5V58" stroke="#0D9488" strokeOpacity="0.5" strokeWidth="1.3" />
    </svg>
  );
}

export default function AdvertisingPackageSelector({
  packages,
  selectedPackageId,
  disabled = false,
  onSelect,
}) {
  const [showBenefitsPopover, setShowBenefitsPopover] = useState(false);

  const selectedPkg = packages.find(p => p.packageId === selectedPackageId) || packages[0] || null;
  const selectedMeta = selectedPkg ? resolvePropertyPackageCardMeta(selectedPkg) : null;
  const extraBenefits = Array.isArray(selectedPkg?.benefits) ? selectedPkg.benefits : [];

  return (
    <section className="pad-section" aria-label="Chọn gói quảng cáo">
      <h3 className="pad-section-title">Gói quảng cáo</h3>

      <div className="pad-pkg-grid" role="radiogroup" aria-label="Danh sách gói quảng cáo nhà trọ">
        {packages.map(pkg => {
          const meta = resolvePropertyPackageCardMeta(pkg);
          const selected = pkg.packageId === selectedPackageId;
          const perDay = isPerDayPackage(pkg);

          return (
            <button
              key={pkg.packageId}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={disabled}
              className={`pad-pkg-card ${meta.cardClass}${selected ? ' is-selected' : ''}`}
              onClick={() => {
                setShowBenefitsPopover(false);
                onSelect(pkg);
              }}
            >
              <div className="pad-pkg-card-top">
                <span className="pad-pkg-card-name-group">
                  <span className="pad-pkg-tier-icon" style={{ color: meta.accent }}>
                    <TierIcon name={meta.iconName} size={18} />
                  </span>
                  <strong className="pad-pkg-card-name">{meta.displayTitle}</strong>
                </span>

                <span className="pad-pkg-radio" aria-hidden="true">
                  {selected ? (
                    <CircleCheck size={20} fill={meta.accent} color="#FFFFFF" strokeWidth={2} />
                  ) : (
                    <span className="pad-pkg-radio-empty" />
                  )}
                </span>
              </div>

              <div className="pad-pkg-price-row">
                <strong className="pad-pkg-price">{formatCompactVndPrice(pkg.price)}</strong>
                {perDay && <span className="pad-pkg-unit">/ ngày</span>}
              </div>

              <span className="pad-pkg-tagline">{meta.tagline}</span>

              <TierHouseLineArt tierKey={meta.tierKey} />
            </button>
          );
        })}
      </div>

      {/* Một dòng tóm tắt quyền lợi động gọn gàng ngay bên dưới 3 thẻ gói */}
      {selectedMeta && (
        <div className="pad-benefit-bar">
          <span className="pad-benefit-line" style={{ color: selectedMeta.accent }}>
            <TierIcon name={selectedMeta.iconName} size={16} />
            <span>{selectedMeta.benefitLine}</span>
          </span>

          {extraBenefits.length > 0 && (
            <div className="pad-benefit-pop-wrap">
              <button
                type="button"
                className="pad-benefit-more-btn"
                aria-expanded={showBenefitsPopover}
                onClick={() => setShowBenefitsPopover(prev => !prev)}
              >
                {showBenefitsPopover ? 'Ẩn quyền lợi' : 'Xem quyền lợi'}
              </button>
              {showBenefitsPopover && (
                <div className="pad-benefit-popover" role="region" aria-label="Chi tiết quyền lợi gói">
                  <ul>
                    {extraBenefits.map((line, i) => (
                      <li key={i}>
                        <Check size={14} aria-hidden="true" />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
