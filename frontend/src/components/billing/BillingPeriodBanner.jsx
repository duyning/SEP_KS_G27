import { Building2, Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import PaymentConnectionStatus from './PaymentConnectionStatus.jsx';
import { formatBillingMonth } from '../../services/room-billing.js';
import { shiftBillingMonth } from './host-billing-helpers.js';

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
              onChange={e => onPropertyChange?.(e.target.value)}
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
              onClick={() => onMonthChange?.(shiftBillingMonth(month, -1))}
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
                onChange={e => {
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
              onClick={() => onMonthChange?.(shiftBillingMonth(month, 1))}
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
