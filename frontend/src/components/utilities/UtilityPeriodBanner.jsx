import { Calendar, CalendarDays, ChevronDown, Home } from 'lucide-react';
import { formatUtilityMonth, monthDateRangeLabel } from '../../services/utilities-v2.js';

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
              onChange={e => e.target.value && onMonthChange?.(e.target.value)}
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
              onChange={e => onPropertyChange?.(e.target.value)}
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
