import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Check, CheckCircle2, Copy, Download, Info, QrCode, Settings } from 'lucide-react';
import { billingSettingsPath, vndValue } from '../../services/room-billing.js';
import { downloadDataUrlImage } from '../../services/payment-settings.js';
import { money } from '../../services/room-types.js';

export default function InvoicePaymentQR({
  paymentQr,
  paymentDisplay = null,
  propertyId,
  showSettingsLink = true,
  large = false,
}) {
  const [copied, setCopied] = useState('');

  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(key);
      setTimeout(() => setCopied(''), 1600);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  if (!paymentQr) return null;

  if (paymentDisplay?.allowedPaymentMethods === 'CASH') {
    return (
      <div className="hb-qr-unconfigured" role="status">
        <Info size={16} aria-hidden="true" />
        <div>
          <strong>Thanh toán trực tiếp bằng tiền mặt</strong>
          <span>{paymentDisplay.paymentInstruction || 'Chủ trọ hiện áp dụng thu tiền mặt trực tiếp cho hóa đơn này.'}</span>
        </div>
      </div>
    );
  }

  if (paymentQr.paid || vndValue(paymentQr.amount) <= 0n) {
    return (
      <div className="hb-qr-paid-banner" role="status">
        <CheckCircle2 size={16} aria-hidden="true" />
        <span>Hóa đơn đã thanh toán đủ — Không hiển thị mã QR thu tiền.</span>
      </div>
    );
  }

  const isBankConfigured = Boolean(paymentQr.bankConfigured ?? paymentQr.configured);
  if (!isBankConfigured) {
    return (
      <div className="hb-qr-unconfigured" role="status">
        <AlertTriangle size={16} aria-hidden="true" />
        <div>
          <strong>Chưa thiết lập thông tin nhận tiền</strong>
          <span>
            Thiết lập tài khoản ngân hàng hoặc tải lên ảnh mã QR để hiển thị hướng dẫn chuyển khoản cho người thuê.
          </span>
          {showSettingsLink && (
            <Link to={billingSettingsPath(propertyId)}>
              <Settings size={13} aria-hidden="true" />
              Thiết lập thanh toán
            </Link>
          )}
        </div>
      </div>
    );
  }

  const isDynamicVietQr = Boolean(paymentQr.qrPayload);
  const isUploadedQr = !isDynamicVietQr && paymentQr.setupMethod === 'UPLOADED_QR';
  const showQr = paymentDisplay ? Boolean(paymentDisplay.showQr && paymentQr.qrDataUrl) : Boolean(paymentQr.qrDataUrl);
  const showBank = paymentDisplay ? Boolean(paymentDisplay.showBankInformation) : true;
  const showContent = paymentDisplay ? Boolean(paymentDisplay.showTransferContent) : true;
  const amountDigits = String(paymentQr.amount || '0');
  const warningText = paymentDisplay?.warningMessage || paymentQr.warningMessage || null;
  const bankTitle = paymentQr.bankShortName || paymentQr.bankName;

  return (
    <div className="hb-qr-block" aria-label="Thông tin chuyển khoản và mã QR thanh toán hóa đơn">
      <div className="hb-qr-block-head">
        <span className="hb-qr-block-title">
          <QrCode size={14} aria-hidden="true" />
          {isUploadedQr ? 'Quét mã QR tĩnh của chủ trọ' : 'Quét mã VietQR để thanh toán'}
        </span>
        <span className={`hb-mini-status ${isDynamicVietQr ? 'is-ok' : 'is-warn'}`}>
          {isDynamicVietQr ? 'VietQR động · Xác nhận thủ công' : 'QR tĩnh · Nhập tay số tiền'}
        </span>
      </div>

      <div className="hb-qr-body-row">
        {showQr && (
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8 }}>
            <div className="hb-qr-frame">
              <img
                src={paymentQr.qrDataUrl}
                alt={`Mã QR thanh toán ${paymentQr.transferContent || ''}`}
                className={`hb-qr-img ${large ? 'is-lg' : ''}`}
                style={{ objectFit: 'contain' }}
              />
            </div>
            <button
              type="button"
              className="hm-btn"
              style={{ fontSize: '12px', padding: '5px 10px', minHeight: '30px' }}
              onClick={() =>
                downloadDataUrlImage(
                  paymentQr.qrDataUrl,
                  `payment-qr-${paymentQr.transferContent || 'nesthub'}.png`
                )
              }
            >
              <Download size={13} aria-hidden="true" />
              <span>Tải ảnh QR</span>
            </button>
          </div>
        )}

        <dl className="hb-qr-details">
          {showBank && bankTitle && (
            <div>
              <dt>Ngân hàng</dt>
              <dd>
                <strong>{bankTitle}</strong>
              </dd>
            </div>
          )}
          {showBank && paymentQr.accountNumber && (
            <div>
              <dt>Số tài khoản</dt>
              <dd className="is-mono">
                <span className="hb-qr-copy-inline">
                  <strong>{paymentQr.accountNumber}</strong>
                  <button
                    type="button"
                    className="hb-qr-copy-btn"
                    title="Sao chép số tài khoản"
                    aria-label="Sao chép số tài khoản"
                    onClick={() => handleCopy(paymentQr.accountNumber, 'acc')}
                  >
                    {copied === 'acc' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </span>
              </dd>
            </div>
          )}
          {showBank && paymentQr.accountHolder && (
            <div>
              <dt>Chủ tài khoản</dt>
              <dd>
                <strong>{paymentQr.accountHolder}</strong>
              </dd>
            </div>
          )}
          <div>
            <dt>Số tiền chuyển</dt>
            <dd className="is-teal">
              <span className="hb-qr-copy-inline">
                <strong>{money(vndValue(amountDigits))}</strong>
                <button
                  type="button"
                  className="hb-qr-copy-btn"
                  title="Sao chép số tiền"
                  aria-label="Sao chép số tiền"
                  onClick={() => handleCopy(amountDigits, 'amt')}
                >
                  {copied === 'amt' ? <Check size={12} /> : <Copy size={12} />}
                </button>
              </span>
            </dd>
          </div>
          {showContent && paymentQr.transferContent && (
            <div>
              <dt>Nội dung chuyển khoản gợi ý</dt>
              <dd className="is-mono">
                <span className="hb-qr-copy-inline">
                  <strong>{paymentQr.transferContent}</strong>
                  <button
                    type="button"
                    className="hb-qr-copy-btn"
                    title="Sao chép nội dung chuyển khoản"
                    aria-label="Sao chép nội dung chuyển khoản"
                    onClick={() => handleCopy(paymentQr.transferContent, 'memo')}
                  >
                    {copied === 'memo' ? <Check size={12} /> : <Copy size={12} />}
                  </button>
                </span>
              </dd>
            </div>
          )}
        </dl>
      </div>

      {paymentDisplay?.paymentInstruction && (
        <p style={{ margin: '10px 0 0', fontSize: '12.5px', color: 'var(--hb-text-body)', lineHeight: 1.5 }}>
          {paymentDisplay.paymentInstruction}
        </p>
      )}

      {warningText && (
        <p style={{ margin: '8px 0 0', fontSize: '12px', color: '#92400e', background: '#fffbeb', padding: '8px 10px', borderRadius: 8, border: '1px solid #fde68a' }}>
          {warningText}
        </p>
      )}

      {paymentDisplay?.paymentNote && (
        <p style={{ margin: '6px 0 0', fontSize: '12px', color: 'var(--hb-text-muted)' }}>
          {paymentDisplay.paymentNote}
        </p>
      )}
    </div>
  );
}
