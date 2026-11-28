import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Info, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { formatVndInput, paymentKey, vndDigits, vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { validateProofImageSignature } from './tenant-billing-helpers.js';

export default function TenantPaymentSubmitModal({
  detail,
  busy,
  onClose,
  onSubmit,
}) {
  const summary = detail?.summary;
  const outstandingVal = vndValue(summary?.outstanding);

  const [amount, setAmount] = useState(() => formatVndInput(summary?.outstanding || '0'));
  const [paidOn, setPaidOn] = useState(() => new Date().toISOString().slice(0, 10));
  const [paidTime, setPaidTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  const [note, setNote] = useState('');
  const [proofImageData, setProofImageData] = useState('');
  const [proofFileName, setProofFileName] = useState('');
  const [idempotencyKey] = useState(() => paymentKey());
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    setAmount(formatVndInput(summary?.outstanding || '0'));
    setError('');
  }, [summary?.id, summary?.outstanding]);

  const handleFileChange = async event => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');

    try {
      const headerBuffer = await file.slice(0, 16).arrayBuffer();
      const validation = validateProofImageSignature(new Uint8Array(headerBuffer), file.type, file.size);
      if (!validation.valid) {
        setError(validation.message);
        if (fileInputRef.current) fileInputRef.current.value = '';
        return;
      }

      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result || ''));
        reader.onerror = () => reject(new Error('Không thể đọc tệp ảnh chứng từ.'));
        reader.readAsDataURL(file);
      });

      setProofImageData(dataUrl);
      setProofFileName(file.name);
    } catch (err) {
      setError(err.message || 'Không thể tải ảnh chứng từ. Vui lòng thử lại.');
    }
  };

  const handleClearImage = () => {
    setProofImageData('');
    setProofFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleSubmit = async event => {
    event.preventDefault();
    if (busy || !summary) return;

    const digits = vndDigits(amount);
    if (!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n) {
      setError('Vui lòng nhập số tiền thanh toán hợp lệ lớn hơn 0.');
      return;
    }
    if (vndValue(digits) > outstandingVal) {
      setError('Số tiền gửi xác nhận không được vượt quá số tiền còn phải thanh toán.');
      return;
    }
    if (!paidOn) {
      setError('Vui lòng chọn ngày thanh toán.');
      return;
    }

    let reportedPaymentAt = null;
    const parsed = new Date(`${paidOn}T${paidTime || '00:00'}:00`);
    if (!Number.isNaN(parsed.getTime())) {
      reportedPaymentAt = parsed.toISOString();
    }

    setError('');
    try {
      await onSubmit({
        amount: digits,
        paidOn,
        reportedPaymentAt,
        note: note.trim() || null,
        proofImageData: proofImageData || null,
        idempotencyKey,
      });
    } catch (err) {
      setError(err.message || 'Chưa thể gửi yêu cầu xác nhận thanh toán. Vui lòng thử lại.');
    }
  };

  const todayIso = new Date().toISOString().slice(0, 10);

  return (
    <Modal
      title={`Gửi xác nhận thanh toán · ${summary?.billCode || ''}`}
      onClose={busy ? () => {} : onClose}
      className="tb-modal tb-submit-modal"
    >
      <form className="tb-submit-form" onSubmit={handleSubmit} noValidate>
        <div className="tb-modal-scroll">
          <div className="tb-submit-form">
            <div className="tb-notice-box is-info">
              <Info size={16} aria-hidden="true" />
              <span>
                Hóa đơn <strong>không tự động chuyển sang Đã thanh toán</strong> sau khi gửi yêu cầu. Chủ trọ sẽ kiểm tra tài khoản ngân hàng thực tế và xác nhận thủ công cho bạn.
              </span>
            </div>

            <div className="tb-form-grid">
              <div className="tb-field is-full">
                <label htmlFor="tb-proof-amount">Số tiền đã thanh toán (VNĐ) *</label>
                <input
                  id="tb-proof-amount"
                  type="text"
                  inputMode="numeric"
                  value={amount}
                  onChange={e => setAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')))}
                  required
                  disabled={busy}
                />
                <div className="tb-timeline-foot">
                  <span className="tb-field-hint">
                    Còn phải thanh toán: <strong>{money(outstandingVal)}</strong> (có thể sửa nếu thanh toán một phần)
                  </span>
                  <button
                    type="button"
                    className="tb-btn tb-btn-sm tb-btn-ghost"
                    disabled={busy}
                    onClick={() => setAmount(formatVndInput(summary?.outstanding || '0'))}
                  >
                    Điền đủ số còn thiếu
                  </button>
                </div>
              </div>

              <div className="tb-field">
                <label htmlFor="tb-proof-date">Ngày thanh toán *</label>
                <input
                  id="tb-proof-date"
                  type="date"
                  value={paidOn}
                  max={todayIso}
                  onChange={e => setPaidOn(e.target.value)}
                  required
                  disabled={busy}
                />
              </div>

              <div className="tb-field">
                <label htmlFor="tb-proof-time">Giờ thanh toán (không bắt buộc)</label>
                <input
                  id="tb-proof-time"
                  type="time"
                  value={paidTime}
                  onChange={e => setPaidTime(e.target.value)}
                  disabled={busy}
                />
              </div>

              <div className="tb-field is-full">
                <label htmlFor="tb-proof-note">Ghi chú / Mã giao dịch (không bắt buộc)</label>
                <input
                  id="tb-proof-note"
                  type="text"
                  maxLength={400}
                  placeholder="Ví dụ: Đã chuyển khoản qua MB Bank, mã GD..."
                  value={note}
                  onChange={e => setNote(e.target.value)}
                  disabled={busy}
                />
              </div>

              <div className="tb-field is-full">
                <label htmlFor="tb-proof-file">Ảnh chứng từ chuyển khoản (không bắt buộc)</label>
                <div className="tb-upload-box">
                  <input
                    id="tb-proof-file"
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleFileChange}
                    disabled={busy}
                  />
                  <span className="tb-field-hint">
                    Hỗ trợ JPG, PNG, WebP · Tối đa 5 MB.
                  </span>
                  {proofImageData && (
                    <>
                      <img
                        src={proofImageData}
                        alt={`Xem trước chứng từ ${proofFileName}`}
                        className="tb-proof-preview"
                      />
                      <div className="tb-timeline-foot">
                        <span className="tb-field-hint">{proofFileName}</span>
                        <button
                          type="button"
                          className="tb-btn tb-btn-sm tb-btn-ghost"
                          disabled={busy}
                          onClick={handleClearImage}
                        >
                          <Trash2 size={13} aria-hidden="true" />
                          <span>Xóa ảnh</span>
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {error && (
              <div className="tb-notice-box is-danger" role="alert">
                <AlertCircle size={16} aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}
          </div>
        </div>

        <footer className="tb-modal-footer">
          <button type="button" className="tb-btn" disabled={busy} onClick={onClose}>
            Hủy
          </button>
          <button type="submit" className="tb-btn tb-btn-primary" disabled={busy}>
            {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Upload size={15} aria-hidden="true" />}
            <span>{busy ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu xác nhận thanh toán'}</span>
          </button>
        </footer>
      </form>
    </Modal>
  );
}
