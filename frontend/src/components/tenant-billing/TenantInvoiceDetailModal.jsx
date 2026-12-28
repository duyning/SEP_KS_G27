/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý người thuê · hóa đơn.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «tenant-billing-helpers.js», «payment-settings.js», «room-billing.js», «room-types.js», «rooms.js».
 * Được tham chiếu từ «TenantBillsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantInvoiceDetailModal», «handleCopy».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantInvoiceDetailModal.jsx · F00415 · docs/modules/M02.md.
 */
import { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CalendarCheck2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Info,
  LoaderCircle,
  Phone,
  QrCode,
  Upload,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import {
  formatBillingMonth,
  formatRoomCode,
  paymentMethods,
  vndValue,
} from '../../services/room-billing.js';
import { downloadDataUrlImage } from '../../services/payment-settings.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';
import {
  invoicePeriodLabel,
  invoiceStatusMeta,
  invoiceTypeMeta,
  resolveInvoiceType,
  submissionStatusMeta,
} from './tenant-billing-helpers.js';

const WATER_MODE_LABELS = {
  METER: 'Theo đồng hồ (m³)',
  PER_PERSON: 'Theo đầu người',
  FIXED: 'Thu cố định theo phòng',
};

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isDynamicVietQr», «summary», «loading».
 * Nhận «{ detail, loading, error, pdfBusy, onClose, onOpenSubmitPayment, onDownloadPdf, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «resolveInvoiceType», «invoiceTypeMeta», «invoiceStatusMeta», «vndValue», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function TenantInvoiceDetailModal({
  detail,
  loading,
  error,
  pdfBusy,
  onClose,
  onOpenSubmitPayment,
  onDownloadPdf,
}) {
  /* Trạng thái «copiedKey» được cập nhật qua «setCopiedKey». K02032 · Nơi đặt lại gồm handleCopy. */
  const [copiedKey, setCopiedKey] = useState('');

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «curr === key».
   * Nhận «value», «key» từ bên gọi.
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «String», «window.setTimeout».
   * Các lời gọi cập nhật gồm «setCopiedKey».
   * Xử lý lỗi qua «catch».
   * H01822 nhận thao tác từ E02223, E02224, E02225.
   */
  const handleCopy = async (value, key) => {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(curr => (curr === key ? '' : curr)), 1600);
    } catch {
      // Clipboard blocked in non-secure context
    }
  };

  const summary = detail?.summary;
  const invoiceType = resolveInvoiceType(summary);
  const typeInfo = invoiceTypeMeta(invoiceType);
  const statusInfo = invoiceStatusMeta(summary);
  const outstandingVal = vndValue(summary?.outstanding);
  const isCancelled = summary?.status === 'CANCELLED';
  const isPaid = summary?.status === 'PAID' || (!isCancelled && outstandingVal <= 0n);
  const canSubmitPayment = Boolean(detail && !isCancelled && !isPaid && outstandingVal > 0n);

  const paymentQr = detail?.paymentQr || null;
  const paymentDisplay = detail?.paymentDisplay || null;
  const isCashOnly = paymentDisplay?.allowedPaymentMethods === 'CASH';
  const isBankConfigured = Boolean(paymentQr && (paymentQr.bankConfigured ?? paymentQr.configured));
  const isDynamicVietQr = Boolean(paymentQr?.qrPayload);
  const isStaticUploadedQr = Boolean(paymentQr && !isDynamicVietQr && paymentQr.setupMethod === 'UPLOADED_QR');
  const staticWarningText = isDynamicVietQr
    ? null
    : paymentDisplay?.warningMessage || paymentQr?.warningMessage || null;

  const pendingProofs = (detail?.paymentProofs || []).filter(
    p => p.status === 'PENDING' || p.submissionStatus === 'PENDING'
  );
  const showRentItems = invoiceType === 'RENT_AND_SERVICE' || invoiceType === 'LEGACY_COMBINED';
  const showUtilityItems = invoiceType === 'UTILITIES' || invoiceType === 'LEGACY_COMBINED';

  const modalTitle = summary
    ? `Chi tiết hóa đơn ${summary.billCode}`
    : 'Chi tiết hóa đơn';

  return (
    <Modal title={modalTitle} /* «modalTitle» · điểm xử lý onClose. E02219. Tra nơi truyền E03450. */ onClose={onClose} className="tb-modal tb-detail-modal">
      {loading ? (
        <div className="tb-modal-scroll">
          <div className="tb-state-card" role="status">
            <LoaderCircle size={26} className="spin" aria-hidden="true" />
            <h3>Đang tải chi tiết hóa đơn…</h3>
          </div>
        </div>
      ) : error ? (
        <div className="tb-modal-scroll">
          <div className="tb-state-card" role="alert">
            <div className="tb-state-icon is-error" aria-hidden="true">
              <AlertCircle size={24} />
            </div>
            <h3>Không thể mở chi tiết hóa đơn</h3>
            <p>{error}</p>
          </div>
        </div>
      ) : detail && summary ? (
        <>
          <div className="tb-modal-subbar">
            <div className="tb-row-top-meta">
              <span className="tb-code-pill">{summary.billCode}</span>
              <span className={`tb-type-tag ${typeInfo.toneClass}`}>{typeInfo.label}</span>
              <span className={`tb-badge ${statusInfo.tone}`}>{statusInfo.label}</span>
              {summary.overdue && <span className="tb-badge is-overdue">Quá hạn</span>}
              {summary.prepaid && <span className="tb-badge is-prepaid">Đã đóng trước</span>}
            </div>
            <span className="tb-field-hint">
              Kỳ thu: <strong>{invoicePeriodLabel(summary)}</strong>
            </span>
          </div>

          <div className="tb-modal-scroll">
            <div className="tb-detail-columns">
              {/* LEFT COLUMN (55%): Invoice Info, Type-Separated Breakdown, Histories */}
              <div className="tb-detail-col">
                <section className="tb-section-card" aria-label="Thông tin chung hóa đơn">
                  <h3 className="tb-section-title">Thông tin phòng &amp; kỳ thanh toán</h3>
                  <div className="tb-info-grid">
                    <div className="tb-info-item">
                      <span>Nhà trọ</span>
                      <strong>{summary.propertyName}</strong>
                    </div>
                    <div className="tb-info-item">
                      <span>Phòng</span>
                      <strong>{formatRoomCode(summary.roomNumber)}</strong>
                    </div>
                    <div className="tb-info-item">
                      <span>Kỳ thanh toán</span>
                      <strong>{invoicePeriodLabel(summary)}</strong>
                    </div>
                    <div className="tb-info-item">
                      <span>Hạn thanh toán</span>
                      <strong className={summary.overdue ? 'is-overdue' : ''}>
                        {leaseDateLabel(summary.dueDate)}
                      </strong>
                    </div>
                  </div>

                  {summary.prepaid && summary.paidThroughDate && (
                    <div className="tb-notice-box is-info">
                      <CalendarCheck2 size={16} aria-hidden="true" />
                      <span>
                        Bạn đã hoàn tất chu kỳ nhiều tháng này. Đã thanh toán đến{' '}
                        <strong>{leaseDateLabel(summary.paidThroughDate)}</strong>
                        {summary.nextBillingDate
                          ? ` · Kỳ lập hóa đơn tiếp theo: ${leaseDateLabel(summary.nextBillingDate)}.`
                          : '.'}
                      </span>
                    </div>
                  )}

                  {isCancelled && (
                    <div className="tb-notice-box is-danger">
                      <AlertCircle size={16} aria-hidden="true" />
                      <span>Hóa đơn này đã bị hủy. Không cần thanh toán cho mã hóa đơn này.</span>
                    </div>
                  )}
                </section>

                {/* Breakdown strictly separated by invoice type */}
                <section className="tb-section-card" aria-label="Chi tiết các khoản thu">
                  <div className="tb-section-title">
                    <span>
                      {invoiceType === 'UTILITIES'
                        ? 'Chi tiết tiền điện & nước'
                        : invoiceType === 'RENT_AND_SERVICE'
                          ? 'Chi tiết tiền phòng & dịch vụ'
                          : 'Chi tiết các khoản thu'}
                    </span>
                    <span className={`tb-type-tag ${typeInfo.toneClass}`}>{typeInfo.label}</span>
                  </div>

                  <dl className="tb-breakdown-list">
                    {showRentItems && vndValue(detail.rentAmount) > 0n && (
                      <div className="tb-breakdown-row">
                        <dt>
                          <span>Tiền phòng</span>
                          <small>
                            {detail.rentFrom && detail.rentThrough
                              ? `${leaseDateLabel(detail.rentFrom)} – ${leaseDateLabel(detail.rentThrough)}${
                                  Number(summary.billingCycleMonths || 1) > 1
                                    ? ` · Chu kỳ ${summary.billingCycleMonths} tháng`
                                    : ''
                                }`
                              : `Tháng ${formatBillingMonth(summary.month)}`}
                          </small>
                        </dt>
                        <dd>{money(vndValue(detail.rentAmount))}</dd>
                      </div>
                    )}

                    {showUtilityItems && detail.includesElectricity && (
                      <div className="tb-breakdown-row">
                        <dt>
                          <span>Tiền điện</span>
                          {detail.utilitySnapshot?.includesElectricity &&
                          detail.utilitySnapshot.electricityStart != null ? (
                            <small>
                              Chỉ số cũ → mới: {detail.utilitySnapshot.electricityStart} →{' '}
                              {detail.utilitySnapshot.electricityEnd} kWh · Tiêu thụ:{' '}
                              <strong>{detail.utilitySnapshot.electricityConsumption} kWh</strong> ×{' '}
                              {money(vndValue(detail.utilitySnapshot.electricityRate))}/kWh
                            </small>
                          ) : (
                            <small>Chỉ số điện kỳ tháng {formatBillingMonth(summary.month)}</small>
                          )}
                        </dt>
                        <dd>{money(vndValue(detail.electricityAmount))}</dd>
                      </div>
                    )}

                    {showUtilityItems && detail.includesWater && (
                      <div className="tb-breakdown-row">
                        <dt>
                          <span>Tiền nước</span>
                          {detail.utilitySnapshot?.includesWater ? (
                            <small>
                              {WATER_MODE_LABELS[detail.utilitySnapshot.waterMode] || 'Tiền nước'}:{' '}
                              {detail.utilitySnapshot.waterMode === 'METER'
                                ? `${detail.utilitySnapshot.waterStart} → ${detail.utilitySnapshot.waterEnd} m³ (${detail.utilitySnapshot.waterConsumption} m³ × ${money(vndValue(detail.utilitySnapshot.waterRate))}/m³)`
                                : detail.utilitySnapshot.waterMode === 'PER_PERSON'
                                  ? `${detail.utilitySnapshot.occupantCount ?? 0} người × ${money(vndValue(detail.utilitySnapshot.waterRate))}/người`
                                  : `${money(vndValue(detail.utilitySnapshot.waterRate))}/tháng`}
                            </small>
                          ) : (
                            <small>Tiền nước kỳ tháng {formatBillingMonth(summary.month)}</small>
                          )}
                        </dt>
                        <dd>{money(vndValue(detail.waterAmount))}</dd>
                      </div>
                    )}

                    {(detail.charges || []).map((charge, idx) => (
                      <div key={`${charge.label}-${idx}`} className="tb-breakdown-row">
                        <dt>
                          <span>{charge.label}</span>
                          <small>
                            {invoiceType === 'UTILITIES' ? 'Phụ phí điện nước' : 'Dịch vụ theo hợp đồng'}
                          </small>
                        </dt>
                        <dd>{money(vndValue(charge.amount))}</dd>
                      </div>
                    ))}
                  </dl>

                  <div className="tb-totals-box">
                    <div className="tb-totals-row">
                      <span>Tổng phải thu</span>
                      <strong>{money(vndValue(summary.totalAmount))}</strong>
                    </div>
                    <div className="tb-totals-row is-paid">
                      <span>Đã thanh toán (đã xác nhận)</span>
                      <strong>{money(vndValue(summary.paidAmount))}</strong>
                    </div>
                    <div className={`tb-totals-row is-outstanding ${outstandingVal > 0n ? 'has-debt' : ''}`}>
                      <span>Còn phải thanh toán</span>
                      <strong>{money(outstandingVal)}</strong>
                    </div>
                  </div>
                </section>

                {/* Confirmed Payment History for this Invoice */}
                <section className="tb-section-card" aria-label="Lịch sử thanh toán đã xác nhận của hóa đơn">
                  <h3 className="tb-section-title">
                    <span>Lịch sử thanh toán đã xác nhận ({detail.payments?.length || 0})</span>
                  </h3>
                  {!detail.payments || detail.payments.length === 0 ? (
                    <div className="tb-notice-box">
                      <Clock size={15} aria-hidden="true" />
                      <span>Chưa có giao dịch thanh toán nào được chủ trọ xác nhận cho hóa đơn này.</span>
                    </div>
                  ) : (
                    <ul className="tb-timeline">
                      {detail.payments.map((payment, idx) => (
                        <li key={payment.id} className="tb-timeline-item">
                          <div className="tb-timeline-top">
                            <strong className="tb-timeline-amount is-confirmed">
                              +{money(vndValue(payment.amount))}
                            </strong>
                            <span className="tb-badge is-paid">
                              {paymentMethods[payment.method] || payment.method} · Đã xác nhận
                            </span>
                          </div>
                          <div className="tb-timeline-meta">
                            <span>Lần {detail.payments.length - idx}</span>
                            <span>Ngày thanh toán: <strong>{leaseDateLabel(payment.paidOn)}</strong></span>
                          </div>
                          {payment.note && <p className="tb-timeline-note">{payment.note}</p>}
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                {/* Submitted Confirmation Requests */}
                {detail.paymentProofs?.length > 0 && (
                  <section className="tb-section-card" aria-label="Yêu cầu xác nhận thanh toán đã gửi">
                    <h3 className="tb-section-title">
                      <span>Yêu cầu xác nhận đã gửi ({detail.paymentProofs.length})</span>
                    </h3>
                    <ul className="tb-timeline">
                      {detail.paymentProofs.map(proof => {
                        const subMeta = submissionStatusMeta(proof);
                        const isRejected = proof.status === 'REJECTED' || proof.submissionStatus === 'REJECTED';
                        const isConfirmed = proof.status === 'APPROVED' || proof.submissionStatus === 'CONFIRMED';

                        return (
                          <li key={proof.id} className="tb-timeline-item">
                            <div className="tb-timeline-top">
                              <strong className="tb-timeline-amount">
                                {money(vndValue(proof.amount))}
                              </strong>
                              <span className={`tb-badge ${subMeta.tone}`}>{subMeta.label}</span>
                            </div>
                            <div className="tb-timeline-meta">
                              <span>Ngày báo chuyển: <strong>{leaseDateLabel(proof.paidOn)}</strong></span>
                              {isConfirmed && proof.confirmedAmount && proof.confirmedAmount !== proof.amount && (
                                <span>
                                  Chủ trọ xác nhận: <strong>{money(vndValue(proof.confirmedAmount))}</strong>
                                </span>
                              )}
                            </div>
                            {proof.note && <p className="tb-timeline-note">Ghi chú: {proof.note}</p>}
                            {proof.reviewNote && (
                              <p className={`tb-timeline-note ${isRejected ? 'is-rejected' : ''}`}>
                                Phản hồi chủ trọ: {proof.reviewNote}
                              </p>
                            )}
                            {isRejected && canSubmitPayment && (
                              <div className="tb-timeline-foot">
                                <span />
                                <button
                                  type="button"
                                  className="tb-btn tb-btn-sm tb-btn-soft"
                                  /* «Gửi lại yêu cầu xác nhận» · hiển thị phụ thuộc isRejected && canSubmitPayment. E02220. Tra nơi truyền E03451. */ onClick={onOpenSubmitPayment}
                                >
                                  Gửi lại yêu cầu xác nhận
                                </button>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                )}

                {/* Host Contact */}
                {detail.hostContact && (
                  <section className="tb-section-card" aria-label="Thông tin liên hệ chủ trọ">
                    <h3 className="tb-section-title">Liên hệ chủ trọ</h3>
                    <div className="tb-host-contact-row">
                      <span>
                        <strong>{detail.hostContact.name}</strong>
                        {detail.hostContact.contactInfo ? ` · ${detail.hostContact.contactInfo}` : ''}
                      </span>
                      {detail.hostContact.phone && (
                        <a /* Đích theo href · hiển thị phụ thuộc detail.hostContact.phone. E02221. */ href={`tel:${detail.hostContact.phone}`}>{detail.hostContact.phone}</a>
                      )}
                    </div>
                  </section>
                )}
              </div>

              {/* RIGHT COLUMN (45%): Outstanding, Dynamic VietQR, Copy Fields, Primary CTA */}
              <div className="tb-detail-col">
                <section className="tb-section-card is-payment-panel" aria-label="Thanh toán hóa đơn">
                  <div className="tb-pay-hero">
                    <div className="tb-pay-hero-top">
                      <span className="tb-pay-hero-label">Còn phải thanh toán</span>
                      <span className={`tb-badge ${statusInfo.tone}`}>{statusInfo.label}</span>
                    </div>
                    <div
                      className={`tb-pay-hero-amount ${
                        isPaid ? 'is-done' : summary.overdue ? 'is-overdue' : ''
                      }`}
                    >
                      {money(outstandingVal)}
                    </div>
                    <div className="tb-pay-hero-meta">
                      <span>Tổng: <strong>{money(vndValue(summary.totalAmount))}</strong></span>
                      <span>Đã trả: <strong>{money(vndValue(summary.paidAmount))}</strong></span>
                    </div>
                  </div>

                  {/* QR / Payment Instructions */}
                  {isCancelled ? (
                    <div className="tb-notice-box is-danger">
                      <AlertCircle size={16} aria-hidden="true" />
                      <span>Hóa đơn đã hủy — không hiển thị mã QR thanh toán.</span>
                    </div>
                  ) : isPaid ? (
                    <div className="tb-notice-box is-ok">
                      <CheckCircle2 size={16} aria-hidden="true" />
                      <span>
                        Hóa đơn đã thanh toán đủ — không hiển thị mã QR thu tiền.
                      </span>
                    </div>
                  ) : isCashOnly ? (
                    <div className="tb-notice-box is-info">
                      <Info size={16} aria-hidden="true" />
                      <span>
                        {paymentDisplay?.paymentInstruction ||
                          'Chủ trọ hiện áp dụng hình thức thu tiền mặt trực tiếp cho hóa đơn này.'}
                      </span>
                    </div>
                  ) : !isBankConfigured ? (
                    <div className="tb-notice-box is-warn">
                      <AlertTriangle size={16} aria-hidden="true" />
                      <span>
                        Chủ trọ chưa thiết lập thông tin tài khoản nhận tiền cho nhà trọ này. Vui lòng liên hệ chủ trọ để nhận hướng dẫn thanh toán.
                      </span>
                    </div>
                  ) : (
                    <div className="tb-qr-card">
                      <div className="tb-qr-head">
                        <span className="tb-qr-title">
                          <QrCode size={15} aria-hidden="true" />
                          {isStaticUploadedQr ? 'Mã QR chuyển khoản của chủ trọ' : 'Quét VietQR thanh toán'}
                        </span>
                        <span className={`tb-badge ${isDynamicVietQr ? 'is-paid' : 'is-pending'}`}>
                          {isDynamicVietQr ? 'VietQR động' : 'QR tĩnh'}
                        </span>
                      </div>

                      {paymentQr?.qrDataUrl && (paymentDisplay ? paymentDisplay.showQr !== false : true) && (
                        <div className="tb-qr-visual">
                          <div className="tb-qr-frame">
                            <img
                              src={paymentQr.qrDataUrl}
                              alt={`Mã QR thanh toán ${paymentQr.transferContent || summary.billCode}`}
                              className="tb-qr-img"
                            />
                          </div>
                          <button
                            type="button"
                            className="tb-btn tb-btn-sm"
                            /* hiển thị phụ thuộc paymentQr?.qrDataUrl && (paymentDisplay ? paymentDisplay.showQr !== false : true). E02222 → H02979. */ onClick={() =>
                              downloadDataUrlImage(
                                paymentQr.qrDataUrl,
                                `VietQR-${summary.billCode}-${summary.roomNumber}.png`
                              )
                            }
                          >
                            <Download size={14} aria-hidden="true" />
                            <span>Tải ảnh QR</span>
                          </button>
                        </div>
                      )}

                      <div className="tb-qr-fields">
                        {(paymentQr.bankShortName || paymentQr.bankName) && (
                          <div className="tb-qr-field">
                            <div className="tb-qr-field-copy">
                              <span>Ngân hàng</span>
                              <strong>{paymentQr.bankShortName || paymentQr.bankName}</strong>
                            </div>
                          </div>
                        )}

                        {paymentQr.accountHolder && (
                          <div className="tb-qr-field">
                            <div className="tb-qr-field-copy">
                              <span>Chủ tài khoản</span>
                              <strong>{paymentQr.accountHolder}</strong>
                            </div>
                          </div>
                        )}

                        {paymentQr.accountNumber && (
                          <div className="tb-qr-field">
                            <div className="tb-qr-field-copy">
                              <span>Số tài khoản</span>
                              <strong className="is-mono">{paymentQr.accountNumber}</strong>
                            </div>
                            <button
                              type="button"
                              className={`tb-copy-btn ${copiedKey === 'account' ? 'is-copied' : ''}`}
                              /* hiển thị phụ thuộc paymentQr.accountNumber · xét !value · cập nhật qua setCopiedKey. E02223 → H01822. */ onClick={() => handleCopy(paymentQr.accountNumber, 'account')}
                            >
                              {copiedKey === 'account' ? <Check size={12} /> : <Copy size={12} />}
                              <span>{copiedKey === 'account' ? 'Đã chép' : 'Sao chép'}</span>
                            </button>
                          </div>
                        )}

                        <div className="tb-qr-field">
                          <div className="tb-qr-field-copy">
                            <span>Số tiền chuyển khoản</span>
                            <strong className="is-amount">
                              {money(vndValue(paymentQr.amount || summary.outstanding))}
                            </strong>
                          </div>
                          <button
                            type="button"
                            className={`tb-copy-btn ${copiedKey === 'amount' ? 'is-copied' : ''}`}
                            /* hiển thị phụ thuộc nhánh của !isBankConfigured · xét !value · cập nhật qua setCopiedKey. E02224 → H01822. */ onClick={() => handleCopy(String(paymentQr.amount || summary.outstanding), 'amount')}
                          >
                            {copiedKey === 'amount' ? <Check size={12} /> : <Copy size={12} />}
                            <span>{copiedKey === 'amount' ? 'Đã chép' : 'Sao chép'}</span>
                          </button>
                        </div>

                        {paymentQr.transferContent && (
                          <div className="tb-qr-field">
                            <div className="tb-qr-field-copy">
                              <span>Nội dung chuyển khoản</span>
                              <strong className="is-mono">{paymentQr.transferContent}</strong>
                            </div>
                            <button
                              type="button"
                              className={`tb-copy-btn ${copiedKey === 'content' ? 'is-copied' : ''}`}
                              /* hiển thị phụ thuộc paymentQr.transferContent · xét !value · cập nhật qua setCopiedKey. E02225 → H01822. */ onClick={() => handleCopy(paymentQr.transferContent, 'content')}
                            >
                              {copiedKey === 'content' ? <Check size={12} /> : <Copy size={12} />}
                              <span>{copiedKey === 'content' ? 'Đã chép' : 'Sao chép'}</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {isDynamicVietQr && (
                        <div className="tb-notice-box is-info">
                          <Info size={15} aria-hidden="true" />
                          <span>
                            Ứng dụng ngân hàng hỗ trợ VietQR sẽ tự điền đúng số tiền còn lại và nội dung chuyển khoản khi bạn quét mã.
                          </span>
                        </div>
                      )}

                      {staticWarningText && (
                        <div className="tb-notice-box is-warn">
                          <AlertTriangle size={15} aria-hidden="true" />
                          <span>{staticWarningText}</span>
                        </div>
                      )}

                      {paymentDisplay?.paymentInstruction && (
                        <p className="tb-field-hint">{paymentDisplay.paymentInstruction}</p>
                      )}
                    </div>
                  )}

                  {pendingProofs.length > 0 && canSubmitPayment && (
                    <div className="tb-notice-box is-warn">
                      <Clock size={16} aria-hidden="true" />
                      <span>
                        Bạn đang có {pendingProofs.length} yêu cầu xác nhận thanh toán chờ chủ trọ đối chiếu. Hóa đơn sẽ cập nhật ngay khi chủ trọ xác nhận.
                      </span>
                    </div>
                  )}

                  {canSubmitPayment && (
                    <div className="tb-cta-stack">
                      <button
                        type="button"
                        className="tb-btn tb-btn-primary"
                        /* hiển thị phụ thuộc canSubmitPayment. E02226. Tra nơi truyền E03451. */ onClick={onOpenSubmitPayment}
                      >
                        <Upload size={16} aria-hidden="true" />
                        <span>Tôi đã thanh toán</span>
                      </button>
                      <span className="tb-field-hint">
                        Sau khi chuyển khoản hoặc đóng tiền, gửi yêu cầu để chủ trọ kiểm tra và xác nhận thủ công.
                      </span>
                    </div>
                  )}
                </section>
              </div>
            </div>
          </div>

          <footer className="tb-modal-footer">
            <div className="tb-modal-footer-group">
              <button
                type="button"
                className="tb-btn tb-btn-sm"
                disabled={pdfBusy}
                /* khóa khi pdfBusy · hiển thị phụ thuộc nhánh của detail && summary. E02227. Tra nơi truyền E03452. */ onClick={onDownloadPdf}
              >
                <Download size={14} aria-hidden="true" />
                <span>{pdfBusy ? 'Đang tạo PDF…' : 'Tải hóa đơn PDF'}</span>
              </button>
              {detail.hostContact?.phone && (
                <a className="tb-btn tb-btn-sm" /* Đích theo href · hiển thị phụ thuộc detail.hostContact?.phone. E02228. */ href={`tel:${detail.hostContact.phone}`}>
                  <Phone size={14} aria-hidden="true" />
                  <span>Liên hệ chủ trọ</span>
                </a>
              )}
            </div>
            <button type="button" className="tb-btn tb-btn-sm" /* «Đóng» · hiển thị phụ thuộc nhánh của detail && summary. E02229. Tra nơi truyền E03450. */ onClick={onClose}>
              Đóng
            </button>
          </footer>
        </>
      ) : null}
    </Modal>
  );
}
