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
            onClick={() => onChange?.(chip.key)}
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
