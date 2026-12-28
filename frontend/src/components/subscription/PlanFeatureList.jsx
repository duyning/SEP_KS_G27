/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng.
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «AdminPlanCatalogCard.jsx», «SubscriptionPlanCard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PlanFeatureList».
 * PlanFeatureList.jsx · F00402 · docs/modules/M07.md.
 */
import { Check, Minus } from 'lucide-react';
import {
  CORE_INCLUDED_FEATURE,
  SUBSCRIPTION_FEATURE_META,
} from './subscription-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «included».
 * Nhận «{ enabledFeatures = [] }» từ bên gọi.
 * Điểm gọi chính gồm «map», «enabledFeatures.includes».
 * Trả về cây giao diện cho React render.
 */
export default function PlanFeatureList({ enabledFeatures = [] }) {
  return (
    <ul className="hs-feature-list" aria-label="Danh sách tính năng của gói">
      <li className="hs-feature-item is-included">
        <span className="hs-feature-icon is-included" aria-hidden="true">
          <Check size={14} strokeWidth={2.5} />
        </span>
        <span className="hs-feature-text">{CORE_INCLUDED_FEATURE}</span>
        <span className="hs-feature-status-label">Có hỗ trợ</span>
      </li>

      {Object.entries(SUBSCRIPTION_FEATURE_META).map(([key, meta]) => {
        const included = enabledFeatures.includes(key);
        return (
          <li
            key={key}
            className={`hs-feature-item ${included ? 'is-included' : 'is-excluded'}`}
          >
            <span
              className={`hs-feature-icon ${included ? 'is-included' : 'is-excluded'}`}
              aria-hidden="true"
            >
              {included ? <Check size={14} strokeWidth={2.5} /> : <Minus size={14} strokeWidth={2.2} />}
            </span>
            <span className="hs-feature-text">{meta.label}</span>
            <span className="hs-feature-status-label">
              {included ? 'Có hỗ trợ' : 'Chưa gồm'}
            </span>
          </li>
        );
      })}
    </ul>
  );
}
