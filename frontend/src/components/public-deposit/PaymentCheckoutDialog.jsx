import { useEffect, useState } from 'react';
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
  onClose,
}) {
  const { order } = receipt;
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [toast, setToast] = useState(null);
  const [copiedKey, setCopiedKey] = useState('');
  const [imageError, setImageError] = useState(false);
  const [imageAttempt, setImageAttempt] = useState(0);
  const [savingQr, setSavingQr] = useState(false);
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
    const timer = setInterval(() => setNowMs(Date.now()), 1000);
    return () => clearInterval(timer);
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

  const countdown = computeCountdownState(order.expiresAt, nowMs);
  const isWaitingTransfer = order.status === 'WAITING_TRANSFER' && !countdown.timedOut;
  const isWaitingCash = order.status === 'PENDING_CASH_CONFIRM' && !countdown.timedOut;
  const isAwaitingExpirySync = isPending && countdown.timedOut;
  const isPaid = order.status === 'PAID';
  const isExpired = order.status === 'EXPIRED';
  const isCancelled = order.status === 'CANCELLED';
  const isReview = order.status === 'REQUIRES_REVIEW';

  const resolvedRoomLabel = roomNumber
    ? depositRoomName(roomNumber)
    : `Phòng #${order.roomId}`;
  const confirmedAtText = formatConfirmedAtVi(order.confirmedAt);
  const stepperStep = isPaid ? 3 : 2;

  async function handleCopy(key, label, value) {
    const result = await copyTextSafe(value, label);
    setToast(result);
    if (result.ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(prev => (prev === key ? '' : prev)), 2000);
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

  const headerTitle = isWaitingTransfer
    ? 'Thanh toán đặt cọc'
    : isPaid
    ? order.paymentMethod === 'CASH'
      ? 'Đặt cọc thành công'
      : 'Thanh toán thành công'
    : 'Chi tiết đơn đặt cọc';

  const footer = (
    <div className="pbd-sticky-bar pbd-payment-actions">
      {isPending ? (
        <>
          <button type="button" className="pbd-btn pbd-btn-sm" onClick={onClose}>
            Đóng
          </button>
          {onCheckStatus && (
            <button
              type="button"
              className="pbd-btn pbd-btn-primary"
              disabled={checking || isOffline}
              onClick={onCheckStatus}
            >
              <RefreshCw size={15} className={checking ? 'pbd-spin' : undefined} aria-hidden="true" />
              <span>{checking ? 'Đang kiểm tra…' : 'Kiểm tra thanh toán'}</span>
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          className="pbd-btn pbd-btn-primary pbd-btn-full"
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
      onClose={onClose}
      footer={footer}
    >
      <div className="pbd-dialog-scroll">
        <BookingStepper currentStep={stepperStep} />

        {/* Network Offline Alert */}
        {isOffline && (
          <div className="pbd-alert is-danger" role="alert">
            <div className="pbd-alert-main">
              <WifiOff size={17} aria-hidden="true" />
              <p>Mất kết nối mạng. Hệ thống sẽ tiếp tục cập nhật trạng thái thanh toán ngay khi có mạng trở lại.</p>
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
                <span>Tiền cọc</span>
                <strong className="pbd-pay-amount">{depositMoney(order.amount)}</strong>
              </div>
            </div>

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

        {/* STATE 1: WAITING_TRANSFER (Active VietQR + Bank Transfer Info) */}
        {isWaitingTransfer && (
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
                  <strong>{depositMoney(order.amount)}</strong>
                </div>
                <button
                  type="button"
                  className="pbd-copy-btn"
                  onClick={() => handleCopy('amount', 'số tiền', String(order.amount))}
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
        {isWaitingCash && (
          <section className="pbd-state-card" aria-label="Hướng dẫn đặt cọc tiền mặt">
            <span className="pbd-state-icon is-teal" aria-hidden="true">
              <Banknote size={30} />
            </span>
            <h4>Chờ chủ trọ xác nhận tiền mặt</h4>
            <p>
              Vui lòng giao đủ <strong>{depositMoney(order.amount)}</strong> tiền mặt trực tiếp cho chủ trọ. Đơn sẽ tự động hoàn tất ngay khi chủ trọ xác nhận đã nhận tiền trên hệ thống.
            </p>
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
        {isPaid && (
          <section className="pbd-state-card" aria-label="Xác nhận đặt cọc thành công">
            <span className="pbd-state-icon is-success" aria-hidden="true">
              <CheckCircle2 size={34} />
            </span>
            <h4>{order.paymentMethod === 'CASH' ? 'Đặt cọc thành công' : 'Thanh toán thành công'}</h4>
            <p>
              Hệ thống đã xác nhận tiền cọc của bạn. Vui lòng liên hệ chủ trọ để hoàn tất thủ tục bàn giao và ký hợp đồng thuê phòng.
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
              Đơn <strong>{order.orderCode}</strong> đã quá thời hạn giữ phòng và hướng dẫn thanh toán cũ không còn hiệu lực. Vui lòng quay lại danh sách phòng để tạo đơn mới nếu phòng vẫn còn trống.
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
            <p>
              Đơn <strong>{order.orderCode}</strong> đã bị hủy. Bạn có thể quay lại danh sách phòng để chọn phòng khác.
            </p>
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
