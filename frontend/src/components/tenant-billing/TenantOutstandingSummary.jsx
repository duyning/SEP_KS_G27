/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý người thuê.
 * Phụ thuộc nội bộ gồm «room-billing.js», «room-types.js».
 * Được tham chiếu từ «TenantBillsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantOutstandingSummary».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantOutstandingSummary.jsx · F00417 · docs/modules/M02.md.
 */
import { AlertTriangle, CheckCircle2, Wallet } from 'lucide-react';
import { vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «overdueCount > 0», «totalOut === 0n», «activeTab === 'unpaid' && statusFilter !== 'OVERDUE'».
 * Nhận «{ summary, activeTab, statusFilter, onSelectUnpaid, onSelectOverdue, onSelectPaid, }» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «Number», «money».
 * Trả về cây giao diện cho React render.
 */
export default function TenantOutstandingSummary({
  summary,
  activeTab,
  statusFilter,
  onSelectUnpaid,
  onSelectOverdue,
  onSelectPaid,
}) {
  const totalOut = vndValue(summary?.totalOutstanding);
  const rentOut = vndValue(summary?.rentServiceOutstanding);
  const utilOut = vndValue(summary?.utilitiesOutstanding);
  const unpaidCount = Number(summary?.unpaidBillCount || 0);
  const overdueCount = Number(summary?.overdueBillCount || 0);
  const paidCount = Number(summary?.paidBillCount || 0);
  const pendingCount = Number(summary?.pendingConfirmationCount || 0);

  const toneClass = overdueCount > 0 ? 'has-overdue' : totalOut === 0n ? 'is-clear' : '';

  return (
    <section className={`tb-summary-card ${toneClass}`} aria-label="Tổng quan công nợ hóa đơn">
      <div className="tb-summary-main">
        <span className="tb-summary-eyebrow">
          {overdueCount > 0 ? (
            <AlertTriangle size={15} aria-hidden="true" />
          ) : totalOut === 0n ? (
            <CheckCircle2 size={15} aria-hidden="true" />
          ) : (
            <Wallet size={15} aria-hidden="true" />
          )}
          {overdueCount > 0
            ? `Có ${overdueCount} hóa đơn quá hạn cần xử lý`
            : totalOut === 0n
              ? 'Không còn công nợ cần thanh toán'
              : 'Tổng công nợ hiện tại'}
        </span>

        <div className="tb-summary-total">{money(totalOut)}</div>

        <div className="tb-summary-breakdown">
          <span className="tb-breakdown-chip">
            <span className="tb-breakdown-dot is-rent" aria-hidden="true" />
            <span>Tiền phòng &amp; dịch vụ:</span>
            <strong>{money(rentOut)}</strong>
          </span>
          <span className="tb-breakdown-chip">
            <span className="tb-breakdown-dot is-util" aria-hidden="true" />
            <span>Tiền điện &amp; nước:</span>
            <strong>{money(utilOut)}</strong>
          </span>
        </div>
      </div>

      <div className="tb-summary-kpis" role="group" aria-label="Lọc nhanh theo trạng thái công nợ">
        <button
          type="button"
          className={`tb-kpi-btn ${activeTab === 'unpaid' && statusFilter !== 'OVERDUE' ? 'is-active' : ''}`}
          /* onClick của button chuyển tới onSelectUnpaid. E02233. Tra nơi truyền E03432. */ onClick={onSelectUnpaid}
        >
          <span className="tb-kpi-label">Cần thanh toán</span>
          <strong className="tb-kpi-value">{unpaidCount}</strong>
          <span className="tb-kpi-sub">
            {pendingCount > 0 ? `${pendingCount} chờ xác nhận` : 'Hóa đơn còn nợ'}
          </span>
        </button>

        <button
          type="button"
          className={`tb-kpi-btn ${overdueCount > 0 ? 'is-danger' : ''} ${activeTab === 'unpaid' && statusFilter === 'OVERDUE' ? 'is-active' : ''}`}
          /* onClick của button chuyển tới onSelectOverdue. E02234. Tra nơi truyền E03433. */ onClick={onSelectOverdue}
        >
          <span className="tb-kpi-label">Quá hạn</span>
          <strong className="tb-kpi-value">{overdueCount}</strong>
          <span className="tb-kpi-sub">{overdueCount > 0 ? 'Ưu tiên thanh toán' : 'Đúng hạn'}</span>
        </button>

        <button
          type="button"
          className={`tb-kpi-btn is-ok ${activeTab === 'paid' ? 'is-active' : ''}`}
          /* onClick của button chuyển tới onSelectPaid. E02235. Tra nơi truyền E03434. */ onClick={onSelectPaid}
        >
          <span className="tb-kpi-label">Đã thanh toán</span>
          <strong className="tb-kpi-value">{paidCount}</strong>
          <span className="tb-kpi-sub">Đã hoàn tất</span>
        </button>
      </div>
    </section>
  );
}
