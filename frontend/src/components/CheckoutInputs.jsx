import { useEffect, useState } from 'react';
import { request } from '../services/auth.js';
import { handoverFields } from '../services/room-handover.js';
import '../styles/checkout-readings.css';

export function useCheckoutReadings(propertyId, date = '') {
  const [result, setResult] = useState(null);
  const key = propertyId ? propertyId + ':' + date : '';
  useEffect(() => {
    if (!key) return;
    const controller = new AbortController();
    const query = new URLSearchParams({propertyId});
    if (date) query.set('date', date);
    request('/checkout-readings?' + query, {basePath:'/api/host/rooms', signal:controller.signal})
      .then(rows => {
        if (!controller.signal.aborted) setResult({key, hints:Object.fromEntries(rows.map(row => [row.roomId, row]))});
      })
      .catch(error => {
        if (!controller.signal.aborted) setResult({key, error:error.message || 'Không tải được chỉ số bàn giao.'});
      });
    return () => controller.abort();
  }, [key, propertyId, date]);
  return result?.key === key ? result : {hints:null};
}

export function CheckoutInputs({room, hint, values, errors, onChange}) {
  if (!hint) return <p className="checkout-fields" role="alert">Không tìm thấy đợt thuê tại ngày trả phòng. Hãy kiểm tra lại hồ sơ.</p>;
  return <div className="checkout-fields">
    {handoverFields(hint).map(({key, label, start}) => {
      const id = room.roomId + '-' + key;
      const known = !start && hint[key] != null;
      const error = errors?.[id];
      return <div className="checkout-field" key={id}>
        <label htmlFor={id}>{known ? label.replace('tháng trước', 'đầu kỳ') : label}</label>
        <input id={id} name={key} inputMode="decimal" autoComplete="off" maxLength={13}
          readOnly={known} required={!known} placeholder="Nhập chỉ số"
          value={known ? String(hint[key]).replace('.', ',') : values?.[key] ?? ''}
          aria-invalid={Boolean(error)} aria-describedby={error ? id+'-error' : undefined}
          onChange={event => onChange(key, event.target.value)}/>
        {(!known || error) && <small id={id+'-error'} role={error ? 'alert' : undefined}>{error}</small>}
      </div>;
    })}
  </div>;
}
