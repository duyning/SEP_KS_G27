import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Ban,
  Bell,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  Edit3,
  LoaderCircle,
  Mail,
  RefreshCw,
  Send,
  User,
  XCircle,
} from 'lucide-react';
import HostDrawer from '../HostDrawer.jsx';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import BillingStatusBadge from './BillingStatusBadge.jsx';
import BillingPaymentForm from './BillingPaymentForm.jsx';
import InvoicePaymentQR from './InvoicePaymentQR.jsx';
import { invoicePaymentApi } from '../../services/payment-settings.js';
import {
  billPaidPercent,
  dispatchStatuses,
  emailStatuses,
  formatBillingMonth,
  formatRoomCode,
  formatVndInput,
  notificationChannelLabels,
  paymentKey,
  paymentMethods,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { formatFloorHeading } from '../../services/host-management.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

const amountText = value => money(vndValue(value));
const deliveryLabels = {
  QUEUED: { text: 'Chờ gửi', tone: 'is-muted' },
  SKIPPED: { text: 'Bỏ qua', tone: 'is-muted' },
  FAILED: { text: 'Gửi lỗi', tone: 'is-danger' },
  SENT: { text: 'Đã gửi', tone: 'is-ok' },
  DELIVERED: { text: 'Đã chuyển phát', tone: 'is-ok' },
};

export default function BillingDetailDrawer({
  bill: initialBill,
  detail,
  propertyId,
  floor,
  today,
  busy,
  error,
  onClose,
  onEditDraft,
  onIssue,
  onCancelBill,
  onOpenSend,
  onSendEmail,
  onRemindEmail,
  onPayment,
  onApproveProof,
  onRejectProof,
}) {
  const bill = detail?.bill || initialBill;
  const [mode, setMode] = useState(''); // '' | 'pay' | 'issue'
  const [paymentDirty, setPaymentDirty] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [cancellingOpen, setCancellingOpen] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [rejectingProof, setRejectingProof] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [confirmingProof, setConfirmingProof] = useState(null);
  const [confirmAmount, setConfirmAmount] = useState('');
  const [confirmDate, setConfirmDate] = useState('');
  const [confirmNote, setConfirmNote] = useState('');
  const [confirmError, setConfirmError] = useState('');
  const [draftPreview, setDraftPreview] = useState(null);

  const isDraft = bill.status === 'DRAFT';
  const isCancelled = bill.status === 'CANCELLED';
  const canCancel = !isCancelled && vndValue(bill.paidAmount) === 0n && typeof onCancelBill === 'function';

  useEffect(() => {
    if (!isDraft || !bill?.id) {
      setDraftPreview(null);
      return;
    }
    const controller = new AbortController();
    invoicePaymentApi
      .hostPreview(bill.id, controller.signal)
      .then(data => {
        if (!controller.signal.aborted) setDraftPreview(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setDraftPreview(null);
      });
    return () => controller.abort();
  }, [isDraft, bill?.id, bill?.revision]);
  const outstanding = vndValue(bill.outstanding);
  const paidPct = billPaidPercent(bill);
  const alreadySent = bill.sendCount > 0 || bill.dispatchStatus === 'SENT';
  const snap = bill.utilitySnapshot;

  const requestClose = () => {
    if (busy) return;
    if (mode === 'pay' && paymentDirty) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  const footer = (
    <div className="hm-drawer-footer-bar">
      <button type="button" className="hm-btn" disabled={busy} onClick={requestClose}>
        Đóng
      </button>

      {mode === '' && (
        <div className="hb-drawer-footer-right">
          {canCancel && (
            <button
              type="button"
              className="hm-btn"
              disabled={busy}
              onClick={() => {
                setCancelReason('');
                setCancellingOpen(true);
              }}
            >
              <Ban size={15} aria-hidden="true" />
              <span>Hủy hóa đơn</span>
            </button>
          )}
          {isDraft && onEditDraft && (
            <button type="button" className="hm-btn" disabled={busy} onClick={onEditDraft}>
              <Edit3 size={15} aria-hidden="true" />
              <span>Chỉnh bản nháp</span>
            </button>
          )}
          {isDraft && (
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={busy}
              onClick={() => setMode('issue')}
            >
              <Send size={15} aria-hidden="true" />
              <span>Phát hành hóa đơn</span>
            </MotionButton>
          )}
          {!isDraft && !isCancelled && onOpenSend && (
            <button
              type="button"
              className="hm-btn"
              disabled={busy}
              onClick={() => onOpenSend(bill)}
            >
              {alreadySent ? <RefreshCw size={15} aria-hidden="true" /> : <Send size={15} aria-hidden="true" />}
              <span>{alreadySent ? 'Gửi lại thông báo' : 'Gửi người thuê'}</span>
            </button>
          )}
          {!isDraft && !isCancelled && outstanding > 0n && (
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={busy}
              onClick={() => setMode('pay')}
            >
              <CreditCard size={15} aria-hidden="true" />
              <span>Ghi nhận thanh toán</span>
            </MotionButton>
          )}
        </div>
      )}

      {mode === 'issue' && (
        <div className="hb-drawer-footer-right">
          <button type="button" className="hm-btn" disabled={busy} onClick={() => setMode('')}>
            Quay lại
          </button>
          <MotionButton
            type="button"
            className="hm-btn hm-btn-primary"
            disabled={busy}
            onClick={() => onIssue(bill, () => setMode(''))}
          >
            {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <CheckCircle2 size={15} aria-hidden="true" />}
            <span>{busy ? 'Đang phát hành…' : 'Xác nhận phát hành'}</span>
          </MotionButton>
        </div>
      )}
    </div>
  );

  return (
    <>
      <HostDrawer
        className="hb-drawer-detail"
        size="md"
        kicker={`${
          bill.invoiceType === 'UTILITIES' || bill.kind === 'UTILITIES'
            ? 'Hóa đơn tiền điện & nước'
            : bill.invoiceType === 'LEGACY_COMBINED'
              ? 'Hóa đơn gộp trước đây'
              : 'Hóa đơn tiền phòng & dịch vụ'
        } · Kỳ ${formatBillingMonth(bill.month)}`}
        title={isDraft ? 'Hóa đơn nháp' : isCancelled ? 'Hóa đơn đã hủy' : 'Chi tiết hóa đơn'}
        badge={<BillingStatusBadge bill={bill} />}
        subtitle={`${formatRoomCode(bill.roomNumber)}${floor ? ` · ${formatFloorHeading(floor)}` : ''} · ${bill.tenantName}`}
        onClose={requestClose}
        footer={footer}
      >
        <div className="hb-drawer-stack">
          {/* META STRIP */}
          <div className="hb-detail-meta">
            <div>
              <User size={14} aria-hidden="true" />
              <span>Người thuê: <strong>{bill.tenantName}</strong></span>
            </div>
            <div>
              <Calendar size={14} aria-hidden="true" />
              <span>
                Hạn thanh toán:{' '}
                <strong className={bill.overdue ? 'is-danger-text' : ''}>
                  {leaseDateLabel(bill.dueDate)}
                </strong>
              </span>
            </div>
          </div>

          {/* LINE ITEMS BREAKDOWN */}
          <section className="hb-detail-section" aria-label="Chi tiết khoản thu">
            <h3>Chi tiết khoản thu</h3>
            <dl className="hb-line-items">
              {vndValue(bill.rentAmount) > 0n && (
                <div>
                  <dt>
                    Tiền phòng
                    {bill.rentFrom && bill.rentThrough && (
                      <small>{leaseDateLabel(bill.rentFrom)} – {leaseDateLabel(bill.rentThrough)}</small>
                    )}
                  </dt>
                  <dd>{amountText(bill.rentAmount)}</dd>
                </div>
              )}

              {bill.includesUtilities && (
                <>
                  <div>
                    <dt>
                      Tiền điện
                      {snap?.includesElectricity && snap.electricityStart != null && (
                        <small>
                          {snap.electricityStart} → {snap.electricityEnd} kWh ({snap.electricityConsumption} kWh × {amountText(snap.electricityRate)}/kWh)
                        </small>
                      )}
                    </dt>
                    <dd>{amountText(bill.electricityAmount)}</dd>
                  </div>
                  <div>
                    <dt>
                      Tiền nước
                      {snap?.includesWater && (
                        <small>
                          {snap.waterMode === 'METER'
                            ? `${snap.waterStart} → ${snap.waterEnd} m³ (${snap.waterConsumption} m³ × ${amountText(snap.waterRate)}/m³)`
                            : snap.waterMode === 'PER_PERSON'
                              ? `Theo đầu người: ${snap.occupantCount ?? 0} người × ${amountText(snap.waterRate)}/người`
                              : `Thu cố định: ${amountText(snap.waterRate)}/tháng`}
                        </small>
                      )}
                    </dt>
                    <dd>{amountText(bill.waterAmount)}</dd>
                  </div>
                </>
              )}

              {(bill.charges || []).map((charge, idx) => (
                <div key={`${charge.label}-${idx}`}>
                  <dt>{charge.label}</dt>
                  <dd>{amountText(charge.amount)}</dd>
                </div>
              ))}
            </dl>

            <div className="hb-detail-totals">
              <div>
                <span>Tổng phải thu</span>
                <strong>{amountText(bill.totalAmount)}</strong>
              </div>
              {!isDraft && (
                <>
                  <div>
                    <span>Đã thu ({paidPct}%)</span>
                    <strong className="is-success">{amountText(bill.paidAmount)}</strong>
                  </div>
                  <div className={`hb-detail-outstanding ${outstanding > 0n ? 'has-debt' : 'is-done'}`}>
                    <span>Còn phải thu</span>
                    <strong>{amountText(bill.outstanding)}</strong>
                  </div>
                </>
              )}
            </div>

            {!isDraft && (
              <div className="hb-progress is-lg" aria-hidden="true">
                <span
                  className={`hb-progress-fill ${paidPct === 100 ? 'is-done' : ''}`}
                  style={{ width: `${paidPct}%` }}
                />
              </div>
            )}

            {!isDraft && vndValue(bill.overpaidAmount) > 0n && (
              <div className="hb-info-callout" role="status" style={{ marginTop: '10px' }}>
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  Người thuê đã chuyển dư <strong>{amountText(bill.overpaidAmount)}</strong>. Công nợ hóa đơn đã chốt về 0 đ (không âm).
                </span>
              </div>
            )}
          </section>

          {/* DRAFT PAYMENT RECIPIENT & QR PREVIEW (does NOT issue invoice) */}
          {isDraft && draftPreview && (
            <InvoicePaymentQR
              paymentQr={{
                bankConfigured: draftPreview.bankConfigured,
                paid: false,
                setupMethod: draftPreview.setupMethod,
                qrImageUrl: draftPreview.qrImageUrl,
                warningMessage: draftPreview.warningMessage,
                qrDataUrl: draftPreview.qrPngDataUrl,
                qrPayload: draftPreview.qrPayload,
                bankCode: draftPreview.bankCode,
                bankShortName: draftPreview.bankShortName || draftPreview.bankName,
                bankName: draftPreview.bankName,
                accountNumber: draftPreview.accountNumber,
                accountHolder: draftPreview.accountHolder,
                amount: draftPreview.remainingAmount,
                transferContent: draftPreview.transferContent || 'Mã thanh toán tạo khi phát hành',
                reconciliationStatus: 'DISCONNECTED',
              }}
              paymentDisplay={draftPreview.displayConfig}
              propertyId={propertyId}
            />
          )}

          {/* DYNAMIC VIETQR PAYMENT BLOCK */}
          {!isDraft && detail?.paymentQr && (
            <InvoicePaymentQR paymentQr={detail.paymentQr} propertyId={propertyId} />
          )}

          {/* ISSUE CONFIRMATION BANNER */}
          {mode === 'issue' && (
            <div className="hb-confirm-callout" role="status">
              <AlertTriangle size={18} aria-hidden="true" />
              <div>
                <strong>Xác nhận phát hành hóa đơn?</strong>
                <p>
                  Sau khi phát hành, tổng tiền {amountText(bill.totalAmount)} và hạn thanh toán{' '}
                  {leaseDateLabel(bill.dueDate)} sẽ được chốt vào công nợ chính thức và không thể chỉnh sửa bản nháp.
                </p>
              </div>
            </div>
          )}

          {/* INLINE PAYMENT FORM */}
          {mode === 'pay' && (
            <BillingPaymentForm
              bill={bill}
              today={today}
              busy={busy}
              error={error}
              onDirtyChange={setPaymentDirty}
              onCancel={() => {
                setPaymentDirty(false);
                setMode('');
              }}
              onSubmit={(body, done) =>
                onPayment(bill.id, body, () => {
                  done();
                  setMode('');
                })
              }
            />
          )}

          {error && mode !== 'pay' && (
            <p className="hb-inline-error" role="alert">
              {error}
            </p>
          )}

          {/* TENANT TRANSFER PROOFS FOR VERIFICATION */}
          {!isDraft && detail?.paymentProofs?.length > 0 && (
            <section className="hb-detail-section" aria-label="Minh chứng chuyển khoản từ người thuê">
              <div className="hb-section-head">
                <h3>Minh chứng chuyển khoản</h3>
                <span className="hb-count-pill">{detail.paymentProofs.length} yêu cầu</span>
              </div>
              <ul className="hb-proof-list">
                {detail.paymentProofs.map(proof => (
                  <li key={proof.id} className={`hb-proof-card is-${proof.status.toLowerCase()}`}>
                    <div className="hb-history-top">
                      <strong>{amountText(proof.amount)}</strong>
                      <span className={`hb-mini-status ${proof.status === 'APPROVED' ? 'is-ok' : proof.status === 'REJECTED' ? 'is-danger' : 'is-warn'}`}>
                        {proof.status === 'APPROVED' ? 'Đã xác nhận' : proof.status === 'REJECTED' ? 'Đã từ chối' : 'Chờ chủ trọ xác nhận'}
                      </span>
                    </div>
                    <div className="hb-history-meta">
                      <span>Ngày chuyển: {leaseDateLabel(proof.paidOn)}</span>
                    </div>
                    {proof.note && <p className="hb-history-note">{proof.note}</p>}
                    {proof.proofImageData && (
                      <a href={proof.proofImageData} target="_blank" rel="noreferrer" className="hb-proof-thumb-link">
                        <img src={proof.proofImageData} alt="Ảnh minh chứng chuyển khoản" className="hb-proof-thumb" />
                      </a>
                    )}
                    {proof.reviewNote && <p className="hb-history-note">Ghi chú duyệt: {proof.reviewNote}</p>}
                    {proof.status === 'PENDING' && (
                      <div className="hb-proof-actions">
                        <button
                          type="button"
                          className="hm-btn"
                          disabled={busy}
                          onClick={() => { setRejectingProof(proof); setRejectReason(''); }}
                        >
                          <XCircle size={14} aria-hidden="true" />
                          <span>Từ chối</span>
                        </button>
                        <MotionButton
                          type="button"
                          className="hm-btn hm-btn-primary"
                          disabled={busy}
                          onClick={() => {
                            setConfirmingProof(proof);
                            setConfirmAmount(formatVndInput(proof.amount));
                            setConfirmDate(proof.paidOn || today || new Date().toISOString().slice(0, 10));
                            setConfirmNote(proof.note ? `Xác nhận thanh toán: ${proof.note}` : '');
                            setConfirmError('');
                          }}
                        >
                          <CheckCircle2 size={14} aria-hidden="true" />
                          <span>Xác nhận thanh toán</span>
                        </MotionButton>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* EMAIL DELIVERY STATUS & QUICK ACTIONS */}
          {!isDraft && !isCancelled && (
            <section className="hb-detail-section" aria-label="Trạng thái gửi email hóa đơn">
              <div className="hb-section-head">
                <h3>Gửi hóa đơn qua email</h3>
                <span
                  className={`hb-mini-status ${
                    bill.emailStatus === 'FAILED'
                      ? 'is-danger'
                      : bill.emailStatus === 'SENT'
                        ? 'is-ok'
                        : 'is-warn'
                  }`}
                >
                  {emailStatuses[bill.emailStatus || 'NOT_SENT'] || 'Chưa gửi email'}
                </span>
              </div>
              <div className="hb-history-meta" style={{ marginBottom: 8 }}>
                <span>
                  <Mail size={13} aria-hidden="true" style={{ verticalAlign: '-2px', marginRight: 4 }} />
                  {bill.emailRecipient || 'Chưa có email nhận hóa đơn'}
                </span>
                {bill.emailSentAt && (
                  <>
                    <span>·</span>
                    <span>Gửi gần nhất: {new Date(bill.emailSentAt).toLocaleString('vi-VN')}</span>
                  </>
                )}
                {bill.emailSendCount > 0 && (
                  <>
                    <span>·</span>
                    <span>{bill.emailSendCount} lần</span>
                  </>
                )}
              </div>
              {bill.emailStatus === 'SENT' && (
                <p className="hb-history-note">
                  Máy chủ gửi thư đã tiếp nhận hóa đơn. Nếu chưa thấy thư, hãy kiểm tra đúng địa chỉ nhận và mục thư rác.
                </p>
              )}
              {bill.emailLastError && (
                <p className="hb-history-note is-danger-text" style={{ marginBottom: 8 }}>
                  {bill.emailLastError}
                </p>
              )}
              <div className="hb-proof-actions">
                {onSendEmail && (
                  <button
                    type="button"
                    className="hm-btn"
                    disabled={busy}
                    onClick={() => onSendEmail(bill)}
                  >
                    {bill.emailStatus === 'SENT' || bill.emailStatus === 'FAILED' ? (
                      <RefreshCw size={14} aria-hidden="true" />
                    ) : (
                      <Mail size={14} aria-hidden="true" />
                    )}
                    <span>
                      {bill.emailStatus === 'FAILED'
                        ? 'Gửi lại email'
                        : bill.emailStatus === 'SENT'
                          ? 'Gửi lại email hóa đơn'
                          : 'Gửi email hóa đơn'}
                    </span>
                  </button>
                )}
                {onRemindEmail && outstanding > 0n && (
                  <button
                    type="button"
                    className="hm-btn"
                    disabled={busy}
                    onClick={() => onRemindEmail(bill)}
                  >
                    <Bell size={14} aria-hidden="true" />
                    <span>Gửi nhắc thanh toán</span>
                  </button>
                )}
              </div>
            </section>
          )}

          {/* NOTIFICATION DISPATCH HISTORY */}
          {!isDraft && (
            <section className="hb-detail-section" aria-label="Lịch sử gửi thông báo">
              <div className="hb-section-head">
                <h3>Lịch sử gửi thông báo</h3>
                <span className="hb-count-pill">
                  {bill.viewedAt ? 'Người thuê đã xem' : dispatchStatuses[bill.dispatchStatus || 'NOT_SENT']}
                </span>
              </div>
              {!detail ? (
                <p className="hb-loading-inline" role="status">
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                  <span>Đang tải lịch sử gửi…</span>
                </p>
              ) : (detail.notificationLogs || []).length === 0 ? (
                <div className="hb-history-empty">
                  <Bell size={16} aria-hidden="true" />
                  <span>Chưa gửi thông báo hóa đơn này cho người thuê.</span>
                </div>
              ) : (
                <ul className="hb-history-list">
                  {detail.notificationLogs.map(log => {
                    const status = deliveryLabels[log.deliveryStatus];
                    return (
                      <li key={log.id} className="hb-history-item">
                        <div className="hb-history-top">
                          <strong>{notificationChannelLabels[log.channel] || log.channel}</strong>
                          <span className={`hb-mini-status ${status?.tone || 'is-muted'}`}>
                            {log.channel === 'EMAIL' && log.deliveryStatus === 'SENT'
                              ? emailStatuses.SENT
                              : status?.text || log.deliveryStatus}
                          </span>
                        </div>
                        <div className="hb-history-meta">
                          <span>{log.recipientContact || log.recipientName}</span>
                          <span>·</span>
                          <span>{new Date(log.sentAt).toLocaleString('vi-VN')}</span>
                        </div>
                        {log.errorReason && (
                          <p className={`hb-history-note${log.deliveryStatus === 'FAILED' ? ' is-danger-text' : ''}`}>
                            {log.errorReason}
                          </p>
                        )}
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          )}

          {/* PAYMENT HISTORY TIMELINE */}
          {!isDraft && (
            <section className="hb-detail-section" aria-label="Lịch sử thanh toán">
              <div className="hb-section-head">
                <h3>Lịch sử thanh toán</h3>
                {detail && <span className="hb-count-pill">{detail.payments.length} giao dịch</span>}
              </div>

              {!detail ? (
                <p className="hb-loading-inline" role="status">
                  <LoaderCircle size={15} className="spin" aria-hidden="true" />
                  <span>Đang tải lịch sử thanh toán…</span>
                </p>
              ) : detail.payments.length === 0 ? (
                <div className="hb-history-empty">
                  <Clock size={16} aria-hidden="true" />
                  <span>Chưa có giao dịch thanh toán nào cho phiếu này.</span>
                </div>
              ) : (
                <ul className="hb-history-list">
                  {detail.payments.map((payment, idx) => (
                    <li key={payment.id} className="hb-history-item">
                      <div className="hb-history-top">
                        <strong>+{amountText(payment.amount)}</strong>
                        <span className="hb-method-pill">
                          {paymentMethods[payment.method] || payment.method}
                        </span>
                      </div>
                      <div className="hb-history-meta">
                        <span>Lần {detail.payments.length - idx} · Ngày {leaseDateLabel(payment.paidOn)}</span>
                      </div>
                      {payment.note && <p className="hb-history-note">{payment.note}</p>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}
        </div>
      </HostDrawer>

      {confirmingProof && (
        <Modal title="Xác nhận đã nhận tiền thanh toán" onClose={() => setConfirmingProof(null)} className="hb-confirm-modal">
          <p className="hb-confirm-text">
            Người thuê báo đã chuyển <strong>{amountText(confirmingProof.amount)}</strong>. Bạn có thể điều chỉnh lại số tiền thực tế nhận được trước khi xác nhận (còn phải thu: <strong>{amountText(bill.outstanding)}</strong>):
          </p>
          <div className="hb-form-grid" style={{ marginBottom: 10 }}>
            <label className="hb-field">
              <span>Số tiền thực nhận (đ) *</span>
              <input
                type="text"
                inputMode="numeric"
                className="hb-modal-input"
                value={confirmAmount}
                onChange={e => setConfirmAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')))}
              />
            </label>
            <label className="hb-field">
              <span>Ngày nhận tiền *</span>
              <input
                type="date"
                className="hb-modal-input"
                value={confirmDate}
                max={today || new Date().toISOString().slice(0, 10)}
                onChange={e => setConfirmDate(e.target.value)}
              />
            </label>
            <label className="hb-field is-full">
              <span>Ghi chú xác nhận</span>
              <input
                type="text"
                className="hb-modal-input"
                maxLength={400}
                placeholder="Ví dụ: Đã kiểm tra sao kê tài khoản"
                value={confirmNote}
                onChange={e => setConfirmNote(e.target.value)}
              />
            </label>
          </div>
          {confirmError && <p className="hb-inline-error" role="alert">{confirmError}</p>}
          <div className="hb-confirm-actions">
            <button type="button" className="hm-btn" onClick={() => setConfirmingProof(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={busy}
              onClick={() => {
                const digits = vndDigits(confirmAmount);
                if (!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n) {
                  setConfirmError('Số tiền thực nhận phải lớn hơn 0.');
                  return;
                }
                if (vndValue(digits) > vndValue(bill.outstanding)) {
                  setConfirmError(`Số tiền thực nhận vượt quá số tiền còn phải thu (${amountText(bill.outstanding)}).`);
                  return;
                }
                const target = confirmingProof;
                setConfirmingProof(null);
                onApproveProof?.(bill.id, target.id, {
                  requestKey: paymentKey(),
                  confirmedAmount: digits,
                  receivedOn: confirmDate || target.paidOn,
                  method: 'TRANSFER',
                  reviewNote: confirmNote.trim() || null,
                });
              }}
            >
              Xác nhận đã nhận tiền
            </MotionButton>
          </div>
        </Modal>
      )}

      {rejectingProof && (
        <Modal title="Từ chối yêu cầu xác nhận thanh toán?" onClose={() => setRejectingProof(null)} className="hb-confirm-modal">
          <p className="hb-confirm-text">
            Nhập lý do từ chối yêu cầu <strong>{amountText(rejectingProof.amount)}</strong> để người thuê kiểm tra và gửi lại nếu cần:
          </p>
          <input
            type="text"
            className="hb-modal-input"
            maxLength={400}
            placeholder="Ví dụ: Chưa thấy tiền vào tài khoản, vui lòng kiểm tra lại mã giao dịch…"
            value={rejectReason}
            onChange={e => setRejectReason(e.target.value)}
          />
          <div className="hb-confirm-actions">
            <button type="button" className="hm-btn" onClick={() => setRejectingProof(null)}>
              Hủy
            </button>
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={busy || !rejectReason.trim()}
              onClick={() => {
                const target = rejectingProof;
                setRejectingProof(null);
                onRejectProof?.(bill.id, target.id, { reviewNote: rejectReason.trim() });
              }}
            >
              Xác nhận từ chối
            </MotionButton>
          </div>
        </Modal>
      )}

      {cancellingOpen && (
        <Modal title="Xác nhận hủy hóa đơn?" onClose={() => setCancellingOpen(false)} className="hb-confirm-modal">
          <p className="hb-confirm-text">
            Hóa đơn phòng <strong>{formatRoomCode(bill.roomNumber)}</strong> kỳ{' '}
            <strong>{formatBillingMonth(bill.month)}</strong> ({amountText(bill.totalAmount)}) sẽ chuyển sang trạng thái{' '}
            <strong>Đã hủy</strong> và không còn tính vào công nợ. Bạn có thể lập lại hóa đơn mới cho kỳ này nếu cần.
          </p>
          <input
            type="text"
            className="hb-modal-input"
            maxLength={400}
            placeholder="Lý do hủy hóa đơn (không bắt buộc)…"
            value={cancelReason}
            onChange={e => setCancelReason(e.target.value)}
          />
          <div className="hb-confirm-actions">
            <button type="button" className="hm-btn" onClick={() => setCancellingOpen(false)}>
              Quay lại
            </button>
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              disabled={busy}
              onClick={() => {
                const reason = cancelReason.trim();
                setCancellingOpen(false);
                onCancelBill?.(bill, reason || null);
              }}
            >
              Xác nhận hủy hóa đơn
            </MotionButton>
          </div>
        </Modal>
      )}

      {confirmDiscard && (
        <Modal title="Hủy nhập thanh toán?" onClose={() => setConfirmDiscard(false)} className="hb-confirm-modal">
          <p className="hb-confirm-text">Thông tin thanh toán bạn đang nhập chưa được lưu. Bạn có chắc muốn đóng?</p>
          <div className="hb-confirm-actions">
            <MotionButton type="button" className="hm-btn" onClick={() => setConfirmDiscard(false)}>
              Tiếp tục nhập
            </MotionButton>
            <MotionButton
              type="button"
              className="hm-btn hm-btn-primary"
              onClick={() => {
                setConfirmDiscard(false);
                setPaymentDirty(false);
                onClose();
              }}
            >
              Đóng &amp; bỏ dữ liệu
            </MotionButton>
          </div>
        </Modal>
      )}
    </>
  );
}
