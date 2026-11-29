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

export function PasswordForm({ initialChange = false, onExit }: { initialChange?: boolean; onExit?: () => void }) {
  const { changePassword, signOut } = useAuth();
  const [form, setForm] = useState<PasswordValues>(empty);
  const [errors, setErrors] = useState<AuthFieldErrors>({});
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);

  function update(key: keyof PasswordValues, value: string) {
    setForm(previous => ({ ...previous, [key]: value }));
    setErrors(previous => ({ ...previous, [key]: undefined }));
    setError(null);
    setSuccess(false);
  }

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
      <PrimaryButton style={styles.primaryButton} title="Cập nhật mật khẩu" onPress={() => { void save(); }} loading={busy} disabled={busy} />
      {initialChange && <Pressable style={styles.secondaryButton} accessibilityRole="button" disabled={busy}
        onPress={() => { void leave(); }}><Text style={styles.secondaryText}>Đăng xuất</Text></Pressable>}
    </View>
  }>
    <Text style={p.hint}>{initialChange
      ? 'Dùng mật khẩu tạm thời đã nhận. Mật khẩu mới cần ít nhất 8 ký tự, có chữ hoa, chữ thường và chữ số. Sau khi đổi, hãy đăng nhập lại.'
      : 'Dùng mật khẩu hiện tại của tài khoản để thay đổi. Mật khẩu mới có ít nhất 6 ký tự và khác mật khẩu cũ.'}</Text>
    <InlineError message={error} />
    {success && !initialChange && <Text accessibilityRole="status" style={p.message}>Đã cập nhật mật khẩu.</Text>}
    <PasswordInput label={initialChange ? 'Mật khẩu tạm thời' : 'Mật khẩu hiện tại'} value={form.oldPassword} onChangeText={value => update('oldPassword', value)} error={errors.oldPassword} editable={!busy} autoComplete="current-password" />
    <PasswordInput label="Mật khẩu mới" value={form.newPassword} onChangeText={value => update('newPassword', value)} error={errors.newPassword} editable={!busy} autoComplete="new-password" />
    <PasswordInput label="Xác nhận mật khẩu mới" value={form.confirmNewPassword} onChangeText={value => update('confirmNewPassword', value)} error={errors.confirmNewPassword} editable={!busy} autoComplete="new-password" />
  </ProfilePage>;
}

const styles = StyleSheet.create({
  actions: { gap: 8 },
  primaryButton: { height: 'auto', minHeight: 54, paddingVertical: 14 },
  secondaryButton: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  secondaryText: { color: authColors.primary, fontSize: 15, fontWeight: '600' },
});
