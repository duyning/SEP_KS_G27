import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, CircleDashed, LoaderCircle, PenLine } from 'lucide-react';

const signingDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

export const formatSigningDate = value => signingDate.format(new Date(value));

export function SignatureStrokes({ strokes }) {
  return strokes.map((stroke, index) => (
    <polyline
      key={index}
      points={stroke.map(({ x, y }) => `${x},${y}`).join(' ')}
      fill="none"
      stroke="#134c59"
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  ));
}

export function ContractSigningStatus({ record }) {
  return (
    <div className="rc-sign-status" aria-label="Tình trạng chữ ký">
      {[
        ['Bên cho thuê', record.ownerSignature],
        ['Bên thuê', record.tenantSignature],
      ].map(([label, signature]) => {
        const Icon = signature ? Check : CircleDashed;
        return <span key={label} className={signature ? 'is-signed' : ''}>
          <Icon size={16} aria-hidden="true" />
          <strong>{label}</strong> {signature ? 'Đã ký' : 'Chưa ký'}
        </span>;
      })}
    </div>
  );
}

export default function ContractSigningForm({ name, phoneLabel, documentHash, onRequestOtp, onSign, onCancel }) {
  const id = useId();
  const codeInput = useRef(null);
  const request = useRef(null);
  const [code, setCode] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [challenge, setChallenge] = useState(null);
  const [now, setNow] = useState(Date.now);
  const [pending, setPending] = useState('');
  const [error, setError] = useState('');
  const expired = Boolean(challenge && now >= Date.parse(challenge.expiresAt));
  const resendSeconds = challenge ? Math.max(0, Math.ceil((Date.parse(challenge.resendAt) - now) / 1000)) : 0;
  const canSign = Boolean(documentHash && challenge && !expired && confirmed && /^[0-9]{6}$/.test(code) && !pending);

  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    if (!challenge) return;
    const timer = subscribeUiClock(() => setNow(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [challenge]);

  async function run(kind, operation, fallback) {
    if (request.current) return;
    const controller = new AbortController();
    request.current = controller;
    setPending(kind);
    setError('');
    try {
      await operation(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) setError(failure.message || fallback);
    } finally {
      if (!controller.signal.aborted) {
        request.current = null;
        setPending('');
      }
    }
  }

  function sendOtp() {
    return run('send', async signal => {
      const receipt = await onRequestOtp(documentHash, signal);
      if (signal.aborted) return;
      setChallenge(receipt);
      setNow(Date.now());
      setCode('');
      requestAnimationFrame(() => { if (!signal.aborted) codeInput.current?.focus(); });
    }, 'Chưa gửi được mã OTP. Vui lòng thử lại.');
  }

  function submit(event) {
    event.preventDefault();
    if (!canSign || Date.now() >= Date.parse(challenge.expiresAt)) return;
    return run('sign', signal => onSign({ documentHash, code, confirmed }, signal),
      'Chưa lưu được chữ ký. Vui lòng thử lại.');
  }

  return (
    <form className="rc-sign-form" onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}><PenLine size={19} aria-hidden="true" /> Chữ ký online bằng OTP</h3>
      <p>Mã OTP được gửi qua SMS đến {phoneLabel}. Chữ ký lưu cùng họ tên <strong>{name}</strong> và thời điểm ký.</p>
      <div className="rc-inline-actions">
        <button type="button" className="p-button" onClick={sendOtp}
          disabled={!documentHash || Boolean(pending) || resendSeconds > 0}>
          {pending === 'send' && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
          {pending === 'send' ? 'Đang gửi mã…' : resendSeconds > 0
            ? `Gửi lại mã sau ${resendSeconds}s` : challenge ? 'Gửi lại mã OTP' : 'Gửi mã OTP'}
        </button>
      </div>
      {challenge && (
        <div className="rc-field">
          <p id={`${id}-otp-notice`} role="status">
            {expired ? 'Mã đã hết hạn. Hãy gửi lại mã OTP.' : `Đã gửi mã đến số ${challenge.maskedPhone}. Mã có hiệu lực trong 5 phút.`}
          </p>
          <label htmlFor={`${id}-code`}>Mã OTP</label>
          <input ref={codeInput} id={`${id}-code`} type="text" inputMode="numeric" autoComplete="one-time-code"
            maxLength={6} value={code} disabled={Boolean(pending) || expired}
            aria-describedby={`${id}-otp-notice`}
            onChange={event => setCode(event.target.value.replace(/[^0-9]/g, ''))} />
        </div>
      )}
      <label className="rc-sign-consent">
        <input type="checkbox" checked={confirmed} disabled={Boolean(pending)}
          onChange={event => setConfirmed(event.target.checked)} />
        <span>Tôi đã đọc nội dung và đồng ý ký hợp đồng này.</span>
      </label>
      {error && <p className="rc-error" role="alert">{error}</p>}
      <div className="rc-sign-buttons">
        {onCancel && <button type="button" className="p-button" onClick={onCancel} disabled={Boolean(pending)}>Hủy</button>}
        <button type="submit" className="p-button primary" disabled={!canSign} aria-busy={pending === 'sign'}>
          {pending === 'sign' && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
          {pending === 'sign' ? 'Đang lưu chữ ký…' : 'Xác nhận ký'}
        </button>
      </div>
    </form>
  );
}
