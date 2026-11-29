import {useEffect, useRef, useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {LockKeyhole} from 'lucide-react';
import FormField from '../components/FormField.jsx';
import {useAuth} from '../context/AuthContext.jsx';
import {authApi, getToken} from '../services/auth.js';
import {passwordErrors} from '../services/password-recovery.js';
import '../styles/initial-password.css';

const emptyForm = {oldPassword: '', newPassword: '', confirmPassword: ''};
const strongPassword = /^(?=.*\p{Lu})(?=.*\p{Ll})(?=.*\p{Nd}).{8,}$/su;

export default function InitialPasswordPage() {
  const {logout, endPasswordSession} = useAuth();
  const navigate = useNavigate();
  const heading = useRef(null);
  const pending = useRef(false);
  const [values, setValues] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { heading.current?.focus(); }, []);

  function update(key, value) {
    setValues(current => ({...current, [key]: value}));
    setErrors(current => ({...current, [key]: undefined}));
    setMessage('');
  }

  async function submit(event) {
    event.preventDefault();
    if (pending.current) return;
    const {oldPassword, newPassword, confirmPassword} = values;
    const validation = passwordErrors(newPassword, confirmPassword, oldPassword);
    if (!oldPassword) validation.oldPassword = 'Vui lòng nhập mật khẩu tạm thời.';
    if (!validation.newPassword && !strongPassword.test(newPassword)) {
      validation.newPassword = 'Dùng ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.';
    }
    setErrors(validation);
    setMessage('');
    const invalid = Object.keys(validation);
    if (invalid.length) {
      event.currentTarget.elements.namedItem(invalid[0])?.focus();
      return;
    }
    const token = getToken();
    pending.current = true;
    setBusy(true);
    try {
      await authApi.changePassword({oldPassword, newPassword});
      if (token !== getToken()) return;
      endPasswordSession();
      navigate('/login', {replace: true, state: {passwordChanged: true}});
    } catch (failure) {
      setErrors(failure.fields || {});
      setMessage(failure.message);
    } finally {
      pending.current = false;
      setBusy(false);
    }
  }

  return <main className="initial-password">
    <section className="initial-password-card" aria-labelledby="initial-password-heading">
      <LockKeyhole className="initial-password-icon" aria-hidden="true" />
      <h1 id="initial-password-heading" ref={heading} tabIndex={-1}>Đổi mật khẩu lần đầu</h1>
      <p>Dùng mật khẩu tạm thời đã nhận. Sau khi đổi, hãy đăng nhập lại bằng mật khẩu mới.</p>
      <form noValidate onSubmit={submit} aria-busy={busy}>
        {message && <p className="initial-password-error" role="alert">{message}</p>}
        <FormField name="oldPassword" label="Mật khẩu tạm thời" type="password" autoComplete="current-password"
          value={values.oldPassword} onChange={event => update('oldPassword', event.target.value)}
          error={errors.oldPassword} disabled={busy} />
        <FormField name="newPassword" label="Mật khẩu mới" type="password" autoComplete="new-password"
          value={values.newPassword} onChange={event => update('newPassword', event.target.value)}
          error={errors.newPassword} disabled={busy}
          aria-describedby={errors.newPassword ? 'newPassword-error' : 'initial-password-rule'} />
        {!errors.newPassword && <p id="initial-password-rule" className="initial-password-hint">Ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.</p>}
        <FormField name="confirmPassword" label="Xác nhận mật khẩu mới" type="password" autoComplete="new-password"
          value={values.confirmPassword} onChange={event => update('confirmPassword', event.target.value)}
          error={errors.confirmPassword} disabled={busy} />
        <div className="initial-password-actions">
          <button type="submit" className="p-button primary" disabled={busy}>{busy ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}</button>
          <button type="button" className="p-button" disabled={busy}
            onClick={() => { void logout().then(done => { if (done) navigate('/login', {replace: true}); }); }}>
            Đăng xuất
          </button>
        </div>
      </form>
    </section>
  </main>;
}
