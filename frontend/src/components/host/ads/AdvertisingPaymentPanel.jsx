/*
 * Module Quảng cáo Nhà trọ · Cột phải (40%) thanh toán trực tiếp qua payOS:
 *   - Tiêu đề "Thanh toán qua payOS"
 *   - Badge trạng thái + đồng hồ đếm ngược "Chờ thanh toán · MM:SS" theo expiresAt thật từ backend
 *   - Mã QR lớn (236×236px) render trực tiếp từ EMVCo qrPayload của payOS (không chèn logo gây khó quét)
 *   - Logo VietQR + hướng dẫn + số tiền thanh toán lớn (khớp 100% với tổng thanh toán & đơn payOS)
 *   - Accordion thu gọn "Xem thông tin chuyển khoản" có nút Copy từng trường (tài khoản NestHub qua payOS)
 *   - Trạng thái tự động cập nhật (KHÔNG có nút "Đã thanh toán, kiểm tra ngay" hay nút mở trang payOS)
 *   - Đầy đủ UI cho: GENERATING_QR, PENDING_PAYMENT, PAID (thành công), EXPIRED (tạo lại mã QR) & ERROR.
 */
import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import {
  AlertCircle,
  AlertTriangle,
  Check,
  ChevronDown,
  ChevronUp,
  CircleCheck,
  Clock,
  ClockAlert,
  Copy,
  Download,
  Landmark,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { formatCompactVndPrice } from '../../../services/ad-package-card-helpers.js';
import { formatRemainingCountdown } from '../../subscription/payment-helpers.js';

export default function AdvertisingPaymentPanel({
  phase, // 'generating' | 'pending' | 'verifying_expiry' | 'paid' | 'expired' | 'error' | 'mismatch'
  statusMessage = '',
  orderView,
  nowMs,
  networkWarning = '',
  selectedTarget,
  selectedPackageTitle = '',
  durationDays = 7,
  errorText = '',
  onRetry,
  onRegenerateQr,
  onViewCampaigns,
}) {
  const [qrUrl, setQrUrl] = useState(null);
  const [transferOpen, setTransferOpen] = useState(false);
  const [copiedKey, setCopiedKey] = useState('');

  // Render QR chất lượng cao từ chuỗi EMVCo qrPayload thật do payOS trả về
  useEffect(() => {
    let active = true;
    const payload = orderView?.qrPayload;
    const fallbackDataUrl = orderView?.qrDataUrl || null;

    if (phase !== 'pending') {
      setQrUrl(null);
      return undefined;
    }

    if (payload) {
      QRCode.toDataURL(payload, { width: 520, margin: 2, errorCorrectionLevel: 'M' })
        .then(url => {
          if (active) setQrUrl(url);
        })
        .catch(() => {
          if (active) setQrUrl(fallbackDataUrl);
        });
    } else if (fallbackDataUrl) {
      setQrUrl(fallbackDataUrl);
    } else {
      setQrUrl(null);
    }

    return () => {
      active = false;
    };
  }, [phase, orderView?.qrPayload, orderView?.qrDataUrl]);

  // Đóng accordion & reset copy state khi đổi mã đơn mới
  useEffect(() => {
    setTransferOpen(false);
    setCopiedKey('');
  }, [orderView?.orderCode]);

  const countdown =
    orderView?.expiresAt ? formatRemainingCountdown(orderView.expiresAt, nowMs) : null;

  const copyField = async (key, value) => {
    try {
      await navigator.clipboard.writeText(String(value));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(curr => (curr === key ? '' : curr)), 2000);
    } catch {
      // Bỏ qua nếu trình duyệt chặn clipboard
    }
  };

  const transferRows = orderView
    ? [
        orderView.bankCode || orderView.bankBin
          ? { key: 'bank', label: 'Ngân hàng', value: orderView.bankCode || `BIN ${orderView.bankBin}` }
          : null,
        orderView.accountName
          ? { key: 'owner', label: 'Chủ tài khoản', value: orderView.accountName }
          : null,
        orderView.accountNumber
          ? { key: 'acc', label: 'Số tài khoản', value: orderView.accountNumber, copy: orderView.accountNumber }
          : null,
        orderView.expectedAmount != null
          ? {
              key: 'amt',
              label: 'Số tiền',
              value: formatCompactVndPrice(orderView.expectedAmount),
              copy: String(Math.round(Number(orderView.expectedAmount))),
            }
          : null,
        orderView.transferContent || orderView.orderCode
          ? {
              key: 'ref',
              label: 'Nội dung',
              value: orderView.transferContent || orderView.orderCode,
              copy: orderView.transferContent || orderView.orderCode,
              highlight: true,
            }
          : null,
      ].filter(Boolean)
    : [];

  return (
    <aside className="pad-pay-col" aria-label="Thanh toán qua payOS">
      {/* TRẠNG THÁI THÀNH CÔNG */}
      {phase === 'paid' && (
        <div className="pad-pay-state is-success" role="status" aria-live="polite">
          <div className="pad-success-circle" aria-hidden="true">
            <CircleCheck size={64} strokeWidth={1.9} />
          </div>
          <h3 className="pad-pay-state-title">Thanh toán thành công</h3>
          <div className="pad-success-details">
            {selectedTarget?.title && <strong>{selectedTarget.title}</strong>}
            {selectedPackageTitle && <span>Gói {selectedPackageTitle}</span>}
            <span>Thời gian: {orderView?.durationDays || durationDays} ngày</span>
            {orderView?.expectedAmount != null && (
              <span className="pad-success-amount">
                Đã thanh toán: <strong>{formatCompactVndPrice(orderView.expectedAmount)}</strong>
              </span>
            )}
          </div>
          <p className="pad-success-note">Quảng cáo của bạn đang hoạt động.</p>
          <button
            type="button"
            className="pad-btn pad-btn-primary pad-success-cta"
            onClick={onViewCampaigns}
          >
            Xem chiến dịch của tôi
          </button>
        </div>
      )}

      {/* TRẠNG THÁI HẾT HẠN QR */}
      {phase === 'expired' && (
        <div className="pad-pay-state" role="status">
          <div className="pad-state-circle is-warning" aria-hidden="true">
            <ClockAlert size={44} strokeWidth={1.8} />
          </div>
          <h3 className="pad-pay-state-title">Mã QR đã hết hạn</h3>
          <p className="pad-pay-state-desc">Vui lòng tạo mã QR mới để tiếp tục thanh toán.</p>
          <button
            type="button"
            className="pad-btn pad-btn-primary"
            onClick={onRegenerateQr}
          >
            <RefreshCw size={16} aria-hidden="true" />
            <span>Tạo lại mã QR</span>
          </button>
        </div>
      )}

      {/* TRẠNG THÁI LỖI HOẶC ĐỐI SOÁT */}
      {(phase === 'error' || phase === 'mismatch') && (
        <div className="pad-pay-state" role="alert">
          <div className="pad-state-circle is-danger" aria-hidden="true">
            <AlertCircle size={42} strokeWidth={1.8} />
          </div>
          <h3 className="pad-pay-state-title">
            {phase === 'mismatch' ? 'Giao dịch cần đối soát' : 'Chưa thể tạo mã QR'}
          </h3>
          <p className="pad-pay-state-desc">
            {errorText || orderView?.mismatchNote || 'Không thể kết nối payOS lúc này. Vui lòng thử lại.'}
          </p>
          {phase === 'error' && (
            <button type="button" className="pad-btn pad-btn-primary" onClick={onRetry}>
              <RefreshCw size={16} aria-hidden="true" />
              <span>Thử lại</span>
            </button>
          )}
        </div>
      )}

      {/* TRẠNG THÁI ĐANG TẠO / CẬP NHẬT QR & ĐANG CHỜ THANH TOÁN */}
      {(phase === 'generating' || phase === 'pending' || phase === 'verifying_expiry') && (
        <div className="pad-pay-live">
          <h3 className="pad-pay-heading">Thanh toán qua payOS</h3>

          {/* Badge trạng thái + đếm ngược thời gian thực */}
          {phase === 'generating' ? (
            <div className="pad-status-pill is-loading" role="status" aria-live="polite">
              <Loader2 size={15} className="is-spinning" aria-hidden="true" />
              <span>{statusMessage || 'Đang tạo mã QR...'}</span>
            </div>
          ) : phase === 'verifying_expiry' ? (
            <div className="pad-status-pill" role="status" aria-live="polite">
              <Loader2 size={15} className="is-spinning" aria-hidden="true" />
              <span>Đang đối chiếu trạng thái…</span>
            </div>
          ) : (
            <div className="pad-status-pill" role="status" aria-live="polite">
              <Clock size={15} strokeWidth={2.2} aria-hidden="true" />
              <span>Chờ thanh toán{countdown ? ` · ${countdown}` : ''}</span>
            </div>
          )}

          {networkWarning && (
            <div className="pad-network-warn" role="status">
              <AlertTriangle size={14} aria-hidden="true" />
              <span>{networkWarning}</span>
            </div>
          )}

          {/* Khung mã QR lớn (236×236px) */}
          <div className="pad-qr-box">
            {phase === 'generating' ? (
              <div className="pad-qr-skeleton" aria-busy="true" aria-label="Đang tạo mã QR">
                <Loader2 size={28} className="is-spinning" aria-hidden="true" />
                <span>{statusMessage || 'Đang tạo mã QR...'}</span>
              </div>
            ) : qrUrl ? (
              <img
                src={qrUrl}
                alt={`Mã VietQR thanh toán đơn quảng cáo ${orderView?.orderCode || ''}`}
                className="pad-qr-img"
                width={236}
                height={236}
              />
            ) : (
              <div className="pad-qr-skeleton" role="status">
                <span>Mở thông tin chuyển khoản bên dưới</span>
              </div>
            )}
          </div>

          {/* Nhãn VietQR + Hướng dẫn + Số tiền lớn */}
          <div className="pad-vietqr-brand" aria-label="VietQR">
            <span className="is-red">Viet</span>
            <span className="is-navy">QR</span>
          </div>

          <p className="pad-qr-guide">Mở ứng dụng ngân hàng để quét mã QR</p>

          <div className="pad-pay-amount">
            {orderView?.expectedAmount != null
              ? formatCompactVndPrice(orderView.expectedAmount)
              : '—'}
          </div>

          {/* Nút tải ảnh QR nhanh (đặc biệt hữu ích trên mobile) */}
          {phase === 'pending' && qrUrl && (
            <a
              className="pad-download-qr-link"
              href={qrUrl}
              download={`NestHub-QR-${orderView?.orderCode || 'quang-cao'}.png`}
            >
              <Download size={14} aria-hidden="true" />
              <span>Tải ảnh mã QR</span>
            </a>
          )}

          {/* Accordion thu gọn: Xem thông tin chuyển khoản thủ công */}
          {phase === 'pending' && transferRows.length > 0 && (
            <div className="pad-transfer-accordion">
              <button
                type="button"
                className="pad-accordion-trigger"
                aria-expanded={transferOpen}
                onClick={() => setTransferOpen(prev => !prev)}
              >
                <span className="pad-accordion-label">
                  <Landmark size={17} aria-hidden="true" />
                  <span>Xem thông tin chuyển khoản</span>
                </span>
                {transferOpen ? (
                  <ChevronUp size={17} aria-hidden="true" />
                ) : (
                  <ChevronDown size={17} aria-hidden="true" />
                )}
              </button>

              {transferOpen && (
                <dl className="pad-transfer-list">
                  {transferRows.map(row => {
                    const isCopied = copiedKey === row.key;
                    return (
                      <div key={row.key} className={`pad-transfer-item${row.highlight ? ' is-ref' : ''}`}>
                        <dt>{row.label}</dt>
                        <dd>
                          <strong>{row.value}</strong>
                          {row.copy && (
                            <button
                              type="button"
                              className="pad-copy-btn"
                              aria-label={`Sao chép ${row.label}`}
                              onClick={() => void copyField(row.key, row.copy)}
                            >
                              {isCopied ? <Check size={13} /> : <Copy size={13} />}
                              <span>{isCopied ? 'Đã chép' : 'Copy'}</span>
                            </button>
                          )}
                        </dd>
                      </div>
                    );
                  })}
                </dl>
              )}
            </div>
          )}

          {/* Trạng thái tự động cập nhật (KHÔNG có nút xác nhận thủ công) */}
          <div className="pad-auto-status" role="status" aria-live="polite">
            <RefreshCw size={15} className="pad-spin-gentle" aria-hidden="true" />
            <span>Tự động cập nhật khi nhận được tiền</span>
          </div>
        </div>
      )}
    </aside>
  );
}
