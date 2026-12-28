/*
 * Module Hợp đồng, thuê phòng và định danh · Web React.
 * Cung cấp thành phần giao diện xử lý hợp đồng.
 * Phụ thuộc nội bộ gồm «ui-clock.js».
 * Được tham chiếu từ «RentalContractPreview.jsx», «RoomContractsPanel.jsx», «ContractSigningPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatSigningDate», «SignatureStrokes», «ContractSigningStatus», «ContractSigningForm», «run», «sendOtp», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ContractSigningForm.jsx · F00171 · docs/modules/M03.md. Các thao tác có thể đi qua A00297, A00309, A00298, A00308.
 */
import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import { useEffect, useId, useRef, useState } from 'react';
import { Check, CircleDashed, LoaderCircle, PenLine } from 'lucide-react';

const signingDate = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});

/*
 * Điểm gọi chính gồm «signingDate.format».
 * Nhận «value» từ bên gọi.
 * H00478 được tham chiếu từ ContractSignatures, OwnerSigningControls.
 */
export const formatSigningDate = value => signingDate.format(new Date(value));

/*
 * Điểm gọi chính gồm «strokes.map», «join», «stroke.map».
 * Nhận «{ strokes }» từ bên gọi.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «signature».
 * Nhận «{ record }» từ bên gọi.
 * Điểm gọi chính gồm «map».
 * Trả về cây giao diện cho React render.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «challenge», «!challenge», «pending === 'send'».
 * Nhận «{ name, phoneLabel, documentHash, onRequestOtp, onSign, onCancel }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [challenge]».
 * Điểm gọi chính gồm «useId», «useRef», «useState», «Boolean», «Date.parse», «test».
 * Các lời gọi cập nhật gồm «setNow».
 * Trả về cây giao diện cho React render.
 */
export default function ContractSigningForm({ name, phoneLabel, documentHash, onRequestOtp, onSign, onCancel }) {
  const id = useId();
  /* Giữ «codeInput» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const codeInput = useRef(null);
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef(null);
  /* Trạng thái «code» · mã được cập nhật qua «setCode». K00270 · Nơi đặt lại gồm sendOtp. */
  const [code, setCode] = useState('');
  /* Trạng thái «confirmed» được cập nhật qua «setConfirmed». */
  const [confirmed, setConfirmed] = useState(false);
  /* Trạng thái «challenge» được cập nhật qua «setChallenge». K00272 · Nơi đặt lại gồm sendOtp. */
  const [challenge, setChallenge] = useState(null);
  /* Trạng thái «now» được cập nhật qua «setNow» trong «ContractSigningForm». K00273 · Nơi đặt lại gồm sendOtp. */
  const [now, setNow] = useState(Date.now);
  /* Trạng thái «pending» được cập nhật qua «setPending». K00274 · Nơi đặt lại gồm run. */
  const [pending, setPending] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError». K00275 · Nơi đặt lại gồm run. */
  const [error, setError] = useState('');
  const expired = Boolean(challenge && now >= Date.parse(challenge.expiresAt));
  const resendSeconds = challenge ? Math.max(0, Math.ceil((Date.parse(challenge.resendAt) - now) / 1000)) : 0;
  const canSign = Boolean(documentHash && challenge && !expired && confirmed && /^[0-9]{6}$/.test(code) && !pending);

  useEffect(() => () => request.current?.abort(), []);
  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNow», «Date.now» khi phụ thuộc thay đổi, gồm «challenge». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!challenge) return;
    const timer = subscribeUiClock(() => setNow(Date.now()), 1000);
    return () => stopUiClock(timer);
  }, [challenge]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «!controller.signal.aborted».
   * Nhận «kind», «operation», «fallback» từ bên gọi.
   * Điểm gọi chính gồm «operation».
   * Các lời gọi cập nhật gồm «setPending», «setError».
   * Xử lý lỗi qua «failure».
   * Điểm gọi trong mã gồm «sendOtp», «submit».
   * H00482 được tham chiếu từ sendOtp, submit.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal.aborted», «!signal.aborted».
   * Điểm gọi chính gồm «run», «onRequestOtp», «Date.now», «requestAnimationFrame», «codeInput.current.focus».
   * Các lời gọi cập nhật gồm «setChallenge», «setNow», «setCode».
   * H00483 nhận thao tác từ E00222.
   */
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

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!canSign || Date.now() >= Date.parse(challenge.expiresAt)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «Date.now», «Date.parse», «run», «onSign».
   * H00484 nhận thao tác từ E00221.
   */
  function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (!canSign || Date.now() >= Date.parse(challenge.expiresAt)) return;
    return run('sign', signal => onSign({ documentHash, code, confirmed }, signal),
      'Chưa lưu được chữ ký. Vui lòng thử lại.');
  }

  return (
    <form className="rc-sign-form" /* xét !canSign || Date.now() >= Date.parse(challenge.expiresAt). E00221 → H00484. Tra nơi truyền E00744, E02504. Đích có thể có A00297, A00309. */ onSubmit={submit} aria-labelledby={`${id}-title`}>
      <h3 id={`${id}-title`}><PenLine size={19} aria-hidden="true" /> Chữ ký online bằng OTP</h3>
      <p>Mã OTP được gửi qua SMS đến {phoneLabel}. Chữ ký lưu cùng họ tên <strong>{name}</strong> và thời điểm ký.</p>
      <div className="rc-inline-actions">
        <button type="button" className="p-button" /* khóa khi !documentHash || Boolean(pending) || resendSeconds > 0 · xét signal.aborted · cập nhật qua setChallenge, setNow, setCode. E00222 → H00483. Tra nơi truyền E00743, E02503. Đích có thể có A00298, A00308. */ onClick={sendOtp}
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
            /* khóa khi Boolean(pending) || expired · hiển thị phụ thuộc challenge · cập nhật qua setCode. E00223. */ onChange={event => setCode(event.target.value.replace(/[^0-9]/g, ''))} />
        </div>
      )}
      <label className="rc-sign-consent">
        <input type="checkbox" checked={confirmed} disabled={Boolean(pending)}
          /* khóa khi Boolean(pending) · cập nhật qua setConfirmed. E00224. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={event => setConfirmed(event.target.checked)} />
        <span>Tôi đã đọc nội dung và đồng ý ký hợp đồng này.</span>
      </label>
      {error && <p className="rc-error" role="alert">{error}</p>}
      <div className="rc-sign-buttons">
        {onCancel && <button type="button" className="p-button" /* «Hủy» · khóa khi Boolean(pending) · hiển thị phụ thuộc onCancel. E00225. Tra nơi truyền E00745. */ onClick={onCancel} disabled={Boolean(pending)}>Hủy</button>}
        <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi !canSign. Tra E00221 tại biểu mẫu. */ type="submit" className="p-button primary" disabled={!canSign} aria-busy={pending === 'sign'}>
          {pending === 'sign' && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
          {pending === 'sign' ? 'Đang lưu chữ ký…' : 'Xác nhận ký'}
        </button>
      </div>
    </form>
  );
}
