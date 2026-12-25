/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý mật khẩu.
 * Phụ thuộc nội bộ gồm «inline-error.tsx», «password-input.tsx», «primary-button.tsx», «tokens.ts», «profile-ui.tsx», «auth-context.tsx», «auth.ts».
 * Được tham chiếu từ «_layout.tsx», «security.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PasswordForm», «update», «save», «leave».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * password-form.tsx · F01095 · docs/modules/M06.md. Các thao tác có thể đi qua A00024.
 */
import { useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAuth } from '@/context/auth-context';
import { AuthError, AuthFieldErrors, PasswordValues, validatePasswordChange } from '@/services/auth';
import { ProfilePage, profileStyles as p } from '@/components/profile/profile-ui';
import { PasswordInput } from '@/components/auth/password-input';
import { PrimaryButton } from '@/components/auth/primary-button';
import { InlineError } from '@/components/auth/inline-error';
import { authColors } from '@/components/auth/tokens';

const empty = { oldPassword: '', newPassword: '', confirmNewPassword: '' };

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «initialChange».
 * Nhận «{ initialChange = false, onExit }: { initialChange?: boolean onExit?: () => void }» từ bên gọi.
 * Điểm gọi chính gồm «useAuth», «useState», «useRef».
 * Trả về cây giao diện cho React render.
 */
export function PasswordForm({ initialChange = false, onExit }: { initialChange?: boolean; onExit?: () => void }) {
  const { changePassword, signOut } = useAuth();
  /* Trạng thái «form» được cập nhật qua «setForm». K04887 · Nơi đặt lại gồm update, save. */
  const [form, setForm] = useState<PasswordValues>(empty);
  /* Trạng thái «errors» được cập nhật qua «setErrors». K04888 · Nơi đặt lại gồm update, save. */
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  /* Trạng thái «error» được cập nhật qua «setError». K04889 · Nơi đặt lại gồm update, save. */
  const [error, setError] = useState<string | null>(null);
  /* Trạng thái «success» được cập nhật qua «setSuccess». K04890 · Nơi đặt lại gồm update, save. */
  const [success, setSuccess] = useState(false);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04891 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm save, leave. */
  const [busy, setBusy] = useState(false);
  /* Giữ «lock» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lock = useRef(false);

  /*
   * Đồng bộ hoặc cập nhật «update» trong phạm vi mật khẩu.
   * Nhận «key: keyof PasswordValues», «value: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setForm», «setErrors», «setError», «setSuccess».
   * H04857 nhận thao tác từ E05795, E05796, E05797.
   */
  function update(key: keyof PasswordValues, value: string) {
    setForm(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: undefined }));
    setError(null);
    setSuccess(false);
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current», «Object.keys(validation).length», «initialChange».
   * Điểm gọi chính gồm «validatePasswordChange», «changePassword», «onExit».
   * Các lời gọi cập nhật gồm «setErrors», «setError», «setSuccess», «setBusy», «setForm».
   * Xử lý lỗi qua «err».
   * H04858 nhận thao tác từ E05793.
   */
  async function save() {
    if (lock.current) return;
    const validation = validatePasswordChange(form, initialChange);
    setErrors(validation);
    setError(null);
    setSuccess(false);
    if (Object.keys(validation).length) return;
    lock.current = true;
    setBusy(true);
    try {
      await changePassword(form);
      setForm(empty);
      setSuccess(true);
      if (initialChange) onExit?.();
    } catch (err) {
      if (err instanceof AuthError) setErrors(err.fields);
      setError(err instanceof Error ? err.message : 'Chưa thể cập nhật mật khẩu.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lock.current».
   * Điểm gọi chính gồm «signOut», «onExit».
   * Các lời gọi cập nhật gồm «setBusy».
   * Xử lý lỗi qua «catch».
   * H04859 nhận thao tác từ E05794.
   */
  async function leave() {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    try { await signOut(); }
    catch { /* Local logout still clears the session if the server is unavailable. */ }
    finally {
      setBusy(false);
      lock.current = false;
      onExit?.();
    }
  }

  return <ProfilePage title={initialChange ? 'Đổi mật khẩu lần đầu' : 'Đổi mật khẩu'} showBack={!initialChange} footer={
    <View style={styles.actions}>
      <PrimaryButton style={styles.primaryButton} title="Cập nhật mật khẩu" /* «Cập nhật mật khẩu» · khóa khi busy · xét lock.current · có thể gọi PUT /api/auth/change-password · cập nhật qua setErrors, setError, setSuccess. E05793 → H04858. Tra nơi truyền E03761. Đích có thể có A00024. */ onPress={() => { void save(); }} loading={busy} disabled={busy} />
      {initialChange && <Pressable style={styles.secondaryButton} accessibilityRole="button" disabled={busy}
        /* khóa khi busy · hiển thị phụ thuộc initialChange · xét lock.current · cập nhật qua setBusy. E05794 → H04859. Tra nơi truyền E03761. */ onPress={() => { void leave(); }}><Text style={styles.secondaryText}>Đăng xuất</Text></Pressable>}
    </View>
  }>
    <Text style={p.hint}>{initialChange
      ? 'Dùng mật khẩu tạm thời đã nhận. Mật khẩu mới cần ít nhất 8 ký tự, có chữ hoa, chữ thường và chữ số. Sau khi đổi, hãy đăng nhập lại.'
      : 'Dùng mật khẩu hiện tại của tài khoản để thay đổi. Mật khẩu mới có ít nhất 6 ký tự và khác mật khẩu cũ.'}</Text>
    <InlineError message={error} />
    {success && !initialChange && <Text accessibilityRole="status" style={p.message}>Đã cập nhật mật khẩu.</Text>}
    <PasswordInput label={initialChange ? 'Mật khẩu tạm thời' : 'Mật khẩu hiện tại'} value={form.oldPassword} /* cập nhật qua setForm, setErrors, setError. E05795 → H04857. */ onChangeText={value => update('oldPassword', value)} error={errors.oldPassword} editable={!busy} autoComplete="current-password" />
    <PasswordInput label="Mật khẩu mới" value={form.newPassword} /* «Mật khẩu mới» · cập nhật qua setForm, setErrors, setError. E05796 → H04857. */ onChangeText={value => update('newPassword', value)} error={errors.newPassword} editable={!busy} autoComplete="new-password" />
    <PasswordInput label="Xác nhận mật khẩu mới" value={form.confirmNewPassword} /* «Xác nhận mật khẩu mới» · cập nhật qua setForm, setErrors, setError. E05797 → H04857. */ onChangeText={value => update('confirmNewPassword', value)} error={errors.confirmNewPassword} editable={!busy} autoComplete="new-password" />
  </ProfilePage>;
}

const styles = StyleSheet.create({
  actions: { gap: 8 },
  primaryButton: { height: 'auto', minHeight: 54, paddingVertical: 14 },
  secondaryButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: authColors.primary, fontSize: 15, fontWeight: '600' },
});
