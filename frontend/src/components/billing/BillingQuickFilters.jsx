/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingQuickFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingQuickFilters.jsx · F00292 · docs/modules/M02.md.
 */
const RENT_CHIPS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'READY', label: 'Cần lập hóa đơn' },
  { key: 'HAS_DEBT', label: 'Còn công nợ' },
  { key: 'OVERDUE', label: 'Quá hạn', alert: true },
  { key: 'PENDING_CONFIRM', label: 'Chờ xác nhận', alert: true },
  { key: 'PREPAID', label: 'Đã đóng trước' },
  { key: 'DRAFT', label: 'Bản nháp' },
  { key: 'NOT_DUE', label: 'Chưa đến kỳ' },
  { key: 'PAID', label: 'Đã thanh toán' },
];

const UTILITY_CHIPS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'READY', label: 'Cần lập hóa đơn' },
  { key: 'MISSING_DATA', label: 'Thiếu dữ liệu', alert: true },
  { key: 'UNPAID', label: 'Chưa thanh toán' },
  { key: 'PENDING_CONFIRM', label: 'Chờ xác nhận', alert: true },
  { key: 'OVERDUE', label: 'Quá hạn', alert: true },
  { key: 'PAID', label: 'Đã thanh toán' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'UTILITIES'», «isActive», «showAlert».
 * Nhận «{ mode = 'RENT_AND_SERVICE', activeKey = 'ALL', counts = {}, onChange, }» từ bên gọi.
 * Điểm gọi chính gồm «chips.map», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function BillingQuickFilters({
  mode = 'RENT_AND_SERVICE',
  activeKey = 'ALL',
  counts = {},
  onChange,
}) {
  const chips = mode === 'UTILITIES' ? UTILITY_CHIPS : RENT_CHIPS;

  return (
    <div className="hb-quick-filters" role="group" aria-label="Bộ lọc nhanh theo công việc">
      {chips.map(chip => {
        const count = counts[chip.key];
        const isActive = activeKey === chip.key;
        const showAlert = Boolean(chip.alert && count > 0);
        return (
          <button
            key={chip.key}
            type="button"
            className={`hb-quick-chip ${isActive ? 'is-active' : ''} ${showAlert ? 'is-alert' : ''}`}
            aria-pressed={isActive}
            /* onClick của button chuyển tới onChange. E01424. Tra nơi truyền E00675. */ onClick={() => onChange?.(chip.key)}
          >
            <span>{chip.label}</span>
            {typeof count === 'number' && (
              <span className="hb-quick-chip-count">{count}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
