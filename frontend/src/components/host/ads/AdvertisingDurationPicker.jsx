/*
 * Module Quảng cáo Nhà trọ · Bộ chọn thời gian hiển thị (presets + stepper [−] [n] [+])
 * và Card tóm tắt chi phí (giá gốc, ưu đãi theo số ngày, tổng thanh toán).
 */
import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import {
  AD_QUICK_DAY_PRESETS,
  computeAdQuote,
  isPerDayPackage,
} from '../../../services/ad-pricing.js';
import { formatCompactVndPrice } from '../../../services/ad-package-card-helpers.js';
import { validateDurationInput } from './property-ad-checkout-helpers.js';

export default function AdvertisingDurationPicker({
  selectedPackage,
  durationDays,
  disabled = false,
  onChangeDays,
}) {
  const perDay = isPerDayPackage(selectedPackage);
  const minDays = Math.max(1, Number(selectedPackage?.minDays) || 1);
  const maxDays = Math.max(minDays, Number(selectedPackage?.maxDays) || 60);
  const presets = AD_QUICK_DAY_PRESETS.filter(d => d >= minDays && d <= maxDays);

  const [draft, setDraft] = useState(String(durationDays));
  const [inputError, setInputError] = useState('');

  useEffect(() => {
    setDraft(String(durationDays));
    setInputError('');
  }, [durationDays]);

  const quote = computeAdQuote(selectedPackage, durationDays);

  const handleInputChange = event => {
    const raw = event.target.value;
    // Chỉ cho nhập chữ số (không chấp nhận số âm hay dấu thập phân)
    if (raw !== '' && !/^\d+$/.test(raw)) return;
    setDraft(raw);
    if (raw === '') {
      setInputError(`Nhập số ngày từ ${minDays} đến ${maxDays}.`);
      return;
    }
    const check = validateDurationInput(raw, minDays, maxDays);
    if (!check.isValid) {
      setInputError(`Số ngày hợp lệ nằm trong khoảng ${minDays}–${maxDays} ngày.`);
      return;
    }
    setInputError('');
    onChangeDays(check.value);
  };

  const handleInputBlur = () => {
    const check = validateDurationInput(draft, minDays, maxDays);
    if (!check.isValid) {
      const clamped =
        check.value != null
          ? Math.min(maxDays, Math.max(minDays, check.value))
          : durationDays;
      setDraft(String(clamped));
      setInputError('');
      if (clamped !== durationDays) onChangeDays(clamped);
    }
  };

  const stepDays = delta => {
    if (disabled) return;
    const next = Math.min(maxDays, Math.max(minDays, durationDays + delta));
    setInputError('');
    onChangeDays(next);
  };

  return (
    <section className="pad-section" aria-label="Thời gian hiển thị và tóm tắt chi phí">
      {perDay && (
        <>
          <div className="pad-duration-head">
            <h3 className="pad-section-title">Thời gian hiển thị</h3>
            <span className="pad-duration-range">
              {minDays}–{maxDays} ngày
            </span>
          </div>

          <div className="pad-duration-row">
            <div className="pad-preset-group" role="group" aria-label="Mốc thời gian nhanh">
              {presets.map(days => {
                const active = durationDays === days && !inputError;
                return (
                  <button
                    key={days}
                    type="button"
                    disabled={disabled}
                    aria-pressed={active}
                    className={`pad-preset-btn${active ? ' is-active' : ''}`}
                    onClick={() => {
                      setInputError('');
                      onChangeDays(days);
                    }}
                  >
                    {days} ngày
                  </button>
                );
              })}
            </div>

            <div className="pad-stepper" aria-label="Điều chỉnh số ngày hiển thị">
              <button
                type="button"
                className="pad-stepper-btn"
                aria-label="Giảm 1 ngày"
                disabled={disabled || durationDays <= minDays}
                onClick={() => stepDays(-1)}
              >
                <Minus size={15} aria-hidden="true" />
              </button>
              <input
                type="text"
                inputMode="numeric"
                className="pad-stepper-input"
                aria-label="Số ngày hiển thị"
                value={draft}
                disabled={disabled}
                onChange={handleInputChange}
                onBlur={handleInputBlur}
              />
              <button
                type="button"
                className="pad-stepper-btn"
                aria-label="Tăng 1 ngày"
                disabled={disabled || durationDays >= maxDays}
                onClick={() => stepDays(1)}
              >
                <Plus size={15} aria-hidden="true" />
              </button>
            </div>
          </div>

          {inputError && (
            <p className="pad-duration-error" role="alert">
              {inputError}
            </p>
          )}
        </>
      )}

      {/* Card tóm tắt chi phí tự động đồng bộ 1-1 với số tiền QR */}
      {selectedPackage && (
        <div className="pad-summary-card" aria-label="Tóm tắt chi phí">
          <div className="pad-summary-row">
            <span className="pad-summary-label">
              {perDay
                ? `${formatCompactVndPrice(quote.dailyPrice)} × ${quote.durationDays} ngày`
                : `${selectedPackage.name} (${quote.durationDays} ngày)`}
            </span>
            <span className="pad-summary-val">{formatCompactVndPrice(quote.finalAmount)}</span>
          </div>

          <div className="pad-summary-divider" />

          <div className="pad-summary-total">
            <span>Tổng thanh toán</span>
            <strong>{formatCompactVndPrice(quote.finalAmount)}</strong>
          </div>
        </div>
      )}
    </section>
  );
}
