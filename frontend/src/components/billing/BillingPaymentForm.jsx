/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý hóa đơn và công nợ · thanh toán.
 * Phụ thuộc nội bộ gồm «MotionUI.jsx», «room-billing.js», «room-types.js».
 * Điểm đọc đầu tiên gồm «BillingPaymentForm», «updateAmount», «fillFullOutstanding», «handleSubmit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * BillingPaymentForm.jsx · F00288 · docs/modules/M02.md.
 */
import { useId, useRef, useState } from 'react';
import { Check, LoaderCircle } from 'lucide-react';
import { MotionButton } from '../motion/MotionUI.jsx';
import {
  formatVndInput,
  paymentKey,
  paymentMethods,
  vndDigits,
  vndValue,
} from '../../services/room-billing.js';
import { money } from '../../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «/^\d{1,20}$/.test(rawDigits)», «exceedsDebt», «enteredValue > 0n».
 * Nhận «{ bill, today, busy, error, onDirtyChange, onCancel, onSubmit, }» từ bên gọi.
 * Điểm gọi chính gồm «useId», «useState», «useRef», «paymentKey», «vndValue», «vndDigits».
 * Trả về cây giao diện cho React render.
 */
export default function BillingPaymentForm({
  bill,
  today,
  busy,
  error,
  onDirtyChange,
  onCancel,
  onSubmit,
}) {
  const id = useId();
  /* Trạng thái «amountInput» được cập nhật qua «setAmountInput». K01365 · Nơi đặt lại gồm updateAmount, fillFullOutstanding. */
  const [amountInput, setAmountInput] = useState('');
  /* Trạng thái «paidOn» được cập nhật qua «setPaidOn». */
  const [paidOn, setPaidOn] = useState(today || '');
  /* Trạng thái «method» được cập nhật qua «setMethod». */
  const [method, setMethod] = useState('TRANSFER');
  /* Trạng thái «note» được cập nhật qua «setNote». */
  const [note, setNote] = useState('');
  /* Trạng thái «localError» được cập nhật qua «setLocalError». K01369 · Nơi đặt lại gồm updateAmount, fillFullOutstanding, handleSubmit. */
  const [localError, setLocalError] = useState('');
  /* Giữ «requestKeyRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const requestKeyRef = useRef(paymentKey());

  const currentDebt = vndValue(bill.outstanding);
  const rawDigits = vndDigits(amountInput);
  const enteredValue = /^\d{1,20}$/.test(rawDigits) ? vndValue(rawDigits) : 0n;
  const exceedsDebt = enteredValue > currentDebt;
  const projectedDebt = exceedsDebt ? 0n : currentDebt - enteredValue;

  /*
   * Điểm gọi chính gồm «nextRaw.replace», «formatVndInput», «onDirtyChange».
   * Nhận «nextRaw» từ bên gọi.
   * Các lời gọi cập nhật gồm «setAmountInput», «setLocalError».
   * H01249 nhận thao tác từ E01375.
   */
  const updateAmount = nextRaw => {
    const cleaned = nextRaw.replace(/[^\d.,\s]/g, '');
    setAmountInput(formatVndInput(cleaned));
    setLocalError('');
    onDirtyChange?.(true);
  };

  /*
   * Điểm gọi chính gồm «formatVndInput», «String», «onDirtyChange».
   * Các lời gọi cập nhật gồm «setAmountInput», «setLocalError».
   * H01250 nhận thao tác từ E01374.
   */
  const fillFullOutstanding = () => {
    setAmountInput(formatVndInput(String(currentDebt)));
    setLocalError('');
    onDirtyChange?.(true);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «busy», «!/^\d{1,20}$/.test(rawDigits) || enteredValue <= 0n», «enteredValue > currentDebt».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «test», «money», «onSubmit», «note.trim», «onDirtyChange».
   * Các lời gọi cập nhật gồm «setLocalError».
   * H01251 nhận thao tác từ E01373.
   */
  const handleSubmit = event => {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (busy) return;
    if (!/^\d{1,20}$/.test(rawDigits) || enteredValue <= 0n) {
      setLocalError('Nhập số tiền đã nhận lớn hơn 0 đ.');
      return;
    }
    if (enteredValue > currentDebt) {
      setLocalError(`Số tiền thu không được vượt quá công nợ còn phải thu (${money(currentDebt)}).`);
      return;
    }
    if (!paidOn) {
      setLocalError('Chọn ngày thu tiền hợp lệ.');
      return;
    }
    setLocalError('');
    onSubmit(
      {
        requestKey: requestKeyRef.current,
        amount: rawDigits,
        paidOn,
        method,
        note: note.trim(),
      },
      () => {
        onDirtyChange?.(false);
      }
    );
  };

  return (
    <form className="hb-payment-card" /* xét busy · cập nhật qua setLocalError. E01373 → H01251. */ onSubmit={handleSubmit} noValidate>
      <div className="hb-payment-head">
        <h3>Ghi nhận thanh toán</h3>
        <button
          type="button"
          className="hb-quick-fill-btn"
          disabled={busy || currentDebt <= 0n}
          /* «Thu đủ còn lại ( )» · khóa khi busy || currentDebt <= 0n · cập nhật qua setAmountInput, setLocalError. E01374 → H01250. */ onClick={fillFullOutstanding}
        >
          Thu đủ còn lại ({money(currentDebt)})
        </button>
      </div>

      {/* LIVE DEBT PROJECTION */}
      <dl className="hb-debt-preview" aria-label="Dự tính công nợ sau thanh toán">
        <div>
          <dt>Công nợ trước thanh toán</dt>
          <dd>{money(currentDebt)}</dd>
        </div>
        <div>
          <dt>Số tiền đang nhập</dt>
          <dd className="is-teal">{enteredValue > 0n ? `− ${money(enteredValue)}` : '0 đ'}</dd>
        </div>
        <div className="is-projected">
          <dt>Công nợ dự kiến sau thu</dt>
          <dd className={exceedsDebt ? 'is-danger' : projectedDebt === 0n && enteredValue > 0n ? 'is-success' : ''}>
            {exceedsDebt ? 'Vượt công nợ' : money(projectedDebt)}
          </dd>
        </div>
      </dl>

      <fieldset className="hb-form-grid" disabled={busy}>
        <label className="hb-field is-full">
          <span id={`${id}-amount`}>Số tiền đã nhận (đ) <strong className="hb-req">*</strong></span>
          <input
            aria-labelledby={`${id}-amount`}
            name="amount"
            type="text"
            inputMode="numeric"
            placeholder="Ví dụ: 200.000"
            value={amountInput}
            aria-invalid={Boolean(localError && (enteredValue <= 0n || exceedsDebt))}
            /* «Ví dụ: 200.000» · cập nhật qua setAmountInput, setLocalError. E01375 → H01249. */ onChange={event => updateAmount(event.target.value)}
            required
          />
        </label>

        <label className="hb-field">
          <span id={`${id}-paidOn`}>Ngày thu <strong className="hb-req">*</strong></span>
          <input
            aria-labelledby={`${id}-paidOn`}
            name="paidOn"
            type="date"
            value={paidOn}
            min="1900-01-01"
            max={today || undefined}
            /* «paidOn» · cập nhật qua setPaidOn, setLocalError. E01376. */ onChange={event => {
              setPaidOn(event.target.value);
              setLocalError('');
              onDirtyChange?.(true);
            }}
            required
          />
        </label>

        <label className="hb-field">
          <span id={`${id}-method`}>Phương thức</span>
          <select
            aria-labelledby={`${id}-method`}
            name="method"
            value={method}
            /* «method» · cập nhật qua setMethod. E01377. */ onChange={event => {
              setMethod(event.target.value);
              onDirtyChange?.(true);
            }}
          >
            {Object.entries(paymentMethods).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </label>

        <label className="hb-field is-full">
          <span id={`${id}-note`}>Ghi chú (tùy chọn)</span>
          <input
            aria-labelledby={`${id}-note`}
            name="note"
            type="text"
            maxLength={400}
            placeholder="Ví dụ: Chuyển khoản Vietcombank đợt 1"
            value={note}
            /* «Ví dụ: Chuyển khoản Vietcombank đợt 1» · cập nhật qua setNote. E01378. */ onChange={event => {
              setNote(event.target.value);
              onDirtyChange?.(true);
            }}
          />
        </label>
      </fieldset>

      {(localError || error) && (
        <p className="hb-inline-error" role="alert">
          {localError || error}
        </p>
      )}

      <div className="hb-payment-actions">
        <button type="button" className="hm-btn" disabled={busy} /* «Hủy» · khóa khi busy. E01379. */ onClick={onCancel}>
          Hủy
        </button>
        <MotionButton type="submit" className="hm-btn hm-btn-primary" disabled={busy}>
          {busy ? <LoaderCircle size={15} className="spin" aria-hidden="true" /> : <Check size={15} aria-hidden="true" />}
          <span>{busy ? 'Đang ghi nhận…' : 'Xác nhận thanh toán'}</span>
        </MotionButton>
      </div>
    </form>
  );
}
