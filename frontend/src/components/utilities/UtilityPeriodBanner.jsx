/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «utilities-v2.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityPeriodBanner».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityPeriodBanner.jsx · F00428 · docs/modules/M01.md.
 */
import { Calendar, CalendarDays, ChevronDown, Home } from 'lucide-react';
import { formatUtilityMonth, monthDateRangeLabel } from '../../services/utilities-v2.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isElec», «p.status !== 'ACTIVE'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «monthDateRangeLabel», «formatUtilityMonth», «String», «properties.map».
 * Trả về cây giao diện cho React render.
 */
export default function UtilityPeriodBanner({
  kind = 'electricity', // 'electricity' | 'water'
  month,
  properties = [],
  propertyId,
  badgeText,
  badgeTone = 'teal', // 'teal' | 'amber' | 'success' | 'neutral'
  onMonthChange,
  onPropertyChange,
}) {
  const isElec = kind === 'electricity';
  const rangeText = monthDateRangeLabel(month);

  return (
    <section className="ut-period-banner" aria-label={`Thông tin kỳ ghi ${isElec ? 'điện' : 'nước'}`}>
      {/* Zone 1: Kỳ ghi */}
      <div className="ut-banner-zone is-period">
        <span className="ut-banner-icon-box" aria-hidden="true">
          <Calendar size={18} />
        </span>
        <div className="ut-banner-meta">
          <span className="ut-banner-label">{isElec ? 'Kỳ ghi điện' : 'Kỳ ghi nước'}</span>
          <label className="ut-banner-month-trigger" title="Bấm để đổi tháng ghi">
            <strong>{formatUtilityMonth(month)}</strong>
            <ChevronDown size={14} aria-hidden="true" />
            <input
              type="month"
              aria-label={isElec ? 'Chọn kỳ ghi điện' : 'Chọn kỳ ghi nước'}
              value={month}
              min="1900-01"
              max="9998-12"
              /* «isElec ? 'Chọn kỳ ghi điện' : 'Chọn kỳ ghi nước'» · điểm xử lý onMonthChange. E02283. Tra nơi truyền E02665, E03030. */ onChange={e => e.target.value && onMonthChange?.(e.target.value)}
            />
          </label>
        </div>
      </div>

      <span className="ut-banner-sep" aria-hidden="true" />

      {/* Zone 2: Nhà trọ */}
      <div className="ut-banner-zone is-property">
        <span className="ut-banner-icon-plain" aria-hidden="true">
          <Home size={18} />
        </span>
        <div className="ut-banner-meta">
          <span className="ut-banner-label">Nhà trọ</span>
          <div className="ut-banner-select-wrap">
            <select
              aria-label="Chọn nhà trọ"
              value={String(propertyId ?? '')}
              /* «Chọn nhà trọ» · điểm xử lý onPropertyChange. E02284. Tra nơi truyền E02666, E03031. */ onChange={e => onPropertyChange?.(e.target.value)}
            >
              {properties.map(p => (
                <option key={p.propertyId} value={String(p.propertyId)}>
                  {p.name}
                  {p.status !== 'ACTIVE' ? ' (Tạm ẩn)' : ''}
                </option>
              ))}
            </select>
            <ChevronDown size={14} className="ut-banner-caret" aria-hidden="true" />
          </div>
        </div>
      </div>

      <span className="ut-banner-sep" aria-hidden="true" />

      {/* Zone 3: Thời gian ghi */}
      <div className="ut-banner-zone is-dates">
        <span className="ut-banner-icon-plain" aria-hidden="true">
          <CalendarDays size={18} />
        </span>
        <div className="ut-banner-meta">
          <span className="ut-banner-label">Thời gian ghi</span>
          <strong className="ut-banner-range">{rangeText}</strong>
        </div>
      </div>

      {/* Zone 4: Trạng thái kỳ / Phương thức đang áp dụng */}
      {badgeText && (
        <div className="ut-banner-zone is-badge">
          <span className={`ut-banner-status-pill is-${badgeTone}`}>
            <span className="ut-pill-dot" aria-hidden="true" />
            <span>{badgeText}</span>
          </span>
        </div>
      )}
    </section>
  );
}
