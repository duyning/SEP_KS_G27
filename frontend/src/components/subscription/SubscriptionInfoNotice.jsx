/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp thành phần giao diện xử lý gói sử dụng · thông báo.
 * Được tham chiếu từ «HostPlans.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «SubscriptionInfoNotice».
 * SubscriptionInfoNotice.jsx · F00404 · docs/modules/M10.md.
 */
import { Info } from 'lucide-react';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «checkoutEnabled».
 * Nhận «{ checkoutEnabled }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function SubscriptionInfoNotice({ checkoutEnabled }) {
  if (checkoutEnabled) return null;

  return (
    <div className="hs-info-notice" role="note">
      <Info size={18} className="hs-info-notice-icon" aria-hidden="true" />
      <p>
        Các gói được quản trị viên cấp sau khi trao đổi với chủ trọ. Không tự động phát sinh thanh toán khi chọn gói.
      </p>
    </div>
  );
}
