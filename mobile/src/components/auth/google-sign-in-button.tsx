/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý Google.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «google-sign-in.types.ts», «tokens.ts», «auth.ts», «google-sign-in.ts».
 * Được tham chiếu từ «login-view.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleSignInButton», «press».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * google-sign-in-button.tsx · F01009 · docs/modules/M06.md.
 */
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { AuthError, type GoogleBrowserAttempt } from '@/services/auth';
import { googleSignInAvailability, requestGoogleIdToken, startGoogleBrowser } from '@/services/google-sign-in';
import { AuthInput } from './auth-input';
import { authColors as c } from './tokens';
import type { GoogleSignInButtonProps } from './google-sign-in.types';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «attempt», «busy».
 * Nhận «{ disabled, onCredential, onBrowserCode, onError, onBusyChange }: GoogleSignInButtonProps» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «googleSignInAvailability», «useRef», «useState», «Boolean».
 * Trả về cây giao diện cho React render.
 */
export function GoogleSignInButton({ disabled, onCredential, onBrowserCode, onError, onBusyChange }: GoogleSignInButtonProps) {
  const availability = googleSignInAvailability();
  /* Giữ «request» · yêu cầu giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const request = useRef<AbortController | null>(null);
  /* Giữ «mounted» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; request.current?.abort(); };
  }, []);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04214 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm press. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «attempt» được cập nhật qua «setAttempt». K04215 · Nơi đặt lại gồm press. */
  const [attempt, setAttempt] = useState<GoogleBrowserAttempt | null>(null);
  /* Trạng thái «code» · mã được cập nhật qua «setCode». K04216 · Nơi đặt lại gồm press. */
  const [code, setCode] = useState('');
  /* Trạng thái «codeError» được cập nhật qua «setCodeError». K04217 · Nơi đặt lại gồm press. */
  const [codeError, setCodeError] = useState('');

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «disabled || request.current || !availability.available || (attempt && code.length !== 8)», «attempt», «availability.mode === 'browser'».
   * Điểm gọi chính gồm «onBusyChange», «onBrowserCode», «startGoogleBrowser», «requestGoogleIdToken», «onCredential», «onError».
   * Các lời gọi cập nhật gồm «setCodeError», «setBusy», «setAttempt», «setCode».
   * Xử lý lỗi qua «error».
   * H04326 nhận thao tác từ E04604.
   */
  const press = async () => {
    if (disabled || request.current || !availability.available || (attempt && code.length !== 8)) return;
    const controller = new AbortController();
    request.current = controller;
    setCodeError('');
    setBusy(true);
    onBusyChange(true);
    try {
      if (attempt) {
        await onBrowserCode(attempt, code);
      } else if (availability.mode === 'browser') {
        const next = await startGoogleBrowser(controller.signal);
        if (mounted.current) setAttempt(next);
      } else {
        const token = await requestGoogleIdToken();
        if (token && mounted.current) await onCredential(token);
      }
    } catch (error) {
      if (!mounted.current) return;
      const message = error instanceof Error ? error.message : 'Đăng nhập Google không thành công.';
      if (attempt && error instanceof AuthError && error.status === 410) {
        setAttempt(null);
        setCode('');
        onError(message);
      } else if (attempt) {
        setCodeError(message);
      } else {
        onError(message);
      }
    } finally {
      request.current = null;
      if (mounted.current) { setBusy(false); onBusyChange(false); }
    }
  };
  const inactive = disabled || busy || !availability.available || Boolean(attempt && code.length !== 8);
  const label = attempt ? 'Xác nhận đăng nhập Google' : 'Tiếp tục với Google';
  return <View style={styles.group}>
    {attempt && <AuthInput
      label="Mã xác nhận Google"
      hint="Nhập mã 8 chữ số từ trang Google vừa mở."
      placeholder="Nhập 8 chữ số"
      inputMode="numeric"
      maxLength={8}
      editable={!disabled && !busy}
      value={code}
      error={codeError || undefined}
      /* «Mã xác nhận Google» · hiển thị phụ thuộc attempt · cập nhật qua setCode, setCodeError. E04603. */ onChangeText={value => { setCode(value.replace(/[^0-9]/g, '')); setCodeError(''); }}
    />}
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ disabled: inactive, busy }}
      disabled={inactive} /* khóa khi inactive · xét disabled || request.current || !availability.available || (attempt && code.length !== 8) · cập nhật qua setCodeError, setBusy, setAttempt. E04604 → H04326. Tra nơi truyền E04616, E04614. */ onPress={press} style={({ pressed }) => [styles.button, inactive && styles.inactive, pressed && !inactive && { backgroundColor: c.softMint }]}>
      {busy ? <ActivityIndicator color={c.primary} /> : <Text style={styles.text}>{label}</Text>}
    </Pressable>
    {attempt && <Pressable
      accessibilityRole="button"
      disabled={disabled || busy}
      /* khóa khi disabled || busy · hiển thị phụ thuộc attempt · cập nhật qua setAttempt, setCode, setCodeError. E04605. */ onPress={() => { setAttempt(null); setCode(''); setCodeError(''); }}
      style={styles.cancel}
    >
      <Text style={styles.cancelText}>Bắt đầu lại</Text>
    </Pressable>}
    {!!availability.reason && <Text style={styles.note}>{availability.reason}</Text>}
  </View>;
}
const styles = StyleSheet.create({
  group: { gap: 8 }, button: { minHeight: 52, borderRadius: 14, borderWidth: 1, borderColor: c.border, backgroundColor: c.surface, padding: 14, alignItems: 'center', justifyContent: 'center' }, text: { fontSize: 15, fontWeight: '600', color: c.forestInk }, inactive: { opacity: 0.6 }, note: { fontSize: 12, lineHeight: 18, color: c.textSecondary, textAlign: 'center' },
  cancel: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  cancelText: { color: c.primary, fontWeight: '600' },
});
