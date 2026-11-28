import { Link } from 'react-router-dom';
import { billingSettingsPath } from '../../services/room-billing.js';

export default function PaymentConnectionStatus({ billingConfig, propertyId, compact = false }) {
  const configured = Boolean(billingConfig?.bankConfigured);
  const tone = configured ? 'success' : 'neutral';
  const label = configured
    ? compact
      ? 'Đã thiết lập nhận tiền'
      : 'Chuyển khoản trực tiếp · Xác nhận thủ công'
    : 'Chưa thiết lập tài khoản nhận tiền';
  const title = configured
    ? 'Nhà trọ đã có tài khoản nhận tiền hoặc ảnh mã QR. Người thuê chuyển trực tiếp cho chủ trọ và xác nhận thủ công trên NestHub.'
    : 'Chưa thiết lập tài khoản ngân hàng hoặc ảnh mã QR nhận tiền. Bấm để thiết lập thanh toán.';

  return (
    <Link
      to={billingSettingsPath(propertyId)}
      className={`hb-conn-pill is-${tone}`}
      title={title}
    >
      <span className="hb-conn-dot" aria-hidden="true" />
      <span>{label}</span>
    </Link>
  );
}
