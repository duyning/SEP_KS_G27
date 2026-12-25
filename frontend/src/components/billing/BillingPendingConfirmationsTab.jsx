/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «payment-settings.js», «room-billing.js», «room-types.js», «rooms.js».
 * Điểm đọc đầu tiên gồm «amountText», «formatDateTime», «BillingPendingConfirmationsTab», «counts», «openConfirmModal», «handleConfirmSubmit», «openRejectModal».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingPendingConfirmationsTab.jsx · F00289 · docs/modules/M02.md.
 */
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

/*
 * Điểm gọi chính gồm «money», «vndValue».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «BillingPendingConfirmationsTab», «handleConfirmSubmit».
 * H01252 được tham chiếu từ BillingPendingConfirmationsTab, handleConfirmSubmit.
 */
const amountText = value => money(vndValue(value));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «iso», «fallbackDate».
 * Nhận «iso», «fallbackDate» từ bên gọi.
 * Điểm gọi chính gồm «format», «leaseDateLabel».
 * Xử lý lỗi qua «catch».
 * Điểm gọi trong mã gồm «BillingPendingConfirmationsTab».
 * H01253 được tham chiếu từ BillingPendingConfirmationsTab.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «invoiceTypeFilter === typeKey», «statusFilter === key», «loading».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [data]».
 * Điểm gọi chính gồm «useState», «map», «items.map», «formatRoomCode», «formatBillingMonth», «amountText».
 * Trả về cây giao diện cho React render.
 */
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
  /* Trạng thái «confirmTarget» được cập nhật qua «setConfirmTarget». K01371 · Nơi đặt lại gồm openConfirmModal, handleConfirmSubmit. */
  const [confirmTarget, setConfirmTarget] = useState(null);
  /* Trạng thái «confirmAmount» được cập nhật qua «setConfirmAmount». K01372 · Nơi đặt lại gồm openConfirmModal. */
  const [confirmAmount, setConfirmAmount] = useState('');
  /* Trạng thái «confirmDate» được cập nhật qua «setConfirmDate». K01373 · Nơi đặt lại gồm openConfirmModal. */
  const [confirmDate, setConfirmDate] = useState('');
  /* Trạng thái «confirmMethod» được cập nhật qua «setConfirmMethod». K01374 · Nơi đặt lại gồm openConfirmModal. */
  const [confirmMethod, setConfirmMethod] = useState('TRANSFER');
  /* Trạng thái «confirmNote» được cập nhật qua «setConfirmNote». K01375 · Nơi đặt lại gồm openConfirmModal. */
  const [confirmNote, setConfirmNote] = useState('');
  /* Trạng thái «confirmError» được cập nhật qua «setConfirmError». K01376 · Nơi đặt lại gồm openConfirmModal, handleConfirmSubmit. */
  const [confirmError, setConfirmError] = useState('');

  /* Trạng thái «rejectTarget» được cập nhật qua «setRejectTarget». K01377 · Nơi đặt lại gồm openRejectModal, handleRejectSubmit. */
  const [rejectTarget, setRejectTarget] = useState(null);
  /* Trạng thái «rejectReason» được cập nhật qua «setRejectReason». K01378 · Nơi đặt lại gồm openRejectModal. */
  const [rejectReason, setRejectReason] = useState('');
  /* Trạng thái «rejectError» được cập nhật qua «setRejectError». K01379 · Nơi đặt lại gồm openRejectModal, handleRejectSubmit. */
  const [rejectError, setRejectError] = useState('');

  /* Trạng thái «lightboxImage» được cập nhật qua «setLightboxImage». */
  const [lightboxImage, setLightboxImage] = useState(null);

  const items = data?.items || [];
  /* Tính lại «counts» khi phụ thuộc thay đổi, gồm «data». */
  /* Xử lý «counts» trong phạm vi hóa đơn và công nợ. */
  const counts = useMemo(
    () => ({
      PENDING: data?.pendingCount ?? 0,
      CONFIRMED: data?.confirmedCount ?? 0,
      REJECTED: data?.rejectedCount ?? 0,
      ALL: (data?.pendingCount ?? 0) + (data?.confirmedCount ?? 0) + (data?.rejectedCount ?? 0),
    }),
    [data]
  );

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «item.note».
   * Nhận «item» từ bên gọi.
   * Điểm gọi chính gồm «formatVndInput», «slice», «toISOString».
   * Các lời gọi cập nhật gồm «setConfirmTarget», «setConfirmAmount», «setConfirmDate», «setConfirmMethod», «setConfirmNote», «setConfirmError».
   * H01256 nhận thao tác từ E01386.
   */
  const openConfirmModal = item => {
    setConfirmTarget(item);
    setConfirmAmount(formatVndInput(item.reportedAmount));
    setConfirmDate(item.paidOn || new Date().toISOString().slice(0, 10));
    setConfirmMethod('TRANSFER');
    setConfirmNote(item.note ? `Xác nhận thanh toán: ${item.note}` : '');
    setConfirmError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!confirmTarget || busy», «!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n», «vndValue(digits) > maxOpen».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «vndDigits», «test», «vndValue», «amountText», «onConfirmSubmission».
   * Các lời gọi cập nhật gồm «setConfirmError», «setConfirmTarget».
   * Xử lý lỗi qua «err».
   * H01257 nhận thao tác từ E01388.
   */
  const handleConfirmSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  /*
   * Xử lý «openRejectModal» trong phạm vi hóa đơn và công nợ.
   * Nhận «item» từ bên gọi.
   * Các lời gọi cập nhật gồm «setRejectTarget», «setRejectReason», «setRejectError».
   * H01258 nhận thao tác từ E01385.
   */
  const openRejectModal = item => {
    setRejectTarget(item);
    setRejectReason('');
    setRejectError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!rejectTarget || busy», «!reason».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «rejectReason.trim», «onRejectSubmission».
   * Các lời gọi cập nhật gồm «setRejectError», «setRejectTarget».
   * Xử lý lỗi qua «err».
   * H01259 nhận thao tác từ E01396.
   */
  const handleRejectSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
                /* onClick của button chuyển tới onInvoiceTypeFilterChange. E01380. */ onClick={() => onInvoiceTypeFilterChange?.(typeKey)}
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
                /* onClick của button chuyển tới onStatusFilterChange. E01381. */ onClick={() => onStatusFilterChange?.(key)}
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
            <button type="button" className="hm-btn" /* «Thử lại» · hiển thị phụ thuộc nhánh của error. E01382. */ onClick={onRetry}>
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
                          /* hiển thị phụ thuộc nhánh của item.proofImageData · cập nhật qua setLightboxImage. E01383. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLightboxImage({ src: item.proofImageData, item })}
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
                          /* hiển thị phụ thuộc nhánh của items.length === 0. E01384. */ onClick={() => onOpenInvoice?.(item.billId)}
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
                              /* khóa khi busy · hiển thị phụ thuộc isPending · cập nhật qua setRejectTarget, setRejectReason, setRejectError. E01385 → H01258. */ onClick={() => openRejectModal(item)}
                            >
                              <XCircle size={13} aria-hidden="true" />
                              <span>Từ chối</span>
                            </button>
                            <MotionButton
                              type="button"
                              className="hm-btn hm-btn-primary"
                              style={{ padding: '5px 11px', minHeight: 30, fontSize: '12px' }}
                              disabled={busy}
                              /* khóa khi busy · hiển thị phụ thuộc isPending · xét item.note · cập nhật qua setConfirmTarget, setConfirmAmount, setConfirmDate. E01386 → H01256. */ onClick={() => openConfirmModal(item)}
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
          /* hiển thị phụ thuộc confirmTarget. E01387. */ onClose={busy ? undefined : () => setConfirmTarget(null)}
          className="hb-confirm-modal"
        >
          <form /* hiển thị phụ thuộc confirmTarget · xét !confirmTarget || busy · cập nhật qua setConfirmError, setConfirmTarget. E01388 → H01257. */ onSubmit={handleConfirmSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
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
                  /* hiển thị phụ thuộc confirmTarget.proofImageData · cập nhật qua setLightboxImage. E01389. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setLightboxImage({ src: confirmTarget.proofImageData, item: confirmTarget })}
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
                  /* hiển thị phụ thuộc confirmTarget · cập nhật qua setConfirmAmount. E01390 → H03218. */ onChange={e => setConfirmAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')))}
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
                  /* hiển thị phụ thuộc confirmTarget · cập nhật qua setConfirmDate. E01391. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setConfirmDate(e.target.value)}
                  required
                />
              </label>

              <label className="hb-field">
                <span>Phương thức</span>
                <select
                  className="hb-modal-input"
                  value={confirmMethod}
                  /* hiển thị phụ thuộc confirmTarget · cập nhật qua setConfirmMethod. E01392. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setConfirmMethod(e.target.value)}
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
                  /* «Ví dụ: Đã đối chiếu sao kê VCB» · hiển thị phụ thuộc confirmTarget · cập nhật qua setConfirmNote. E01393. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setConfirmNote(e.target.value)}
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
              <button type="button" className="hm-btn" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc confirmTarget · cập nhật qua setConfirmTarget. E01394. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setConfirmTarget(null)}>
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
          /* hiển thị phụ thuộc rejectTarget. E01395. */ onClose={busy ? undefined : () => setRejectTarget(null)}
          className="hb-confirm-modal"
        >
          <form /* hiển thị phụ thuộc rejectTarget · xét !rejectTarget || busy · cập nhật qua setRejectError, setRejectTarget. E01396 → H01259. */ onSubmit={handleRejectSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }} noValidate>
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
              /* «Ví dụ: Chưa nhận được tiền trong tài khoản, vui lòng kiểm tra lại…» · hiển thị phụ thuộc rejectTarget · cập nhật qua setRejectReason. E01397. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setRejectReason(e.target.value)}
              required
            />
            {rejectError && (
              <p className="hb-inline-error" role="alert" style={{ margin: 0 }}>
                {rejectError}
              </p>
            )}
            <div className="hb-confirm-actions">
              <button type="button" className="hm-btn" disabled={busy} /* «Hủy» · khóa khi busy · hiển thị phụ thuộc rejectTarget · cập nhật qua setRejectTarget. E01398. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setRejectTarget(null)}>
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
          /* hiển thị phụ thuộc lightboxImage · cập nhật qua setLightboxImage. E01399. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={() => setLightboxImage(null)}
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
