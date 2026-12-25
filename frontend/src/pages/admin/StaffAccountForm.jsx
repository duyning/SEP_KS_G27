/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Màn hình hoặc route cho vận hành · tài khoản.
 * Phụ thuộc nội bộ gồm «FormField.jsx», «admin.js».
 * Được tham chiếu từ «AdminDashboardPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «StaffAccountForm», «submit».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * StaffAccountForm.jsx · F00475 · docs/modules/M07.md. Các thao tác có thể đi qua A00012.
 */
import {useRef, useState} from 'react';
import {Link} from 'react-router-dom';
import {CheckCircle2, UserRoundPlus} from 'lucide-react';
import {adminApi} from '../../services/admin.js';
import FormField from '../../components/FormField.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «created.channel === 'EMAIL'», «busy».
 * Nhận «{onCreated}» từ bên gọi.
 * Điểm gọi chính gồm «useState», «useRef», «encodeURIComponent».
 * Trả về cây giao diện cho React render.
 */
export default function StaffAccountForm({onCreated, embedded = false}) {
  /* Trạng thái «identifier» được cập nhật qua «setIdentifier». K02431 · Nơi đặt lại gồm submit. */
  const [identifier, setIdentifier] = useState('');
  /* Trạng thái «fullName» · họ tên được cập nhật qua «setFullName». K02432 · Nơi đặt lại gồm submit. */
  const [fullName, setFullName] = useState('');
  /* Trạng thái «error» được cập nhật qua «setError». K02433 · Nơi đặt lại gồm submit. */
  const [error, setError] = useState(null);
  /* Trạng thái «created» được cập nhật qua «setCreated». K02434 · Nơi đặt lại gồm submit. */
  const [created, setCreated] = useState(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K02435 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm submit. */
  const [busy, setBusy] = useState(false);
  /* Giữ «submitting» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const submitting = useRef(false);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «submitting.current».
   * Nhận «event» · sự kiện từ bên gọi.
   * Điểm gọi chính gồm «event.preventDefault», «adminApi.createStaff», «identifier.trim», «fullName.trim», «onCreated».
   * Các lời gọi cập nhật gồm «setBusy», «setError», «setCreated», «setIdentifier», «setFullName».
   * Xử lý lỗi qua «failure».
   * H02096 nhận thao tác từ E02656.
   */
  async function submit(event) {
    /* Chặn hành vi mặc định của trình duyệt để phần xử lý bên dưới tự quyết định kết quả. */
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

  const formContent = (
      <form className={`ad-staff-form${embedded ? ' is-embedded' : ''}`} /* xét submitting.current · có thể gọi POST /api/admin/accounts/staff · cập nhật qua setBusy, setError, setCreated. E02656 → H02096. Tra nơi truyền E02618. Đích có thể có A00012. */ onSubmit={submit} aria-busy={busy}>
        {error && <p className="ad-staff-feedback is-error" role="alert">{error.message}</p>}
        {created && (
          <div className="ad-staff-feedback" role="status">
            <CheckCircle2 size={18} aria-hidden="true" />
            <div>Đã tạo tài khoản và gửi thông tin qua {created.channel === 'EMAIL' ? 'email' : 'SMS'} đến <strong>{created.identifier}</strong>.
              {' '}<Link /* «Xem tài khoản» · Đích theo to · hiển thị phụ thuộc created. E02657. */ to={`/admin?view=accounts&role=STAFF&q=${encodeURIComponent(created.identifier)}`}>Xem tài khoản</Link>
            </div>
          </div>
        )}
        <FormField name="staff-contact" label="Email hoặc số điện thoại" value={identifier}
          /* «Email hoặc số điện thoại» · khóa khi busy · cập nhật qua setIdentifier, setError. E02658. */ onChange={event => { setIdentifier(event.target.value); setError(null); }}
          error={error?.fields?.identifier} autoCapitalize="none" spellCheck={false} maxLength={254} required disabled={busy} />
        <p className="ad-staff-hint">NestHub gửi tên đăng nhập và mật khẩu tạm thời qua email hoặc SMS. Staff phải đổi mật khẩu khi đăng nhập lần đầu.</p>
        <FormField name="staff-full-name" label="Họ và tên (không bắt buộc)" value={fullName}
          /* «Họ và tên (không bắt buộc)» · khóa khi busy · cập nhật qua setFullName, setError. E02659. */ onChange={event => { setFullName(event.target.value); setError(null); }}
          error={error?.fields?.fullName} maxLength={100} disabled={busy} />
        <button /* Gửi biểu mẫu bao ngoài qua submit. Nút bị khóa khi busy. Tra E02656 tại biểu mẫu. */ className="ad-button ad-staff-submit" disabled={busy}>
          {busy ? 'Đang tạo và gửi…' : 'Tạo và gửi tài khoản'}
        </button>
      </form>
  );

  if (embedded) return formContent;

  return (
    <section className="ad-panel ad-staff-create" aria-labelledby="ad-staff-heading">
      <header className="ad-panel-title"><div>
        <span><UserRoundPlus size={19} aria-hidden="true" /></span>
        <div><h2 id="ad-staff-heading">Thêm tài khoản Staff</h2><p>Cấp tài khoản nhân viên vận hành.</p></div>
      </div></header>
      {formContent}
    </section>
  );
}
