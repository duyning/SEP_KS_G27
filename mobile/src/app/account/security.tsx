import { useAuth } from '@/context/auth-context';
import { PrivateProfileGate } from '@/components/profile/private-profile-gate';
import { PasswordForm } from '@/components/profile/password-form';

export default function SecurityScreen() {
  const { user } = useAuth();
  return <PrivateProfileGate title="Đổi mật khẩu">{user && <PasswordForm key={user.userId} />}</PrivateProfileGate>;
}
