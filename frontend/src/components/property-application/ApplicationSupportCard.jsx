/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý hỗ trợ.
 * Phụ thuộc nội bộ gồm «brand.js».
 * Được tham chiếu từ «PropertyApplicationStatusPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ApplicationSupportCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ApplicationSupportCard.jsx · F00373 · docs/modules/M13.md.
 */
import { Link } from 'react-router-dom';
import { Headphones } from 'lucide-react';
import { BRAND } from '../../config/brand.js';

/* Trả về cây giao diện cho React render. */
export default function ApplicationSupportCard() {
  return (
    <section className="pas-card pas-support-card" aria-labelledby="pas-support-title">
      <div className="pas-support-head">
        <span className="pas-support-icon" aria-hidden="true">
          <Headphones size={19} />
        </span>
        <div>
          <h3 id="pas-support-title">Cần hỗ trợ?</h3>
          <p>
            Nếu bạn có thắc mắc hoặc cần trợ giúp trong quá trình thẩm định, hãy liên hệ với đội ngũ {BRAND.name}.
          </p>
        </div>
      </div>

      <Link className="pas-btn pas-btn-primary pas-support-cta" /* Đích «/host/support». E01955. */ to="/host/support">
        <Headphones size={15} aria-hidden="true" />
        <span>Liên hệ hỗ trợ</span>
      </Link>
    </section>
  );
}
