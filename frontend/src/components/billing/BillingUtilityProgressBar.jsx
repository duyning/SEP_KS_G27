/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ · điện nước.
 * Phụ thuộc nội bộ gồm «room-billing.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingUtilityProgressBar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingUtilityProgressBar.jsx · F00298 · docs/modules/M02.md.
 */
import { AlertTriangle, CheckCircle2, Zap } from 'lucide-react';
import { formatBillingMonth } from '../../services/room-billing.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!completion || completion.totalRequired <= 0», «allDone», «activeFilter === 'MISSING_DATA'».
 * Nhận «{ completion, month, activeFilter, onShowMissing, }» từ bên gọi.
 * Điểm gọi chính gồm «formatBillingMonth».
 * Trả về cây giao diện cho React render.
 */
export default function BillingUtilityProgressBar({
  completion,
  month,
  activeFilter,
  onShowMissing,
}) {
  if (!completion || completion.totalRequired <= 0) return null;

  const { totalRequired, completedCount, missingCount, percent } = completion;
  const allDone = missingCount === 0;

  return (
    <section
      className={`hb-context-banner ${allDone ? '' : 'is-warn'}`}
      aria-label="Tiến độ hoàn tất dữ liệu điện nước"
    >
      <div className="hb-context-banner-lead">
        {allDone ? (
          <CheckCircle2 size={18} style={{ color: '#059669', flexShrink: 0 }} aria-hidden="true" />
        ) : (
          <AlertTriangle size={18} style={{ color: '#b45309', flexShrink: 0 }} aria-hidden="true" />
        )}
        <div className="hb-util-stats-inline">
          <strong>Tiến độ điện &amp; nước ({formatBillingMonth(month)}):</strong>
          <span>
            Đủ dữ liệu <strong>{completedCount}/{totalRequired}</strong> phòng ({percent}%)
          </span>
          {missingCount > 0 && (
            <span>
              · Còn thiếu <strong>{missingCount}</strong> phòng
            </span>
          )}
        </div>
      </div>

      <div className="hb-util-progress-bar">
        <div
          className="hb-util-progress-track"
          role="progressbar"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Đã hoàn tất dữ liệu điện nước cho ${completedCount} trên ${totalRequired} phòng`}
        >
          <div
            className={`hb-util-progress-fill ${allDone ? '' : 'is-warn'}`}
            style={{ width: `${percent}%` }}
          />
        </div>

        {missingCount > 0 && (
          <button
            type="button"
            className={`hb-btn hb-btn-sm ${activeFilter === 'MISSING_DATA' ? 'hb-btn-primary' : 'hb-btn-secondary'}`}
            /* hiển thị phụ thuộc missingCount > 0. E01493. Tra nơi truyền E00672. */ onClick={onShowMissing}
          >
            <Zap size={13} aria-hidden="true" />
            <span>Xem phòng còn thiếu ({missingCount})</span>
          </button>
        )}
      </div>
    </section>
  );
}
