/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý thanh toán.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Được tham chiếu từ «BillingPeriodBanner.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentConnectionStatus».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PaymentConnectionStatus.jsx · F00303 · docs/modules/M02.md.
 */
import { Link } from 'react-router-dom';
import { billingSettingsPath } from '../../services/room-billing.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «configured && !syncError», «sepay», «syncError».
 * Nhận «{ billingConfig, propertyId, compact = false }» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «billingSettingsPath».
 * Trả về cây giao diện cho React render.
 */
export default function PaymentConnectionStatus({ billingConfig, propertyId, compact = false }) {
  const configured = Boolean(billingConfig?.bankConfigured);
  const sepay = billingConfig?.reconciliationProvider === 'SEPAY_PERSONAL';
  const syncError = sepay && billingConfig?.reconciliationStatus === 'ERROR';
  const tone = configured && !syncError ? 'success' : 'neutral';
  const label = sepay ? syncError ? 'SePay · Cần kiểm tra kết nối' : billingConfig.reconciliationStatus === 'CONNECTED' ? 'SePay · Tự động đối soát' : 'SePay · Chờ đồng bộ' : configured
    ? compact
      ? 'Đã thiết lập nhận tiền'
      : 'Chuyển khoản trực tiếp · Xác nhận thủ công'
    : 'Chưa thiết lập tài khoản nhận tiền';
  const title = sepay ? billingConfig.lastWebhookError || 'Dùng tài khoản SePay đã liên kết để nhận thanh toán và cập nhật công nợ qua webhook hoặc đọc giao dịch định kỳ.' : configured
    ? 'Nhà trọ đã có tài khoản nhận tiền hoặc ảnh mã QR. Người thuê chuyển trực tiếp cho chủ trọ và xác nhận thủ công trên NestHub.'
    : 'Chưa thiết lập tài khoản ngân hàng hoặc ảnh mã QR nhận tiền. Bấm để thiết lập thanh toán.';

  return (
    <Link
      /* «title» · Đích theo to. E01513 → H03189. */ to={sepay ? '/host/billing/settings#sepay-connection' : billingSettingsPath(propertyId)}
      className={`hb-conn-pill is-${tone}`}
      title={title}
    >
      <span className="hb-conn-dot" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
