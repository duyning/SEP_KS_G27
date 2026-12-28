/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Được tham chiếu từ «RoomBillingDialogs.jsx», «BillingDetailDrawer.jsx», «BillingInvoiceTable.jsx», «BillingUnifiedRoomTable.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingStatusBadge».
 * BillingStatusBadge.jsx · F00296 · docs/modules/M02.md.
 */
import { billStatuses } from '../../services/room-billing.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bill», «bill.status === 'PARTIAL' || bill.status === 'PARTIALLY_PAID'».
 * Nhận «{ bill }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function BillingStatusBadge({ bill }) {
  if (!bill) return null;
  const tone =
    {
      DRAFT: 'draft',
      UNPAID: 'unpaid',
      PARTIAL: 'partial',
      PARTIALLY_PAID: 'partial',
      PAID: 'paid',
      CANCELLED: 'draft',
    }[bill.status] || 'draft';

  const label =
    bill.status === 'PARTIAL' || bill.status === 'PARTIALLY_PAID'
      ? 'Thanh toán một phần'
      : billStatuses[bill.status] || bill.status;

  return (
    <span className="hb-badges">
      <span className={`hb-badge is-${tone}`}>
        <span className="hb-badge-dot" aria-hidden="true" />
        {label}
      </span>
      {bill.overdue && bill.status !== 'CANCELLED' && (
        <span className="hb-badge is-overdue">
          <span className="hb-badge-dot" aria-hidden="true" />
          Quá hạn
        </span>
      )}
    </span>
  );
}
