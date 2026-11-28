import { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Clock,
  ExternalLink,
  ImageIcon,
  LoaderCircle,
  XCircle,
} from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import {
  formatBillingMonth,
  formatRoomCode,
  formatVndInput,
  invoiceTypeLabels,
  paymentKey,
  paymentMethods,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { PAYMENT_SUBMISSION_STATUS_META } from '../../services/payment-settings.js';
import { money } from '../../services/room-types.js';
import { leaseDateLabel } from '../../services/rooms.js';

const amountText = value => money(vndValue(value));

function formatDateTime(iso, fallbackDate) {
  if (iso) {
    try {
      return new Intl.DateTimeFormat('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(iso));
    } catch {
      // fallback
    }
  }
  return fallbackDate ? leaseDateLabel(fallbackDate) : '—';
}

export default function BillingPendingConfirmationsTab({
  data,
  loading,
  error,
  statusFilter,
  onStatusFilterChange,
  invoiceTypeFilter = 'ALL',
  onInvoiceTypeFilterChange,
  onRetry,
  onOpenInvoice,
  onConfirmSubmission,
  onRejectSubmission,
  busy = false,
}) {
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [confirmAmount, setConfirmAmount] = useState('');
  const [confirmDate, setConfirmDate] = useState('');
  const [confirmMethod, setConfirmMethod] = useState('TRANSFER');
  const [confirmNote, setConfirmNote] = useState('');
  const [confirmError, setConfirmError] = useState('');

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState('');

  const [lightboxImage, setLightboxImage] = useState(null);

  const items = data?.items || [];
  const counts = useMemo(
    () => ({
      PENDING: data?.pendingCount ?? 0,
      CONFIRMED: data?.confirmedCount ?? 0,
      REJECTED: data?.rejectedCount ?? 0,
      ALL: (data?.pendingCount ?? 0) + (data?.confirmedCount ?? 0) + (data?.rejectedCount ?? 0),
    }),
    [data]
  );

  const openConfirmModal = item => {
    setConfirmTarget(item);
    setConfirmAmount(formatVndInput(item.reportedAmount));
    setConfirmDate(item.paidOn || new Date().toISOString().slice(0, 10));
    setConfirmMethod('TRANSFER');
    setConfirmNote(item.note ? `Xác nhận thanh toán: ${item.note}` : '');
    setConfirmError('');
  };

  const handleConfirmSubmit = async event => {
    event.preventDefault();
    if (!confirmTarget || busy) return;
    const digits = vndDigits(confirmAmount);
    if (!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n) {
      setConfirmError('Số tiền thực nhận phải là số nguyên lớn hơn 0.');
      return;
    }
    const maxOpen = vndValue(confirmTarget.outstanding);
    if (vndValue(digits) > maxOpen) {
      setConfirmError(
        `Số tiền thực nhận (${amountText(digits)}) vượt quá số tiền còn phải thu (${amountText(confirmTarget.outstanding)}). Vui lòng kiểm tra lại.`
      );
      return;
    }
    if (!confirmDate) {
      setConfirmError('Vui lòng chọn ngày nhận tiền.');
      return;
    }
    setConfirmError('');
    try {
      await onConfirmSubmission?.(confirmTarget.id, {
        confirmedAmount: digits,
        receivedOn: confirmDate,
        method: confirmMethod,
        reviewNote: confirmNote.trim() || null,
        requestKey: paymentKey(),
      });
      setConfirmTarget(null);
    } catch (err) {
      setConfirmError(err.message || 'Không thể xác nhận thanh toán.');
    }
  };

  const openRejectModal = item => {
    setRejectTarget(item);
    setRejectReason('');
    setRejectError('');
  };

  const handleRejectSubmit = async event => {
    event.preventDefault();
    if (!rejectTarget || busy) return;
    const reason = rejectReason.trim();
    if (!reason) {
      setRejectError('Vui lòng nhập lý do từ chối để người thuê biết và đối chiếu lại.');
      return;
    }
    setRejectError('');
    try {
      await onRejectSubmission?.(rejectTarget.id, { reviewNote: reason });
      setRejectTarget(null);
    } catch (err) {
      setRejectError(err.message || 'Không thể từ chối yêu cầu xác nhận.');
    }
  };

  return (
    <section className="hb-surface-card" aria-label="Danh sách yêu cầu xác nhận thanh toán">
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: '14px 18px',
          borderBottom: '1px solid var(--hb-border, #e2e8f0)',
        }}
      >
        <div>
          <h3 style={{ margin: 0, fontSize: '0.98rem' }}>Yêu cầu xác nhận thanh toán từ người thuê</h3>
          <p style={{ margin: '3px 0 0', fontSize: '0.82rem', color: 'var(--hb-text-muted, #64748b)' }}>
            Kiểm tra sao kê ngân hàng thực tế trước khi bấm Xác nhận. Tiền chỉ được cộng vào hóa đơn sau khi bạn xác nhận.
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Lọc theo loại hóa đơn">
            {[
              ['ALL', 'Tất cả loại'],
              ['RENT_AND_SERVICE', 'Tiền phòng & dịch vụ'],
              ['UTILITIES', 'Tiền điện & nước'],
              ['LEGACY_COMBINED', 'Hóa đơn trước đây'],
            ].map(([typeKey, label]) => (
              <button
                key={typeKey}
                type="button"
                className={`hm-btn ${invoiceTypeFilter === typeKey ? 'hm-btn-primary' : ''}`}
                style={{ fontSize: '12px', padding: '4px 10px', minHeight: 28 }}
                onClick={() => onInvoiceTypeFilterChange?.(typeKey)}
              >
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }} role="group" aria-label="Lọc theo trạng thái xác nhận">
            {[
              ['PENDING', 'Chờ xác nhận'],
              ['CONFIRMED', 'Đã xác nhận'],
              ['REJECTED', 'Bị từ chối'],
              ['ALL', 'Tất cả'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`hm-btn ${statusFilter === key ? 'hm-btn-primary' : ''}`}
                style={{ fontSize: '12.5px', padding: '6px 12px', minHeight: 32 }}
                onClick={() => onStatusFilterChange?.(key)}
              >
                <span>{label}</span>
                <span style={{ opacity: 0.85, fontWeight: 700 }}>({counts[key]})</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div style={{ padding: 20 }}>
          <p className="hb-loading-inline" role="status">
            <LoaderCircle size={16} className="spin" aria-hidden="true" />
            <span>Đang tải danh sách chờ xác nhận…</span>
          </p>
        </div>
      ) : error ? (
        <div style={{ padding: 18 }}>
          <div className="hb-error-banner" role="alert">
            <AlertCircle size={16} aria-hidden="true" />
            <span>{error}</span>
            <button type="button" className="hm-btn" onClick={onRetry}>
              Thử lại
            </button>
          </div>
        </div>
      ) : items.length === 0 ? (
        <div className="hb-empty-card" role="status" style={{ margin: 18 }}>
          <div className="hb-empty-icon is-ok" aria-hidden="true">
            <CheckCircle2 size={22} />
          </div>
          <h3>
            {statusFilter === 'PENDING'
              ? 'Không có yêu cầu nào đang chờ xác nhận'
              : 'Chưa có yêu cầu xác nhận thanh toán trong mục này'}
          </h3>
          <p>
            Khi người thuê chuyển khoản và bấm &ldquo;Tôi đã thanh toán&rdquo; trên hóa đơn, yêu cầu sẽ xuất hiện tại đây để bạn kiểm tra và xác nhận.
          </p>
        </div>
      ) : (
        <div className="hb-table-scroll">
          <table className="hb-table">
            <thead>
              <tr>
                <th>Người thuê &amp; Phòng</th>
                <th>Hóa đơn</th>
                <th>Công nợ hóa đơn</th>
                <th>Người thuê báo chuyển</th>
                <th>Minh chứng</th>
                <th>Trạng thái</th>
                <th style={{ textAlign: 'right' }}>Thao tác</th>
              </tr>
            </thead>
            <tbody>
              {items.map(item => {
                const statusKey = item.submissionStatus || item.status;
                const statusMeta = PAYMENT_SUBMISSION_STATUS_META[statusKey] || PAYMENT_SUBMISSION_STATUS_META.PENDING;
                const isPending = item.status === 'PENDING';
                return (
                  <tr key={item.id}>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <strong>{item.tenantName}</strong>
                        <span style={{ fontSize: '0.8rem', color: 'var(--hb-text-muted, #64748b)' }}>
                          {item.propertyName} · {formatRoomCode(item.roomNumber)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <span className="hb-code-tag">{item.billCode}</span>
                          <span
                            style={{
                              fontSize: '0.72rem',
                              fontWeight: 600,
                              padding: '2px 7px',
                              borderRadius: 999,
                              background: item.invoiceType === 'UTILITIES' ? '#eff6ff' : '#f0fdfa',
                              color: item.invoiceType === 'UTILITIES' ? '#1d4ed8' : '#0f766e',
                            }}
                          >
                            {invoiceTypeLabels[item.invoiceType] || 'Tiền phòng & dịch vụ'}
                          </span>
                        </div>
                        <span style={{ fontSize: '0.78rem', color: 'var(--hb-text-muted, #64748b)' }}>
                          Kỳ {formatBillingMonth(item.month)}
                          {item.overdue ? ' · Quá hạn' : ''}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: '0.83rem' }}>
                        <span>Tổng: <strong>{amountText(item.totalAmount)}</strong></span>
                        <span style={{ color: vndValue(item.outstanding) > 0n ? '#b91c1c' : '#0f766e', fontWeight: 600 }}>
                          Còn lại: {amountText(item.outstanding)}
                        </span>
                      </div>
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        <strong style={{ color: '#0f766e' }}>{amountText(item.reportedAmount)}</strong>
                        {item.confirmedAmount && item.confirmedAmount !== item.reportedAmount && (
                          <span style={{ fontSize: '0.78rem', color: '#0f766e', fontWeight: 600 }}>
                            Thực nhận: {amountText(item.confirmedAmount)}
                          </span>
                        )}
                        <span style={{ fontSize: '0.78rem', color: 'var(--hb-text-muted, #64748b)' }}>
                          <Clock size={11} style={{ verticalAlign: '-1px', marginRight: 3 }} aria-hidden="true" />
                          {formatDateTime(item.reportedPaymentAt, item.paidOn)}
                        </span>
                        {item.note && (
                          <span style={{ fontSize: '0.78rem', color: 'var(--hb-text-body, #334155)', maxWidth: 220 }}>
                            {item.note}
                          </span>
                        )}
                      </div>
                    </td>
                    <td>
                      {item.proofImageData ? (
                        <button
                          type="button"
                          className="hm-btn"
                          style={{ padding: '4px 8px', minHeight: 28, fontSize: '12px' }}
                          onClick={() => setLightboxImage({ src: item.proofImageData, item })}
                        >
                          <ImageIcon size={13} aria-hidden="true" />
                          <span>Xem ảnh</span>
                        </button>
                      ) : (
                        <span style={{ fontSize: '0.79rem', color: 'var(--hb-text-muted, #64748b)' }}>Không kèm ảnh</span>
                      )}
                    </td>
                    <td>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4, alignItems: 'flex-start' }}>
                        <span
                          className={`hb-mini-status ${
                            statusMeta.tone === 'ok'
                              ? 'is-ok'
                              : statusMeta.tone === 'danger'
                                ? 'is-danger'
                                : 'is-warn'
                          }`}
                        >
                          {statusMeta.label}
                        </span>
                        {item.reviewNote && (
                          <span style={{ fontSize: '0.76rem', color: 'var(--hb-text-muted, #64748b)', maxWidth: 200 }}>
                            {item.reviewNote}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
                        <button
                          type="button"
                          className="hm-btn"
                          style={{ padding: '5px 10px', minHeight: 30, fontSize: '12px' }}
                          onClick={() => onOpenInvoice?.(item.billId)}
                        >
                          <ExternalLink size={12} aria-hidden="true" />
                          <span>Hóa đơn</span>
                        </button>
                        {isPending && (
                          <>
                            <button
                              type="button"
                              className="hm-btn"
                              style={{ padding: '5px 10px', minHeight: 30, fontSize: '12px' }}
                              disabled={busy}
                              onClick={() => openRejectModal(item)}
                            >
                              <XCircle size={13} aria-hidden="true" />
                              <span>Từ chối</span>
                            </button>
                            <MotionButton
                              type="button"
                              className="hm-btn hm-btn-primary"
                              style={{ padding: '5px 11px', minHeight: 30, fontSize: '12px' }}
                              disabled={busy}
                              onClick={() => openConfirmModal(item)}
                            >
                              <CheckCircle2 size={13} aria-hidden="true" />
                              <span>Xác nhận</span>
                            </MotionButton>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* CONFIRM PAYMENT MODAL (supports editing actual received amount, date, method, note) */}
      {confirmTarget && (
        <Modal
          title={`Xác nhận thanh toán · ${confirmTarget.billCode}`}
          onClose={busy ? undefined : () => setConfirmTarget(null)}
          className="hb-confirm-modal"
        >
          <form onSubmit={handleConfirmSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
            <p className="hb-confirm-text" style={{ margin: 0 }}>
              Người thuê <strong>{confirmTarget.tenantName}</strong> ({formatRoomCode(confirmTarget.roomNumber)}) báo đã thanh toán{' '}
              <strong>{amountText(confirmTarget.reportedAmount)}</strong>. Số tiền còn phải thu hiện tại:{' '}
              <strong style={{ color: '#0f766e' }}>{amountText(confirmTarget.outstanding)}</strong>.
            </p>

            {confirmTarget.proofImageData && (
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <img
                  src={confirmTarget.proofImageData}
                  alt="Ảnh biên lai người thuê gửi"
                  style={{ width: 68, height: 68, objectFit: 'cover', borderRadius: 8, border: '1px solid #cbd5e1', cursor: 'pointer' }}
                  onClick={() => setLightboxImage({ src: confirmTarget.proofImageData, item: confirmTarget })}
                />
                <span style={{ fontSize: '0.8rem', color: 'var(--hb-text-muted, #64748b)' }}>
                  Bấm vào ảnh để xem rõ biên lai chuyển khoản.
                </span>
              </div>
            )}

            <div className="hb-form-grid">
              <label className="hb-field">
                <span>Số tiền thực nhận (đ) *</span>
                <input
                  type="text"
                  inputMode="numeric"
                  className="hb-modal-input"
                  value={confirmAmount}
                  onChange={e => setConfirmAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')))}
                  required
                />
              </label>

              <label className="hb-field">
                <span>Ngày nhận tiền *</span>
                <input
                  type="date"
                  className="hb-modal-input"
                  value={confirmDate}
                  max={new Date().toISOString().slice(0, 10)}
                  onChange={e => setConfirmDate(e.target.value)}
                  required
                />
              </label>

              <label className="hb-field">
                <span>Phương thức</span>
                <select
                  className="hb-modal-input"
                  value={confirmMethod}
                  onChange={e => setConfirmMethod(e.target.value)}
                >
                  {Object.entries(paymentMethods).map(([k, lbl]) => (
                    <option key={k} value={k}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>

              <label className="hb-field">
                <span>Ghi chú xác nhận</span>
                <input
                  type="text"
                  className="hb-modal-input"
                  maxLength={400}
                  placeholder="Ví dụ: Đã đối chiếu sao kê VCB"
                  value={confirmNote}
                  onChange={e => setConfirmNote(e.target.value)}
                />
              </label>
            </div>

            {vndValue(vndDigits(confirmAmount)) > vndValue(confirmTarget.outstanding) && (
              <div className="hb-info-callout" role="alert" style={{ background: '#fef2f2', borderColor: '#fecaca', color: '#991b1b' }}>
                <AlertTriangle size={16} aria-hidden="true" />
                <span>
                  Số tiền nhập vượt quá số tiền còn phải thu ({amountText(confirmTarget.outstanding)}). Hệ thống sẽ không tự cắt giảm — vui lòng kiểm tra lại số tiền thực nhận.
                </span>
              </div>
            )}

            {confirmError && (
              <p className="hb-inline-error" role="alert" style={{ margin: 0 }}>
                {confirmError}
              </p>
            )}

            <div className="hb-confirm-actions">
              <button type="button" className="hm-btn" disabled={busy} onClick={() => setConfirmTarget(null)}>
                Hủy
              </button>
              <MotionButton type="submit" className="hm-btn hm-btn-primary" disabled={busy}>
                {busy ? <LoaderCircle size={14} className="spin" /> : <CheckCircle2 size={14} />}
                <span>{busy ? 'Đang xác nhận…' : 'Xác nhận đã nhận tiền'}</span>
              </MotionButton>
            </div>
          </form>
        </Modal>
      )}

      {/* REJECT MODAL (requires reason) */}
      {rejectTarget && (
        <Modal
          title={`Từ chối yêu cầu xác nhận · ${rejectTarget.billCode}`}
          onClose={busy ? undefined : () => setRejectTarget(null)}
          className="hb-confirm-modal"
        >
          <form onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
            <p className="hb-confirm-text" style={{ margin: 0 }}>
              Nhập lý do từ chối yêu cầu <strong>{amountText(rejectTarget.reportedAmount)}</strong> của{' '}
              <strong>{rejectTarget.tenantName}</strong>. Hóa đơn và công nợ sẽ không bị thay đổi; người thuê có thể gửi lại yêu cầu mới.
            </p>
            <input
              type="text"
              className="hb-modal-input"
              maxLength={400}
              placeholder="Ví dụ: Chưa nhận được tiền trong tài khoản, vui lòng kiểm tra lại…"
              value={rejectReason}
              onChange={e => setRejectReason(e.target.value)}
              required
            />
            {rejectError && (
              <p className="hb-inline-error" role="alert" style={{ margin: 0 }}>
                {rejectError}
              </p>
            )}
            <div className="hb-confirm-actions">
              <button type="button" className="hm-btn" disabled={busy} onClick={() => setRejectTarget(null)}>
                Hủy
              </button>
              <MotionButton type="submit" className="hm-btn hm-btn-primary" disabled={busy}>
                {busy ? <LoaderCircle size={14} className="spin" /> : <XCircle size={14} />}
                <span>Xác nhận từ chối</span>
              </MotionButton>
            </div>
          </form>
        </Modal>
      )}

      {/* PROOF IMAGE LIGHTBOX */}
      {lightboxImage && (
        <Modal
          title={`Ảnh minh chứng thanh toán · ${lightboxImage.item.billCode}`}
          onClose={() => setLightboxImage(null)}
          className="hb-confirm-modal"
        >
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <img
              src={lightboxImage.src}
              alt="Ảnh minh chứng thanh toán"
              style={{ maxWidth: '100%', maxHeight: '65vh', objectFit: 'contain', borderRadius: 10, border: '1px solid #e2e8f0' }}
            />
            <p style={{ margin: 0, fontSize: '0.84rem', color: 'var(--hb-text-muted, #64748b)' }}>
              {lightboxImage.item.tenantName} · Báo chuyển <strong>{amountText(lightboxImage.item.reportedAmount)}</strong>
            </p>
          </div>
        </Modal>
      )}
    </section>
  );
}
