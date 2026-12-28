/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý «RentCycleDetailDrawer».
 * Phụ thuộc nội bộ gồm «HostDrawer.jsx», «host-billing-helpers.js», «host-management.js», «room-billing.js», «room-types.js», «rooms.js».
 * Được tham chiếu từ «RoomBillingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «amountText», «RentCycleDetailDrawer».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RentCycleDetailDrawer.jsx · F00305 · docs/modules/M02.md. Các thao tác có thể đi qua A00315.
 */
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Calendar,
  CalendarCheck2,
  CalendarClock,
  CreditCard,
  ExternalLink,
  Eye,
  FileText,
  Mail,
  Phone,
  Plus,
  User,
} from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import {
  formatBillCode,
  formatBillingMonth,
  formatRoomCode,
  vndValue,
} from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import {
  buildMonthCoverageTimeline,
  formatCycleShort,
} from './host-billing-helpers.js';

/*
 * Điểm gọi chính gồm «money», «vndValue».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «RentCycleDetailDrawer».
 * H01314 được tham chiếu từ RentCycleDetailDrawer.
 */
const amountText = value => money(vndValue(value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!row», «isServiceOnlyPrepaid», «row.floor».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «formatRoomCode», «formatCycleShort», «buildMonthCoverageTimeline», «Boolean», «priorDebtBills.reduce», «vndValue».
 * Trả về cây giao diện cho React render.
 */
export default function RentCycleDetailDrawer({
  row,
  propertyId,
  month,
  priorDebtBills = [],
  busy = false,
  onClose,
  onOpenSchedule,
  onOpenDetail,
  onOpenDetailById,
  onOpenCreate,
}) {
  if (!row) return null;

  const c = row.candidate;
  const bill = row.bill;
  const cov = row.coveringBill || null;
  const roomLabel = formatRoomCode(row.roomNumber);
  const cycleLabel = formatCycleShort(row.billingCycleMonths, row.rentCycleLabel);
  const timeline = buildMonthCoverageTimeline(row.rentFrom, row.rentThrough, month);
  const isServiceOnlyPrepaid = Boolean(!bill && row.canCreateServiceOnlyBill && row.rentPrepaid);
  const services = row.contractServices || [];
  const totalPriorDebt = priorDebtBills.reduce((acc, b) => acc + vndValue(b.outstanding), 0n);

  const footer = (
    <div className="hm-drawer-footer-bar">
      <button type="button" className="hm-btn" disabled={busy} /* «Đóng» · khóa khi busy. E01523. Tra nơi truyền E00705. */ onClick={onClose}>
        Đóng
      </button>
      <div className="hb-drawer-footer-right">
        {c && !c.issue && (
          <button
            type="button"
            className="hm-btn"
            disabled={busy}
            /* khóa khi busy · hiển thị phụ thuộc c && !c.issue. E01524. Tra nơi truyền E00706. */ onClick={() => onOpenSchedule?.(c)}
          >
            <CalendarClock size={14} aria-hidden="true" />
            <span>Xem chu kỳ thanh toán</span>
          </button>
        )}
        {row.canSelectToCreate && (
          <button
            type="button"
            className="hm-btn hm-btn-primary"
            disabled={busy}
            /* khóa khi busy · hiển thị phụ thuộc row.canSelectToCreate. E01525. Tra nơi truyền E00709. */ onClick={() => onOpenCreate?.([row])}
          >
            <Plus size={14} aria-hidden="true" />
            <span>{isServiceOnlyPrepaid ? 'Lập HĐ dịch vụ' : 'Tạo & gửi hóa đơn'}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <HostDrawer
      className="hb-drawer-detail"
      size="md"
      kicker={`Kỳ thu tiền phòng & dịch vụ · Tháng ${formatBillingMonth(month)}`}
      title={`Chi tiết kỳ thu ${roomLabel}`}
      subtitle={`${row.floor ? `${formatFloorHeading(row.floor)} · ` : ''}${row.tenantName}`}
      /* onClose của HostDrawer chuyển tới onClose. E01526. Tra nơi truyền E00705. */ onClose={onClose}
      footer={footer}
    >
      <div className="hb-drawer-stack">
        {/* Tenant & Contract Summary */}
        <section className="hb-detail-section" aria-label="Thông tin phòng và người thuê">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 10 }}>
            <h3 style={{ margin: 0 }}>Phòng &amp; hợp đồng</h3>
            <Link
              /* Đích theo to. E01527. */ to={`/host/rooms?propertyId=${encodeURIComponent(propertyId)}&detailRoomId=${encodeURIComponent(row.roomId)}`}
              className="hb-btn hb-btn-ghost hb-btn-sm"
            >
              <ExternalLink size={13} aria-hidden="true" />
              <span>Xem hợp đồng</span>
            </Link>
          </div>
          <div className="hb-detail-meta" style={{ marginTop: 8 }}>
            <div>
              <User size={14} aria-hidden="true" />
              <span>Người thuê: <strong>{row.tenantName}</strong></span>
            </div>
            {row.tenantEmail && (
              <div>
                <Mail size={14} aria-hidden="true" />
                <span>{row.tenantEmail}</span>
              </div>
            )}
            {row.tenantPhone && (
              <div>
                <Phone size={14} aria-hidden="true" />
                <span>{row.tenantPhone}</span>
              </div>
            )}
            <div>
              <CalendarClock size={14} aria-hidden="true" />
              <span>Chu kỳ thanh toán: <strong>{cycleLabel}</strong></span>
            </div>
            <div>
              <Calendar size={14} aria-hidden="true" />
              <span>
                Kỳ thu hiện tại:{' '}
                <strong>
                  {row.rentFrom && row.rentThrough
                    ? `${leaseDateLabel(row.rentFrom)} – ${leaseDateLabel(row.rentThrough)}`
                    : `Tháng ${formatBillingMonth(month)}`}
                </strong>
              </span>
            </div>
            <div>
              <CalendarCheck2 size={14} aria-hidden="true" />
              <span>
                Đã thanh toán đến:{' '}
                <strong style={{ color: row.paidThroughDate ? '#059669' : '#64748b' }}>
                  {row.paidThroughDate ? leaseDateLabel(row.paidThroughDate) : 'Chưa có'}
                </strong>
                {' · '}Kỳ tiếp theo:{' '}
                <strong>{row.nextBillingDate ? leaseDateLabel(row.nextBillingDate) : '—'}</strong>
              </span>
            </div>
          </div>
        </section>

        {/* Multi-month coverage timeline */}
        {timeline.length > 1 && (
          <section className="hb-detail-section" aria-label="Chu kỳ nhiều tháng">
            <h3>Phạm vi phủ chu kỳ ({timeline.length} tháng)</h3>
            <div className="hb-month-timeline">
              {timeline.map(item => (
                <span
                  key={item.ym}
                  className={`hb-month-pill ${item.isCurrent ? 'is-current' : ''}`}
                >
                  {item.label}
                  {item.isCurrent ? ' · Đang xem' : ''}
                </span>
              ))}
            </div>
          </section>
        )}

        {/* Rent & Contract Services Breakdown */}
        <section className="hb-detail-section" aria-label="Chi tiết tiền phòng và dịch vụ">
          <h3>Tiền phòng &amp; dịch vụ hợp đồng</h3>
          <dl className="hb-line-items">
            <div>
              <dt>
                Tiền phòng
                <small>
                  {row.rentPrepaid
                    ? `Đã đóng trước đến ${row.paidThroughDate ? leaseDateLabel(row.paidThroughDate) : 'cuối chu kỳ'}`
                    : row.rentFrom && row.rentThrough
                      ? `${leaseDateLabel(row.rentFrom)} – ${leaseDateLabel(row.rentThrough)}`
                      : `Tháng ${formatBillingMonth(month)}`}
                </small>
              </dt>
              <dd>{row.rentPrepaid ? 'Đã đóng trước' : amountText(row.rentAmount)}</dd>
            </div>

            {services.length > 0 ? (
              services.map((svc, idx) => (
                <div key={`${svc.sourceKey || svc.code || svc.name}-${idx}`}>
                  <dt>
                    {svc.name}
                    <small>
                      {svc.billingMethod === 'PER_PERSON' ? 'Theo người' : 'Cố định'}
                      {svc.quantity != null && svc.unitPrice != null
                        ? ` · ${svc.quantity} × ${amountText(svc.unitPrice)}`
                        : ''}
                      {svc.periodFrom && svc.periodThrough
                        ? ` · ${leaseDateLabel(svc.periodFrom)} – ${leaseDateLabel(svc.periodThrough)}`
                        : ''}
                      {svc.alreadyBilled ? ' · Đã lập HĐ' : ' · Đến hạn'}
                    </small>
                  </dt>
                  <dd>{amountText(svc.amount)}</dd>
                </div>
              ))
            ) : (
              <div>
                <dt>Dịch vụ hợp đồng</dt>
                <dd style={{ color: '#64748b', fontWeight: 500 }}>Không có dịch vụ phát sinh</dd>
              </div>
            )}
          </dl>
        </section>

        {/* Related Invoices & Prior Debt */}
        <section className="hb-detail-section" aria-label="Hóa đơn liên quan và công nợ kỳ trước">
          <h3>Hóa đơn liên quan &amp; công nợ</h3>

          {bill && (
            <div className="hb-obligation-item" style={{ marginBottom: 8 }}>
              <div>
                <strong>Hóa đơn kỳ hiện tại {formatBillCode(bill.id)}</strong>
                <div className="hb-cell-secondary">
                  Tổng {amountText(bill.totalAmount)} · Còn nợ {amountText(bill.outstanding)}
                </div>
              </div>
              <button
                type="button"
                className="hb-btn hb-btn-secondary hb-btn-sm"
                /* hiển thị phụ thuộc bill. E01528. Tra nơi truyền E00707. Đích có thể có A00315. */ onClick={() => onOpenDetail?.(bill)}
              >
                <Eye size={13} aria-hidden="true" />
                <span>Mở hóa đơn</span>
              </button>
            </div>
          )}

          {!bill && cov && (
            <div className="hb-obligation-item" style={{ marginBottom: 8 }}>
              <div>
                <strong>Hóa đơn gốc chu kỳ {formatBillCode(cov.id)} (Kỳ {formatBillingMonth(cov.month)})</strong>
                <div className="hb-cell-secondary">
                  Tổng {amountText(cov.totalAmount)} · Đã thu {amountText(cov.paidAmount)} · Còn nợ {amountText(cov.outstanding)}
                </div>
              </div>
              <button
                type="button"
                className={`hb-btn hb-btn-sm ${vndValue(cov.outstanding) > 0n ? 'hb-btn-primary' : 'hb-btn-secondary'}`}
                /* hiển thị phụ thuộc !bill && cov. E01529. Tra nơi truyền E00708. Đích có thể có A00315. */ onClick={() => onOpenDetailById?.(cov.id)}
              >
                {vndValue(cov.outstanding) > 0n ? <CreditCard size={13} /> : <Eye size={13} />}
                <span>{vndValue(cov.outstanding) > 0n ? 'Thu tiền' : 'Xem hóa đơn'}</span>
              </button>
            </div>
          )}

          {priorDebtBills.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="hb-info-callout" role="status">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>
                  Phòng đang có <strong>{priorDebtBills.length} hóa đơn kỳ trước</strong> còn nợ{' '}
                  <strong>{money(totalPriorDebt)}</strong>.
                </span>
              </div>
              {priorDebtBills.map(oldBill => (
                <div key={oldBill.id} className="hb-obligation-item">
                  <div>
                    <strong>{formatBillCode(oldBill.id)} · Kỳ {formatBillingMonth(oldBill.month)}</strong>
                    <div className="hb-cell-secondary is-danger">
                      Còn nợ {amountText(oldBill.outstanding)} · Hạn {leaseDateLabel(oldBill.dueDate)}
                    </div>
                  </div>
                  <button
                    type="button"
                    className="hb-btn hb-btn-primary hb-btn-sm"
                    /* hiển thị phụ thuộc nhánh của priorDebtBills.length > 0. E01530. Tra nơi truyền E00707. Đích có thể có A00315. */ onClick={() => onOpenDetail?.(oldBill)}
                  >
                    <CreditCard size={13} aria-hidden="true" />
                    <span>Thu tiền</span>
                  </button>
                </div>
              ))}
            </div>
          ) : !bill && !cov ? (
            <p className="hb-cell-secondary">
              <FileText size={13} style={{ verticalAlign: 'middle', marginRight: 5 }} aria-hidden="true" />
              Chưa có hóa đơn tiền phòng &amp; dịch vụ nào phát hành trong kỳ này.
            </p>
          ) : null}
        </section>
      </div>
    </HostDrawer>
  );
}
