/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingPageHeader».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingPageHeader.jsx · F00287 · docs/modules/M02.md.
 */
import { Download, ReceiptText } from 'lucide-react';

/*
 * Trả về cây giao diện cho React render.
 * Nhận «{ canExport = false, onExport, }» từ bên gọi.
 */
export default function BillingPageHeader({
  canExport = false,
  onExport,
}) {
  return (
    <header className="hb-ref-header">
      <div className="hb-ref-header-lead">
        <span className="hb-header-emblem is-teal" aria-hidden="true">
          <ReceiptText size={22} />
        </span>
        <div>
          <h1>Hóa đơn &amp; công nợ</h1>
          <p>Quản lý các khoản thu của nhà trọ.</p>
        </div>
      </div>

      <div className="hb-ref-header-actions">
        <button
          type="button"
          className="hb-btn hb-btn-secondary"
          disabled={!canExport}
          /* khóa khi !canExport. E01372. Tra nơi truyền E00665. */ onClick={onExport}
        >
          <Download size={15} aria-hidden="true" />
          <span>Xuất báo cáo</span>
        </button>
      </div>
    </header>
  );
}
