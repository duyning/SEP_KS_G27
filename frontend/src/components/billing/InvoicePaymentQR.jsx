/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn · thanh toán · mã QR.
 * Phụ thuộc nội bộ gồm «payment-settings.js», «room-billing.js», «room-types.js».
 * Được tham chiếu từ «BillingDetailDrawer.jsx», «InvoicePreview.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InvoicePaymentQR», «handleCopy».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * InvoicePaymentQR.jsx · F00300 · docs/modules/M02.md.
 */
import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  Info,
  LoaderCircle,
  QrCode,
  RefreshCw,
  Settings,
} from 'lucide-react';
import { billingSettingsPath, vndValue } from '../../services/room-billing.js';
import { downloadDataUrlImage } from '../../services/payment-settings.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading && !paymentQr», «error && !paymentQr», «!paymentQr».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «vndValue», «Boolean», «billingSettingsPath», «String», «money».
 * Trả về cây giao diện cho React render.
 */
export default function InvoicePaymentQR({
  paymentQr,
  paymentDisplay = null,
  propertyId,
  showSettingsLink = true,
  large = false,
  loading = false,
  error = '',
  onRetry = null,
}) {
  /* Trạng thái «copied» được cập nhật qua «setCopied». K01409 · Nơi đặt lại gồm handleCopy. */
  const [copied, setCopied] = useState('');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!text».
   * Nhận «text», «key» từ bên gọi.
   * Điểm gọi chính gồm «navigator.clipboard.writeText», «String».
   * Các lời gọi cập nhật gồm «setCopied», «setTimeout».
   * Xử lý lỗi qua «catch».
   * H01304 nhận thao tác từ E01506, E01507, E01508.
   */
  const handleCopy = async (text, key) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(String(text));
      setCopied(key);
      setTimeout(() => setCopied(''), 1800);
    } catch {
      // Clipboard API unavailable in restricted context
    }
  };

  if (loading && !paymentQr) {
    return (
      <div className="hid-qr-card hid-qr-loading" role="status" aria-label="Đang tải mã VietQR thanh toán">
        <div className="hid-qr-skeleton-box" aria-hidden="true" />
        <div className="hid-qr-skeleton-lines" aria-hidden="true">
          <div className="hid-skel-line is-w60" />
          <div className="hid-skel-line is-w85" />
          <div className="hid-skel-line is-w70" />
          <div className="hid-skel-line is-w90" />
        </div>
        <span className="hid-sr-only">Đang tạo mã VietQR thanh toán…</span>
      </div>
    );
  }

  if (error && !paymentQr) {
    return (
      <div className="hid-qr-error-card" role="alert">
        <AlertTriangle size={18} aria-hidden="true" />
        <div className="hid-qr-error-copy">
          <strong>Chưa tạo được mã QR thanh toán</strong>
          <span>{error}</span>
        </div>
        {onRetry && (
          <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" /* hiển thị phụ thuộc onRetry. E01502. Tra nơi truyền E01297. */ onClick={onRetry}>
            <RefreshCw size={14} aria-hidden="true" />
            <span>Thử lại</span>
          </button>
        )}
      </div>
    );
  }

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
      <div className="hid-qr-paid-card" role="status">
        <span className="hid-qr-paid-icon" aria-hidden="true">
          <CheckCircle2 size={20} />
        </span>
        <div>
          <strong>Hóa đơn đã thanh toán đủ</strong>
          <span>Công nợ hóa đơn bằng 0 đ. Không hiển thị mã QR thu tiền.</span>
        </div>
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
            <Link /* «Thiết lập tài khoản hóa đơn» · Đích theo to · hiển thị phụ thuộc showSettingsLink. E01503 → H03189. */ to={billingSettingsPath(propertyId)}>
              <Settings size={13} aria-hidden="true" />
              Thiết lập tài khoản hóa đơn
            </Link>
          )}
        </div>
      </div>
    );
  }

  const isDynamicVietQr = Boolean(paymentQr.qrPayload);
  const isUploadedQr = !isDynamicVietQr && paymentQr.setupMethod === 'UPLOADED_QR';
  const qrExpected = paymentDisplay ? Boolean(paymentDisplay.showQr) : true;
  const hasQrImage = Boolean(paymentQr.qrDataUrl);
  const showQr = qrExpected && hasQrImage;
  const qrFailed = qrExpected && !hasQrImage;
  const showBank = paymentDisplay ? Boolean(paymentDisplay.showBankInformation) : true;
  const showContent = paymentDisplay ? Boolean(paymentDisplay.showTransferContent) : true;
  const amountDigits = String(paymentQr.amount || '0');
  const bankTitle = paymentQr.bankShortName || paymentQr.bankName;

  // Never show static-QR manual-entry warning when QR is genuinely dynamic VietQR!
  const rawWarning = paymentDisplay?.warningMessage || paymentQr.warningMessage || null;
  const warningText = isDynamicVietQr
    ? null
    : rawWarning || 'Mã QR tĩnh không tự điền sẵn số tiền và nội dung. Người thuê cần nhập đúng số tiền và nội dung chuyển khoản khi thanh toán.';

  return (
    <div className="hid-qr-card" aria-label="Thông tin chuyển khoản và mã QR thanh toán hóa đơn">
      <div className="hid-qr-head">
        <span className="hid-qr-title">
          <QrCode size={15} aria-hidden="true" />
          <span>{isUploadedQr ? 'Mã QR tĩnh nhận chuyển khoản' : 'Quét mã VietQR để thanh toán'}</span>
        </span>
        <span className={`hid-pill ${isDynamicVietQr ? 'is-ok' : 'is-warn'}`}>
          {isDynamicVietQr ? 'VietQR động' : 'QR tĩnh · Nhập tay'}
        </span>
      </div>

      <div className="hid-qr-grid">
        <div className="hid-qr-visual-col">
          {loading && (
            <div className="hid-qr-refresh-overlay" role="status">
              <LoaderCircle size={18} className="spin" aria-hidden="true" />
              <span>Đang cập nhật QR…</span>
            </div>
          )}
          {showQr ? (
            <>
              <div className="hid-qr-frame">
                <img
                  src={paymentQr.qrDataUrl}
                  alt={`Mã QR thanh toán ${paymentQr.transferContent || ''}`}
                  className={`hid-qr-img ${large ? 'is-lg' : ''}`}
                />
              </div>
              <button
                type="button"
                className="hb-btn hb-btn-secondary hb-btn-sm hid-qr-dl-btn"
                /* hiển thị phụ thuộc nhánh của showQr. E01504 → H02979. */ onClick={() =>
                  downloadDataUrlImage(
                    paymentQr.qrDataUrl,
                    `vietqr-${(paymentQr.transferContent || 'nesthub').replace(/\s+/g, '-')}.png`
                  )
                }
              >
                <Download size={14} aria-hidden="true" />
                <span>Tải ảnh QR</span>
              </button>
            </>
          ) : qrFailed ? (
            <div className="hid-qr-missing-box" role="alert">
              <AlertTriangle size={20} aria-hidden="true" />
              <strong>Chưa tạo được ảnh QR</strong>
              <span>Bạn vẫn có thể dùng thông tin chuyển khoản bên cạnh.</span>
              {onRetry && (
                <button type="button" className="hb-btn hb-btn-secondary hb-btn-sm" /* hiển thị phụ thuộc onRetry. E01505. Tra nơi truyền E01297. */ onClick={onRetry}>
                  <RefreshCw size={13} aria-hidden="true" />
                  <span>Tải lại QR</span>
                </button>
              )}
            </div>
          ) : null}
        </div>

        <dl className="hid-qr-details">
          {showBank && bankTitle && (
            <div className="hid-qr-row">
              <dt>Ngân hàng</dt>
              <dd>
                <strong>{bankTitle}</strong>
              </dd>
            </div>
          )}
          {showBank && paymentQr.accountHolder && (
            <div className="hid-qr-row">
              <dt>Chủ tài khoản</dt>
              <dd>
                <strong>{paymentQr.accountHolder}</strong>
              </dd>
            </div>
          )}
          {showBank && paymentQr.accountNumber && (
            <div className="hid-qr-row">
              <dt>Số tài khoản</dt>
              <dd className="is-copy-row">
                <strong className="is-mono">{paymentQr.accountNumber}</strong>
                <button
                  type="button"
                  className={`hid-copy-btn ${copied === 'acc' ? 'is-copied' : ''}`}
                  title="Sao chép số tài khoản"
                  aria-label="Sao chép số tài khoản"
                  /* «Sao chép số tài khoản» · hiển thị phụ thuộc showBank && paymentQr.accountNumber · xét !text · cập nhật qua setCopied, setTimeout. E01506 → H01304. */ onClick={() => handleCopy(paymentQr.accountNumber, 'acc')}
                >
                  {copied === 'acc' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied === 'acc' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </dd>
            </div>
          )}
          <div className="hid-qr-row">
            <dt>Số tiền chuyển khoản</dt>
            <dd className="is-copy-row">
              <strong className="is-amount-teal">{money(vndValue(amountDigits))}</strong>
              <button
                type="button"
                className={`hid-copy-btn ${copied === 'amt' ? 'is-copied' : ''}`}
                title="Sao chép số tiền"
                aria-label="Sao chép số tiền"
                /* «Sao chép số tiền» · xét !text · cập nhật qua setCopied, setTimeout. E01507 → H01304. */ onClick={() => handleCopy(amountDigits, 'amt')}
              >
                {copied === 'amt' ? <Check size={13} /> : <Copy size={13} />}
                <span>{copied === 'amt' ? 'Đã chép' : 'Sao chép'}</span>
              </button>
            </dd>
          </div>
          {showContent && paymentQr.transferContent && (
            <div className="hid-qr-row">
              <dt>Nội dung chuyển khoản</dt>
              <dd className="is-copy-row">
                <strong className="is-mono">{paymentQr.transferContent}</strong>
                <button
                  type="button"
                  className={`hid-copy-btn ${copied === 'memo' ? 'is-copied' : ''}`}
                  title="Sao chép nội dung chuyển khoản"
                  aria-label="Sao chép nội dung chuyển khoản"
                  /* «Sao chép nội dung chuyển khoản» · hiển thị phụ thuộc showContent && paymentQr.transferContent · xét !text · cập nhật qua setCopied, setTimeout. E01508 → H01304. */ onClick={() => handleCopy(paymentQr.transferContent, 'memo')}
                >
                  {copied === 'memo' ? <Check size={13} /> : <Copy size={13} />}
                  <span>{copied === 'memo' ? 'Đã chép' : 'Sao chép'}</span>
                </button>
              </dd>
            </div>
          )}
        </dl>
      </div>

      {paymentDisplay?.paymentInstruction && (
        <p className="hid-qr-note">{paymentDisplay.paymentInstruction}</p>
      )}

      {warningText && (
        <div className="hid-qr-warn-box" role="status">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>{warningText}</span>
        </div>
      )}

      {paymentDisplay?.paymentNote && (
        <p className="hid-qr-subnote">{paymentDisplay.paymentNote}</p>
      )}
    </div>
  );
}
