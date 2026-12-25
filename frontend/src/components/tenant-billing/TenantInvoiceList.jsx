/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý người thuê · hóa đơn.
 * Phụ thuộc nội bộ gồm «tenant-billing-helpers.js», «room-billing.js», «room-types.js», «rooms.js».
 * Được tham chiếu từ «TenantBillsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantInvoiceList».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantInvoiceList.jsx · F00416 · docs/modules/M02.md.
 */
import {
  Building2,
  Calendar,
  CalendarCheck2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileText,
  QrCode,
} from 'lucide-react';
import { billPaidPercent, formatRoomCode, vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import {
  invoicePeriodLabel,
  invoiceStatusMeta,
  invoiceTypeMeta,
} from './tenant-billing-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill.overdue», «bill.status === 'PAID'», «bill.status === 'CANCELLED'».
 * Nhận «{ pagination, onPageChange, onOpenBill, }» từ bên gọi.
 * Điểm gọi chính gồm «items.map», «invoiceTypeMeta», «invoiceStatusMeta», «vndValue», «billPaidPercent», «formatRoomCode».
 * Trả về cây giao diện cho React render.
 */
export default function TenantInvoiceList({
  pagination,
  onPageChange,
  onOpenBill,
}) {
  const { items, page, totalPages, totalItems, startIndex, endIndex } = pagination;

  return (
    <>
      <div className="tb-invoice-list">
        {items.map(bill => {
          const typeInfo = invoiceTypeMeta(bill);
          const statusInfo = invoiceStatusMeta(bill);
          const outstandingVal = vndValue(bill.outstanding);
          const isPayable = bill.status !== 'PAID' && bill.status !== 'CANCELLED' && outstandingVal > 0n;
          const isPartial = bill.status === 'PARTIAL';
          const paidPercent = billPaidPercent(bill);

          return (
            <article
              key={bill.id}
              className={`tb-invoice-row ${bill.overdue ? 'is-overdue' : ''} ${bill.status === 'PAID' ? 'is-paid' : ''} ${bill.status === 'CANCELLED' ? 'is-cancelled' : ''}`}
            >
              <div className="tb-row-main">
                <div className="tb-row-top-meta">
                  <span className="tb-code-pill">{bill.billCode}</span>
                  <span className={`tb-type-tag ${typeInfo.toneClass}`}>{typeInfo.label}</span>
                  <span className={`tb-badge ${statusInfo.tone}`}>{statusInfo.label}</span>
                  {bill.overdue && <span className="tb-badge is-overdue">Quá hạn</span>}
                  {bill.prepaid && <span className="tb-badge is-prepaid">Đã đóng trước</span>}
                </div>

                <h3 className="tb-row-title">
                  {bill.propertyName} · {formatRoomCode(bill.roomNumber)}
                </h3>

                <div className="tb-row-submeta">
                  <span className="tb-row-submeta-item">
                    <Building2 size={14} aria-hidden="true" />
                    <span>Kỳ thu: <strong>{invoicePeriodLabel(bill)}</strong></span>
                  </span>
                  <span className={`tb-row-submeta-item ${bill.overdue ? 'is-overdue' : ''}`}>
                    <Calendar size={14} aria-hidden="true" />
                    <span>Hạn thanh toán: <strong>{leaseDateLabel(bill.dueDate)}</strong></span>
                  </span>
                </div>

                {bill.prepaid && bill.paidThroughDate && (
                  <div className="tb-prepaid-strip">
                    <CalendarCheck2 size={14} aria-hidden="true" />
                    <span>
                      Đã thanh toán đến {leaseDateLabel(bill.paidThroughDate)}
                      {bill.nextBillingDate ? ` · Kỳ tiếp theo: ${leaseDateLabel(bill.nextBillingDate)}` : ''}
                    </span>
                  </div>
                )}

                {Number(bill.pendingProofCount || 0) > 0 && (
                  <div className="tb-pending-strip">
                    <Clock size={14} aria-hidden="true" />
                    <span>
                      Chờ chủ trọ xác nhận ({bill.pendingProofCount} yêu cầu thanh toán đã gửi)
                    </span>
                  </div>
                )}
              </div>

              <div className="tb-row-amounts">
                <div className="tb-amount-grid">
                  <div className="tb-amount-cell">
                    <span>Tổng hóa đơn</span>
                    <strong>{money(vndValue(bill.totalAmount))}</strong>
                  </div>
                  <div className="tb-amount-cell">
                    <span>Đã thanh toán</span>
                    <strong className="is-paid">{money(vndValue(bill.paidAmount))}</strong>
                  </div>
                  <div className="tb-amount-cell">
                    <span>Còn phải trả</span>
                    <strong className={outstandingVal > 0n ? 'is-debt' : 'is-paid'}>
                      {money(outstandingVal)}
                    </strong>
                  </div>
                </div>

                {isPartial && (
                  <div
                    className="tb-progress-track"
                    role="progressbar"
                    aria-valuenow={paidPercent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Đã thanh toán ${paidPercent}% hóa đơn`}
                  >
                    <div className="tb-progress-fill" style={{ width: `${paidPercent}%` }} />
                  </div>
                )}
              </div>

              <div className="tb-row-action">
                <button
                  type="button"
                  className={`tb-btn ${isPayable ? 'tb-btn-primary' : 'tb-btn-soft'}`}
                  /* onClick của button chuyển tới onOpenBill. E02230. Tra nơi truyền E03449. */ onClick={() => onOpenBill(bill.id)}
                >
                  {isPayable ? (
                    <>
                      <QrCode size={15} aria-hidden="true" />
                      <span>Chi tiết &amp; thanh toán</span>
                    </>
                  ) : (
                    <>
                      <FileText size={15} aria-hidden="true" />
                      <span>Xem chi tiết</span>
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      {totalPages > 1 && (
        <nav className="tb-pagination" aria-label="Phân trang danh sách hóa đơn">
          <span>
            Hiển thị <strong>{startIndex + 1}–{endIndex}</strong> trong tổng số <strong>{totalItems}</strong> hóa đơn
          </span>
          <div className="tb-pagination-actions">
            <button
              type="button"
              className="tb-btn tb-btn-sm"
              disabled={page <= 1}
              /* khóa khi page <= 1 · hiển thị phụ thuộc totalPages > 1. E02231. Tra nơi truyền E03448. */ onClick={() => onPageChange(page - 1)}
            >
              <ChevronLeft size={15} aria-hidden="true" />
              <span>Trước</span>
            </button>
            <span>
              Trang <strong>{page}</strong> / {totalPages}
            </span>
            <button
              type="button"
              className="tb-btn tb-btn-sm"
              disabled={page >= totalPages}
              /* khóa khi page >= totalPages · hiển thị phụ thuộc totalPages > 1. E02232. Tra nơi truyền E03448. */ onClick={() => onPageChange(page + 1)}
            >
              <span>Sau</span>
              <ChevronRight size={15} aria-hidden="true" />
            </button>
          </div>
        </nav>
      )}
    </>
  );
}
