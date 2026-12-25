/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Phụ thuộc nội bộ gồm «PlanFeatureList.jsx», «subscription-helpers.js».
 * Được tham chiếu từ «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SubscriptionPlanCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * SubscriptionPlanCard.jsx · F00405 · docs/modules/M07.md.
 */
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  Crown,
  DoorOpen,
  Headphones,
  Image as ImageIcon,
  Layers,
  Lock,
  Sparkles,
} from 'lucide-react';
import PlanFeatureList from './PlanFeatureList.jsx';
import {
  buildPlanQuotas,
  extractPlanFeatures,
  formatPlanCycle,
  formatVndPrice,
  isFreePlan,
} from './subscription-helpers.js';

const QUOTA_ICONS = {
  maxProperties: Building2,
  maxRooms: DoorOpen,
  maxImages: ImageIcon,
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «current», «free», «!plan.active».
 * Nhận «{ plan, current, onBuy, loadingPlanId, hasPendingOrder = false, highlightedFeatureLabel = null, }» từ bên gọi.
 * Điểm gọi chính gồm «isFreePlan», «extractPlanFeatures», «buildPlanQuotas», «plan.description.trim», «formatVndPrice», «formatPlanCycle».
 * Trả về cây giao diện cho React render.
 */
export default function SubscriptionPlanCard({
  plan,
  current,
  onBuy,
  loadingPlanId,
  hasPendingOrder = false,
  highlightedFeatureLabel = null,
}) {
  const free = isFreePlan(plan);
  const features = extractPlanFeatures(plan);
  const quotas = buildPlanQuotas(plan);
  const isUpgradeCta = !current && !free;

  return (
    <article
      className={`hs-plan-card ${current ? 'is-current' : ''} ${free ? 'is-free' : 'is-paid'} ${!plan.active ? 'is-inactive' : ''} ${highlightedFeatureLabel ? 'is-recommended-unlock' : ''}`}
    >
      <div className="hs-plan-card-header">
        <div className={`hs-plan-icon ${free ? 'is-free' : 'is-paid'}`} aria-hidden="true">
          {free ? <Layers size={20} /> : <Crown size={20} />}
        </div>

        <div className="hs-plan-badges">
          {free ? (
            <span className="hs-badge hs-badge--locked">
              <Lock size={12} aria-hidden="true" />
              <span>Mặc định · Khóa</span>
            </span>
          ) : (
            <span className={`hs-badge ${plan.active ? 'hs-badge--available' : 'hs-badge--inactive'}`}>
              <span>{plan.active ? 'Đang cung cấp' : 'Ngừng cung cấp'}</span>
            </span>
          )}

          {current && (
            <span className="hs-badge hs-badge--current">
              <CheckCircle2 size={12} aria-hidden="true" />
              <span>Đang sử dụng</span>
            </span>
          )}

          {highlightedFeatureLabel && (
            <span className="hs-badge hs-badge--recommended">
              <Sparkles size={12} aria-hidden="true" />
              <span>Hỗ trợ {highlightedFeatureLabel}</span>
            </span>
          )}
        </div>
      </div>

      <div className="hs-plan-title-group">
        <h2 className="hs-plan-name">{plan.name}</h2>
        <p className="hs-plan-desc">
          {plan.description?.trim() || 'Quản lý nhà trọ với các tính năng phù hợp nhu cầu vận hành.'}
        </p>
      </div>

      <div className="hs-plan-price-block">
        <div className="hs-plan-price">
          <strong>{formatVndPrice(plan.price)}</strong>
          <span className="hs-plan-currency">đ</span>
        </div>
        <span className="hs-plan-cycle">{formatPlanCycle(plan)}</span>
      </div>

      <div className="hs-plan-quotas" aria-label="Hạn mức sử dụng của gói">
        {quotas.map(item => {
          const Icon = QUOTA_ICONS[item.key] || Layers;
          return (
            <div className="hs-quota-item" key={item.key}>
              <div className="hs-quota-label">
                <Icon size={14} aria-hidden="true" />
                <span>{item.label}</span>
              </div>
              <strong className={item.unlimited ? 'is-unlimited' : undefined}>
                {item.value}
              </strong>
            </div>
          );
        })}
      </div>

      <div className="hs-plan-features-wrap">
        <span className="hs-section-mini-label">{current && !free ? 'Tính năng khi mua kỳ mới' : 'Tính năng bao gồm'}</span>
        <PlanFeatureList enabledFeatures={features} />
      </div>

      <div className="hs-plan-footer">
        {onBuy && plan.active && !free ? (
          <button
            type="button"
            className="hs-btn hs-btn-full hs-btn-primary"
            disabled={loadingPlanId != null}
            /* khóa khi loadingPlanId != null · hiển thị phụ thuộc nhánh của onBuy && plan.active && !free. E02190. Tra nơi truyền E00378. */ onClick={() => onBuy(plan)}
          >
            <span>
              {loadingPlanId === plan.id
                ? 'Đang tạo đơn…'
                : hasPendingOrder
                ? 'Tiếp tục thanh toán'
                : current
                ? 'Mua thêm một kỳ'
                : 'Mua gói'}
            </span>
            <ArrowRight size={16} aria-hidden="true" />
          </button>
        ) : (
          <Link
            /* Đích «/host/support» · hiển thị phụ thuộc nhánh của onBuy && plan.active && !free. E02191. */ to="/host/support"
            className={`hs-btn hs-btn-full ${isUpgradeCta ? 'hs-btn-primary' : 'hs-btn-secondary'}`}
          >
            {isUpgradeCta ? (
              <>
                <span>Liên hệ nâng cấp</span>
                <ArrowRight size={16} aria-hidden="true" />
              </>
            ) : (
              <>
                <Headphones size={16} aria-hidden="true" />
                <span>Liên hệ hỗ trợ</span>
              </>
            )}
          </Link>
        )}
      </div>
    </article>
  );
}
