/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn · cấu hình.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «payment-settings.js».
 * Điểm đọc đầu tiên gồm «InvoiceDisplaySettingsTab», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * InvoiceDisplaySettingsTab.jsx · F00361 · docs/modules/M02.md.
 */
import { useEffect, useState } from 'react';
import { Check, LoaderCircle, QrCode, RotateCcw } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { PAYMENT_METHOD_OPTIONS } from '../../services/payment-settings.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!settings», «loading», «error».
 * Nhận «{ settings, defaultAccount, loading, error, saving, onRetry, onSave, onReset, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [settings]».
 * Điểm gọi chính gồm «useState», «Boolean», «PAYMENT_METHOD_OPTIONS.map».
 * Các lời gọi cập nhật gồm «setAllowedPaymentMethods», «setShowQr», «setShowBankInformation», «setShowTransferContent», «setPaymentInstruction», «setPaymentNote».
 * Trả về cây giao diện cho React render.
 */
export default function InvoiceDisplaySettingsTab({
  settings,
  defaultAccount,
  loading,
  error,
  saving,
  onRetry,
  onSave,
  onReset,
}) {
  /* Trạng thái «allowedPaymentMethods» được cập nhật qua «setAllowedPaymentMethods» trong «InvoiceDisplaySettingsTab». */
  const [allowedPaymentMethods, setAllowedPaymentMethods] = useState('BOTH');
  /* Trạng thái «showQr» được cập nhật qua «setShowQr» trong «InvoiceDisplaySettingsTab». */
  const [showQr, setShowQr] = useState(true);
  /* Trạng thái «showBankInformation» được cập nhật qua «setShowBankInformation» trong «InvoiceDisplaySettingsTab». */
  const [showBankInformation, setShowBankInformation] = useState(true);
  /* Trạng thái «showTransferContent» được cập nhật qua «setShowTransferContent» trong «InvoiceDisplaySettingsTab». */
  const [showTransferContent, setShowTransferContent] = useState(true);
  /* Trạng thái «paymentInstruction» được cập nhật qua «setPaymentInstruction» trong «InvoiceDisplaySettingsTab». */
  const [paymentInstruction, setPaymentInstruction] = useState('');
  /* Trạng thái «paymentNote» được cập nhật qua «setPaymentNote» trong «InvoiceDisplaySettingsTab». */
  const [paymentNote, setPaymentNote] = useState('');

  /* Hiệu ứng liên quan đến «setAllowedPaymentMethods», «setShowQr», «Boolean» khi phụ thuộc thay đổi, gồm «settings». */
  useEffect(() => {
    if (!settings) return;
    setAllowedPaymentMethods(settings.allowedPaymentMethods || 'BOTH');
    setShowQr(Boolean(settings.showQr));
    setShowBankInformation(Boolean(settings.showBankInformation));
    setShowTransferContent(Boolean(settings.showTransferContent));
    setPaymentInstruction(settings.paymentInstruction || '');
    setPaymentNote(settings.paymentNote || '');
  }, [settings]);

  const allowsTransfer = allowedPaymentMethods !== 'CASH';
  const effectiveShowQr = allowsTransfer && showQr;
  // Business rule: when VietQR is enabled, beneficiary info & transfer content MUST always be shown!
  const effectiveShowBank = allowsTransfer && (effectiveShowQr || showBankInformation);
  const effectiveShowContent = allowsTransfer && (effectiveShowQr || showTransferContent);

  /*
   * Điểm gọi chính gồm «event.preventDefault», «onSave», «paymentInstruction.trim», «paymentNote.trim».
   * Nhận «event» · sự kiện từ bên gọi.
   * H01506 nhận thao tác từ E01891.
   */
  const handleSubmit = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    onSave({
      allowedPaymentMethods,
      showQr: effectiveShowQr,
      showBankInformation: effectiveShowBank,
      showTransferContent: effectiveShowContent,
      paymentInstruction: paymentInstruction.trim() || null,
      paymentNote: paymentNote.trim() || null,
    });
  };

  if (loading) {
    return (
      <div className="ps-invoice-grid">
        <div className="ps-skeleton" style={{ height: 340 }} />
        <div className="ps-skeleton" style={{ height: 340 }} />
      </div>
    );
  }

  if (error) {
    return (
      <div className="ps-banner is-danger" role="alert" style={{ justifyContent: 'space-between', alignItems: 'center' }}>
        <span>{error}</span>
        <button type="button" className="ps-btn ps-btn-sm" /* «Thử lại» · điểm xử lý onRetry. E01890. */ onClick={onRetry}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="ps-invoice-grid">
      {/* Left: Configuration Form */}
      <form className="ps-surface" /* gọi tiếp event.preventDefault, onSave, paymentInstruction.trim. E01891 → H01506. */ onSubmit={handleSubmit}>
        <div className="ps-surface-head">
          <div>
            <h2>Hiển thị thông tin thanh toán trên hóa đơn</h2>
            <p>Áp dụng cho mẫu hóa đơn gửi đến người thuê trên cả Website và ứng dụng di động.</p>
          </div>
          <button type="button" className="ps-btn ps-btn-sm" disabled={saving} /* khóa khi saving. E01892. */ onClick={onReset}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>Khôi phục mặc định</span>
          </button>
        </div>

        <div className="ps-form-stack" style={{ padding: 18 }}>
          <div className="ps-field">
            <span className="ps-field-label">Phương thức thanh toán được phép</span>
            <div className="ps-method-cards" role="radiogroup" aria-label="Phương thức thanh toán được phép">
              {PAYMENT_METHOD_OPTIONS.map(opt => (
                <label
                  key={opt.value}
                  className={`ps-method-card ${allowedPaymentMethods === opt.value ? 'is-selected' : ''}`}
                >
                  <input
                    type="radio"
                    name="allowedPaymentMethods"
                    value={opt.value}
                    checked={allowedPaymentMethods === opt.value}
                    /* «allowedPaymentMethods» · cập nhật qua setAllowedPaymentMethods. E01893. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={() => setAllowedPaymentMethods(opt.value)}
                  />
                  <div>
                    <strong style={{ display: 'block', fontSize: '0.88rem' }}>{opt.label}</strong>
                    <small style={{ color: 'var(--ps-text-muted)', fontSize: '0.8rem' }}>{opt.description}</small>
                  </div>
                </label>
              ))}
            </div>
          </div>

          {allowsTransfer && (
            <div className="ps-field">
              <span className="ps-field-label">Tùy chọn hiển thị chuyển khoản</span>
              <label className="ps-toggle-card">
                <input
                  type="checkbox"
                  checked={showQr}
                  /* hiển thị phụ thuộc allowsTransfer · cập nhật qua setShowQr, setShowBankInformation, setShowTransferContent. E01894. */ onChange={e => {
                    const next = e.target.checked;
                    setShowQr(next);
                    if (next) {
                      setShowBankInformation(true);
                      setShowTransferContent(true);
                    }
                  }}
                />
                <div>
                  <strong>Hiển thị mã VietQR động theo hóa đơn</strong>
                  <small>Tự động điền đúng số tiền còn phải thu và mã thanh toán duy nhất (Payment Code).</small>
                </div>
              </label>

              <label className="ps-toggle-card">
                <input
                  type="checkbox"
                  checked={effectiveShowBank}
                  disabled={effectiveShowQr}
                  /* khóa khi effectiveShowQr · hiển thị phụ thuộc allowsTransfer · cập nhật qua setShowBankInformation. E01895. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setShowBankInformation(e.target.checked)}
                />
                <div>
                  <strong>Hiển thị thông tin ngân hàng người thụ hưởng</strong>
                  <small>
                    {effectiveShowQr
                      ? 'Luôn bật khi hiển thị VietQR để người thuê đối chiếu trước khi chuyển khoản.'
                      : 'Hiển thị tên ngân hàng, chủ tài khoản và số tài khoản.'}
                  </small>
                </div>
              </label>

              <label className="ps-toggle-card">
                <input
                  type="checkbox"
                  checked={effectiveShowContent}
                  disabled={effectiveShowQr}
                  /* khóa khi effectiveShowQr · hiển thị phụ thuộc allowsTransfer · cập nhật qua setShowTransferContent. E01896. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setShowTransferContent(e.target.checked)}
                />
                <div>
                  <strong>Hiển thị nội dung chuyển khoản (Payment Code)</strong>
                  <small>
                    {effectiveShowQr
                      ? 'Luôn bật khi hiển thị VietQR để đối soát đúng hóa đơn.'
                      : 'Hiển thị mã thanh toán riêng cho từng hóa đơn.'}
                  </small>
                </div>
              </label>
            </div>
          )}

          <div className="ps-field">
            <label className="ps-field-label" htmlFor="psInstruction">
              Hướng dẫn thanh toán
            </label>
            <textarea
              id="psInstruction"
              className="ps-textarea"
              rows={3}
              maxLength={500}
              placeholder="Nhập hướng dẫn chuyển khoản hoặc nộp tiền cho người thuê..."
              value={paymentInstruction}
              /* «Nhập hướng dẫn chuyển khoản hoặc nộp tiền cho người thuê...» · cập nhật qua setPaymentInstruction. E01897. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPaymentInstruction(e.target.value)}
            />
          </div>

          <div className="ps-field">
            <label className="ps-field-label" htmlFor="psNote">
              Ghi chú cuối hóa đơn
            </label>
            <textarea
              id="psNote"
              className="ps-textarea"
              rows={2}
              maxLength={500}
              placeholder="Ví dụ: Tiền thanh toán được chuyển trực tiếp vào tài khoản của chủ trọ..."
              value={paymentNote}
              /* «Ví dụ: Tiền thanh toán được chuyển trực tiếp vào tài khoản của chủ trọ...» · cập nhật qua setPaymentNote. E01898. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPaymentNote(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <MotionButton type="submit" className="ps-btn ps-btn-primary" disabled={saving}>
              {saving ? <LoaderCircle size={15} className="spin" /> : <Check size={15} />}
              <span>{saving ? 'Đang lưu…' : 'Lưu cấu hình hóa đơn'}</span>
            </MotionButton>
          </div>
        </div>
      </form>

      {/* Right: Live Preview */}
      <aside className="ps-live-invoice" aria-label="Xem trước hóa đơn theo cấu hình">
        <div className="ps-live-head">
          <div>
            <span style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--ps-primary)' }}>LIVE PREVIEW · NESTHUB</span>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginTop: 2 }}>Hóa đơn tiền phòng tháng 11/2026</h3>
            <p style={{ fontSize: '0.8rem', color: 'var(--ps-text-muted)' }}>Phòng P.101 · Hạn thanh toán 05/12/2026</p>
          </div>
          <span className="ps-badge is-warn">Chưa thanh toán</span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.86rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--ps-text-muted)' }}>Tổng hóa đơn</span>
            <strong>3.750.000 ₫</strong>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: 'var(--ps-text-muted)' }}>Đã thanh toán</span>
            <span style={{ color: 'var(--ps-ok)', fontWeight: 600 }}>1.000.000 ₫</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 6, borderTop: '1px solid var(--ps-border)' }}>
            <strong>Còn phải thu</strong>
            <strong style={{ color: 'var(--ps-primary)', fontSize: '1rem' }}>2.750.000 ₫</strong>
          </div>
        </div>

        {allowsTransfer ? (
          <div className="ps-live-qr-mock">
            {effectiveShowQr && (
              <div className="ps-live-qr-box" aria-hidden="true">
                <QrCode size={42} color="var(--ps-text)" />
                <span>VietQR</span>
              </div>
            )}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.81rem' }}>
              {effectiveShowBank && (
                <>
                  <div>
                    <span style={{ color: 'var(--ps-text-muted)' }}>Ngân hàng: </span>
                    <strong>{defaultAccount?.bankShortName || 'Vietcombank'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ps-text-muted)' }}>Số TK: </span>
                    <strong className="ps-mono">{defaultAccount?.maskedAccountNumber || '00••••7890'}</strong>
                  </div>
                  <div>
                    <span style={{ color: 'var(--ps-text-muted)' }}>Chủ TK: </span>
                    <strong>{defaultAccount?.accountHolder || 'NGUYEN VAN CHU'}</strong>
                  </div>
                </>
              )}
              <div>
                <span style={{ color: 'var(--ps-text-muted)' }}>Số tiền: </span>
                <strong style={{ color: 'var(--ps-primary)' }}>2.750.000 ₫</strong>
              </div>
              {effectiveShowContent && (
                <div>
                  <span style={{ color: 'var(--ps-text-muted)' }}>Nội dung CK: </span>
                  <strong className="ps-mono">NH8F2K91</strong>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="ps-banner is-info">
            <span>Hóa đơn áp dụng thu tiền mặt trực tiếp — không hiển thị mã VietQR.</span>
          </div>
        )}

        {paymentInstruction && (
          <div style={{ fontSize: '0.8rem', color: 'var(--ps-text-body)', lineHeight: 1.5 }}>
            <strong style={{ display: 'block', marginBottom: 2 }}>Hướng dẫn thanh toán</strong>
            {paymentInstruction}
          </div>
        )}

        {paymentNote && (
          <p style={{ fontSize: '0.78rem', color: 'var(--ps-text-muted)', borderTop: '1px solid var(--ps-border)', paddingTop: 10 }}>
            {paymentNote}
          </p>
        )}
      </aside>
    </div>
  );
}
