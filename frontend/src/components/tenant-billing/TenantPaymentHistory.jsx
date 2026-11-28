import { CheckCircle2, Clock, FileText, Receipt } from 'lucide-react';
import { formatBillingMonth, formatRoomCode, paymentMethods, vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import { invoiceTypeMeta, submissionStatusMeta } from './tenant-billing-helpers.js';

export default function TenantPaymentHistory({
  history,
  loading,
  error,
  onRetry,
  onOpenBill,
}) {
  const confirmedPayments = history?.confirmedPayments || [];
  const paymentSubmissions = history?.paymentSubmissions || [];

  if (loading) {
    return (
      <div className="tb-skeleton-list" role="status" aria-label="Đang tải lịch sử thanh toán">
        <div className="tb-skeleton-row" />
        <div className="tb-skeleton-row" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="tb-state-card" role="alert">
        <div className="tb-state-icon is-error" aria-hidden="true">
          <Clock size={24} />
        </div>
        <h3>Không thể tải lịch sử thanh toán</h3>
        <p>{error}</p>
        <button type="button" className="tb-btn tb-btn-primary" onClick={onRetry}>
          Thử lại
        </button>
      </div>
    );
  }

  if (confirmedPayments.length === 0 && paymentSubmissions.length === 0) {
    return (
      <div className="tb-state-card" role="status">
        <div className="tb-state-icon" aria-hidden="true">
          <Receipt size={24} />
        </div>
        <h3>Chưa có giao dịch thanh toán nào</h3>
        <p>
          Khi bạn gửi yêu cầu xác nhận thanh toán hoặc chủ trọ xác nhận đã nhận tiền, toàn bộ lịch sử giao dịch sẽ hiển thị minh bạch tại đây.
        </p>
      </div>
    );
  }

  return (
    <div className="tb-history-grid">
      {/* Confirmed Payments */}
      <section className="tb-panel-card" aria-label="Lịch sử thanh toán đã xác nhận">
        <div className="tb-panel-head">
          <div>
            <h2>Giao dịch đã xác nhận ({confirmedPayments.length})</h2>
            <p>Các khoản thanh toán đã được chủ trọ kiểm tra và ghi nhận trừ công nợ.</p>
          </div>
          <span className="tb-badge is-paid">
            <CheckCircle2 size={13} aria-hidden="true" />
            Đã xác nhận
          </span>
        </div>

        {confirmedPayments.length === 0 ? (
          <div className="tb-notice-box">
            <Clock size={16} aria-hidden="true" />
            <span>Chưa có giao dịch nào được chủ trọ xác nhận.</span>
          </div>
        ) : (
          <ul className="tb-timeline">
            {confirmedPayments.map(item => {
              const typeInfo = invoiceTypeMeta(item.invoiceType);
              return (
                <li key={`pay-${item.id}`} className="tb-timeline-item">
                  <div className="tb-timeline-top">
                    <strong className="tb-timeline-amount is-confirmed">
                      +{money(vndValue(item.amount))}
                    </strong>
                    <div className="tb-row-top-meta">
                      <span className="tb-badge is-unpaid">
                        {paymentMethods[item.method] || item.method}
                      </span>
                      <span className="tb-badge is-paid">Đã xác nhận</span>
                    </div>
                  </div>

                  <div className="tb-timeline-meta">
                    <span className="tb-code-pill">{item.billCode}</span>
                    <span className={`tb-type-tag ${typeInfo.toneClass}`}>{typeInfo.label}</span>
                    <span>
                      {item.propertyName} · {formatRoomCode(item.roomNumber)}
                    </span>
                  </div>

                  <div className="tb-timeline-meta">
                    <span>Ngày thanh toán: <strong>{leaseDateLabel(item.paidOn)}</strong></span>
                    {item.month && <span>Kỳ: Tháng {formatBillingMonth(item.month)}</span>}
                    {item.confirmedByName && <span>Xác nhận bởi: {item.confirmedByName}</span>}
                  </div>

                  {item.note && <p className="tb-timeline-note">{item.note}</p>}

                  <div className="tb-timeline-foot">
                    <span />
                    <button
                      type="button"
                      className="tb-btn tb-btn-sm tb-btn-soft"
                      onClick={() => onOpenBill(item.billId)}
                    >
                      <FileText size={13} aria-hidden="true" />
                      <span>Xem hóa đơn</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Submitted Confirmation Requests */}
      <section className="tb-panel-card" aria-label="Yêu cầu xác nhận thanh toán đã gửi">
        <div className="tb-panel-head">
          <div>
            <h2>Yêu cầu xác nhận đã gửi ({paymentSubmissions.length})</h2>
            <p>Các yêu cầu đang chờ chủ trọ đối chiếu không được tính là đã thanh toán cho đến khi được xác nhận.</p>
          </div>
        </div>

        {paymentSubmissions.length === 0 ? (
          <div className="tb-notice-box">
            <Clock size={16} aria-hidden="true" />
            <span>Bạn chưa gửi yêu cầu xác nhận thanh toán nào.</span>
          </div>
        ) : (
          <ul className="tb-timeline">
            {paymentSubmissions.map(sub => {
              const typeInfo = invoiceTypeMeta(sub.invoiceType);
              const subStatus = submissionStatusMeta(sub);
              const reportedAmt = sub.reportedAmount ?? sub.amount;
              const isRejected = sub.submissionStatus === 'REJECTED' || sub.status === 'REJECTED';
              const isConfirmed = sub.submissionStatus === 'CONFIRMED' || sub.status === 'CONFIRMED' || sub.status === 'APPROVED';

              return (
                <li key={`sub-${sub.id}`} className="tb-timeline-item">
                  <div className="tb-timeline-top">
                    <strong className="tb-timeline-amount">
                      {money(vndValue(reportedAmt))}
                    </strong>
                    <span className={`tb-badge ${subStatus.tone}`}>{subStatus.label}</span>
                  </div>

                  {isConfirmed && sub.confirmedAmount && sub.confirmedAmount !== reportedAmt && (
                    <div className="tb-notice-box is-ok">
                      <CheckCircle2 size={15} aria-hidden="true" />
                      <span>Chủ trọ đã xác nhận số tiền thực nhận: <strong>{money(vndValue(sub.confirmedAmount))}</strong></span>
                    </div>
                  )}

                  <div className="tb-timeline-meta">
                    <span className="tb-code-pill">{sub.billCode}</span>
                    <span className={`tb-type-tag ${typeInfo.toneClass}`}>{typeInfo.label}</span>
                    <span>
                      {sub.propertyName} · {formatRoomCode(sub.roomNumber)}
                    </span>
                  </div>

                  <div className="tb-timeline-meta">
                    <span>Ngày báo đã chuyển: <strong>{leaseDateLabel(sub.paidOn)}</strong></span>
                    {sub.month && <span>Kỳ: Tháng {formatBillingMonth(sub.month)}</span>}
                  </div>

                  {sub.note && <p className="tb-timeline-note">Ghi chú của bạn: {sub.note}</p>}
                  {sub.reviewNote && (
                    <p className={`tb-timeline-note ${isRejected ? 'is-rejected' : ''}`}>
                      Phản hồi chủ trọ: {sub.reviewNote}
                    </p>
                  )}

                  <div className="tb-timeline-foot">
                    <span />
                    <button
                      type="button"
                      className="tb-btn tb-btn-sm"
                      onClick={() => onOpenBill(sub.billId)}
                    >
                      <FileText size={13} aria-hidden="true" />
                      <span>{isRejected ? 'Xem & gửi lại' : 'Xem hóa đơn'}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
