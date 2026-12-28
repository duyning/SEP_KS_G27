/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «PaymentConnectionStatus.jsx», «host-billing-helpers.js», «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingPeriodBanner».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingPeriodBanner.jsx · F00291 · docs/modules/M02.md.
 */
import { Building2, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import PaymentConnectionStatus from './PaymentConnectionStatus.jsx';
import { formatBillingMonth } from '../../services/room-billing.js';
import { shiftBillingMonth } from './host-billing-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasMultipleProperties».
 * Nhận «{ property, properties = [], month, billingConfig, onPropertyChange, onMonthChange, }» từ bên gọi.
 * Điểm gọi chính gồm «properties.map», «formatBillingMonth».
 * Trả về cây giao diện cho React render.
 */
export default function BillingPeriodBanner({
  property,
  properties = [],
  month,
  billingConfig,
  onPropertyChange,
  onMonthChange,
}) {
  const hasMultipleProperties = properties.length > 1;

  return (
    <section className="hb-period-bar" aria-label="Bộ lọc nhà trọ và kỳ quản lý">
      <div className="hb-period-controls">
        {/* Nhà trọ */}
        <div className="hb-period-group">
          <Building2 size={16} style={{ color: '#0f766e', flexShrink: 0 }} aria-hidden="true" />
          <span className="hb-period-label">Nhà trọ</span>
          {hasMultipleProperties ? (
            <select
              className="hb-period-select"
              aria-label="Chọn nhà trọ"
              value={property?.propertyId || ''}
              /* «Chọn nhà trọ» · hiển thị phụ thuộc nhánh của hasMultipleProperties. E01420. Tra nơi truyền E00666. */ onChange={e => onPropertyChange?.(e.target.value)}
            >
              {properties.map(item => (
                <option key={item.propertyId} value={item.propertyId}>
                  {item.name}
                </option>
              ))}
            </select>
          ) : (
            <strong style={{ fontSize: '14px', color: '#0f172a' }} title={property?.name}>
              {property?.name || '—'}
            </strong>
          )}
        </div>

        <span className="hb-period-sep" aria-hidden="true" />

        {/* Kỳ quản lý với nút tháng trước / tháng sau */}
        <div className="hb-period-group">
          <span className="hb-period-label">Kỳ quản lý</span>
          <div className="hb-month-stepper" role="group" aria-label="Chọn tháng kỳ quản lý">
            <button
              type="button"
              className="hb-month-step-btn"
              title="Tháng trước"
              aria-label="Chuyển sang tháng trước"
              /* «Chuyển sang tháng trước» · điểm xử lý onMonthChange, shiftBillingMonth. E01421 → H01316. Tra nơi truyền E00667. */ onClick={() => onMonthChange?.(shiftBillingMonth(month, -1))}
            >
              <ChevronLeft size={16} aria-hidden="true" />
            </button>

            <label className="hb-month-picker-wrap" title="Chọn tháng và năm">
              <Calendar size={14} style={{ color: '#0f766e' }} aria-hidden="true" />
              <span>Tháng {formatBillingMonth(month)}</span>
              <input
                type="month"
                aria-label="Chọn kỳ quản lý"
                value={month}
                min="1900-01"
                max="2099-12"
                /* «Chọn kỳ quản lý» · điểm xử lý onMonthChange. E01422. Tra nơi truyền E00667. */ onChange={e => {
                  if (e.target.value && e.target.value !== month) {
                    onMonthChange?.(e.target.value);
                  }
                }}
              />
            </label>

            <button
              type="button"
              className="hb-month-step-btn"
              title="Tháng sau"
              aria-label="Chuyển sang tháng sau"
              /* «Chuyển sang tháng sau» · điểm xử lý onMonthChange, shiftBillingMonth. E01423 → H01316. Tra nơi truyền E00667. */ onClick={() => onMonthChange?.(shiftBillingMonth(month, 1))}
            >
              <ChevronRight size={16} aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>

      <PaymentConnectionStatus billingConfig={billingConfig} propertyId={property?.propertyId} />
    </section>
  );
}
