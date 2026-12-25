/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý ngân hàng.
 * Được tham chiếu từ «AssignPropertyAccountDialog.jsx», «BankAccountPreview.jsx», «BankCombobox.jsx», «PropertyPaymentTab.jsx», «ReceivingAccountsSection.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankLogo».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BankLogo.jsx · F00360 · docs/modules/M02.md.
 */
import { useState } from 'react';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!logoUrl || failed», «size === 'sm'».
 * Nhận «{ logoUrl, shortName, bankCode, size = 'md' }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «toUpperCase», «slice», «String».
 * Trả về cây giao diện cho React render.
 */
export default function BankLogo({ logoUrl, shortName, bankCode, size = 'md' }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed». */
  const [failed, setFailed] = useState(false);
  const monogram = String(bankCode || shortName || 'BK').slice(0, 4).toUpperCase();

  if (!logoUrl || failed) {
    return (
      <span className="ps-bank-logo-fallback" aria-hidden="true" style={size === 'sm' ? { width: 32, height: 24, fontSize: '0.65rem' } : undefined}>
        {monogram}
      </span>
    );
  }

  return (
    <img
      src={logoUrl}
      alt={shortName || bankCode || 'Logo ngân hàng'}
      className="ps-bank-logo"
      style={size === 'sm' ? { width: 32, height: 24 } : undefined}
      loading="lazy"
      /* cập nhật qua setFailed. E01889. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)}
    />
  );
}
