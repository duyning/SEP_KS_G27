/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «private-profile-gate».
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «primary-button.tsx», «profile-ui.tsx», «auth-context.tsx».
 * Được tham chiếu từ «edit.tsx», «security.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PrivateProfileGate».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * private-profile-gate.tsx · F01097 · docs/modules/M06.md.
 */
import { type ReactNode } from 'react';
import { Text, View } from 'react-native';
import { router } from 'expo-router';
import { useAuth } from '@/context/auth-context';
import { PrimaryButton } from '@/components/auth/primary-button';
import { InlineError } from '@/components/auth/inline-error';
import { ProfilePage, ProfileSkeleton, profileStyles as p } from './profile-ui';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «loading», «sessionError».
 * Nhận «{ title, children }: { title: string children: ReactNode }» từ bên gọi.
 * Điểm gọi chính gồm «useAuth».
 * Trả về cây giao diện cho React render.
 */
export function PrivateProfileGate({ title, children }: { title: string; children: ReactNode }) {
  const { user, loading, sessionError, retry } = useAuth();
  if (user) return children;
  return <ProfilePage title={title}>{loading ? <ProfileSkeleton /> : <View style={{ gap: 16 }}><InlineError message={sessionError} /><Text style={p.hint}>{sessionError ? 'Chưa thể xác nhận phiên đăng nhập.' : 'Đăng nhập để quản lý tài khoản của bạn.'}</Text><PrimaryButton title={sessionError ? 'Thử lại' : 'Đăng nhập'} /* «sessionError ? 'Thử lại' : 'Đăng nhập'» · hiển thị phụ thuộc nhánh của loading. E05803. */ onPress={() => { if (sessionError) void retry(); else router.push('/login'); }} /></View>}</ProfilePage>;
}
