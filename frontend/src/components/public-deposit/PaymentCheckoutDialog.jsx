import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Banknote,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  DoorOpen,
  Download,
  ImageOff,
  Loader2,
  RefreshCw,
  WifiOff,
  XCircle,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import DepositContactFields, { readDepositContact, validateDepositContact } from '../DepositContactFields.jsx';
import { depositApi } from '../../services/room-deposits.js';
import { subscribeUiClock } from '../../services/ui-clock.js';
import {
  computeCountdownState,
  copyTextSafe,
  DEPOSIT_STATUS_META,
  depositMoney,
  depositRoomName,
  formatConfirmedAtVi,
} from './public-deposit-helpers.js';
import { BookingStepper, PaymentStatusPill } from './PublicDepositPrimitives.jsx';

export default function PaymentCheckoutDialog({
  receipt,
  houseName = '',
  roomNumber = '',
  error = '',
  checking = false,
  onCheckStatus,
  onOrderUpdate,
  onClose,
}) {
  const { order } = receipt;
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');
  const [imageError, setImageError] = useState(false);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [savingQr, setSavingQr] = useState(false);
  const [editingContact, setEditingContact] = useState(false);
  const [savingContact, setSavingContact] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const contactFormId = useId();
  const contactFlight = useRef(false);
  const returnToPayment = useRef(false);
  const dialogContent = useRef(null);
  const footerAction = useRef(null);
  const [isOffline, setIsOffline] = useState(() =>
    typeof navigator !== 'undefined' ? navigator.onLine === false : false
  );

  const statusMeta = DEPOSIT_STATUS_META[order.status] || {
    key: order.status,
    label: order.status,
    tone: 'muted',
    isPending: false,
    isTerminal: false,
  };

  const isPending = statusMeta.isPending;

  useEffect(() => {
    if (!isPending || !order.expiresAt) return;
    setNowMs(Date.now());
    return subscribeUiClock(() => setNowMs(Date.now()), 1000);
  }, [isPending, order.expiresAt]);

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const holdSeconds = (Date.parse(order.expiresAt) - Date.parse(order.createdAt)) / 1000;
  const countdown = computeCountdownState(order.expiresAt, nowMs, holdSeconds);
  const mixed = order.paymentMethod === 'MIXED';
  const transferAmount = mixed ? order.transferAmount : order.amount;
  const canEditContact = order.cashAmount == null && isPending && !countdown.timedOut && Boolean(receipt.receiptToken && onOrderUpdate);
  const showContactForm = editingContact && canEditContact;
  const isWaitingTransfer = order.status === 'WAITING_TRANSFER' && !countdown.timedOut;
  const isWaitingCash = order.status === 'PENDING_CASH_CONFIRM' && !countdown.timedOut;
  useEffect(() => {
    if (!canEditContact) setEditingContact(false);
  }, [canEditContact]);
  useEffect(() => {
    if (showContactForm || savingContact || !returnToPayment.current) return;
    returnToPayment.current = false;
    const body = dialogContent.current?.closest('.modal-body');
    if (body) body.scrollTop = 0;
    footerAction.current?.focus({ preventScroll: true });
  }, [showContactForm, savingContact]);
  const isAwaitingExpirySync = isPending && countdown.timedOut;
  const isPaid = order.status === 'PAID';
  const isExpired = order.status === 'EXPIRED';
  const isCancelled = order.status === 'CANCELLED';
  const isReview = order.status === 'REQUIRES_REVIEW';

  const resolvedRoomLabel = roomNumber
    ? depositRoomName(roomNumber)
    : `Phòng #${order.roomId}`;
  const confirmedAtText = formatConfirmedAtVi(order.confirmedAt);
  const stepperStep = showContactForm ? 1 : isPaid ? 3 : 2;

  function handleEditContact() {
    returnToPayment.current = true;
    setContactError('');
    setContactMessage('');
    setToast(null);
    setEditingContact(true);
  }

  function handleCancelContact() {
    setEditingContact(false);
    setContactError('');
  }

  async function handleCopy(key, label, value) {
    const result = await copyTextSafe(value, label);
    setToast(result);
    if (result.ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(prev => (prev === key ? '' : prev)), 2000);
    }
  }

  async function handleSaveContact(event) {
    event.preventDefault();
    if (!canEditContact || isOffline || contactFlight.current) return;
    const contact = readDepositContact(event.currentTarget);
    const invalid = validateDepositContact(contact);
    if (invalid) {
      setContactError(invalid.message);
      event.currentTarget.elements[invalid.field].focus();
      return;
    }
    contactFlight.current = true;
    setSavingContact(true);
    setContactError('');
    setContactMessage('');
    try {
      const updated = await depositApi.updateContact(order.orderCode, receipt.receiptToken, contact);
      onOrderUpdate(updated);
      setEditingContact(false);
      setContactMessage(updated.status === 'EXPIRED'
        ? 'Đơn đã hết hạn. Thông tin liên hệ không được thay đổi.'
        : 'Đã lưu thông tin liên hệ. Thời gian giữ phòng không thay đổi.');
    } catch (error) {
      setContactError(error.message);
    } finally {
      contactFlight.current = false;
      setSavingContact(false);
    }
  }

  async function handleSaveQr() {
    if (!order.qrUrl || savingQr) return;
    setSavingQr(true);
    setToast(null);
    try {
      const response = await fetch(order.qrUrl, { mode: 'cors' });
      if (!response.ok) throw new Error('QR fetch failed');
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = `nesthub-qr-${order.orderCode}.png`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
      setToast({ ok: true, message: 'Đã lưu ảnh mã VietQR.' });
    } catch {
      window.open(order.qrUrl, '_blank', 'noopener,noreferrer');
      setToast({ ok: true, message: 'Đã mở ảnh mã VietQR ở tab mới để bạn lưu về máy.' });
    } finally {
      setSavingQr(false);
    }
  }

  const headerTitle = showContactForm
    ? 'Sửa thông tin đặt cọc'
    : isWaitingTransfer
    ? 'Thanh toán đặt cọc'
    : isPaid
    ? order.paymentMethod === 'CASH'
      ? 'Đặt cọc thành công'
      : 'Thanh toán thành công'
    : 'Chi tiết đơn đặt cọc';

  const footer = (
    <div className="pbd-sticky-bar pbd-payment-actions">
      {showContactForm ? (
        <>
          <button type="button" className="pbd-btn pbd-btn-sm" disabled={savingContact} onClick={handleCancelContact}>
            Hủy sửa
          </button>
          <button
            type="submit"
            form={contactFormId}
            className="pbd-btn pbd-btn-primary"
            disabled={savingContact || isOffline}
          >
            {savingContact ? 'Đang lưu…' : 'Lưu và tiếp tục'}
          </button>
        </>
      ) : isPending ? (
        <>
          <button
            ref={footerAction}
            type="button"
            className="pbd-btn pbd-btn-sm"
            disabled={savingContact}
            onClick={canEditContact ? handleEditContact : onClose}
            aria-label={canEditContact ? 'Quay lại bước Thông tin' : undefined}
          >
            {canEditContact ? 'Quay lại' : 'Đóng'}
          </button>
          {onCheckStatus && (
            <button
              type="button"
              className="pbd-btn pbd-btn-primary"
              disabled={checking || isOffline || savingContact}
              onClick={onCheckStatus}
            >
              <RefreshCw size={15} className={checking ? 'pbd-spin' : undefined} aria-hidden="true" />
              <span>{checking ? 'Đang kiểm tra…' : 'Kiểm tra thanh toán'}</span>
            </button>
          )}
        </>
      ) : (
        <button
          ref={footerAction}
          type="button"
          className="pbd-btn pbd-btn-primary pbd-btn-full"
          disabled={savingContact}
          onClick={onClose}
        >
          Quay lại danh sách phòng
        </button>
      )}
    </div>
  );

  return (
    <Modal
      title={headerTitle}
      subtitle={`Mã đơn: ${order.orderCode}`}
      className="pbd-modal pbd-payment-modal"
      maxWidth={isWaitingTransfer ? '620px' : '540px'}
      onClose={showContactForm ? handleCancelContact : onClose}
      closeOnBackdrop={!showContactForm}
      closeDisabled={savingContact}
      footer={footer}
    >
      <div ref={dialogContent} className="pbd-dialog-scroll">
        <BookingStepper
          currentStep={stepperStep}
          onEditInformation={canEditContact && !savingContact ? handleEditContact : undefined}
        />

        {/* Network Offline Alert */}
        {isOffline && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <WifiOff size={17} aria-hidden="true" />
              <p>{showContactForm
                ? 'Mất kết nối mạng. Bạn có thể sửa thông tin và lưu khi có mạng trở lại.'
                : 'Mất kết nối mạng. Hệ thống sẽ tiếp tục cập nhật trạng thái thanh toán ngay khi có mạng trở lại.'}</p>
            </div>
          </div>
        )}

        {/* API Load Error Alert */}
        {error && !isOffline && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <AlertCircle size={17} aria-hidden="true" />
              <p>{error}</p>
            </div>
            {onCheckStatus && (
              <button
                type="button"
                className="pbd-btn pbd-btn-sm"
                disabled={checking}
                onClick={onCheckStatus}
              >
                Thử lại
              </button>
            )}
          </div>
        )}

        {/* Toast feedback for copy / save QR */}
        {toast && (
          <div
            className={`pbd-alert ${toast.ok ? 'is-success' : 'is-danger'}`}
            role={toast.ok ? 'status' : 'alert'}
          >
            <div className="pbd-alert-main">
              {toast.ok ? (
                <CheckCircle2 size={16} aria-hidden="true" />
              ) : (
                <AlertCircle size={16} aria-hidden="true" />
              )}
              <p>{toast.message}</p>
            </div>
          </div>
        )}

        {/* Payment Overview Card (for active/pending states) */}
        {!isPaid && !isExpired && !isCancelled && !isReview && (
          <section className="pbd-pay-overview" aria-label="Tổng quan thanh toán">
            <div className="pbd-pay-overview-top">
              <PaymentStatusPill meta={statusMeta} />
              <div className="pbd-pay-deposit">
                <span>{mixed && isWaitingTransfer ? 'Còn cần chuyển khoản' : 'Tiền cọc'}</span>
                <strong className="pbd-pay-amount">{depositMoney(mixed && isWaitingTransfer ? transferAmount : order.amount)}</strong>
              </div>
            </div>

            {mixed && isWaitingTransfer && (
              <div className="pbd-split" role="status">
                <span>Tổng cọc <strong>{depositMoney(order.amount)}</strong></span>
                <span>Đã nhận tiền mặt <strong>{depositMoney(order.cashAmount)}</strong></span>
              </div>
            )}
            <div className="pbd-pay-context">
              <span className="pbd-pay-context-chip">
                <DoorOpen size={14} aria-hidden="true" />
                <span>{resolvedRoomLabel}</span>
              </span>
              {houseName && (
                <span className="pbd-pay-context-chip">
                  <Building2 size={14} aria-hidden="true" />
                  <span>{houseName}</span>
                </span>
              )}
            </div>

            {isPending && countdown.hasDeadline && !countdown.timedOut && (
              <div className="pbd-countdown-box" aria-label={`Thời gian giữ phòng còn lại ${countdown.formatted}`}>
                <div className="pbd-countdown-head">
                  <span>
                    <Clock size={14} aria-hidden="true" />
                    Thời gian giữ phòng còn lại
                  </span>
                  <strong>{countdown.formatted}</strong>
                </div>
                <div className="pbd-countdown-bar" aria-hidden="true">
                  <div
                    className="pbd-countdown-fill"
                    style={{ width: `${countdown.percent}%` }}
                  />
                </div>
              </div>
            )}
          </section>
        )}

        {mixed && !isWaitingTransfer && order.cashAmount != null && (
          <dl className="pbd-summary-dl" aria-live="polite">
            <div><dt>Tổng tiền cọc</dt><dd>{depositMoney(order.amount)}</dd></div>
            <div><dt>Đã nhận tiền mặt</dt><dd>{depositMoney(order.cashAmount)}</dd></div>
            <div><dt>Phần chuyển khoản</dt><dd>{depositMoney(transferAmount)}</dd></div>
          </dl>
        )}

        {/* STATE 1: WAITING_TRANSFER (Active VietQR + Bank Transfer Info) */}
        {isWaitingTransfer && !showContactForm && (
          <>
            {order.qrUrl && (
              <section className="pbd-qr-card" aria-label="Mã VietQR thanh toán đặt cọc">
                <div className="pbd-qr-frame">
                  {imageError ? (
                    <div className="pbd-empty-card" style={{ border: 0, padding: '20px 12px' }}>
                      <ImageOff size={28} aria-hidden="true" />
                      <strong>Chưa tải được mã QR</strong>
                      <p>Bạn có thể tải lại mã hoặc sử dụng thông tin chuyển khoản bên dưới.</p>
                      <button
                        type="button"
                        className="pbd-btn pbd-btn-sm"
                        onClick={() => {
                          setImageError(false);
                          setImageAttempt(v => v + 1);
                        }}
                      >
                        <RefreshCw size={14} aria-hidden="true" />
                        <span>Tải lại QR</span>
                      </button>
                    </div>
                  ) : (
                    <img
                      key={imageAttempt}
                      src={order.qrUrl}
                      width={240}
                      height={240}
                      alt="Mã VietQR chuyển tiền cọc trực tiếp tới tài khoản chủ trọ"
                      onError={() => setImageError(true)}
                    />
                  )}
                </div>

                <p className="pbd-qr-caption">
                  Mở ứng dụng ngân hàng và quét mã VietQR để tự động điền đúng số tiền và nội dung chuyển khoản.
                </p>

                {!imageError && (
                  <button
                    type="button"
                    className="pbd-btn pbd-btn-sm"
                    disabled={savingQr}
                    onClick={handleSaveQr}
                  >
                    {savingQr ? (
                      <Loader2 size={15} className="pbd-spin" aria-hidden="true" />
                    ) : (
                      <Download size={15} aria-hidden="true" />
                    )}
                    <span>{savingQr ? 'Đang lưu mã QR…' : 'Lưu mã QR'}</span>
                  </button>
                )}
              </section>
            )}

            {/* Bank Transfer Details Card */}
            <section className="pbd-bank-card" aria-label="Thông tin chuyển khoản ngân hàng">
              <div className="pbd-bank-card-head">Thông tin chuyển khoản</div>

              {order.bank && (
                <div className="pbd-copy-row">
                  <div className="pbd-copy-row-text">
                    <span>Ngân hàng</span>
                    <strong>{order.bank}</strong>
                  </div>
                </div>
              )}

              {order.accountHolder && (
                <div className="pbd-copy-row">
                  <div className="pbd-copy-row-text">
                    <span>Chủ tài khoản</span>
                    <strong>{order.accountHolder}</strong>
                  </div>
                </div>
              )}

              {order.accountNumber && (
                <div className="pbd-copy-row">
                  <div className="pbd-copy-row-text">
                    <span>Số tài khoản</span>
                    <strong>{order.accountNumber}</strong>
                  </div>
                  <button
                    type="button"
                    className="pbd-copy-btn"
                    onClick={() => handleCopy('account', 'số tài khoản', order.accountNumber)}
                    aria-label="Sao chép số tài khoản"
                  >
                    {copiedKey === 'account' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                    <span>{copiedKey === 'account' ? 'Đã chép' : 'Sao chép'}</span>
                  </button>
                </div>
              )}

              <div className="pbd-copy-row">
                <div className="pbd-copy-row-text">
                  <span>Số tiền chuyển khoản</span>
                  <strong>{depositMoney(transferAmount)}</strong>
                </div>
                <button
                  type="button"
                  className="pbd-copy-btn"
                  onClick={() => handleCopy('amount', 'số tiền', String(transferAmount))}
                  aria-label="Sao chép số tiền chuyển khoản"
                >
                  {copiedKey === 'amount' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'amount' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>

              <div className="pbd-copy-row is-highlight">
                <div className="pbd-copy-row-text">
                  <span>Nội dung chuyển khoản (nhập chính xác)</span>
                  <strong>{order.orderCode}</strong>
                </div>
                <button
                  type="button"
                  className="pbd-copy-btn"
                  onClick={() => handleCopy('code', 'nội dung chuyển khoản', order.orderCode)}
                  aria-label="Sao chép nội dung chuyển khoản"
                >
                  {copiedKey === 'code' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'code' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>
            </section>

            <div className="pbd-alert is-info" role="status">
              <div className="pbd-alert-main">
                <Loader2 size={16} className="pbd-spin" aria-hidden="true" />
                <p>
                  Đang chờ hệ thống tự động đối soát giao dịch. Trạng thái sẽ tự cập nhật ngay sau khi nhận được xác nhận từ ngân hàng.
                </p>
              </div>
            </div>
          </>
        )}

        {/* STATE 2: PENDING_CASH_CONFIRM (NO Bank QR shown!) */}
        {isWaitingCash && !showContactForm && (
          <section className="pbd-state-card" aria-label="Hướng dẫn đặt cọc tiền mặt">
            <span className="pbd-state-icon is-teal" aria-hidden="true">
              <Banknote size={30} />
            </span>
            <h4>Chờ chủ trọ xác nhận tiền mặt</h4>
            {mixed ? (
              <p>Giao phần tiền mặt đã thỏa thuận cho chủ trọ. Sau khi chủ trọ nhập số tiền đã nhận, mã QR cho phần còn lại sẽ hiện ở đây.</p>
            ) : (
              <p>Vui lòng giao đủ <strong>{depositMoney(order.amount)}</strong> tiền mặt trực tiếp cho chủ trọ. Đơn sẽ tự động hoàn tất ngay khi chủ trọ xác nhận đã nhận tiền trên hệ thống.</p>
            )}
            <div className="pbd-bank-card" style={{ width: '100%', textAlign: 'left', marginTop: 6 }}>
              <div className="pbd-copy-row is-highlight">
                <div className="pbd-copy-row-text">
                  <span>Mã đơn đặt cọc</span>
                  <strong>{order.orderCode}</strong>
                </div>
                <button
                  type="button"
                  className="pbd-copy-btn"
                  onClick={() => handleCopy('cash-code', 'mã đơn đặt cọc', order.orderCode)}
                  aria-label="Sao chép mã đơn đặt cọc"
                >
                  {copiedKey === 'cash-code' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'cash-code' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>
            </div>
          </section>
        )}

        <section className="pbd-form-card" aria-labelledby="pbd-receipt-contact-heading">
          <h4 id="pbd-receipt-contact-heading">Thông tin người đặt cọc</h4>
          {showContactForm ? (
            <form id={contactFormId} className="deposit-form deposit-contact-form" onSubmit={handleSaveContact} noValidate>
              <DepositContactFields
                contact={{ name: order.tenantName, phone: order.tenantPhone, email: order.tenantEmail }}
                disabled={savingContact}
                autoFocus
                helpId="pbd-receipt-email-help"
              />
            </form>
          ) : (
            <>
              <dl className="pbd-summary-dl">
                <div><dt>Họ tên</dt><dd>{order.tenantName || 'Chưa cập nhật'}</dd></div>
                <div><dt>Số điện thoại</dt><dd>{order.tenantPhone || 'Chưa cập nhật'}</dd></div>
                <div><dt>Email</dt><dd>{order.tenantEmail || 'Chưa cập nhật'}</dd></div>
              </dl>
              {canEditContact && !savingContact && (
                <button type="button" className="pbd-btn pbd-btn-sm" onClick={handleEditContact}>
                  Sửa thông tin liên hệ
                </button>
              )}
            </>
          )}
          {contactError && <p className="pbd-field-error" role="alert">{contactError}</p>}
          {contactMessage && <p role="status">{contactMessage}</p>}
        </section>

        {/* STATE 3: AWAITING BACKEND EXPIRY CONFIRMATION (Old QR disabled!) */}
        {isAwaitingExpirySync && (
          <section className="pbd-state-card" aria-label="Hết thời gian giữ phòng">
            <span className="pbd-state-icon is-warning" aria-hidden="true">
              <Clock size={30} />
            </span>
            <h4>Đã hết thời gian giữ phòng</h4>
            <p>
              Thời hạn thanh toán đã kết thúc và hướng dẫn thanh toán của đơn cũ đã được vô hiệu hóa. Hệ thống đang đối chiếu trạng thái cuối cùng; nếu bạn vừa chuyển khoản, hãy nhấn <strong>Kiểm tra thanh toán</strong>.
            </p>
          </section>
        )}

        {/* STATE 4: PAID (Backend confirmed success) */}
        {order.emailStatus&&<p className="pbd-alert is-info" role="status">{{
          PENDING:'Thông báo kết quả đang chờ gửi đến email của bạn.',
          SENT:'Đã gửi thông báo kết quả qua email. Bạn hãy kiểm tra cả thư rác.',
          FAILED:'Chưa gửi được email. Hãy lưu mã đơn và liên hệ chủ trọ để kiểm tra.',
          UNAVAILABLE:'Đơn cũ chưa có email hợp lệ để gửi thông báo.',
        }[order.emailStatus]}</p>}
        {isPaid && (
          <section className="pbd-state-card" aria-label="Xác nhận đặt cọc thành công">
            <span className="pbd-state-icon is-success" aria-hidden="true">
              <CheckCircle2 size={34} />
            </span>
            <h4>{order.paymentMethod === 'CASH' ? 'Đặt cọc thành công' : 'Thanh toán thành công'}</h4>
            <p>
              Hệ thống đã xác nhận tiền cọc của bạn. Phòng đã được đặt cọc cho bạn; đây chưa phải xác nhận đã nhận phòng. Vui lòng liên hệ chủ trọ để hoàn tất thủ tục bàn giao và ký hợp đồng thuê phòng.
            </p>
            <dl className="pbd-summary-dl">
              <div>
                <dt>Mã đơn cọc</dt>
                <dd>{order.orderCode}</dd>
              </div>
              <div>
                <dt>Phòng</dt>
                <dd>{resolvedRoomLabel}</dd>
              </div>
              {houseName && (
                <div>
                  <dt>Nhà trọ</dt>
                  <dd>{houseName}</dd>
                </div>
              )}
              <div>
                <dt>Số tiền đặt cọc</dt>
                <dd>{depositMoney(order.amount)}</dd>
              </div>
              {confirmedAtText && (
                <div>
                  <dt>Thời gian xác nhận</dt>
                  <dd>{confirmedAtText}</dd>
                </div>
              )}
            </dl>
          </section>
        )}

        {/* STATE 5: EXPIRED (Backend confirmed expired — old instructions disabled) */}
        {isExpired && (
          <section className="pbd-state-card" aria-label="Đơn đặt cọc đã hết hạn">
            <span className="pbd-state-icon is-danger" aria-hidden="true">
              <Clock size={32} />
            </span>
            <h4>Đơn đặt cọc đã hết hạn</h4>
            <p>
              Đơn <strong>{order.orderCode}</strong> đã quá thời hạn giữ phòng và hướng dẫn thanh toán cũ không còn hiệu lực. {mixed ? 'Hãy liên hệ chủ trọ để đối soát tiền đã giao trước khi thanh toán lại.' : 'Vui lòng quay lại danh sách phòng để tạo đơn mới nếu phòng vẫn còn trống.'}
            </p>
          </section>
        )}

        {/* STATE 6: CANCELLED */}
        {isCancelled && (
          <section className="pbd-state-card" aria-label="Đơn đặt cọc đã bị hủy">
            <span className="pbd-state-icon is-danger" aria-hidden="true">
              <XCircle size={32} />
            </span>
            <h4>Đơn đặt cọc đã bị hủy</h4>
            {order.cancellationReason === 'CASH_NOT_RECEIVED' ? (
              <>
                <p>Chủ trọ ghi nhận chưa nhận tiền mặt. Đơn đã bị hủy và phòng đã được mở lại.</p>
                <p>Nếu bạn đã giao tiền, hãy liên hệ chủ trọ trước khi đặt cọc hoặc thanh toán lại.</p>
                <p role="status">{{
                  PENDING: 'Thông báo email đang chờ gửi.',
                  SENT: 'Đã gửi thông báo. Hãy kiểm tra cả thư rác.',
                  FAILED: 'Chưa gửi được thông báo. Vui lòng lưu mã đơn và liên hệ chủ trọ.',
                  UNAVAILABLE: 'Đơn này chưa có email hợp lệ để gửi thông báo.',
                }[order.cashRejectionEmailStatus]}</p>
              </>
            ) : (
              <p>Đơn <strong>{order.orderCode}</strong> đã bị hủy. Bạn có thể quay lại danh sách phòng để chọn phòng khác.</p>
            )}
          </section>
        )}

        {/* STATE 7: REQUIRES_REVIEW */}
        {isReview && (
          <section className="pbd-state-card" aria-label="Đơn cần đối soát">
            <span className="pbd-state-icon is-warning" aria-hidden="true">
              <AlertTriangle size={32} />
            </span>
            <h4>Cần chủ trọ đối soát giao dịch</h4>
            <p>
              Hệ thống ghi nhận giao dịch cần được chủ trọ kiểm tra bổ sung. Vui lòng liên hệ trực tiếp chủ trọ kèm mã đơn bên dưới.
            </p>
            <div className="pbd-bank-card" style={{ width: '100%', textAlign: 'left', marginTop: 6 }}>
              <div className="pbd-copy-row">
                <div className="pbd-copy-row-text">
                  <span>Mã đơn đặt cọc</span>
                  <strong>{order.orderCode}</strong>
                </div>
                <button
                  type="button"
                  className="pbd-copy-btn"
                  onClick={() => handleCopy('review-code', 'mã đơn đặt cọc', order.orderCode)}
                  aria-label="Sao chép mã đơn đặt cọc"
                >
                  {copiedKey === 'review-code' ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
                  <span>{copiedKey === 'review-code' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </div>
            </div>
          </section>
        )}
      </div>
    </Modal>
  );
}
