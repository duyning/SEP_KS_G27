import { Link } from 'react-router-dom';
import { CalendarClock, Info } from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import { describeCycle, describeDueDayRule, formatBillingMonth } from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { leaseDateLabel } from '../../services/rooms.js';

export default function BillingScheduleDrawer({ candidate, month, propertyId, onClose }) {
  const { floor, roomId, roomNumber, schedule, tenantName } = candidate;
  const monthEndRule = schedule && describeDueDayRule(schedule.dueDay);
  const roomPath = `/host/rooms?propertyId=${encodeURIComponent(propertyId)}&detailRoomId=${encodeURIComponent(roomId)}`;

  return (
    <HostDrawer
      className="hb-drawer-schedule"
      size="md"
      kicker={`Hồ sơ đợt thuê · Kỳ ${formatBillingMonth(month)}`}
      title="Chu kỳ thanh toán"
      subtitle={`Phòng ${roomNumber}${floor ? ` · ${formatFloorHeading(floor)}` : ''} · ${tenantName}`}
      onClose={onClose}
      footer={
        <div className="hm-drawer-footer-bar">
          <button type="button" className="hm-btn" onClick={onClose}>Đóng</button>
          <Link to={roomPath} className="hm-btn hm-btn-primary">Xem hợp đồng</Link>
        </div>
      }
    >
      <div className="hb-drawer-stack">
        <div className="hb-context-strip">
          <CalendarClock size={16} aria-hidden="true" />
          <div>
            <strong>{schedule?.fromContract ? 'Theo hợp đồng' : schedule ? 'Lịch thu đã lưu' : 'Thiếu chu kỳ thanh toán'}</strong>
            <p>{schedule?.fromContract
              ? 'NestHub tự áp dụng lịch thanh toán của hợp đồng cho đợt thuê này.'
              : schedule
                ? 'Đây là lịch thu đã lưu của đợt thuê này.'
                : 'Kiểm tra thông tin thanh toán trong hợp đồng của đợt thuê.'}</p>
          </div>
        </div>

        {schedule && (
          <section className="hb-detail-section" aria-label="Lịch thanh toán">
            <dl className="hb-line-items">
              <div>
                <dt>Chu kỳ thanh toán</dt>
                <dd>{describeCycle(schedule.cycleMonths)}</dd>
              </div>
              <div>
                <dt>Ngày thu định kỳ</dt>
                <dd>Ngày {schedule.dueDay}</dd>
              </div>
              <div>
                <dt>Hạn thanh toán lần đầu</dt>
                <dd>{schedule.firstDueDate ? leaseDateLabel(schedule.firstDueDate) : '—'}</dd>
              </div>
            </dl>
          </section>
        )}

        {monthEndRule && (
          <div className="hb-rule-box" role="note">
            <Info size={15} aria-hidden="true" />
            <span>{monthEndRule}</span>
          </div>
        )}
      </div>
    </HostDrawer>
  );
}
