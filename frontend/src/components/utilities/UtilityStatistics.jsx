/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «room-types.js», «utilities-v2.js».
 * Điểm đọc đầu tiên gồm «UtilityStatistics».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityStatistics.jsx · F00431 · docs/modules/M01.md.
 */
import { SlidingNumber } from '@animate-ui/react/primitives/texts/sliding-number';
import {
  AlertTriangle,
  CheckCircle2,
  CircleDashed,
  DoorOpen,
  Edit3,
  Save,
} from 'lucide-react';
import { formatMeterUsage } from '../../services/utilities-v2.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «active», «hasEstimated», «hasFinalized».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «items.map», «formatMeterUsage», «money».
 * Trả về cây giao diện cho React render.
 */
export default function UtilityStatistics({
  stats,
  unitLabel = 'kWh',
  accent = 'electricity', // 'electricity' | 'water'
  showConsumption = true,
  activeStatusFilter = 'ALL',
  onSelectStatus,
}) {
  const items = [
    { key: 'ALL', label: 'Tổng phòng cần ghi', value: stats.totalRooms, icon: DoorOpen, tone: 'neutral' },
    { key: 'UNRECORDED', label: 'Chưa ghi', value: stats.unrecorded, icon: CircleDashed, tone: 'slate' },
    { key: 'DIRTY', label: 'Chưa lưu', value: stats.dirty, icon: Edit3, tone: 'amber' },
    { key: 'SAVED', label: 'Đã lưu', value: stats.saved, icon: Save, tone: 'sky' },
    { key: 'FINALIZED', label: 'Đã chốt', value: stats.finalized, icon: CheckCircle2, tone: 'emerald' },
    { key: 'NEEDS_ATTENTION', label: 'Cần kiểm tra', value: stats.needsAttention, icon: AlertTriangle, tone: 'danger' },
  ];

  const hasEstimated = stats.estimatedAmount > 0n;
  const hasFinalized = stats.finalizedAmount > 0n;

  return (
    <section className={`ut-stats-section is-${accent}`} aria-label="Thống kê kỳ ghi">
      <div className="ut-kpi-grid">
        {items.map(item => {
          const Icon = item.icon;
          const active = activeStatusFilter === item.key;
          return (
            <button
              key={item.key}
              type="button"
              className={`ut-kpi-card tone-${item.tone} ${active ? 'is-active' : ''}`}
              aria-pressed={active}
              /* onClick của button chuyển tới onSelectStatus. E02295. */ onClick={() => onSelectStatus?.(active && item.key !== 'ALL' ? 'ALL' : item.key)}
            >
              <span className="ut-kpi-label">
                <Icon size={14} aria-hidden="true" />
                <span>{item.label}</span>
              </span>
              <strong className="ut-kpi-value">
                <SlidingNumber number={item.value} initiallyStable />
              </strong>
            </button>
          );
        })}
      </div>

      <div className="ut-totals-strip">
        {showConsumption && (
          <div className="ut-total-pill">
            <span>Tổng tiêu thụ kỳ này</span>
            <strong>
              {formatMeterUsage(stats.totalConsumptionMilli)} {unitLabel}
            </strong>
          </div>
        )}
        <div className="ut-total-pill is-estimated">
          <span>Tạm tính (chưa chốt)</span>
          <strong>{hasEstimated ? money(stats.estimatedAmount) : '0 đ'}</strong>
        </div>
        <div className="ut-total-pill is-finalized">
          <span>Đã chốt chính thức</span>
          <strong>{hasFinalized ? money(stats.finalizedAmount) : '0 đ'}</strong>
        </div>
      </div>
    </section>
  );
}
