/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý quản trị · gói sử dụng.
 * Phụ thuộc nội bộ gồm «PlanFeatureList.jsx», «subscription-helpers.js».
 * Được tham chiếu từ «AdminHostPlansPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AdminPlanCatalogCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AdminPlanCatalogCard.jsx · F00273 · docs/modules/M07.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «free», «!plan.active», «plan.active».
 * Nhận «{ plan, onEdit, onToggle, busy }» từ bên gọi.
 * Điểm gọi chính gồm «isFreePlan», «extractPlanFeatures», «buildPlanQuotas», «plan.description.trim», «formatVndPrice», «formatPlanCycle».
 * Trả về cây giao diện cho React render.
 */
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
          /* khóa khi busy. E01215. Tra nơi truyền E02644. */ onClick={() => onEdit(plan)}
          disabled={busy}
        >
          <Pencil size={15} aria-hidden="true" />
          <span>{free ? 'Sửa mô tả và hạn mức' : 'Chỉnh sửa'}</span>
        </button>

        {!free && (
          <button
            type="button"
            className={`ahp-btn ${plan.active ? 'ahp-btn-ghost-danger' : 'ahp-btn-ghost-teal'}`}
            /* khóa khi busy · hiển thị phụ thuộc !free. E01216. Tra nơi truyền E02645. */ onClick={() => onToggle(plan)}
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
