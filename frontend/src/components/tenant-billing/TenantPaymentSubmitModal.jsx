/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý người thuê · thanh toán.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «tenant-billing-helpers.js», «room-billing.js», «room-types.js».
 * Được tham chiếu từ «TenantBillsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «TenantPaymentSubmitModal», «handleFileChange», «handleClearImage», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * TenantPaymentSubmitModal.jsx · F00419 · docs/modules/M02.md.
 */
import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Info, LoaderCircle, Trash2, Upload } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { formatVndInput, paymentKey, vndDigits, vndValue } from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';
import { validateProofImageSignature } from './tenant-billing-helpers.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «busy».
 * Nhận «{ detail, busy, onClose, onSubmit, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [summary?.id, summary?.outstanding]».
 * Điểm gọi chính gồm «vndValue», «useState», «formatVndInput», «slice», «toISOString», «padStart».
 * Các lời gọi cập nhật gồm «setAmount», «setError».
 * Trả về cây giao diện cho React render.
 */
export default function TenantPaymentSubmitModal({
  detail,
  busy,
  onClose,
  onSubmit,
}) {
  const summary = detail?.summary;
  const outstandingVal = vndValue(summary?.outstanding);

  /* Trạng thái «amount» · số tiền được cập nhật qua «setAmount» trong «TenantPaymentSubmitModal». */
  const [amount, setAmount] = useState(() => formatVndInput(summary?.outstanding || '0'));
  /* Trạng thái «paidOn» được cập nhật qua «setPaidOn». */
  const [paidOn, setPaidOn] = useState(() => new Date().toISOString().slice(0, 10));
  /* Trạng thái «paidTime» được cập nhật qua «setPaidTime». */
  const [paidTime, setPaidTime] = useState(() => {
    const now = new Date();
    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  });
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState('');
  /* Trạng thái «proofImageData» được cập nhật qua «setProofImageData». K02038 · Nơi đặt lại gồm handleFileChange, handleClearImage. */
  const [proofImageData, setProofImageData] = useState('');
  /* Trạng thái «proofFileName» được cập nhật qua «setProofFileName». K02039 · Nơi đặt lại gồm handleFileChange, handleClearImage. */
  const [proofFileName, setProofFileName] = useState('');
  const [idempotencyKey] = useState(() => paymentKey());
  /* Trạng thái «error» được cập nhật qua «setError» trong «TenantPaymentSubmitModal». K02041 · Nơi đặt lại gồm handleFileChange, handleSubmit. */
  const [error, setError] = useState('');
  /* Giữ «fileInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fileInputRef = useRef(null);

  /* Hiệu ứng liên quan đến «setAmount», «formatVndInput», «setError» khi phụ thuộc thay đổi, gồm «summary.id», «summary.outstanding». */
  useEffect(() => {
    setAmount(formatVndInput(summary?.outstanding || '0'));
    setError('');
  }, [summary?.id, summary?.outstanding]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!file», «!validation.valid», «fileInputRef.current».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «arrayBuffer», «file.slice», «validateProofImageSignature».
   * Các lời gọi cập nhật gồm «setError», «setProofImageData», «setProofFileName».
   * Xử lý lỗi qua «err».
   * H01827 nhận thao tác từ E02246.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «fileInputRef.current».
   * Các lời gọi cập nhật gồm «setProofImageData», «setProofFileName».
   * H01828 nhận thao tác từ E02247.
   */
  const handleClearImage = () => {
    setProofImageData('');
    setProofFileName('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy || !summary», «!/^\d{1,12}$/.test(digits) || vndValue(digits) <= 0n», «vndValue(digits) > outstandingVal».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «vndDigits», «test», «vndValue», «parsed.getTime», «parsed.toISOString».
   * Các lời gọi cập nhật gồm «setError».
   * Xử lý lỗi qua «err».
   * H01829 nhận thao tác từ E02240.
   */
  const handleSubmit = async event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
      /* onClose của Modal chuyển tới busy ? () => {} : onClose. E02239. */ onClose={busy ? () => {} : onClose}
      className="tb-modal tb-submit-modal"
    >
      <form className="tb-submit-form" /* xét busy || !summary · cập nhật qua setError. E02240 → H01829. Tra nơi truyền E03454. */ onSubmit={handleSubmit} noValidate>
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
                  /* khóa khi busy · cập nhật qua setAmount. E02241 → H03218. */ onChange={e => setAmount(formatVndInput(e.target.value.replace(/[^\d.,\s]/g, '')))}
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
                    /* «Điền đủ số còn thiếu» · khóa khi busy · cập nhật qua setAmount. E02242 → H03218. */ onClick={() => setAmount(formatVndInput(summary?.outstanding || '0'))}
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
                  /* khóa khi busy · cập nhật qua setPaidOn. E02243. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPaidOn(e.target.value)}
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
                  /* khóa khi busy · cập nhật qua setPaidTime. E02244. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPaidTime(e.target.value)}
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
                  /* «Ví dụ: Đã chuyển khoản qua MB Bank, mã GD...» · khóa khi busy · cập nhật qua setNote. E02245. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setNote(e.target.value)}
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
                    /* khóa khi busy · xét !file · cập nhật qua setError, setProofImageData, setProofFileName. E02246 → H01827. */ onChange={handleFileChange}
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
                          /* khóa khi busy · hiển thị phụ thuộc proofImageData · xét fileInputRef.current · cập nhật qua setProofImageData, setProofFileName. E02247 → H01828. */ onClick={handleClearImage}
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
          <button type="button" className="tb-btn" disabled={busy} /* «Hủy» · khóa khi busy. E02248. Tra nơi truyền E03453. */ onClick={onClose}>
            Hủy
          </button>
          <button /* Gửi biểu mẫu bao ngoài qua handleSubmit. Nút bị khóa khi busy. Tra E02240 tại biểu mẫu. */ type="submit" className="tb-btn tb-btn-primary" disabled={busy}>
            {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Upload size={15} aria-hidden="true" />}
            <span>{busy ? 'Đang gửi yêu cầu…' : 'Gửi yêu cầu xác nhận thanh toán'}</span>
          </button>
        </footer>
      </form>
    </Modal>
  );
}
