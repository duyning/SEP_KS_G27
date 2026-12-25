/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý ngân hàng · tài khoản.
 * Phụ thuộc nội bộ gồm «BankLogo.jsx», «bank-account-helpers.js».
 * Được tham chiếu từ «BankAccountDialog.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BankAccountPreview».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BankAccountPreview.jsx · F00358 · docs/modules/M02.md. Các thao tác có thể đi qua A00123.
 */
import { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ImageIcon,
  Landmark,
  LoaderCircle,
  QrCode,
} from 'lucide-react';
import BankLogo from './BankLogo.jsx';
import {
  formatAccountNumberPreview,
  getMissingFormItems,
  normalizeAccountHolderForSubmit,
  sanitizeAccountNumber,
} from './bank-account-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selectedPropertyIds.length > 0», «defaultAccount», «isComplete».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «useState», «sanitizeAccountNumber», «formatAccountNumberPreview», «normalizeAccountHolderForSubmit», «getMissingFormItems», «missingItems.join».
 * Trả về cây giao diện cho React render.
 */
export default function BankAccountPreview({
  setupMethod = 'MANUAL_ACCOUNT',
  selectedBank = null,
  accountNumber = '',
  accountHolder = '',
  qrImageId = '',
  qrImagePreviewUrl = '',
  defaultAccount = false,
  selectedPropertyIds = [],
  totalProperties = 0,
  canGenerateQr = false,
  qrPreview = null, // { loading, data, error }
  onRequestQrPreview,
}) {
  /* Trạng thái «mobileExpanded» được cập nhật qua «setMobileExpanded». */
  const [mobileExpanded, setMobileExpanded] = useState(false);

  const isUploadedQr = setupMethod === 'UPLOADED_QR';
  const cleanAcc = sanitizeAccountNumber(accountNumber);
  const formattedAcc = formatAccountNumberPreview(cleanAcc);
  const displayHolder = normalizeAccountHolderForSubmit(accountHolder);
  const missingItems = getMissingFormItems({
    setupMethod,
    bankBin: selectedBank?.bin || '',
    accountNumber: cleanAcc,
    accountHolder,
    qrImageId,
  });
  const isComplete = missingItems.length === 0;

  const scopeText =
    selectedPropertyIds.length > 0
      ? `Áp dụng riêng cho ${selectedPropertyIds.length} nhà trọ${defaultAccount ? ' và cho các nhà trọ dùng cấu hình mặc định' : ''}`
      : defaultAccount
        ? 'Áp dụng cho mọi nhà trọ dùng cấu hình mặc định'
        : 'Chưa gán trực tiếp nhà trọ nào (có thể gán sau)';

  return (
    <aside className="bad-preview-col" aria-label="Xem trước thông tin nhận tiền">
      <button
        type="button"
        className="bad-preview-mobile-toggle"
        aria-expanded={mobileExpanded}
        /* cập nhật qua setMobileExpanded. E01880. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setMobileExpanded(prev => !prev)}
      >
        <span>
          <strong>Xem trước thông tin nhận tiền</strong>
          <small>{isComplete ? 'Đã đủ thông tin nhận tiền' : `Còn thiếu ${missingItems.length} mục`}</small>
        </span>
        {mobileExpanded ? <ChevronUp size={17} aria-hidden="true" /> : <ChevronDown size={17} aria-hidden="true" />}
      </button>

      <div className={`bad-preview-stack ${mobileExpanded ? 'is-mobile-open' : ''}`}>
        <div className="bad-preview-heading">
          <h3>Xem trước thông tin nhận tiền</h3>
          <span className={`bad-readiness-pill ${isComplete ? 'is-ready' : ''}`}>
            {isComplete ? (
              <>
                <CheckCircle2 size={12} aria-hidden="true" /> Sẵn sàng lưu
              </>
            ) : (
              'Đang hoàn thiện'
            )}
          </span>
        </div>

        {/* Modern Deep-Teal Payment Account Card */}
        <div className="bad-bank-card" aria-label="Thẻ xem trước tài khoản nhận tiền">
          <div className="bad-bank-card-top">
            <div className="bad-bank-card-brand">
              {selectedBank ? (
                <BankLogo
                  logoUrl={selectedBank.logoUrl}
                  shortName={selectedBank.shortName}
                  bankCode={selectedBank.bankCode}
                  size="sm"
                />
              ) : (
                <span className="bad-bank-card-icon-empty" aria-hidden="true">
                  {isUploadedQr ? <ImageIcon size={16} /> : <Landmark size={16} />}
                </span>
              )}
              <div className="bad-bank-card-bank-copy">
                <strong className="bad-bank-card-bank-name">
                  {selectedBank
                    ? selectedBank.shortName
                    : isUploadedQr
                      ? 'Ảnh mã QR nhận tiền'
                      : 'Chưa chọn ngân hàng'}
                </strong>
                <span className="bad-bank-card-bank-sub">
                  {selectedBank
                    ? `${selectedBank.bankCode} · BIN ${selectedBank.bin}`
                    : isUploadedQr
                      ? 'Ảnh mã QR chủ trọ tải lên'
                      : 'Chuyển khoản trực tiếp VietQR'}
                </span>
              </div>
            </div>

          </div>

          <div className="bad-bank-card-number" aria-label="Số tài khoản xem trước">
            {formattedAcc || (isUploadedQr ? 'Hiển thị ảnh QR đã tải' : '•••• •••• ••••')}
          </div>

          <div className="bad-bank-card-foot">
            <div className="bad-bank-card-holder">
              <span className="bad-bank-card-meta-label">Chủ tài khoản</span>
              <strong>{displayHolder || (isUploadedQr ? 'Không bắt buộc' : 'TÊN CHỦ TÀI KHOẢN')}</strong>
            </div>
          </div>
        </div>

        {/* Configuration Summary */}
        <div className="bad-summary-card">
          <h4>Tóm tắt cấu hình</h4>
          <dl className="bad-summary-list">
            <div>
              <dt>Hình thức nhận tiền</dt>
              <dd>{isUploadedQr ? 'Ảnh mã QR tải lên' : 'Thông tin tài khoản (VietQR động)'}</dd>
            </div>
            <div>
              <dt>Nhà trọ được chọn</dt>
              <dd>
                <strong>{selectedPropertyIds.length}</strong> / {totalProperties} nhà trọ
              </dd>
            </div>
            <div>
              <dt>Phạm vi áp dụng</dt>
              <dd>{scopeText}</dd>
            </div>
          </dl>

          {!isComplete && (
            <div className="bad-missing-box" role="status">
              <span>Cần hoàn thiện:</span>
              <strong>{missingItems.join(', ')}</strong>
            </div>
          )}
        </div>

        {/* QR Preview Area */}
        <div className="bad-qr-card">
          <div className="bad-qr-card-head">
            <span className="bad-qr-card-title">
              <QrCode size={15} aria-hidden="true" />
              {isUploadedQr ? 'Ảnh mã QR của bạn' : 'Xem trước VietQR'}
            </span>
            {!isUploadedQr && onRequestQrPreview && (
              <button
                type="button"
                className="bad-link-btn"
                disabled={!canGenerateQr || qrPreview?.loading}
                /* khóa khi !canGenerateQr || qrPreview?.loading · hiển thị phụ thuộc !isUploadedQr && onRequestQrPreview. E01881. Tra nơi truyền E01875. Đích có thể có A00123. */ onClick={onRequestQrPreview}
              >
                {qrPreview?.loading ? 'Đang tạo…' : qrPreview?.data ? 'Tạo lại QR' : 'Tạo QR xem trước'}
              </button>
            )}
          </div>

          {isUploadedQr ? (
            qrImagePreviewUrl ? (
              <div className="bad-qr-result">
                <img src={qrImagePreviewUrl} alt="Ảnh mã QR nhận tiền" className="bad-qr-img" />
                <span className="bad-qr-caption">Mã QR này sẽ hiển thị trên hóa đơn</span>
              </div>
            ) : (
              <div className="bad-qr-placeholder">
                <ImageIcon size={28} aria-hidden="true" />
                <span>Tải lên ảnh mã QR (PNG/JPG/WEBP, tối đa 5 MB) để xem trước tại đây.</span>
              </div>
            )
          ) : qrPreview?.loading ? (
            <div className="bad-qr-placeholder" role="status">
              <LoaderCircle size={22} className="spin" aria-hidden="true" />
              <span>Đang tạo mã VietQR chuẩn NAPAS 247…</span>
            </div>
          ) : qrPreview?.error ? (
            <div className="bad-qr-placeholder is-error" role="alert">
              <AlertCircle size={18} aria-hidden="true" />
              <span>{qrPreview.error}</span>
            </div>
          ) : qrPreview?.data?.qrPngDataUrl ? (
            <div className="bad-qr-result">
              <img
                src={qrPreview.data.qrPngDataUrl}
                alt={`Mã VietQR mẫu của ${displayHolder || 'chủ tài khoản'}`}
                className="bad-qr-img"
              />
              <span className="bad-qr-caption">Mã VietQR mẫu (không kèm số tiền)</span>
            </div>
          ) : (
            <div className="bad-qr-placeholder">
              <QrCode size={28} aria-hidden="true" />
              <span>
                {canGenerateQr
                  ? 'Nhấn "Tạo QR xem trước" để kiểm tra mã VietQR không kèm số tiền.'
                  : 'Điền đủ ngân hàng, số tài khoản và chủ tài khoản để sẵn sàng tạo VietQR.'}
              </span>
            </div>
          )}

          {isUploadedQr && (
            <p className="bad-qr-desc">
              Người thuê sẽ quét ảnh QR này kèm số tiền còn phải thu và nội dung chuyển khoản gợi ý do NestHub hiển thị.
            </p>
          )}
        </div>

        {isUploadedQr && (
          <div className="bad-callout is-warn">
            <AlertTriangle size={16} aria-hidden="true" className="bad-callout-ico" />
            <p style={{ margin: 0 }}>
              Ảnh mã QR có thể chứa số tiền cố định mà hệ thống không thể tự động điều chỉnh theo từng hóa đơn. Khuyến nghị dùng mã QR tài khoản không gắn sẵn số tiền.
            </p>
          </div>
        )}

      </div>
    </aside>
  );
}
