/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «FormField».
 * Phụ thuộc nội bộ gồm «Button.jsx», «Field.jsx».
 * Được tham chiếu từ «InitialPasswordPage.jsx», «StaffAccountForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FormField».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * FormField.jsx · F00175 · docs/modules/M04.md.
 */
import UIField from './common/Field.jsx';
import UIButton from './common/Button.jsx';
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error», «password && visible», «visible».
 * Nhận «{ name, label, icon: Icon, type = 'text', error, ...props }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export default function FormField({ name, label, icon: Icon, type = 'text', error, ...props }) {
  /* Trạng thái «visible» được cập nhật qua «setVisible». K00331 · Ban đầu false. true là cho phép hiện, false là yêu cầu ẩn. */
  const [visible, setVisible] = useState(false);
  const password = type === 'password';
  return <div className="field"><UIField htmlFor={name}>{label}</UIField><div className={`input-wrap ${error ? 'invalid' : ''}`}>
    {Icon && <Icon className="field-icon" size={18} aria-hidden="true" />}
    <input id={name} name={name} type={password && visible ? 'text' : type} aria-invalid={Boolean(error)} aria-describedby={error ? `${name}-error` : undefined} {...props} />
    {password && <UIButton type="button" className="password-toggle" /* «visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'» · hiển thị phụ thuộc password · cập nhật qua setVisible. E00285. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setVisible(value => !value)} aria-label={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} title={visible ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'} aria-pressed={visible}>{visible ? <EyeOff size={18} /> : <Eye size={18} />}</UIButton>}
  </div>{error && <p id={`${name}-error`} className="field-error">{error}</p>}</div>;
}
