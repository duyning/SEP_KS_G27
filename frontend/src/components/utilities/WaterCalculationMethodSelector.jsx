/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý nước.
 * Phụ thuộc nội bộ gồm «VndMoneyInput.jsx».
 * Được tham chiếu từ «UtilityConfigurationPage.jsx», «WaterSettingsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «WaterCalculationMethodSelector».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * WaterCalculationMethodSelector.jsx · F00434 · docs/modules/M01.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selected», «disabled», «method === 'METER_BASED'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «METHOD_OPTIONS.find», «METHOD_OPTIONS.map», «Boolean».
 * Trả về cây giao diện cho React render.
 */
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
                /* «waterCalculationMethod» · khóa khi disabled. E02299. Tra nơi truyền E03017, E03061. */ onChange={() => onSelectMethod(opt.id)}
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
              /* «activeOption.placeholder» · khóa khi disabled · hiển thị phụ thuộc activeOption. E02300. Tra nơi truyền E03018, E03062. */ onChange={e => onPriceChange(e.target.value)}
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
                /* «0» · khóa khi disabled · hiển thị phụ thuộc method === 'METER_BASED'. E02301. Tra nơi truyền E03063. */ onChange={e => onMinCubicChange?.(e.target.value.replace(',', '.'))}
              />
              {minCubicError && <small className="ut-inline-error" role="alert">{minCubicError}</small>}
            </label>
          )}
        </div>
      )}
    </div>
  );
}
