/*
 * Module Tài khoản và phân quyền · Web React.
 * Cung cấp các thao tác mật khẩu cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «PasswordRecoveryDialog.jsx», «InitialPasswordPage.jsx», «ProfilePage.jsx», «password-recovery.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «recoveryIdentifier», «passwordErrors», «recoveryContacts», «passwordRecoveryApi», «call», «timestamp», «send».
 * password-recovery.js · F00584 · docs/modules/M06.md.
 */
import { ApiError, request } from './auth.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «text.includes('@')», «phone.startsWith('+84')».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «toLowerCase», «value.trim», «text.includes», «text.replace», «phone.startsWith», «phone.slice».
 * Điểm gọi trong mã gồm «recoveryContacts».
 * H02938 được tham chiếu từ PasswordRecoveryDialog, recoveryContacts.
 */
export function recoveryIdentifier(value) {
  const text = value.trim().toLowerCase();
  if (text.includes('@')) return text;
  const phone = text.replace(/[\s.()-]/g, '');
  return phone.startsWith('+84') ? `0${phone.slice(3)}` : phone;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!password.trim() || password.length < 6 || new TextEncoder().encode(password).length > 72», «current !== undefined && password === current», «!confirm || password !== confirm».
 * Nhận «password», «confirm», «current» từ bên gọi.
 * Điểm gọi chính gồm «password.trim», «encode».
 * H02939 được tham chiếu từ submit, validatePassword.
 */
export function passwordErrors(password, confirm, current) {
  const errors = {};
  if (!password.trim() || password.length < 6 || new TextEncoder().encode(password).length > 72)
    errors.newPassword = 'Mật khẩu cần ít nhất 6 ký tự và không quá 72 byte UTF-8.';
  else if (current !== undefined && password === current) errors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại.';
  if (!confirm || password !== confirm) errors.confirmPassword = 'Mật khẩu xác nhận chưa khớp.';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «email && !email.endsWith('@hlrcs.user')», «phone && (user.phoneVerifiedAt || phoneRegistration)».
 * Nhận «user» từ bên gọi.
 * Điểm gọi chính gồm «recoveryIdentifier», «toLowerCase», «phone.startsWith», «phone.slice», «filter», «email.endsWith».
 * H02940 được tham chiếu từ PasswordRecoveryDialog.
 */
export function recoveryContacts(user) {
  if (!user) return [];
  const phone = recoveryIdentifier(user.phoneNumber || '');
  const email = (user.email || '').toLowerCase();
  const phoneRegistration = email === `${phone}@hlrcs.user`
    || (phone.startsWith('0') && email === `+84${phone.slice(1)}@hlrcs.user`);
  return [email && !email.endsWith('@hlrcs.user') ? user.email : null,
    phone && (user.phoneVerifiedAt || phoneRegistration) ? user.phoneNumber : null].filter(Boolean);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «profile».
 * Nhận «profile = false» từ bên gọi.
 * H02941 được tham chiếu từ PasswordRecoveryDialog.
 */
export function passwordRecoveryApi(profile = false) {
  const basePath = `/api/auth/${profile ? 'profile/' : ''}password-reset`;
  /*
   * Điểm gọi chính gồm «request».
   * Nhận «path», «body» · nội dung gửi, «signal» · tín hiệu hủy từ bên gọi.
   * Điểm gọi trong mã gồm «send», «verify», «confirm».
   * H02942 được tham chiếu từ send, verify.
   */
  const call = (path, body, signal) => request(path, { basePath, method: 'POST', body, signal, authenticated: profile });
  /*
   * Điểm gọi chính gồm «Date.parse».
   * Nhận «value» từ bên gọi.
   * Điểm gọi trong mã gồm «send», «verify».
   * H02943 được tham chiếu từ send, verify.
   */
  const timestamp = value => typeof value === 'string' && Number.isFinite(Date.parse(value));
  return {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Nhận «identifier», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «call», «timestamp», «includes».
     * Xử lý lỗi qua «ApiError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     * H02944 · A00253, A00256.
     */
    send: async (identifier, signal) => {
      const data = await call('/send-otp', { identifier }, signal);
      if (!timestamp(data?.resendAt) || !timestamp(data?.expiresAt) || !['EMAIL', 'SMS'].includes(data?.channel))
        throw new ApiError('Không xác minh được kết quả gửi mã. Vui lòng thử lại sau.', 502);
      return data;
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «typeof data?.verificationToken !== 'string' || !data.verificationToken || !timestamp(data.expiresAt)».
     * Nhận «identifier», «code» · mã, «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «call», «timestamp».
     * Xử lý lỗi qua «ApiError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     * H02945 · A00254, A00257.
     */
    verify: async (identifier, code, signal) => {
      const data = await call('/verify-otp', { identifier, code }, signal);
      if (typeof data?.verificationToken !== 'string' || !data.verificationToken || !timestamp(data.expiresAt))
        throw new ApiError('Kết quả xác minh không hợp lệ. Vui lòng yêu cầu mã mới.', 502);
      return data;
    },
    /*
     * Điểm gọi chính gồm «call».
     * Nhận «identifier», «verificationToken», «newPassword», «signal» · tín hiệu hủy từ bên gọi.
     * H02946 · A00255, A00258.
     */
    confirm: (identifier, verificationToken, newPassword, signal) => call('/confirm', { identifier, verificationToken, newPassword }, signal),
  };
}
