/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Màn hình hoặc route cho chủ trọ · hóa đơn · tài khoản.
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostInvoiceAccountsPage».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * Navigate dùng replace để địa chỉ cũ không tạo thêm một bước khi quay lại. Tham số có sẵn được giữ và đích cuộn là khu vực nhận tiền. HostInvoiceAccountsPage.jsx · F00481 · docs/modules/M02.md. */
import { Navigate, useLocation } from 'react-router-dom';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!params.has('section')», «query».
 * Điểm gọi chính gồm «useLocation», «params.has», «params.set», «params.toString».
 * Trả về cây giao diện cho React render.
 */
/**
 * Legacy route `/host/billing/accounts` has been merged into `/host/billing/settings`.
 * Redirects cleanly while preserving query parameters (e.g. `propertyId`) and scrolling
 * directly to the Receiving Accounts section.
 */
export default function HostInvoiceAccountsPage() {
  const location = useLocation();
  const params = new URLSearchParams(location.search);
  if (!params.has('section')) {
    params.set('section', 'accounts');
  }
  const query = params.toString();
  const target = `/host/billing/settings${query ? `?${query}` : ''}#receiving-accounts`;
  return <Navigate to={target} replace />;
}
