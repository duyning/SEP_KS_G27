/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «room-billing.js», «room-types.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillingKpiCards».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingKpiCards.jsx · F00286 · docs/modules/M02.md.
 */
import { CheckCircle2, ClipboardList, Receipt, Wallet } from 'lucide-react';
import { vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «stats», «unbilledDueRooms > 0», «missingRooms > 0».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «money».
 * Trả về cây giao diện cho React render.
 */
export default function BillingKpiCards({
  totals,
  stats = null,
  tabLabel = '',
  isUtilitiesTab = false,
  draftCount = 0,
  readyRoomsCount = 0,
  missingRoomsCount = 0,
  onSelectReady,
  onSelectDebt,
}) {
  // 1. Cần lập hóa đơn
  const unbilledDueTotal = stats ? vndValue(stats.unbilledDueTotal) : 0n;
  const unbilledDueRooms = stats ? stats.unbilledDueRoomCount : readyRoomsCount;
  const missingRooms = stats ? stats.missingConfigRoomCount : missingRoomsCount;

  // 2. Phát hành trong tháng
  const issuedTotal = stats ? vndValue(stats.issuedInMonthTotal) : totals.total;
  const issuedCount = stats ? stats.issuedInMonthCount : totals.issuedCount;
  const effectiveDraftCount = stats ? stats.draftInMonthCount : draftCount;

  // 3. Thực thu trong tháng (actual confirmed payments by paidOn in calendar month)
  const collectedInMonth = stats ? vndValue(stats.collectedInMonthTotal) : totals.paid;
  const collectedCount = stats ? stats.collectedInMonthCount : null;

  // 4. Công nợ phát sinh tháng (remaining debt of invoices issued in this month)
  const debtInMonth = stats ? vndValue(stats.debtInMonthTotal) : totals.outstanding;
  const debtInMonthCount = stats ? stats.debtInMonthCount : totals.unpaidCount;
  const overdueInMonthCount = stats ? stats.overdueInMonthCount : totals.overdueCount;

  const readySubText =
    unbilledDueRooms > 0
      ? `${unbilledDueRooms} phòng đủ dữ liệu sẵn sàng${missingRooms > 0 ? ` · ${missingRooms} thiếu` : ''}`
      : missingRooms > 0
        ? `${missingRooms} phòng ${isUtilitiesTab ? 'thiếu chỉ số' : 'thiếu cấu hình'}`
        : 'Không có khoản đến hạn chờ lập';

  return (
    <section
      className="hb-kpi-grid-v2"
      aria-label={`Tổng quan tài chính ${tabLabel || 'hóa đơn và công nợ'}`}
    >
      {/* 1. Cần lập hóa đơn */}
      <button
        type="button"
        className="hb-kpi-card-v2 is-clickable"
        /* onClick của button chuyển tới onSelectReady. E01370. Tra nơi truyền E00670. */ onClick={() => onSelectReady?.(unbilledDueRooms > 0 ? 'READY' : missingRooms > 0 ? 'MISSING_DATA' : 'ALL')}
      >
        <div className="hb-kpi-head-v2">
          <span className="hb-kpi-title-v2">Cần lập hóa đơn</span>
          <span
            className={`hb-kpi-ico-v2 ${unbilledDueRooms > 0 ? 'is-teal' : missingRooms > 0 ? 'is-amber' : 'is-neutral'}`}
            aria-hidden="true"
          >
            <ClipboardList size={16} />
          </span>
        </div>
        <strong className={`hb-kpi-val-v2 ${unbilledDueTotal > 0n ? 'is-teal' : ''}`}>
          {money(unbilledDueTotal)}
        </strong>
        <span className="hb-kpi-sub-v2">{readySubText}</span>
      </button>

      {/* 2. Phát hành trong tháng */}
      <article className="hb-kpi-card-v2">
        <div className="hb-kpi-head-v2">
          <span className="hb-kpi-title-v2">Phát hành trong tháng</span>
          <span className="hb-kpi-ico-v2 is-neutral" aria-hidden="true">
            <Receipt size={16} />
          </span>
        </div>
        <strong className="hb-kpi-val-v2">{money(issuedTotal)}</strong>
        <span className="hb-kpi-sub-v2">
          {issuedCount} hóa đơn hợp lệ{effectiveDraftCount > 0 ? ` · ${effectiveDraftCount} nháp` : ''}
        </span>
      </article>

      {/* 3. Thực thu trong tháng */}
      <article className="hb-kpi-card-v2">
        <div className="hb-kpi-head-v2">
          <span className="hb-kpi-title-v2">Thực thu trong tháng</span>
          <span className="hb-kpi-ico-v2 is-green" aria-hidden="true">
            <CheckCircle2 size={16} />
          </span>
        </div>
        <strong className={`hb-kpi-val-v2 ${collectedInMonth > 0n ? 'is-green' : ''}`}>
          {money(collectedInMonth)}
        </strong>
        <span className="hb-kpi-sub-v2">
          {collectedCount != null && collectedCount > 0
            ? `${collectedCount} giao dịch đã xác nhận`
            : 'Chưa có giao dịch xác nhận trong tháng'}
        </span>
      </article>

      {/* 4. Công nợ phát sinh tháng */}
      <button
        type="button"
        className="hb-kpi-card-v2 is-clickable"
        /* onClick của button chuyển tới onSelectDebt. E01371. Tra nơi truyền E00671. */ onClick={() => onSelectDebt?.(overdueInMonthCount > 0 ? 'OVERDUE' : isUtilitiesTab ? 'UNPAID' : 'HAS_DEBT')}
      >
        <div className="hb-kpi-head-v2">
          <span className="hb-kpi-title-v2">Công nợ phát sinh tháng</span>
          <span
            className={`hb-kpi-ico-v2 ${
              overdueInMonthCount > 0 ? 'is-red' : debtInMonth > 0n ? 'is-amber' : 'is-neutral'
            }`}
            aria-hidden="true"
          >
            <Wallet size={16} />
          </span>
        </div>
        <strong
          className={`hb-kpi-val-v2 ${
            overdueInMonthCount > 0 ? 'is-red' : debtInMonth > 0n ? 'is-amber' : ''
          }`}
        >
          {money(debtInMonth)}
        </strong>
        <span className="hb-kpi-sub-v2">
          {debtInMonthCount > 0
            ? `${debtInMonthCount} hóa đơn còn nợ${overdueInMonthCount > 0 ? ` · ${overdueInMonthCount} quá hạn` : ''}`
            : 'Không có công nợ phát sinh trong tháng'}
        </span>
      </button>
    </section>
  );
}
