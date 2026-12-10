import {
  Building2,
  Crown,
  DoorOpen,
  Image as ImageIcon,
  Layers,
  Lock,
  Pencil,
  Power,
  RotateCcw,
} from 'lucide-react';
import PlanFeatureList from '../subscription/PlanFeatureList.jsx';
import {
  buildPlanQuotas,
  extractPlanFeatures,
  formatPlanCycle,
  formatVndPrice,
  isFreePlan,
} from '../subscription/subscription-helpers.js';

const QUOTA_ICONS = {
  maxProperties: Building2,
  maxRooms: DoorOpen,
  maxImages: ImageIcon,
};

export default function AdminPlanCatalogCard({ plan, onEdit, onToggle, busy }) {
  const free = isFreePlan(plan);
  const features = extractPlanFeatures(plan);
  const quotas = buildPlanQuotas(plan);

  return (
    <article
      className={`ahp-plan-card ${free ? 'is-free' : 'is-paid'} ${!plan.active ? 'is-inactive' : ''}`}
    >
      <div className="ahp-plan-top">
        <div className={`ahp-plan-icon ${free ? 'is-free' : 'is-paid'}`} aria-hidden="true">
          {free ? <Layers size={20} /> : <Crown size={20} />}
        </div>

        <div className="ahp-plan-badges">
          {free ? (
            <>
              <span className="ahp-badge ahp-badge--teal">Mặc định</span>
              <span className="ahp-badge ahp-badge--neutral">
                <Lock size={12} aria-hidden="true" />
                <span>Khóa</span>
              </span>
            </>
          ) : (
            <span className={`ahp-badge ${plan.active ? 'ahp-badge--teal' : 'ahp-badge--warning'}`}>
              {plan.active ? 'Đang cung cấp' : 'Ngừng cung cấp'}
            </span>
          )}
        </div>
      </div>

      <div className="ahp-plan-head">
        <h3 className="ahp-plan-name">{plan.name}</h3>
        <p className="ahp-plan-desc">
          {plan.description?.trim() || 'Quản lý nhà trọ với các tính năng phù hợp nhu cầu.'}
        </p>
      </div>

      <div className="ahp-plan-price-row">
        <div className="ahp-plan-price">
          <strong>{formatVndPrice(plan.price)}</strong>
          <span>đ</span>
        </div>
        <span className="ahp-plan-cycle">{formatPlanCycle(plan)}</span>
      </div>

      <div className="ahp-quotas-grid" aria-label="Hạn mức sử dụng của gói">
        {quotas.map(item => {
          const Icon = QUOTA_ICONS[item.key] || Layers;
          return (
            <div className="ahp-quota-box" key={item.key}>
              <span className="ahp-quota-label">
                <Icon size={13} aria-hidden="true" />
                <span>{item.key === 'maxProperties' ? 'Nhà trọ / hồ sơ' : item.label}</span>
              </span>
              <strong className={item.unlimited ? 'is-unlimited' : undefined}>
                {item.value}
              </strong>
            </div>
          );
        })}
      </div>

      <div className="ahp-plan-features">
        <span className="ahp-mini-label">Tính năng bao gồm</span>
        <PlanFeatureList enabledFeatures={features} />
      </div>

      <div className="ahp-plan-actions">
        <button
          type="button"
          className="ahp-btn ahp-btn-secondary ahp-btn-grow"
          onClick={() => onEdit(plan)}
          disabled={busy}
        >
          <Pencil size={15} aria-hidden="true" />
          <span>{free ? 'Sửa mô tả và hạn mức' : 'Chỉnh sửa'}</span>
        </button>

        {!free && (
          <button
            type="button"
            className={`ahp-btn ${plan.active ? 'ahp-btn-ghost-danger' : 'ahp-btn-ghost-teal'}`}
            onClick={() => onToggle(plan)}
            disabled={busy}
          >
            {plan.active ? (
              <>
                <Power size={15} aria-hidden="true" />
                <span>Ngừng cung cấp</span>
              </>
            ) : (
              <>
                <RotateCcw size={15} aria-hidden="true" />
                <span>Mở lại</span>
              </>
            )}
          </button>
        )}
      </div>
    </article>
  );
}
