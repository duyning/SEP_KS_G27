import {useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {CheckCircle2, UserRoundPlus} from 'lucide-react';
import {adminApi} from '../../services/admin.js';
import FormField from '../../components/FormField.jsx';

export default function StaffAccountForm({onCreated}) {
  const [identifier, setIdentifier] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);
  const [created, setCreated] = useState(null);
  const [busy, setBusy] = useState(false);
  const submitting = useRef(false);

  async function submit(event) {
    event.preventDefault();
    if (submitting.current) return;
    submitting.current = true;
    setBusy(true);
    setError(null);
    setCreated(null);
    try {
      const account = await adminApi.createStaff({identifier: identifier.trim(), fullName: fullName.trim()});
      setCreated(account);
      setIdentifier('');
      setFullName('');
      onCreated();
    } catch (failure) {
      setError(failure);
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <section className="ad-panel ad-staff-create" aria-labelledby="ad-staff-heading">
      <header className="ad-panel-title"><div>
        <span><UserRoundPlus size={19} aria-hidden="true" /></span>
        <div><h2 id="ad-staff-heading">Thêm tài khoản Staff</h2><p>Cấp tài khoản nhân viên vận hành.</p></div>
      </div></header>
      <form className="ad-staff-form" onSubmit={submit} aria-busy={busy}>
        {error && <p className="ad-staff-feedback is-error" role="alert">{error.message}</p>}
        {created && (
          <div className="ad-staff-feedback" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <div>Đã tạo tài khoản và gửi thông tin qua {created.channel === 'EMAIL' ? 'email' : 'SMS'} đến <strong>{created.identifier}</strong>.
              {' '}<Link to={`/admin?view=accounts&role=STAFF&q=${encodeURIComponent(created.identifier)}`}>Xem tài khoản</Link>
            </div>
          </div>
        )}
        <FormField name="staff-contact" label="Email hoặc số điện thoại" value={identifier}
          onChange={event => { setIdentifier(event.target.value); setError(null); }}
          error={error?.fields?.identifier} autoCapitalize="none" spellCheck={false} maxLength={254} required disabled={busy} />
        <p className="ad-staff-hint">NestHub gửi tên đăng nhập và mật khẩu tạm thời qua email hoặc SMS. Staff phải đổi mật khẩu khi đăng nhập lần đầu.</p>
        <FormField name="staff-full-name" label="Họ và tên (không bắt buộc)" value={fullName}
          onChange={event => { setFullName(event.target.value); setError(null); }}
          error={error?.fields?.fullName} maxLength={100} disabled={busy} />
        <button className="ad-button ad-staff-submit" disabled={busy}>
          {busy ? 'Đang tạo và gửi…' : 'Tạo và gửi tài khoản'}
        </button>
      </form>
    </section>
  );
}
