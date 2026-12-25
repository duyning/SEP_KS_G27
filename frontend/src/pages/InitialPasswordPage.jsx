/*
 * Module Tài khoản và phân quyền · Web React.
 * Màn hình hoặc route cho mật khẩu.
 * Phụ thuộc nội bộ gồm «FormField.jsx», «AuthContext.jsx», «auth.js», «password-recovery.js», «initial-password.css».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InitialPasswordPage», «update», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * InitialPasswordPage.jsx · F00467 · docs/modules/M06.md. Các thao tác có thể đi qua A00024.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «errors.newPassword», «busy».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useRef», «useState», «heading.current.focus».
 * Trả về cây giao diện cho React render.
 */
export default function InitialPasswordPage() {
  const {logout, endPasswordSession} = useAuth();
  const navigate = useNavigate();
  /* Giữ «heading» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const heading = useRef(null);
  /* Giữ «pending» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pending = useRef(false);
  /* Trạng thái «values» được cập nhật qua «setValues». K02332 · Nơi đặt lại gồm update. */
  const [values, setValues] = useState(emptyForm);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K02333 · Nơi đặt lại gồm update, submit. */
  const [errors, setErrors] = useState({});
  /* Trạng thái «message» được cập nhật qua «setMessage». K02334 · Nơi đặt lại gồm update, submit. */
  const [message, setMessage] = useState('');
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02335 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);

  useEffect(() => { heading.current?.focus(); }, []);

  /*
   * Đồng bộ hoặc cập nhật «update» trong phạm vi mật khẩu.
   * Nhận «key», «value» từ bên gọi.
   * Các lời gọi cập nhật gồm «setValues», «setErrors», «setMessage».
   * H02041 nhận thao tác từ E02527, E02528, E02529.
   */
  function update(key, value) {
    setValues(current => ({...current, [key]: value}));
    setErrors(current => ({...current, [key]: undefined}));
    setMessage('');
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pending.current», «!oldPassword», «!validation.newPassword && !strongPassword.test(newPassword)».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «passwordErrors», «strongPassword.test», «focus», «event.currentTarget.elements.namedItem», «getToken».
   * Các lời gọi cập nhật gồm «setErrors», «setMessage», «setBusy».
   * Xử lý lỗi qua «failure».
   * H02042 nhận thao tác từ E02526.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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
      <form noValidate /* xét pending.current · có thể gọi PUT /api/auth/change-password · cập nhật qua setErrors, setMessage, setBusy. E02526 → H02042. Đích có thể có A00024. */ onSubmit={submit} aria-busy={busy}>
        {message && <p className="initial-password-error" role="alert">{message}</p>}
        <FormField name="oldPassword" label="Mật khẩu tạm thời" type="password" autoComplete="current-password"
          value={values.oldPassword} /* «Mật khẩu tạm thời» · khóa khi busy · cập nhật qua setValues, setErrors, setMessage. E02527 → H02041. */ onChange={event => update('oldPassword', event.target.value)}
          error={errors.oldPassword} disabled={busy} />
        <FormField name="newPassword" label="Mật khẩu mới" type="password" autoComplete="new-password"
          value={values.newPassword} /* «Mật khẩu mới» · khóa khi busy · cập nhật qua setValues, setErrors, setMessage. E02528 → H02041. */ onChange={event => update('newPassword', event.target.value)}
          error={errors.newPassword} disabled={busy}
          aria-describedby={errors.newPassword ? 'newPassword-error' : 'initial-password-rule'} />
        {!errors.newPassword && <p id="initial-password-rule" className="initial-password-hint">Ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số.</p>}
        <FormField name="confirmPassword" label="Xác nhận mật khẩu mới" type="password" autoComplete="new-password"
          value={values.confirmPassword} /* «Xác nhận mật khẩu mới» · khóa khi busy · cập nhật qua setValues, setErrors, setMessage. E02529 → H02041. */ onChange={event => update('confirmPassword', event.target.value)}
          error={errors.confirmPassword} disabled={busy} />
        <div className="initial-password-actions">
          <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy. Tra E02526 tại biểu mẫu. */ type="submit" className="p-button primary" disabled={busy}>{busy ? 'Đang đổi mật khẩu…' : 'Đổi mật khẩu'}</button>
          <button type="button" className="p-button" disabled={busy}
            /* «Đăng xuất» · khóa khi busy. E02530. */ onClick={() => { void logout().then(done => { if (done) navigate('/login', {replace: true}); }); }}>
            Đăng xuất
          </button>
        </div>
      </form>
    </section>
  </main>;
}
