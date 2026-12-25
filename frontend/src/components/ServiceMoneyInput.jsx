/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «Field.jsx», «service-form.js».
 * Được tham chiếu từ «ServiceRegistrationModal.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceMoneyInput».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceMoneyInput.jsx · F00251 · docs/modules/M04.md.
 */
import UIField from './common/Field.jsx';
import { useId, useLayoutEffect, useRef } from 'react';
import { formatServiceMoney, parseServiceMoney } from '../services/service-form.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «caret.current == null || document.activeElement !== input.current», «/[\d,]/.test(display[position])», «error».
 * Nhận «{ value, onChange, error }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [display]».
 * Điểm gọi chính gồm «useId», «useRef», «formatServiceMoney», «test», «input.current.setSelectionRange».
 * Trả về cây giao diện cho React render.
 */
export default function ServiceMoneyInput({ value, onChange, error }) {
  const id = useId(); const input = useRef(null); const caret = useRef(null);
  const display = formatServiceMoney(value);
  /* Hiệu ứng liên quan đến «test», «input.current.setSelectionRange» khi phụ thuộc thay đổi, gồm «display». */
  useLayoutEffect(() => {
    if (caret.current == null || document.activeElement !== input.current) return;
    let remaining = caret.current; let position = 0;
    while (position < display.length && remaining > 0) { if (/[\d,]/.test(display[position])) remaining--; position++; }
    input.current.setSelectionRange(position, position); caret.current = null;
  }, [display]);
  return <div className="svc-money-field">
    <UIField htmlFor={id}>Giá dịch vụ (VNĐ)<span className="svc-required"> *</span></UIField>
    <input ref={input} id={id} name="price" type="text" inputMode="decimal" autoComplete="off"
      className="svc-text-input svc-control-input" required value={display}
      aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined}
      placeholder="Ví dụ: 200.000" /* «Ví dụ: 200.000» · điểm xử lý parseServiceMoney, match, event.target.value.slice, onChange. E01064 → H03429. Tra nơi truyền E01106. */ onChange={event => {
        const raw = parseServiceMoney(event.target.value);
        if (raw == null) return;
        caret.current = (event.target.value.slice(0, event.target.selectionStart).match(/[\d,]/g) || []).length;
        onChange({ target: { name: 'price', value: raw } });
      }} />
    {error && <small id={`${id}-error`} className="svc-field-error" role="alert">{error}</small>}
  </div>;
}
