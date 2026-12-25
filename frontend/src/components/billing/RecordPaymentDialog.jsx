/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý thanh toán.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «MotionUI.jsx», «room-billing.js», «room-types.js».
 * Được tham chiếu từ «BillingDetailDrawer.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RecordPaymentDialog», «selectFull», «selectPartial», «updateAmount», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RecordPaymentDialog.jsx · F00304 · docs/modules/M02.md. Các thao tác có thể đi qua A00319.
 */
import { useEffect, useId, useRef, useState } from 'react';
import { Check, LoaderCircle } from 'lucide-react';
import { Modal } from '../PortalUI.jsx';
import { MotionButton } from '../motion/MotionUI.jsx';
import {
  formatBillingMonth,
  formatRoomCode,
  formatVndInput,
  invoiceTypeLabels,
  paymentKey,
  paymentMethods,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!busy», «/^\d{1,20}$/.test(rawDigits)», «exceedsDebt».
 * Nhận «{ bill, today, busy, error, onClose, onSubmit, }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [busy]».
 * Điểm gọi chính gồm «useId», «useRef», «vndValue», «slice», «toISOString», «useState».
 * Các lời gọi cập nhật gồm «setSubmitting».
 * Trả về cây giao diện cho React render.
 */
export default function RecordPaymentDialog({
  bill,
  today,
  busy,
  error,
  onClose,
  onSubmit,
}) {
  const id = useId();
  /* Giữ «amountInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const amountInputRef = useRef(null);
  const currentDebt = vndValue(bill.outstanding);
  const defaultToday = today || new Date().toISOString().slice(0, 10);

  /* Trạng thái «payMode» được cập nhật qua «setPayMode». K01412 · Nơi đặt lại gồm selectFull, selectPartial, updateAmount. */
  const [payMode, setPayMode] = useState('full'); // 'full' | 'partial'
  /* Trạng thái «amountInput» được cập nhật qua «setAmountInput». K01413 · Nơi đặt lại gồm selectFull, selectPartial, updateAmount. */
  const [amountInput, setAmountInput] = useState(() => formatVndInput(String(currentDebt)));
  /* Trạng thái «paidOn» được cập nhật qua «setPaidOn». */
  const [paidOn, setPaidOn] = useState(defaultToday);
  /* Trạng thái «method» được cập nhật qua «setMethod». */
  const [method, setMethod] = useState('TRANSFER');
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState('');
  /* Trạng thái «localError» được cập nhật qua «setLocalError». K01417 · Nơi đặt lại gồm selectFull, selectPartial, updateAmount. */
  const [localError, setLocalError] = useState('');
  /* Trạng thái «submitting» được cập nhật qua «setSubmitting» trong «RecordPaymentDialog». K01418 · Ban đầu false. true là đang gửi biểu mẫu, false là biểu mẫu không trong lượt gửi. Nơi đặt lại gồm handleSubmit. */
  const [submitting, setSubmitting] = useState(false);
  /* Giữ «requestKeyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestKeyRef = useRef(paymentKey());

  /* Hiệu ứng liên quan đến «setSubmitting» khi phụ thuộc thay đổi, gồm «busy». */
  useEffect(() => {
    if (!busy) setSubmitting(false);
  }, [busy]);

  const rawDigits = vndDigits(amountInput);
  const enteredValue = /^\d{1,20}$/.test(rawDigits) ? vndValue(rawDigits) : 0n;
  const exceedsDebt = enteredValue > currentDebt;
  const projectedDebt = exceedsDebt ? 0n : currentDebt - enteredValue;
  const isLocked = busy || submitting;

  const invoiceLabel =
    bill.invoiceType === 'UTILITIES' || bill.kind === 'UTILITIES'
      ? invoiceTypeLabels.UTILITIES
      : bill.invoiceType === 'LEGACY_COMBINED'
        ? invoiceTypeLabels.LEGACY_COMBINED
        : invoiceTypeLabels.RENT_AND_SERVICE;

  /*
   * Điểm gọi chính gồm «formatVndInput», «String».
   * Các lời gọi cập nhật gồm «setPayMode», «setAmountInput», «setLocalError».
   * H01310 nhận thao tác từ E01516.
   */
  const selectFull = () => {
    setPayMode('full');
    setAmountInput(formatVndInput(String(currentDebt)));
    setLocalError('');
  };

  /*
   * Điểm gọi chính gồm «requestAnimationFrame», «amountInputRef.current.focus».
   * Các lời gọi cập nhật gồm «setPayMode», «setAmountInput», «setLocalError».
   * H01311 nhận thao tác từ E01517.
   */
  const selectPartial = () => {
    setPayMode('partial');
    setAmountInput('');
    setLocalError('');
    requestAnimationFrame(() => amountInputRef.current?.focus());
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «/^\d{1,20}$/.test(digits)», «val === currentDebt».
   * Nhận «nextRaw» từ bên gọi.
   * Điểm gọi chính gồm «nextRaw.replace», «formatVndInput», «vndDigits», «test», «vndValue».
   * Các lời gọi cập nhật gồm «setAmountInput», «setPayMode», «setLocalError».
   * H01312 nhận thao tác từ E01518.
   */
  const updateAmount = nextRaw => {
    const cleaned = nextRaw.replace(/[^\d.,\s]/g, '');
    const formatted = formatVndInput(cleaned);
    setAmountInput(formatted);
    const digits = vndDigits(formatted);
    const val = /^\d{1,20}$/.test(digits) ? vndValue(digits) : 0n;
    setPayMode(val === currentDebt ? 'full' : 'partial');
    setLocalError('');
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isLocked», «bill.status === 'CANCELLED'», «!/^\d{1,20}$/.test(rawDigits) || enteredValue <= 0n».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «test», «money», «onSubmit», «note.trim», «onClose».
   * Các lời gọi cập nhật gồm «setLocalError», «setSubmitting».
   * H01313 nhận thao tác từ E01515.
   */
  const handleSubmit = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (isLocked) return;
    if (bill.status === 'CANCELLED') {
      setLocalError('Hóa đơn đã hủy — không thể ghi nhận thanh toán.');
      return;
    }
    if (!/^\d{1,20}$/.test(rawDigits) || enteredValue <= 0n) {
      setLocalError('Nhập số tiền thực nhận là số nguyên lớn hơn 0 đ.');
      return;
    }
    if (enteredValue > currentDebt) {
      setLocalError(`Số tiền thực nhận không được vượt quá công nợ còn lại (${money(currentDebt)}).`);
      return;
    }
    if (!paidOn || (defaultToday && paidOn > defaultToday)) {
      setLocalError('Chọn ngày nhận tiền hợp lệ (không lớn hơn ngày hiện tại).');
      return;
    }
    setLocalError('');
    setSubmitting(true);
    onSubmit(
      {
        requestKey: requestKeyRef.current,
        amount: rawDigits,
        paidOn,
        method,
        note: note.trim(),
      },
      () => {
        setSubmitting(false);
        onClose();
      }
    );
  };

  return (
    <Modal
      title="Ghi nhận thanh toán"
      /* «Ghi nhận thanh toán» · điểm xử lý onClose. E01514. Tra nơi truyền E01302. */ onClose={() => {
        if (!isLocked) onClose();
      }}
      className="hid-payment-modal"
    >
      <form className="hid-pay-form" /* xét isLocked · cập nhật qua setLocalError, setSubmitting. E01515 → H01313. Tra nơi truyền E01303, E00725. Đích có thể có A00319. */ onSubmit={handleSubmit} noValidate>
        {/* CONTEXT STRIP */}
        <div className="hid-pay-context">
          <div className="hid-pay-context-row">
            <span>
              <strong>{formatRoomCode(bill.roomNumber)}</strong> · {invoiceLabel}
            </span>
            <span className="hid-pay-period">Kỳ {formatBillingMonth(bill.month)}</span>
          </div>
          <div className="hid-pay-context-debt">
            <span>Công nợ hiện tại</span>
            <strong>{money(currentDebt)}</strong>
          </div>
        </div>

        {/* SHORTCUT SEGMENT: THU TOÀN BỘ / THU MỘT PHẦN */}
        <div className="hid-pay-shortcuts" role="group" aria-label="Chọn hình thức thu">
          <button
            type="button"
            className={`hid-shortcut-btn ${payMode === 'full' ? 'is-active' : ''}`}
            disabled={isLocked || currentDebt <= 0n}
            /* khóa khi isLocked || currentDebt <= 0n · cập nhật qua setPayMode, setAmountInput, setLocalError. E01516 → H01310. */ onClick={selectFull}
          >
            <strong>Thu toàn bộ</strong>
            <span>{money(currentDebt)}</span>
          </button>
          <button
            type="button"
            className={`hid-shortcut-btn ${payMode === 'partial' ? 'is-active' : ''}`}
            disabled={isLocked || currentDebt <= 0n}
            /* khóa khi isLocked || currentDebt <= 0n · cập nhật qua setPayMode, setAmountInput, setLocalError. E01517 → H01311. */ onClick={selectPartial}
          >
            <strong>Thu một phần</strong>
            <span>Nhập số tiền thực nhận</span>
          </button>
        </div>

        <fieldset className="hid-pay-fields" disabled={isLocked}>
          <label className="hid-field is-full">
            <span id={`${id}-amount`}>
              Số tiền thực nhận (VNĐ) <strong className="hb-req">*</strong>
            </span>
            <input
              ref={amountInputRef}
              aria-labelledby={`${id}-amount`}
              name="amount"
              type="text"
              inputMode="numeric"
              placeholder="Ví dụ: 200.000"
              value={amountInput}
              aria-invalid={Boolean(localError && (enteredValue <= 0n || exceedsDebt))}
              /* «Ví dụ: 200.000» · xét /^\d{1,20}$/.test(digits) · cập nhật qua setAmountInput, setPayMode, setLocalError. E01518 → H01312. */ onChange={event => updateAmount(event.target.value)}
              required
            />
          </label>

          <label className="hid-field">
            <span id={`${id}-method`}>Hình thức thanh toán</span>
            <select
              aria-labelledby={`${id}-method`}
              name="method"
              value={method}
              /* «method» · cập nhật qua setMethod. E01519. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setMethod(event.target.value)}
            >
              {Object.entries(paymentMethods).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="hid-field">
            <span id={`${id}-paidOn`}>
              Ngày nhận tiền <strong className="hb-req">*</strong>
            </span>
            <input
              aria-labelledby={`${id}-paidOn`}
              name="paidOn"
              type="date"
              value={paidOn}
              min="1900-01-01"
              max={defaultToday}
              /* «paidOn» · cập nhật qua setPaidOn, setLocalError. E01520. */ onChange={event => {
                setPaidOn(event.target.value);
                setLocalError('');
              }}
              required
            />
          </label>

          <label className="hid-field is-full">
            <span id={`${id}-note`}>Ghi chú (tùy chọn)</span>
            <input
              aria-labelledby={`${id}-note`}
              name="note"
              type="text"
              maxLength={400}
              placeholder="Ví dụ: Chuyển khoản ngân hàng, đã đối chiếu sao kê"
              value={note}
              /* «Ví dụ: Chuyển khoản ngân hàng, đã đối chiếu sao kê» · cập nhật qua setNote. E01521. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setNote(event.target.value)}
            />
          </label>
        </fieldset>

        {/* PROJECTED DEBT AFTER CONFIRMATION */}
        <div
          className={`hid-pay-projection ${
            exceedsDebt ? 'is-danger' : projectedDebt === 0n && enteredValue > 0n ? 'is-done' : ''
          }`}
          aria-live="polite"
        >
          <span>Công nợ dự kiến sau khi xác nhận</span>
          <strong>{exceedsDebt ? 'Vượt công nợ hiện tại' : money(projectedDebt)}</strong>
        </div>

        {(localError || error) && (
          <p className="hb-inline-error" role="alert">
            {localError || error}
          </p>
        )}

        <div className="hid-pay-actions">
          <button type="button" className="hb-btn hb-btn-secondary" disabled={isLocked} /* «Hủy» · khóa khi isLocked. E01522. Tra nơi truyền E01302. */ onClick={onClose}>
            Hủy
          </button>
          <MotionButton type="submit" className="hb-btn hb-btn-primary" disabled={isLocked}>
            {isLocked ? (
              <LoaderCircle size={15} className="spin" aria-hidden="true" />
            ) : (
              <Check size={15} aria-hidden="true" />
            )}
            <span>{isLocked ? 'Đang ghi nhận…' : 'Xác nhận thanh toán'}</span>
          </MotionButton>
        </div>
      </form>
    </Modal>
  );
}
