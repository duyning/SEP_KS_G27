/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Màn hình hoặc route cho chủ trọ · hóa đơn và công nợ · cấu hình.
 * Phụ thuộc nội bộ gồm «SepaySettings.jsx», «host-management-saas.css».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostBillingSettingsPage».
 * HostBillingSettingsPage.jsx · F00479 · docs/modules/M02.md. Mở qua /host/billing/settings. ROOM_HOST, ADMIN.
 */
import SepaySettings from '../../components/SepaySettings.jsx';
import '../../styles/host-management-saas.css';

/* Trả về cây giao diện cho React render. */
export default function HostBillingSettingsPage() {
  return (
    <div className="hm-workspace">
      <SepaySettings />
    </div>
  );
}
