import { Gauge, Info, Layers, Users } from 'lucide-react';
import VndMoneyInput from '../VndMoneyInput.jsx';

const METHOD_OPTIONS = [
  {
    id: 'METER_BASED',
    title: 'Theo khối (m³)',
    description: 'Ghi chỉ số nước hàng tháng và tính tiền theo số khối tiêu thụ.',
    icon: Gauge,
    priceLabel: 'Đơn giá nước (đ/m³)',
    placeholder: '30.000',
  },
  {
    id: 'FIXED_PER_ROOM',
    title: 'Thu cố định',
    description: 'Thu một mức tiền cố định mỗi phòng hàng tháng (không cần ghi chỉ số).',
    icon: Layers,
    priceLabel: 'Số tiền nước cố định (đ/phòng/tháng)',
    placeholder: '100.000',
  },
  {
    id: 'PER_PERSON',
    title: 'Theo số người',
    description: 'Tính tiền nước tự động theo số người đang thuê và ở cùng trong hồ sơ đợt thuê.',
    icon: Users,
    priceLabel: 'Đơn giá nước (đ/người/tháng)',
    placeholder: '80.000',
  },
];

export default function WaterCalculationMethodSelector({
  method,
  waterUnitPrice,
  minCubicMeters = '0',
  error,
  minCubicError,
  disabled = false,
  onSelectMethod,
  onPriceChange,
  onMinCubicChange,
}) {
  const activeOption = METHOD_OPTIONS.find(opt => opt.id === method) || null;

  return (
    <div className="ut-ref-method-selector">
      <div className="ut-ref-method-stack" role="radiogroup" aria-label="Cách tính tiền nước">
        {METHOD_OPTIONS.map(opt => {
          const Icon = opt.icon;
          const selected = method === opt.id;
          return (
            <label
              key={opt.id}
              className={`ut-ref-radio-card ${selected ? 'is-selected' : ''} ${disabled ? 'is-disabled' : ''}`}
            >
              <input
                type="radio"
                name="waterCalculationMethod"
                value={opt.id}
                checked={selected}
                disabled={disabled}
                onChange={() => onSelectMethod(opt.id)}
              />
              <span className="ut-ref-radio-circle" aria-hidden="true" />
              <span className="ut-ref-radio-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="ut-ref-radio-copy">
                <strong>{opt.title}</strong>
                <small>{opt.description}</small>
              </span>
            </label>
          );
        })}
      </div>

      {activeOption && (
        <div className={`ut-ref-method-inputs ${method === 'METER_BASED' ? 'is-two-col' : ''}`}>
          <label className="ut-form-field">
            <span>
              {activeOption.priceLabel} <strong className="ut-req">*</strong>
            </span>
            <VndMoneyInput
              value={waterUnitPrice}
              disabled={disabled}
              placeholder={activeOption.placeholder}
              maxLength={12}
              aria-invalid={Boolean(error)}
              onChange={e => onPriceChange(e.target.value)}
            />
            {error && <small className="ut-inline-error" role="alert">{error}</small>}
          </label>

          {method === 'METER_BASED' && (
            <label className="ut-form-field">
              <span>
                Số khối tối thiểu (m³)
                <span
                  className="ut-info-tip"
                  title="Nếu lượng tiêu thụ thực tế nhỏ hơn số khối tối thiểu, hệ thống tính theo số khối tối thiểu. Đặt 0 để tính đúng lượng tiêu thụ thực tế."
                >
                  <Info size={13} aria-hidden="true" />
                </span>
              </span>
              <input
                type="text"
                inputMode="decimal"
                value={minCubicMeters ?? '0'}
                disabled={disabled}
                placeholder="0"
                maxLength={10}
                aria-invalid={Boolean(minCubicError)}
                onChange={e => onMinCubicChange?.(e.target.value.replace(',', '.'))}
              />
              {minCubicError && <small className="ut-inline-error" role="alert">{minCubicError}</small>}
            </label>
          )}
        </div>
      )}
    </div>
  );
}
