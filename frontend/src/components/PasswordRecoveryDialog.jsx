/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp thành phần giao diện xử lý mật khẩu.
 * Phụ thuộc nội bộ gồm «Modal.jsx», «auth.js», «password-recovery.js», «ui-clock.js», «password-recovery.css».
 * Được tham chiếu từ «AuthPage.jsx», «ProfilePage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PasswordRecoveryDialog», «api», «run», «send», «submit», «changeContact».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PasswordRecoveryDialog.jsx · F00205 · docs/modules/M06.md.
 */
import {subscribeUiClock,stopUiClock} from '../services/ui-clock.js';
import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, KeyRound, ShieldCheck } from 'lucide-react';
import Modal from './common/Modal.jsx';
import { getToken } from '../services/auth.js';
import { passwordErrors, passwordRecoveryApi, recoveryIdentifier, recoveryContacts } from '../services/password-recovery.js';
import '../styles/password-recovery.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «profile», «step === 'password'», «index === ['contact', 'code', 'password'].indexOf(step)».
 * Nhận «{ user, initialIdentifier = '', onClose, onComplete }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useMemo [profile]», «useEffect []», «useEffect [step]».
 * Điểm gọi chính gồm «Boolean», «passwordRecoveryApi», «recoveryContacts», «useState», «Date.now», «useRef».
 * Các lời gọi cập nhật gồm «setNow».
 * Trả về cây giao diện cho React render.
 */
export default function PasswordRecoveryDialog({ user, initialIdentifier = '', onClose, onComplete }) {
  const profile = Boolean(user);
  /* Tính lại «api» khi phụ thuộc thay đổi, gồm «profile». */
  /* Điểm gọi chính gồm «passwordRecoveryApi». */
  const api = useMemo(() => passwordRecoveryApi(profile), [profile]);
  const options = recoveryContacts(user);
  /* Trạng thái «identifier» được cập nhật qua «setIdentifier». */
  const [identifier, setIdentifier] = useState(profile ? options[0] || '' : initialIdentifier);
  /* Trạng thái «step» được cập nhật qua «setStep». K00561 · Nơi đặt lại gồm send, submit, changeContact. */
  const [step, setStep] = useState('contact'), [code, setCode] = useState('');
  /* Trạng thái «password» được cập nhật qua «setPassword». K00563 · Nơi đặt lại gồm submit, changeContact. */
  const [password, setPassword] = useState(''), [confirm, setConfirm] = useState('');
  /* Trạng thái «show» được cập nhật qua «setShow». */
  const [show, setShow] = useState(false), [busy, setBusy] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError». K00567 · Nơi đặt lại gồm run, changeContact. */
  const [error, setError] = useState(''), [fields, setFields] = useState({});
  /* Trạng thái «sent» được cập nhật qua «setSent». K00569 · Nơi đặt lại gồm send. */
  const [sent, setSent] = useState(null), [proof, setProof] = useState(null), [now, setNow] = useState(Date.now());
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false), controller = useRef(null), focus = useRef(null), id = useId();
  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNow», «Date.now» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K00576 · Có nhánh dọn tài nguyên qua controller.current?.abort. */
  useEffect(() => { const timer = subscribeUiClock(() => setNow(Date.now()), 1000); return () => { stopUiClock(timer); controller.current?.abort(); }; }, []);
  useEffect(() => { focus.current?.focus(); }, [step]);
  const remaining = Math.max(0, Math.ceil((Date.parse(sent?.resendAt) - now) / 1000)) || 0;
  const expires = Date.parse((step === 'password' ? proof : sent)?.expiresAt);
  const expired = Number.isFinite(expires) && now >= expires;
  const contact = recoveryIdentifier(identifier);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «err.name !== 'AbortError'», «!controller.current?.signal.aborted».
   * Nhận «action», «work» từ bên gọi.
   * Điểm gọi chính gồm «work».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setFields».
   * Xử lý lỗi qua «err».
   * Điểm gọi trong mã gồm «send», «submit».
   * H00694 được tham chiếu từ send, submit.
   */
  async function run(action, work) {
    if (lock.current) return;
    lock.current = true; setBusy(action); setError(''); setFields({});
    controller.current = new AbortController();
    try { await work(controller.current.signal); }
    catch (err) {
      if (err.name !== 'AbortError') { setError(err.message); setFields(err.fields || {}); }
    } finally { if (!controller.current?.signal.aborted) { lock.current = false; setBusy(''); } }
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!contact».
   * Điểm gọi chính gồm «run», «api.send», «Date.now».
   * Các lời gọi cập nhật gồm «setFields», «setSent», «setCode», «setProof», «setNow», «setStep».
   * Điểm gọi trong mã gồm «submit».
   * H00695 nhận thao tác từ E00497.
   */
  function send() {
    if (!contact) { setFields({ identifier: 'Nhập email hoặc SĐT đã xác minh của bạn.' }); return; }
    run('send', async signal => { const result = await api.send(contact, signal); setSent(result); setCode(''); setProof(null); setNow(Date.now()); setStep('code'); });
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «step === 'contact'», «step === 'code'», «!/^\d{6}$/.test(code)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «send», «test», «run», «api.verify», «Date.now».
   * Các lời gọi cập nhật gồm «setFields», «setProof», «setCode», «setNow», «setStep», «setPassword».
   * H00696 nhận thao tác từ E00492.
   */
  function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
    event.preventDefault();
    if (step === 'contact') return send();
    if (step === 'code') {
      if (!/^\d{6}$/.test(code)) { setFields({ code: 'Mã OTP gồm 6 chữ số.' }); return; }
      return run('verify', async signal => { setProof(await api.verify(contact, code, signal)); setCode(''); setNow(Date.now()); setStep('password'); });
    }
    const next = passwordErrors(password, confirm);
    if (Object.keys(next).length) { setFields(next); return; }
    const passwordSession = getToken();
    run('confirm', async signal => { await api.confirm(contact, proof.verificationToken, password, signal); if (profile && getToken() !== passwordSession) return; setPassword(''); setConfirm(''); setProof(null); onComplete(contact); });
  }
  /*
   * Xử lý «changeContact» trong phạm vi mật khẩu.
   * Các lời gọi cập nhật gồm «setStep», «setError», «setFields», «setCode», «setProof», «setPassword».
   * H00697 nhận thao tác từ E00495.
   */
  function changeContact() { setStep('contact'); setError(''); setFields({}); setCode(''); setProof(null); setPassword(''); setConfirm(''); }
  const descriptions = { contact: 'Nhận mã qua email hoặc SĐT đăng ký/đã xác minh để đặt lại mật khẩu.', code: 'Nhập mã 6 chữ số vừa được gửi. Mã có hiệu lực 5 phút.', password: 'Tạo mật khẩu mới. Sau khi lưu, các phiên đăng nhập cũ sẽ kết thúc.' };
  return <Modal title={profile ? 'Đổi mật khẩu qua OTP' : 'Quên mật khẩu'} className="password-recovery-dialog"
    maxWidth="520px" initialFocus="[data-recovery-focus]" closeDisabled={Boolean(busy)} /* «profile ? 'Đổi mật khẩu qua OTP' : 'Quên mật khẩu'» · điểm xử lý onClose. E00491. Tra nơi truyền E02402, E02573. */ onClose={() => { if (!lock.current) onClose(); }}>
    <div className="password-recovery">
      <div className="password-recovery-intro"><span aria-hidden="true">{step === 'password' ? <KeyRound size={24} /> : <ShieldCheck size={24} />}</span><p>{descriptions[step]}</p></div>
      <ol className="password-recovery-steps" aria-label="Các bước đặt lại mật khẩu">{['Thông tin', 'Mã OTP', 'Mật khẩu mới'].map((label, index) => <li key={label} aria-current={index === ['contact', 'code', 'password'].indexOf(step) ? 'step' : undefined}>{index + 1}. {label}</li>)}</ol>
      <form /* xét step === 'contact' · cập nhật qua setFields, setProof, setCode. E00492 → H00696. */ onSubmit={submit} noValidate>
        <fieldset disabled={Boolean(busy)}>
          {step === 'contact' ? <label htmlFor={`${id}-identifier`}>Email hoặc SĐT đăng ký
            {profile ? <select data-recovery-focus ref={focus} id={`${id}-identifier`} value={identifier} /* khóa khi !options.length || Boolean(busy) · hiển thị phụ thuộc nhánh của profile · cập nhật qua setIdentifier. E00493. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setIdentifier(e.target.value)} disabled={!options.length || Boolean(busy)}>{options.map(value => <option key={value} value={value}>{value}</option>)}</select>
              : <input data-recovery-focus ref={focus} id={`${id}-identifier`} autoComplete="username" maxLength={254} value={identifier} /* hiển thị phụ thuộc nhánh của profile · cập nhật qua setIdentifier. E00494. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setIdentifier(e.target.value)} aria-invalid={Boolean(fields.identifier)} aria-describedby={fields.identifier ? `${id}-field-error` : undefined} placeholder="email@example.com hoặc 0912345678" />}
            {profile && !options.length && <span className="password-recovery-error">Chưa có email hoặc SĐT đã xác minh. Hãy xác minh SĐT tại phần Thông tin cá nhân.</span>}
          </label> : <p className="password-recovery-destination">{contact}<button type="button" /* «Đổi thông tin» · hiển thị phụ thuộc nhánh của step === 'contact' · cập nhật qua setStep, setError, setFields. E00495 → H00697. */ onClick={changeContact}>Đổi thông tin</button></p>}
          {step === 'code' && <>
            <p className="password-recovery-hint" role="status">{sent?.message}</p>
            <label htmlFor={`${id}-code`}>Mã OTP<input data-recovery-focus ref={focus} id={`${id}-code`} inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} /* hiển thị phụ thuộc step === 'code' · cập nhật qua setCode. E00496. */ onChange={e => setCode(e.target.value.replace(/\D/g, ''))} aria-invalid={Boolean(fields.code)} aria-describedby={fields.code ? `${id}-field-error` : undefined} /></label>
            <button type="button" className="password-recovery-resend" disabled={Boolean(busy) || remaining > 0} /* khóa khi Boolean(busy) || remaining > 0 · hiển thị phụ thuộc step === 'code' · xét !contact · cập nhật qua setFields, setSent, setCode. E00497 → H00695. */ onClick={send}>{remaining ? `Gửi lại sau ${remaining}s` : 'Gửi lại mã'}</button>
          </>}
          {step === 'password' && <>
            <label htmlFor={`${id}-password`}>Mật khẩu mới<div className="password-recovery-input"><input data-recovery-focus ref={focus} id={`${id}-password`} type={show ? 'text' : 'password'} autoComplete="new-password" maxLength={72} value={password} /* hiển thị phụ thuộc step === 'password' · cập nhật qua setPassword. E00498. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setPassword(e.target.value)} aria-invalid={Boolean(fields.newPassword)} /><button type="button" aria-label={show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={show} /* «show ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'» · hiển thị phụ thuộc step === 'password' · cập nhật qua setShow. E00499. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setShow(value => !value)}>{show ? <EyeOff size={18} /> : <Eye size={18} />}</button></div></label>
            <label htmlFor={`${id}-confirm`}>Xác nhận mật khẩu mới<input id={`${id}-confirm`} type={show ? 'text' : 'password'} autoComplete="new-password" maxLength={72} value={confirm} /* hiển thị phụ thuộc step === 'password' · cập nhật qua setConfirm. E00500. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e => setConfirm(e.target.value)} aria-invalid={Boolean(fields.confirmPassword)} /></label>
            <p className="password-recovery-hint">Ít nhất 6 ký tự, không quá 72 byte UTF-8.</p>
          </>}
        </fieldset>
        {Object.keys(fields).length > 0 && <p className="password-recovery-error" id={`${id}-field-error`} role="alert">{Object.values(fields).join(' ')}</p>}
        {error && <p className="password-recovery-error" role="alert">{error}</p>}
        {expired && <p className="password-recovery-error" role="status">{step === 'password' ? 'Phiên xác minh đã hết hạn. Chọn Đổi thông tin để yêu cầu mã mới.' : 'Mã đã hết hạn. Vui lòng gửi lại mã.'}</p>}
        <div className="password-recovery-actions"><button type="button" disabled={Boolean(busy)} /* «Hủy» · khóa khi Boolean(busy). E00501. Tra nơi truyền E02402, E02573. */ onClick={onClose}>Hủy</button><button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi Boolean(busy) || (step !== 'contact' && expired) || (profile && !options.length). Tra E00492 tại biểu mẫu. */ type="submit" className="primary" disabled={Boolean(busy) || (step !== 'contact' && expired) || (profile && !options.length)}>{busy ? 'Đang xử lý…' : step === 'contact' ? 'Gửi mã xác minh' : step === 'code' ? 'Xác minh mã' : 'Lưu mật khẩu mới'}</button></div>
      </form>
    </div>
  </Modal>;
}
