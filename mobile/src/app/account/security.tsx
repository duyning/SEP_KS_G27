/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Màn hình hoặc route cho xác thực và phân quyền.
 * Phụ thuộc nội bộ gồm «password-form.tsx», «private-profile-gate.tsx», «auth-context.tsx».
 * Điểm đọc đầu tiên gồm «SecurityScreen».
 * security.tsx · F00959 · docs/modules/M06.md. Mở qua /account/security. Kiểm tra layout và phiên theo màn hình.
 */
import { useAuth } from '@/context/auth-context';
import { PrivateProfileGate } from '@/components/profile/private-profile-gate';
import { PasswordForm } from '@/components/profile/password-form';

/*
 * Điểm gọi chính gồm «useAuth».
 * Trả về cây giao diện cho React render.
 */
export default function SecurityScreen() {
  const { user } = useAuth();
  return <PrivateProfileGate title="Đổi mật khẩu">{user && <PasswordForm key={user.userId} />}</PrivateProfileGate>;
}
