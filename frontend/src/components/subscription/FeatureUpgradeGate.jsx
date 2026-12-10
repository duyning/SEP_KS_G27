import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Calculator,
  Crown,
  Droplets,
  FileSpreadsheet,
  FileText,
  Gauge,
  Headphones,
  History,
  Landmark,
  Lock,
  LockKeyhole,
  QrCode,
  ReceiptText,
  RefreshCw,
  Send,
  Settings,
  Wallet,
  Zap,
} from 'lucide-react';
import {
  buildUpgradePlanUrl,
  formatCurrentAccessBadge,
  HOST_SUPPORT_ROUTE,
} from './feature-gate-config.js';
import '../../styles/feature-upgrade-gate.css';

const ICON_MAP = {
  Calculator,
  Droplets,
  FileSpreadsheet,
  FileText,
  Gauge,
  History,
  Landmark,
  LockKeyhole,
  QrCode,
  ReceiptText,
  Send,
  Settings,
  Wallet,
  Zap,
};

function resolveIcon(name) {
  return ICON_MAP[name] || LockKeyhole;
}

function FeatureGateIllustration({ FeatureIcon }) {
  return (
    <div className="fg-illustration" aria-hidden="true">
      <svg
        className="fg-illustration-svg"
        viewBox="0 0 280 144"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        focusable="false"
      >
        {/* Soft concentric teal circles */}
        <circle cx="140" cy="72" r="64" fill="#E6F5F1" fillOpacity="0.72" />
        <circle cx="140" cy="72" r="46" fill="#D1EFE8" fillOpacity="0.72" />

        {/* Left mini dashboard card silhouette */}
        <rect x="26" y="34" width="66" height="50" rx="10" fill="#FFFFFF" stroke="#CBE7E1" strokeWidth="1.5" />
        <rect x="36" y="46" width="26" height="6" rx="3" fill="#B5E3D9" />
        <rect x="36" y="58" width="44" height="5" rx="2.5" fill="#E2E8F0" />
        <rect x="36" y="68" width="32" height="5" rx="2.5" fill="#E2E8F0" />

        {/* Right mini document card silhouette */}
        <rect x="188" y="60" width="66" height="50" rx="10" fill="#FFFFFF" stroke="#CBE7E1" strokeWidth="1.5" />
        <rect x="198" y="72" width="22" height="6" rx="3" fill="#0D9488" fillOpacity="0.28" />
        <rect x="198" y="84" width="44" height="5" rx="2.5" fill="#E2E8F0" />
        <rect x="198" y="94" width="34" height="5" rx="2.5" fill="#E2E8F0" />

        {/* Subtle geometric accent dots */}
        <circle cx="72" cy="108" r="4" fill="#0D9488" fillOpacity="0.22" />
        <circle cx="212" cy="36" r="5" fill="#0D9488" fillOpacity="0.2" />
        <circle cx="228" cy="46" r="2.5" fill="#0D9488" fillOpacity="0.35" />
      </svg>

      <div className="fg-illustration-core">
        <span className="fg-illustration-lock">
          <LockKeyhole size={28} strokeWidth={2.1} />
        </span>
        <span className="fg-illustration-feature-chip">
          <FeatureIcon size={16} strokeWidth={2.2} />
        </span>
      </div>
    </div>
  );
}

export function FeatureGateSkeleton() {
  return (
    <div className="fg-shell" role="status" aria-label="Đang kiểm tra quyền gói sử dụng">
      <div className="fg-card fg-skeleton-card">
        <div className="fg-sk-circle" />
        <div className="fg-sk-line fg-sk-w-140 fg-sk-h-24" />
        <div className="fg-sk-line fg-sk-w-320 fg-sk-h-30" />
        <div className="fg-sk-line fg-sk-w-440 fg-sk-h-16" />
        <div className="fg-sk-grid">
          {[0, 1, 2].map(index => (
            <div className="fg-sk-benefit" key={index}>
              <div className="fg-sk-box" />
              <div className="fg-sk-line fg-sk-w-70 fg-sk-h-16" />
              <div className="fg-sk-line fg-sk-w-95 fg-sk-h-13" />
            </div>
          ))}
        </div>
        <div className="fg-sk-cta" />
      </div>
    </div>
  );
}

export function FeatureGateError({ error, onRetry }) {
  return (
    <div className="fg-shell">
      <section className="fg-card fg-error-card" role="alert" aria-labelledby="fg-error-heading">
        <span className="fg-error-icon" aria-hidden="true">
          <AlertCircle size={26} />
        </span>
        <h2 id="fg-error-heading" className="fg-error-title">
          Không thể xác minh quyền gói sử dụng
        </h2>
        <p className="fg-error-message">
          {error || 'Máy chủ chưa phản hồi thông tin gói dịch vụ. Vui lòng thử lại để tiếp tục truy cập.'}
        </p>
        {onRetry && (
          <button type="button" className="fg-btn fg-btn-secondary" onClick={onRetry}>
            <RefreshCw size={15} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        )}
      </section>
    </div>
  );
}

export default function FeatureUpgradeGate({
  featureKey,
  screenKey,
  title,
  description,
  iconName,
  benefits = [],
  currentAccess = null,
  upgradeTo = null,
  supportTo = HOST_SUPPORT_ROUTE,
}) {
  const FeatureIcon = resolveIcon(iconName);
  const planBadge = formatCurrentAccessBadge(currentAccess);
  const resolvedUpgradeTo = upgradeTo || buildUpgradePlanUrl(featureKey, screenKey);

  return (
    <div className="fg-shell fg-shell--locked">
      <section className="fg-card" aria-labelledby="fg-gate-title">
        {/* Section A — Feature Illustration */}
        <FeatureGateIllustration FeatureIcon={FeatureIcon} />

        {/* Section B — Feature Badge */}
        <div className="fg-hero">
          <span className="fg-badge">
            <Lock size={13} aria-hidden="true" />
            <span>Tính năng nâng cao</span>
          </span>

          {/* Section C — Feature Title */}
          <h2 id="fg-gate-title" className="fg-title">
            {title}
          </h2>

          {/* Section D — Feature Description & Current Plan Indicator */}
          <p className="fg-description">{description}</p>

          <div className="fg-plan-context">
            <span className="fg-plan-notice">
              Gói sử dụng hiện tại của bạn chưa bao gồm tính năng này.
            </span>
            {planBadge && (
              <span
                className={`fg-current-plan-pill ${planBadge.expired ? 'is-expired' : ''} is-${planBadge.kind.toLowerCase()}`}
              >
                <span className="fg-current-plan-prefix">{planBadge.prefix}:</span>
                <strong>{planBadge.name}</strong>
                {planBadge.suffix && <span className="fg-current-plan-suffix">· {planBadge.suffix}</span>}
              </span>
            )}
          </div>
        </div>

        {/* Section E — Feature Benefits */}
        {benefits.length > 0 && (
          <div className="fg-benefits-section" aria-labelledby="fg-benefits-heading">
            <h3 id="fg-benefits-heading" className="fg-benefits-heading">
              Bạn có thể làm gì với tính năng này?
            </h3>
            <div className="fg-benefits-grid">
              {benefits.map(benefit => {
                const BenefitIcon = resolveIcon(benefit.iconName);
                return (
                  <article className="fg-benefit-card" key={benefit.title}>
                    <span className="fg-benefit-icon" aria-hidden="true">
                      <BenefitIcon size={18} strokeWidth={2.1} />
                    </span>
                    <div className="fg-benefit-copy">
                      <h4>{benefit.title}</h4>
                      <p>{benefit.description}</p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Section F — Upgrade CTA */}
        <div className="fg-cta-box" aria-labelledby="fg-cta-heading">
          <div className="fg-cta-content">
            <span className="fg-cta-icon" aria-hidden="true">
              <Crown size={20} />
            </span>
            <div className="fg-cta-copy">
              <h3 id="fg-cta-heading">Nâng cấp trải nghiệm quản lý</h3>
              <p>Khám phá các gói dịch vụ và mở khóa tiện ích phù hợp với nhà trọ của bạn.</p>
            </div>
          </div>

          <Link to={resolvedUpgradeTo} className="fg-btn fg-btn-primary">
            <span>Xem gói và nâng cấp</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {/* Section G — Support */}
        {supportTo && (
          <div className="fg-support-row">
            <Headphones size={15} aria-hidden="true" />
            <span>Cần hỗ trợ?</span>
            <Link to={supportTo} className="fg-support-link">
              Liên hệ NestHub
            </Link>
          </div>
        )}
      </section>
    </div>
  );
}
