import { useEffect, useState } from 'react';
import { Check, LoaderCircle, QrCode, RotateCcw } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import { PAYMENT_METHOD_OPTIONS } from '../../services/payment-settings.js';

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
  const [allowedPaymentMethods, setAllowedPaymentMethods] = useState('BOTH');
  const [showQr, setShowQr] = useState(true);
  const [showBankInformation, setShowBankInformation] = useState(true);
  const [showTransferContent, setShowTransferContent] = useState(true);
  const [paymentInstruction, setPaymentInstruction] = useState('');
  const [paymentNote, setPaymentNote] = useState('');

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

  const handleSubmit = event => {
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
        <button type="button" className="ps-btn ps-btn-sm" onClick={onRetry}>
          Thử lại
        </button>
      </div>
    );
  }

  return (
    <div className="ps-invoice-grid">
      {/* Left: Configuration Form */}
      <form className="ps-surface" onSubmit={handleSubmit}>
        <div className="ps-surface-head">
          <div>
            <h2>Hiển thị thông tin thanh toán trên hóa đơn</h2>
            <p>Áp dụng cho mẫu hóa đơn gửi đến người thuê trên cả Website và ứng dụng di động.</p>
          </div>
          <button type="button" className="ps-btn ps-btn-sm" disabled={saving} onClick={onReset}>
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
                    onChange={() => setAllowedPaymentMethods(opt.value)}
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
                  onChange={e => {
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
                  onChange={e => setShowBankInformation(e.target.checked)}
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
                  onChange={e => setShowTransferContent(e.target.checked)}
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
              onChange={e => setPaymentInstruction(e.target.value)}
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
              onChange={e => setPaymentNote(e.target.value)}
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
