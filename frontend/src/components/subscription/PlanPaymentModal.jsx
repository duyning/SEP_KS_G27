import {subscribeUiClock,stopUiClock} from '../../services/ui-clock.js';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  CircleDollarSign,
  Clock,
  Copy,
  CreditCard,
  Crown,
  Headphones,
  Info,
  Loader2,
  Lock,
  RefreshCw,
  RotateCcw,
  ShoppingCart,
} from 'lucide-react';
import Modal from '../common/Modal.jsx';
import PlanBankTransfer from './PlanBankTransfer.jsx';
import {
  CORE_INCLUDED_FEATURE,
  extractPlanFeatures,
  formatDateVi,
  formatVndPrice,
  SUBSCRIPTION_FEATURE_META,
} from './subscription-helpers.js';
import {
  buildEmbeddedPayOsUrl,
  formatRemainingCountdown,
  formatTimeVi,
  isOrderPendingAndValid,
  PAYMENT_STATUS_META,
  resolvePaymentStep,
} from './payment-helpers.js';

export default function PlanPaymentModal({
  isOpen,
  selectedPlan,
  order,
  pendingOtherOrder,
  checking,
  creating,
  manualChecking = false,
  checkFeedback = '',
  error,
  onConfirmPay,
  onResumePendingOther,
  onCheckStatus,
  onRetryNewOrder,
  onFinishSuccess,
  onClose,
}) {
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [copiedCode, setCopiedCode] = useState(false);
  const [benefitsExpandedMobile, setBenefitsExpandedMobile] = useState(false);

  const step = resolvePaymentStep({
    order,
    selectedPlan,
    pendingOtherOrder,
    checking,
    creating,
    error,
    nowMs,
  });

  // Live 1s countdown ticker ONLY while an OPEN order with expiresAt is shown (never resets on close/reopen)
  const countdownExpiresAt =
    step === 'processing'
      ? order?.expiresAt
      : step === 'conflict'
      ? pendingOtherOrder?.expiresAt
      : null;

  useEffect(() => {
    if (!isOpen || !countdownExpiresAt) return;
    setNowMs(Date.now());
    const timer = subscribeUiClock(() => setNowMs(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [isOpen, countdownExpiresAt]);

  if (!isOpen) return null;

  const isCloseBlocked = creating;

  // Source of truth for Left Column: official order price/duration/name whenever an active order is displayed
  const displayPlanName = order?.planName || selectedPlan?.name || 'Gói dịch vụ';
  const planHeading = /^gói\b/i.test(displayPlanName) ? displayPlanName : `Gói ${displayPlanName}`;
  const headerSubtitle = `Hoàn tất thanh toán để kích hoạt ${/^gói\b/i.test(displayPlanName) ? displayPlanName : `gói ${displayPlanName}`}.`;
  const displayAmount = order?.amount ?? selectedPlan?.price ?? 0;
  const displayDuration = order?.durationDays ?? selectedPlan?.durationDays ?? 0;
  const displayDescription = selectedPlan?.description || null;
  const planFeatures = selectedPlan ? extractPlanFeatures(selectedPlan) : [];

  const countdown =
    step === 'processing'
      ? formatRemainingCountdown(order?.expiresAt, nowMs)
      : step === 'verifying_expiry'
      ? '00:00'
      : null;
  const pendingOtherCountdown =
    step === 'conflict' ? formatRemainingCountdown(pendingOtherOrder?.expiresAt, nowMs) : null;

  const embeddedUrl =
    step === 'processing' && !order?.transferReceived && !order?.bankTransfer
      ? buildEmbeddedPayOsUrl(order?.checkoutUrl, window.location.origin)
      : null;
  const statusMeta = order?.status ? PAYMENT_STATUS_META[order.status] : null;
  const scheduledStart = order?.startsAt && Date.parse(order.startsAt) > nowMs;
  const isSuccess = step === 'success';

  async function copyOrderCode(code) {
    if (!code || !navigator.clipboard?.writeText) return;
    try {
      await navigator.clipboard.writeText(String(code));
      setCopiedCode(true);
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Clipboard may be restricted
    }
  }

  const verificationNotice = (
    <div className="hs-pay-verify-notice" role="status" aria-live="polite">
      <Info size={17} aria-hidden="true" />
      <div>
        <strong>Đang chờ xác nhận thanh toán</strong>
        <p>
          {checkFeedback ||
            'Hệ thống sẽ tự động kiểm tra và kích hoạt gói khi nhận được xác nhận thanh toán thành công từ payOS.'}
        </p>
      </div>
    </div>
  );

  // Sticky Footer — Left: security note; Right: contextual primary/secondary buttons
  const footer = (
    <div className="hs-pay-footer hs-pay-footer--unified">
      <div className="hs-pay-footer-security">
        <Lock size={14} aria-hidden="true" />
        <span>Thanh toán an toàn · Không chia sẻ thông tin đăng nhập ngân hàng</span>
      </div>

      <div className="hs-pay-footer-actions">
        {step === 'success' ? (
          <button
            type="button"
            className="hs-btn hs-btn-primary"
            onClick={onFinishSuccess}
          >
            <span>Hoàn tất</span>
          </button>
        ) : step === 'processing' || step === 'verifying_expiry' ? (
          <>
            <button
              type="button"
              className="hs-btn hs-btn-secondary"
              onClick={onClose}
            >
              Đóng
            </button>
            {onCheckStatus && (
              <button
                type="button"
                className="hs-btn hs-btn-primary"
                disabled={manualChecking}
                onClick={onCheckStatus}
              >
                <RefreshCw size={15} className={manualChecking ? 'hs-spin' : undefined} aria-hidden="true" />
                <span>{manualChecking ? 'Đang kiểm tra…' : 'Đã thanh toán, kiểm tra ngay'}</span>
              </button>
            )}
          </>
        ) : step === 'expired' || step === 'cancelled' || step === 'failed' ? (
          <>
            <button
              type="button"
              className="hs-btn hs-btn-secondary"
              disabled={creating}
              onClick={onClose}
            >
              Đóng
            </button>
            {selectedPlan && (
              <button
                type="button"
                className="hs-btn hs-btn-primary"
                disabled={creating}
                onClick={() => (step === 'failed' ? onConfirmPay(selectedPlan) : onRetryNewOrder(selectedPlan))}
              >
                {creating ? (
                  <>
                    <Loader2 size={15} className="hs-spin" aria-hidden="true" />
                    <span>Đang tạo đơn…</span>
                  </>
                ) : (
                  <>
                    <RotateCcw size={15} aria-hidden="true" />
                    <span>{step === 'expired' ? 'Tạo giao dịch mới' : 'Thử lại thanh toán'}</span>
                  </>
                )}
              </button>
            )}
          </>
        ) : step === 'review' ? (
          <>
            <button type="button" className="hs-btn hs-btn-secondary" onClick={onClose}>
              Đóng
            </button>
            <Link to="/host/support" className="hs-btn hs-btn-primary" onClick={onClose}>
              <Headphones size={15} aria-hidden="true" />
              <span>Liên hệ hỗ trợ</span>
            </Link>
          </>
        ) : step === 'confirm' && selectedPlan ? (
          <>
            <button
              type="button"
              className="hs-btn hs-btn-secondary"
              disabled={creating}
              onClick={onClose}
            >
              Đóng
            </button>
            <button
              type="button"
              className="hs-btn hs-btn-primary"
              disabled={creating}
              onClick={() => onConfirmPay(selectedPlan)}
            >
              <span>Tạo mã VietQR</span>
              <ArrowRight size={15} aria-hidden="true" />
            </button>
          </>
        ) : (
          <button
            type="button"
            className="hs-btn hs-btn-secondary"
            disabled={isCloseBlocked}
            onClick={onClose}
          >
            Đóng
          </button>
        )}
      </div>
    </div>
  );

  return (
    <Modal
      title="Thanh toán gói dịch vụ"
      subtitle={headerSubtitle}
      icon={
        <span className="hs-pay-header-icon">
          <ShoppingCart size={19} />
        </span>
      }
      maxWidth="1120px"
      className="hs-pay-modal hs-pay-modal--unified"
      closeDisabled={isCloseBlocked}
      closeOnBackdrop={!isCloseBlocked}
      closeOnEscape={!isCloseBlocked}
      onClose={() => { if (!isCloseBlocked) onClose(); }}
      footer={footer}
    >
      <div className="hs-pay-unified-grid">
        {/* ══ LEFT COLUMN (39%): ORDER SUMMARY CARDS ══ */}
        <aside className="hs-pay-col-left" aria-label="Thông tin đơn hàng">
          {/* Card 1: Selected Plan Card */}
          <section className="hs-pay-card hs-pay-plan-card" aria-label="Thông tin gói đã chọn">
            <div className="hs-pay-plan-head">
              <span className="hs-pay-plan-icon" aria-hidden="true">
                <Crown size={20} />
              </span>
              <div className="hs-pay-plan-meta">
                <div className="hs-pay-plan-title-row">
                  <h4>{planHeading}</h4>
                  <span className="hs-badge hs-badge--teal">Gói trả phí</span>
                </div>
                {displayDescription && (
                  <p className="hs-pay-plan-desc">{displayDescription}</p>
                )}
              </div>
            </div>

            <div className="hs-pay-plan-price-line">
              <strong className="hs-pay-plan-price">{formatVndPrice(displayAmount)} VNĐ</strong>
              {displayDuration > 0 && (
                <span className="hs-pay-plan-price-unit">/ {displayDuration} ngày</span>
              )}
            </div>
          </section>

          {/* Card 2: Real Plan Benefits (collapsible on small mobile screens) */}
          <section className="hs-pay-card hs-pay-benefits-card" aria-label="Quyền lợi nổi bật">
            <div className="hs-pay-benefits-head">
              <h5 className="hs-pay-card-title">Quyền lợi nổi bật</h5>
              <button
                type="button"
                className="hs-pay-benefits-toggle"
                aria-expanded={benefitsExpandedMobile}
                onClick={() => setBenefitsExpandedMobile(prev => !prev)}
              >
                <span>{benefitsExpandedMobile ? 'Thu gọn' : `Xem ${planFeatures.length + 1} quyền lợi`}</span>
                {benefitsExpandedMobile ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
              </button>
            </div>
            <ul className={`hs-pay-benefits-list ${benefitsExpandedMobile ? 'is-mobile-open' : ''}`}>
              <li>
                <span className="hs-pay-benefit-check" aria-hidden="true">
                  <Check size={11} strokeWidth={3} />
                </span>
                <span>{CORE_INCLUDED_FEATURE}</span>
              </li>
              {planFeatures.map(key => (
                <li key={key}>
                  <span className="hs-pay-benefit-check" aria-hidden="true">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>{SUBSCRIPTION_FEATURE_META[key]?.label}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* Card 3: Order Summary (Zero fabricated tax/fee/discount; highlighted mint total) */}
          <section className="hs-pay-card hs-pay-summary-box" aria-label="Thông tin đơn hàng">
            <h5 className="hs-pay-card-title">Thông tin đơn hàng</h5>
            <div className="hs-pay-summary-rows">
              <div className="hs-pay-summary-row">
                <span className="hs-pay-summary-label">
                  <CircleDollarSign size={15} aria-hidden="true" />
                  <span>Giá gói</span>
                </span>
                <strong>{formatVndPrice(displayAmount)} VNĐ</strong>
              </div>
              {displayDuration > 0 && (
                <div className="hs-pay-summary-row">
                  <span className="hs-pay-summary-label">
                    <Calendar size={15} aria-hidden="true" />
                    <span>Thời hạn sử dụng</span>
                  </span>
                  <strong>{displayDuration} ngày</strong>
                </div>
              )}
            </div>
            <div className="hs-pay-total-box">
              <span>Tổng thanh toán</span>
              <strong>{formatVndPrice(displayAmount)} VNĐ</strong>
            </div>
          </section>

          {/* Card 4: Payment Method Card */}
          <section className="hs-pay-card hs-pay-method-card" aria-label="Phương thức thanh toán">
            <h5 className="hs-pay-card-title">Phương thức thanh toán</h5>
            <div className="hs-pay-method-option">
              <span className="hs-pay-radio-dot" aria-hidden="true" />
              <div className="hs-pay-method-copy">
                <strong>payOS</strong>
                <span>Thanh toán trực tuyến an toàn, bảo mật</span>
              </div>
            </div>
          </section>

          {/* Subscription Activation Notice */}
          <p className="hs-pay-hint">
            Kỳ mới bắt đầu sau các kỳ trả phí đã có. Nếu chưa có kỳ trả phí, gói sẽ được kích hoạt ngay khi hệ thống xác nhận thanh toán thành công.
          </p>
        </aside>

        {/* ══ RIGHT COLUMN (61%): PAYMENT CHECKOUT ══ */}
        <div className="hs-pay-col-right" aria-label="Khu vực thanh toán">
          {/* Compact Non-Interactive Status Indicator */}
          <div className="hs-pay-progress" role="status" aria-label="Tiến độ thanh toán">
            <div className="hs-pay-progress-item is-done">
              <span className="hs-pay-progress-dot" aria-hidden="true">
                <Check size={12} strokeWidth={3} />
              </span>
              <span>Xác nhận gói</span>
            </div>
            <span className="hs-pay-progress-line is-done" aria-hidden="true" />
            <div className={`hs-pay-progress-item ${isSuccess ? 'is-done' : 'is-active'}`}>
              <span className="hs-pay-progress-dot" aria-hidden="true">
                {isSuccess ? <Check size={12} strokeWidth={3} /> : '2'}
              </span>
              <span>Thanh toán</span>
            </div>
            <span className={`hs-pay-progress-line ${isSuccess ? 'is-done' : ''}`} aria-hidden="true" />
            <div className={`hs-pay-progress-item ${isSuccess ? 'is-done' : ''}`}>
              <span className="hs-pay-progress-dot" aria-hidden="true">
                {isSuccess ? <Check size={12} strokeWidth={3} /> : '3'}
              </span>
              <span>Hoàn tất</span>
            </div>
          </div>

          {/* Global inline error alert when an order or action encounters an issue */}
          {error && step !== 'failed' && (
            <div className="hs-pay-alert hs-pay-alert--danger" role="alert">
              <AlertCircle size={17} aria-hidden="true" />
              <div>
                <strong>Chưa thể hoàn tất thao tác</strong>
                <p>{error}</p>
              </div>
            </div>
          )}

          {/* STATE: INITIALIZING / LOADING */}
          {(step === 'initializing' || step === 'loading') && (
            <div className="hs-pay-skeleton-panel" role="status" aria-label="Đang khởi tạo giao dịch">
              <div className="hs-pay-sk-bar" />
              <div className="hs-pay-sk-qr" />
              <div className="hs-pay-loading-caption">
                <Loader2 size={18} className="hs-spin" aria-hidden="true" />
                <span>
                  {step === 'initializing'
                    ? 'Đang khởi tạo mã VietQR qua payOS…'
                    : 'Đang kiểm tra trạng thái đơn thanh toán…'}
                </span>
              </div>
              <div className="hs-pay-sk-row" />
              <div className="hs-pay-sk-row is-short" />
            </div>
          )}

          {/* STATE: PENDING ORDER CONFLICT (Different plan has an OPEN order) */}
          {step === 'conflict' && pendingOtherOrder && isOrderPendingAndValid(pendingOtherOrder, nowMs) && (
            <section className="hs-pay-conflict-card" role="alert" aria-label="Đơn hàng đang chờ thanh toán">
              <span className="hs-pay-conflict-icon" aria-hidden="true">
                <AlertTriangle size={24} />
              </span>
              <h3>Bạn đang có đơn chờ thanh toán cho gói {pendingOtherOrder.planName}</h3>
              <p className="hs-pay-conflict-desc">
                Bạn đang chọn gói <strong>{selectedPlan?.name}</strong>, nhưng tài khoản vẫn còn một đơn thanh toán đang mở cho gói <strong>{pendingOtherOrder.planName}</strong>. Hệ thống không tự động hủy đơn đang chờ.
              </p>

              <dl className="hs-pay-dl hs-pay-conflict-dl">
                <div>
                  <dt>Đơn đang chờ</dt>
                  <dd><strong>Gói {pendingOtherOrder.planName}</strong> (#{pendingOtherOrder.orderCode})</dd>
                </div>
                <div>
                  <dt>Giá trị đơn chờ</dt>
                  <dd><strong>{formatVndPrice(pendingOtherOrder.amount)} VNĐ</strong></dd>
                </div>
                {pendingOtherOrder.expiresAt && (
                  <div>
                    <dt>Thời gian còn lại</dt>
                    <dd>
                      <strong>{pendingOtherCountdown || formatTimeVi(pendingOtherOrder.expiresAt)}</strong>
                    </dd>
                  </div>
                )}
                <div>
                  <dt>Gói bạn đang chọn</dt>
                  <dd>
                    <strong>{selectedPlan?.name}</strong> ({formatVndPrice(selectedPlan?.price)} VNĐ)
                  </dd>
                </div>
              </dl>

              <div className="hs-pay-conflict-actions">
                <button
                  type="button"
                  className="hs-btn hs-btn-primary hs-btn-full"
                  onClick={onResumePendingOther}
                >
                  <span>Tiếp tục thanh toán đơn gói {pendingOtherOrder.planName}</span>
                  <ArrowRight size={15} aria-hidden="true" />
                </button>

                <div className="hs-pay-conflict-secondary-row">
                  <button
                    type="button"
                    className="hs-btn hs-btn-secondary"
                    onClick={onClose}
                  >
                    Quay lại chọn gói
                  </button>
                  {selectedPlan && (
                    <button
                      type="button"
                      className="hs-btn hs-btn-secondary"
                      disabled={creating}
                      onClick={() => onConfirmPay(selectedPlan)}
                    >
                      Tạo đơn riêng cho gói {selectedPlan.name}
                    </button>
                  )}
                </div>
              </div>
            </section>
          )}

          {/* STATE: FAILED TO CREATE ORDER */}
          {step === 'failed' && (
            <div className="hs-pay-result">
              <span className="hs-pay-result-icon is-danger" aria-hidden="true">
                <AlertCircle size={32} />
              </span>
              <h3>Không thể khởi tạo giao dịch</h3>
              <p className="hs-pay-result-desc">
                {error || 'Chưa thể kết nối đến cổng thanh toán payOS. Vui lòng thử lại sau giây lát.'}
              </p>
            </div>
          )}

          {/* STATE: AWAITING EXPLICIT CONFIRMATION (Fallback if modal opens without auto-init) */}
          {step === 'confirm' && selectedPlan && (
            <div className="hs-pay-result">
              <span className="hs-pay-result-icon is-teal" aria-hidden="true">
                <CreditCard size={30} />
              </span>
              <h3>Sẵn sàng tạo mã thanh toán VietQR</h3>
              <p className="hs-pay-result-desc">
                Nhấn nút bên dưới để tạo mã VietQR và thông tin chuyển khoản chính thức cho gói <strong>{selectedPlan.name}</strong>.
              </p>
              <button
                type="button"
                className="hs-btn hs-btn-primary"
                disabled={creating}
                onClick={() => onConfirmPay(selectedPlan)}
              >
                <span>Tạo mã VietQR</span>
                <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          )}

          {/* STATE: PENDING PAYMENT (OPEN) or COUNTDOWN ELAPSED AWAITING BACKEND CHECK */}
          {(step === 'processing' || step === 'verifying_expiry') && order && (
            <div className="hs-pay-checkout-stage">
              {/* Warm Amber Payment Status Banner */}
              <div className="hs-pay-status-banner">
                <div className="hs-pay-status-banner-left">
                  <span className="hs-pay-status-banner-icon" aria-hidden="true">
                    <Clock size={19} />
                  </span>
                  <div className="hs-pay-status-banner-copy">
                    <strong>{statusMeta?.label || 'Chờ thanh toán'}</strong>
                    <span>Vui lòng quét mã QR hoặc chuyển khoản để hoàn tất thanh toán.</span>
                  </div>
                </div>
                {countdown && (
                  <div className="hs-pay-countdown-pill" aria-label={`Thời gian còn lại ${countdown}`}>
                    {step === 'verifying_expiry' ? (
                      <strong>Đang đối chiếu…</strong>
                    ) : (
                      <>
                        <span>Hết hạn sau:</span>
                        <strong>{countdown}</strong>
                      </>
                    )}
                  </div>
                )}
              </div>

              {/* Main White Payment Card (Underline Tabs + VietQR/Transfer + Integrated Verification Notice) */}
              {step === 'verifying_expiry' ? (
                <div className="hs-pay-main-card hs-pay-main-card--padded">
                  <div className="hs-pay-alert hs-pay-alert--warning" role="status">
                    <Clock size={17} aria-hidden="true" />
                    <div>
                      <strong>Thời gian hiển thị mã QR đã kết thúc</strong>
                      <p>
                        Hệ thống đang đối chiếu trạng thái cuối cùng từ payOS. Nếu bạn đã chuyển khoản, vui lòng nhấn <strong>Đã thanh toán, kiểm tra ngay</strong> bên dưới.
                      </p>
                    </div>
                  </div>
                  {verificationNotice}
                </div>
              ) : order.transferReceived ? (
                <div className="hs-pay-main-card hs-pay-main-card--padded">
                  <div className="hs-pay-alert hs-pay-alert--warning" role="status">
                    <AlertTriangle size={17} aria-hidden="true" />
                    <div>
                      <strong>Đã ghi nhận chuyển khoản</strong>
                      <p>Đơn đang được đối soát. Liên hệ hỗ trợ nếu trạng thái chưa cập nhật.</p>
                    </div>
                  </div>
                  {verificationNotice}
                </div>
              ) : order.bankTransfer ? (
                <PlanBankTransfer
                  key={order.orderCode}
                  transfer={order.bankTransfer}
                  amount={order.amount}
                  verificationNotice={verificationNotice}
                />
              ) : embeddedUrl ? (
                <div className="hs-pay-main-card">
                  <div className="hs-pay-embedded-wrap">
                    <iframe
                      src={embeddedUrl}
                      title="Mã VietQR và thông tin chuyển khoản qua payOS"
                      className="hs-pay-embedded"
                      allow="clipboard-write"
                      sandbox="allow-scripts allow-same-origin allow-forms"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="hs-pay-main-card-footer">
                    {verificationNotice}
                  </div>
                </div>
              ) : (
                <div className="hs-pay-main-card hs-pay-main-card--padded">
                  <div className="hs-pay-alert hs-pay-alert--warning" role="note">
                    <AlertTriangle size={17} aria-hidden="true" />
                    <div>
                      <strong>Đơn này chưa có mã VietQR hiển thị</strong>
                      <p>Nếu đã chuyển khoản, hệ thống vẫn tự đối soát. Nếu chưa, hãy chờ đơn hết hạn để tạo đơn mới.</p>
                    </div>
                  </div>
                  {verificationNotice}
                </div>
              )}

              {/* Bottom 4-Column Divided Transaction Metadata Card */}
              <div className="hs-pay-meta-strip" aria-label="Thông tin giao dịch">
                <div className="hs-pay-meta-cell">
                  <span>Mã đơn hàng</span>
                  <div className="hs-pay-meta-code">
                    <strong>#{order.orderCode}</strong>
                    <button
                      type="button"
                      className="hs-pay-copy-mini"
                      aria-label="Sao chép mã đơn hàng"
                      title="Sao chép mã đơn hàng"
                      onClick={() => copyOrderCode(order.orderCode)}
                    >
                      {copiedCode ? <Check size={12} /> : <Copy size={12} />}
                    </button>
                  </div>
                </div>
                <div className="hs-pay-meta-cell">
                  <span>Gói dịch vụ</span>
                  <strong>{order.planName}</strong>
                </div>
                <div className="hs-pay-meta-cell">
                  <span>Giá trị</span>
                  <strong>{formatVndPrice(order.amount)} VNĐ</strong>
                </div>
                <div className="hs-pay-meta-cell">
                  <span>Trạng thái</span>
                  <span className="hs-pay-status-pill">
                    {statusMeta?.label || order.status}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* STATE: PAYMENT SUCCESS (PAID — Backend Confirmed Only) */}
          {step === 'success' && order && (
            <div className="hs-pay-result">
              <span className="hs-pay-result-icon is-success" aria-hidden="true">
                <CheckCircle2 size={36} />
              </span>
              <h3>Thanh toán thành công</h3>
              <p className="hs-pay-result-desc">
                {scheduledStart
                  ? 'Thanh toán đã được xác nhận. Kỳ gói mới đã được xếp lịch nối tiếp sau kỳ trả phí hiện tại.'
                  : 'Gói dịch vụ của bạn đã được cập nhật và kích hoạt thành công.'}
              </p>
              {scheduledStart && (
                <p className="hs-pay-result-subnote">
                  Gói mới sẽ bắt đầu hiệu lực từ <strong>{formatDateVi(order.startsAt)}</strong> ngay sau kỳ trả phí hiện tại.
                </p>
              )}

              <dl className="hs-pay-dl hs-pay-result-dl">
                <div>
                  <dt>Mã đơn hàng</dt>
                  <dd><strong>#{order.orderCode}</strong></dd>
                </div>
                <div>
                  <dt>Tên gói</dt>
                  <dd><strong>{order.planName}</strong></dd>
                </div>
                <div>
                  <dt>Số tiền đã thanh toán</dt>
                  <dd><strong>{formatVndPrice(order.amount)} VNĐ</strong></dd>
                </div>
                <div>
                  <dt>Thời hạn sử dụng</dt>
                  <dd><strong>{order.durationDays} ngày</strong></dd>
                </div>
                {order.startsAt && (
                  <div>
                    <dt>Ngày bắt đầu hiệu lực</dt>
                    <dd><strong>{formatDateVi(order.startsAt)}</strong></dd>
                  </div>
                )}
                {order.endsAt && (
                  <div>
                    <dt>Hiệu lực đến</dt>
                    <dd><strong>{formatDateVi(order.endsAt)}</strong></dd>
                  </div>
                )}
              </dl>
            </div>
          )}

          {/* STATE: EXPIRED / CANCELLED / REVIEW */}
          {(step === 'expired' || step === 'cancelled' || step === 'review') && order && (
            <div className="hs-pay-result">
              <span className={`hs-pay-result-icon ${step === 'expired' ? 'is-warning' : 'is-danger'}`} aria-hidden="true">
                {step === 'review' ? <AlertTriangle size={34} /> : <AlertCircle size={34} />}
              </span>
              <h3>
                {step === 'expired'
                  ? 'Đơn thanh toán đã hết hạn'
                  : step === 'review'
                  ? 'Giao dịch cần đối soát'
                  : 'Thanh toán chưa thành công'}
              </h3>
              <p className="hs-pay-result-desc">
                {step === 'expired'
                  ? 'Đơn thanh toán đã hết hạn. Vui lòng tạo giao dịch mới.'
                  : step === 'review'
                  ? 'Hệ thống ghi nhận giao dịch cần đối soát bổ sung. Vui lòng liên hệ bộ phận hỗ trợ kèm mã đơn hàng bên dưới.'
                  : 'Giao dịch thanh toán qua payOS đã bị hủy hoặc chưa hoàn tất. Gói dịch vụ hiện tại của bạn chưa thay đổi.'}
              </p>

              <dl className="hs-pay-dl hs-pay-result-dl">
                <div>
                  <dt>Mã đơn hàng</dt>
                  <dd><strong>#{order.orderCode}</strong></dd>
                </div>
                <div>
                  <dt>Tên gói</dt>
                  <dd><strong>{order.planName}</strong></dd>
                </div>
                <div>
                  <dt>Giá trị giao dịch</dt>
                  <dd><strong>{formatVndPrice(order.amount)} VNĐ</strong></dd>
                </div>
                <div>
                  <dt>Trạng thái</dt>
                  <dd>
                    <span className={`hs-badge hs-badge--${statusMeta?.tone || 'danger'}`}>
                      {statusMeta?.label || order.status}
                    </span>
                  </dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
