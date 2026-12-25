/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý «UpgradeConsultationCard».
 * Phụ thuộc nội bộ gồm «subscription-helpers.js».
 * Được tham chiếu từ «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UpgradeConsultationCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UpgradeConsultationCard.jsx · F00407 · docs/modules/M07.md.
 */
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  FileSpreadsheet,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  Wallet,
  Zap,
} from 'lucide-react';
import { SUBSCRIPTION_FEATURE_META } from './subscription-helpers.js';

const FEATURE_ICONS = {
  SHEET_SYNC: FileSpreadsheet,
  UTILITY_BILLING: Zap,
  E_INVOICE: ReceiptText,
  ROOM_DEPOSIT: Wallet,
};

/*
 * Điểm gọi chính gồm «map», «activeFeatures.includes».
 * Nhận «{ activeFeatures = [] }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function UpgradeConsultationCard({ activeFeatures = [] }) {
  return (
    <aside className="hs-consult-card" aria-labelledby="hs-consult-title">
      <div className="hs-consult-top">
        <div className="hs-consult-icon" aria-hidden="true">
          <Sparkles size={20} />
        </div>
        <span className="hs-badge hs-badge--consult">Tư vấn tiện ích nâng cao</span>
      </div>

      <div className="hs-consult-copy">
        <h2 id="hs-consult-title" className="hs-consult-title">Mở rộng tiện ích</h2>
        <p className="hs-consult-desc">
          Khi quy mô nhà trọ tăng lên, các tiện ích vận hành nâng cao giúp bạn tự động hóa ghi điện nước, lập hóa đơn và đồng bộ dữ liệu nhanh chóng hơn.
        </p>
      </div>

      <ul className="hs-consult-list" aria-label="Các tiện ích nâng cao trong hệ thống">
        {Object.entries(SUBSCRIPTION_FEATURE_META).map(([key, meta]) => {
          const Icon = FEATURE_ICONS[key] || Sparkles;
          const enabledNow = activeFeatures.includes(key);
          return (
            <li className="hs-consult-item" key={key}>
              <span className="hs-consult-item-icon" aria-hidden="true">
                <Icon size={16} />
              </span>
              <div className="hs-consult-item-body">
                <div className="hs-consult-item-head">
                  <strong>{meta.label}</strong>
                  {enabledNow && (
                    <span className="hs-inline-active-tag">
                      <CheckCircle2 size={12} aria-hidden="true" />
                      <span>Đang mở</span>
                    </span>
                  )}
                </div>
                <p>{meta.benefit}</p>
              </div>
            </li>
          );
        })}
      </ul>

      <p className="hs-consult-note">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>
          Phạm vi tiện ích và hạn mức được tư vấn và kích hoạt trực tiếp theo nhu cầu thực tế của chủ trọ.
        </span>
      </p>

      <div className="hs-consult-footer">
        <Link /* Đích «/host/support». E02192. */ to="/host/support" className="hs-btn hs-btn-primary hs-btn-full">
          <span>Liên hệ nâng cấp</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </div>
    </aside>
  );
}
