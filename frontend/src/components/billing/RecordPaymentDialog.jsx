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

export default function RecordPaymentDialog({
  bill,
  today,
  busy,
  error,
  onClose,
  onSubmit,
}) {
  const id = useId();
  const amountInputRef = useRef(null);
  const currentDebt = vndValue(bill.outstanding);
  const defaultToday = today || new Date().toISOString().slice(0, 10);

  const [payMode, setPayMode] = useState('full'); // 'full' | 'partial'
  const [amountInput, setAmountInput] = useState(() => formatVndInput(String(currentDebt)));
  const [paidOn, setPaidOn] = useState(defaultToday);
  const [method, setMethod] = useState('TRANSFER');
  const [note, setNote] = useState('');
  const [localError, setLocalError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const requestKeyRef = useRef(paymentKey());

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

  const selectFull = () => {
    setPayMode('full');
    setAmountInput(formatVndInput(String(currentDebt)));
    setLocalError('');
  };

  const selectPartial = () => {
    setPayMode('partial');
    setAmountInput('');
    setLocalError('');
    requestAnimationFrame(() => amountInputRef.current?.focus());
  };

  const updateAmount = nextRaw => {
    const cleaned = nextRaw.replace(/[^\d.,\s]/g, '');
    const formatted = formatVndInput(cleaned);
    setAmountInput(formatted);
    const digits = vndDigits(formatted);
    const val = /^\d{1,20}$/.test(digits) ? vndValue(digits) : 0n;
    setPayMode(val === currentDebt ? 'full' : 'partial');
    setLocalError('');
  };

  const handleSubmit = event => {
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
      onClose={() => {
        if (!isLocked) onClose();
      }}
      className="hid-payment-modal"
    >
      <form className="hid-pay-form" onSubmit={handleSubmit} noValidate>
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
            onClick={selectFull}
          >
            <strong>Thu toàn bộ</strong>
            <span>{money(currentDebt)}</span>
          </button>
          <button
            type="button"
            className={`hid-shortcut-btn ${payMode === 'partial' ? 'is-active' : ''}`}
            disabled={isLocked || currentDebt <= 0n}
            onClick={selectPartial}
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
              onChange={event => updateAmount(event.target.value)}
              required
            />
          </label>

          <label className="hid-field">
            <span id={`${id}-method`}>Hình thức thanh toán</span>
            <select
              aria-labelledby={`${id}-method`}
              name="method"
              value={method}
              onChange={event => setMethod(event.target.value)}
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
              onChange={event => {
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
              onChange={event => setNote(event.target.value)}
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
          <button type="button" className="hb-btn hb-btn-secondary" disabled={isLocked} onClick={onClose}>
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
