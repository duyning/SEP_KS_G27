/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «register-view».
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «inline-error.tsx», «password-input.tsx», «primary-button.tsx», «tokens.ts», «brand-logo.tsx», «auth-context.tsx».
 * Được tham chiếu từ «register.tsx», «auth-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RegisterFields», «RegisterErrors», «RegisterView», «handleUpdate», «handleSubmit», «handleBack».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * register-view.tsx · F01017 · docs/modules/M06.md.
 */
import { Feather } from '@expo/vector-icons';
import { Redirect, router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInputInstance,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useAuth } from '@/context/auth-context';
import { BrandLogo } from '@/components/brand/brand-logo';
import { authApi, validateRegister } from '@/services/auth';
import { AuthInput } from './auth-input';
import { InlineError } from './inline-error';
import { PasswordInput } from './password-input';
import { PrimaryButton } from './primary-button';
import { authColors, authSpacing } from './tokens';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
type RegisterFields = 'fullName' | 'email' | 'password' | 'confirmPassword' | 'otp';
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
type RegisterErrors = Partial<Record<RegisterFields, string>>;
const fieldOrder: RegisterFields[] = ['fullName', 'email', 'password', 'confirmPassword', 'otp'];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user», «Platform.OS === 'ios'», «otpSent».
 * Điểm gọi chính gồm «useSafeAreaInsets», «useAuth», «useState», «useRef», «delay», «FadeInDown.duration».
 * Trả về cây giao diện cho React render.
 */
export function RegisterView() {
  const insets = useSafeAreaInsets();
  const { user, loading, signUp } = useAuth();

  /* Trạng thái «values» được cập nhật qua «setValues». K04239 · Nơi đặt lại gồm handleUpdate. */
  const [values, setValues] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  /* Trạng thái «errors» được cập nhật qua «setErrors». K04240 · Nơi đặt lại gồm handleUpdate, handleSubmit. */
  const [errors, setErrors] = useState<RegisterErrors>({});
  /* Trạng thái «alertMessage» được cập nhật qua «setAlertMessage». K04241 · Nơi đặt lại gồm handleUpdate, handleSubmit. */
  const [alertMessage, setAlertMessage] = useState<string | null>(null);
  /* Trạng thái «busy» được cập nhật qua «setBusy». K04242 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm handleSubmit. */
  const [busy, setBusy] = useState(false);
  /* Trạng thái «otpSent» được cập nhật qua «setOtpSent». K04243 · Nơi đặt lại gồm handleUpdate, handleSubmit. */
  const [otpSent, setOtpSent] = useState(false);
  /* Trạng thái «otp» được cập nhật qua «setOtp». K04244 · Nơi đặt lại gồm handleUpdate, handleSubmit. */
  const [otp, setOtp] = useState('');

  /* Giữ «pendingRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const pendingRef = useRef(false);
  /* Giữ «fields» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const fields = useRef<Partial<Record<RegisterFields, TextInputInstance | null>>>({});

  if (user) {
    return <Redirect /* Đích «/home». E04620. */ href="/home" />;
  }

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «field === 'email'», «field === 'password'».
   * Nhận «field: Exclude<RegisterFields, 'otp'>», «text: string» từ bên gọi.
   * Các lời gọi cập nhật gồm «setOtpSent», «setOtp», «setValues», «setErrors», «setAlertMessage».
   * H04342 nhận thao tác từ E04622, E04624, E04626.
   */
  const handleUpdate = (field: Exclude<RegisterFields, 'otp'>, text: string) => {
    if (field === 'email') {
      setOtpSent(false);
      setOtp('');
    }
    setValues(prev => ({ ...prev, [field]: text }));
    setErrors(prev => ({
      ...prev,
      [field]: undefined,
      ...(field === 'password' ? { confirmPassword: undefined } : {}),
      ...(field === 'email' ? { otp: undefined } : {}),
    }));
    setAlertMessage(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pendingRef.current || busy || loading», «otpSent && !resend && !/^[0-9]{6}$/.test(otp)», «firstInvalid».
   * Nhận «resend = false» từ bên gọi.
   * Điểm gọi chính gồm «validateRegister», «test», «fieldOrder.find», «fields.current.firstInvalid.focus», «AccessibilityInfo.announceForAccessibility», «Keyboard.dismiss».
   * Các lời gọi cập nhật gồm «setErrors», «setAlertMessage», «setBusy», «setOtpSent», «setOtp».
   * Xử lý lỗi qua «error».
   * H04343 nhận thao tác từ E04629, E04631, E04632.
   */
  const handleSubmit = async (resend = false) => {
    if (pendingRef.current || busy || loading) return;

    const validationErrors: RegisterErrors = validateRegister(values);
    if (otpSent && !resend && !/^[0-9]{6}$/.test(otp)) {
      validationErrors.otp = 'Nhập mã xác minh gồm 6 chữ số.';
    }
    setErrors(validationErrors);
    setAlertMessage(null);

    const firstInvalid = fieldOrder.find(name => validationErrors[name]);
    if (firstInvalid) {
      fields.current[firstInvalid]?.focus();
      AccessibilityInfo.announceForAccessibility(
        validationErrors[firstInvalid] || 'Vui lòng kiểm tra lại thông tin.'
      );
      return;
    }

    pendingRef.current = true;
    setBusy(true);
    Keyboard.dismiss();

    try {
      if (!otpSent || resend) {
        await authApi.sendRegistrationOtp(values.email);
        setOtpSent(true);
        setOtp('');
        AccessibilityInfo.announceForAccessibility('Mã xác minh đã được gửi qua email.');
        return;
      }
      const verificationToken = await authApi.verifyRegistrationOtp(values.email, otp);
      await signUp({ ...values, verificationToken });
      router.replace('/home');
    } catch (error) {
      const failure = error as { message?: string; fields?: RegisterErrors };
      setErrors(failure.fields || {});
      setAlertMessage(failure.message || 'Chưa thể kết nối. Bạn vui lòng thử lại.');
      AccessibilityInfo.announceForAccessibility(
        failure.message || 'Đăng ký không thành công.'
      );
    } finally {
      pendingRef.current = false;
      setBusy(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «router.canGoBack()».
   * Điểm gọi chính gồm «router.canGoBack», «router.back», «router.replace».
   * H04344 nhận thao tác từ E04621, E04634.
   */
  const handleBack = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/login');
    }
  };

  const isActionDisabled = busy || loading;

  return (
    <View style={styles.container}>
      <StatusBar style="dark" />

      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 16) + 8,
              paddingBottom: Math.max(insets.bottom, 20) + 24,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.contentWrapper}>
            {/* Minimal Navigation Header */}
            <View style={styles.navHeader}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                hitSlop={8}
                disabled={isActionDisabled}
                /* khóa khi isActionDisabled · xét router.canGoBack(). E04621 → H04344. */ onPress={handleBack}
                style={styles.backButton}
              >
                <Feather name="arrow-left" size={22} color={authColors.forestInk} />
              </Pressable>

              <BrandLogo size="sm" tone="light" />
              <View style={styles.navSpacer} />
            </View>

            {/* Welcome Heading */}
            <Animated.View
              entering={FadeInDown.duration(280).delay(60)}
              style={styles.welcomeGroup}
            >
              <Text accessibilityRole="header" style={styles.headingTitle}>
                Tạo tài khoản
              </Text>
              <Text style={styles.headingDescription}>
                Bắt đầu hành trình tìm nơi ở của riêng bạn.
              </Text>
            </Animated.View>

            {/* Registration Form */}
            <Animated.View
              entering={FadeInDown.duration(320).delay(100)}
              style={styles.formGroup}
            >
              <InlineError message={alertMessage} />

              <AuthInput
                ref={node => { fields.current.fullName = node; }}
                testID="auth-fullName"
                label="Họ và tên"
                placeholder="Nhập họ và tên của bạn"
                value={values.fullName}
                /* «Họ và tên» · xét field === 'email' · cập nhật qua setOtpSent, setOtp, setValues. E04622 → H04342. */ onChangeText={text => handleUpdate('fullName', text)}
                error={errors.fullName}
                editable={!isActionDisabled}
                autoCapitalize="words"
                autoComplete="name"
                textContentType="name"
                maxLength={100}
                returnKeyType="next"
                /* «Họ và tên» · điểm xử lý fields.current.email.focus. E04623. */ onSubmitEditing={() => fields.current.email?.focus()}
              />

              <AuthInput
                ref={node => { fields.current.email = node; }}
                testID="auth-email"
                label="Email"
                placeholder="ban@example.com"
                value={values.email}
                /* «Email» · xét field === 'email' · cập nhật qua setOtpSent, setOtp, setValues. E04624 → H04342. */ onChangeText={text => handleUpdate('email', text)}
                error={errors.email}
                editable={!isActionDisabled}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
                textContentType="emailAddress"
                maxLength={255}
                returnKeyType="next"
                /* «Email» · điểm xử lý fields.current.password.focus. E04625. */ onSubmitEditing={() => fields.current.password?.focus()}
              />

              <PasswordInput
                ref={node => { fields.current.password = node; }}
                testID="auth-password"
                label="Mật khẩu"
                placeholder="Tạo mật khẩu"
                hint="Tối thiểu 6 ký tự"
                value={values.password}
                /* «Mật khẩu» · xét field === 'email' · cập nhật qua setOtpSent, setOtp, setValues. E04626 → H04342. */ onChangeText={text => handleUpdate('password', text)}
                error={errors.password}
                editable={!isActionDisabled}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="next"
                /* «Mật khẩu» · điểm xử lý fields.current.confirmPassword.focus. E04627. */ onSubmitEditing={() => fields.current.confirmPassword?.focus()}
              />

              <PasswordInput
                ref={node => { fields.current.confirmPassword = node; }}
                testID="auth-confirmPassword"
                label="Nhập lại mật khẩu"
                placeholder="Nhập lại mật khẩu vừa tạo"
                value={values.confirmPassword}
                /* «Nhập lại mật khẩu» · xét field === 'email' · cập nhật qua setOtpSent, setOtp, setValues. E04628 → H04342. */ onChangeText={text => handleUpdate('confirmPassword', text)}
                error={errors.confirmPassword}
                editable={!isActionDisabled}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="go"
                /* «Nhập lại mật khẩu» · xét pendingRef.current || busy || loading · cập nhật qua setErrors, setAlertMessage, setBusy. E04629 → H04343. */ onSubmitEditing={() => otpSent ? fields.current.otp?.focus() : void handleSubmit()}
              />

              {otpSent && (
                <>
                  <AuthInput
                    ref={node => { fields.current.otp = node; }}
                    testID="auth-registration-otp"
                    label="Mã xác minh"
                    hint="Kiểm tra hộp thư đến để lấy mã 6 chữ số."
                    value={otp}
                    /* «Mã xác minh» · hiển thị phụ thuộc otpSent · cập nhật qua setOtp, setErrors. E04630. */ onChangeText={text => {
                      setOtp(text.replace(/[^0-9]/g, ''));
                      setErrors(previous => ({ ...previous, otp: undefined }));
                    }}
                    error={errors.otp}
                    editable={!isActionDisabled}
                    keyboardType="number-pad"
                    autoComplete="one-time-code"
                    textContentType="oneTimeCode"
                    maxLength={6}
                    /* «Mã xác minh» · hiển thị phụ thuộc otpSent · xét pendingRef.current || busy || loading · cập nhật qua setErrors, setAlertMessage, setBusy. E04631 → H04343. */ onSubmitEditing={() => void handleSubmit()}
                  />
                  <Pressable accessibilityRole="button" /* khóa khi isActionDisabled · hiển thị phụ thuộc otpSent · xét pendingRef.current || busy || loading · cập nhật qua setErrors, setAlertMessage, setBusy. E04632 → H04343. */ onPress={() => void handleSubmit(true)} disabled={isActionDisabled}>
                    <Text style={styles.resendCode}>Gửi lại mã</Text>
                  </Pressable>
                </>
              )}

              <PrimaryButton
                testID="auth-submit"
                title={otpSent ? 'Xác minh và tạo tài khoản' : 'Gửi mã xác minh'}
                /* khóa khi isActionDisabled · xét pendingRef.current || busy || loading · cập nhật qua setErrors, setAlertMessage, setBusy. E04633 → H04343. */ onPress={() => void handleSubmit()}
                loading={busy || loading}
                disabled={isActionDisabled}
                style={styles.submitBtn}
              />
            </Animated.View>

            {/* Footer Navigation */}
            <View style={styles.switchRow}>
              <Text style={styles.switchPrompt}>Đã có tài khoản?</Text>
              <Pressable
                accessibilityRole="link"
                accessibilityLabel="Đăng nhập"
                disabled={isActionDisabled}
                /* khóa khi isActionDisabled · xét router.canGoBack(). E04634 → H04344. */ onPress={handleBack}
                hitSlop={8}
                style={styles.switchLink}
              >
                <Text style={styles.switchLinkText}>Đăng nhập</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: authColors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 22,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
  navHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
    marginBottom: authSpacing.md,
  },
  backButton: {
    minWidth: 44,
    minHeight: 44,
    justifyContent: 'center',
  },
  headerWordmark: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: -0.4,
    color: authColors.forestInk,
  },
  navSpacer: {
    minWidth: 44,
  },
  welcomeGroup: {
    gap: 4,
    marginBottom: authSpacing.xl,
  },
  headingTitle: {
    fontSize: 28,
    lineHeight: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: authColors.forestInk,
  },
  headingDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: authColors.textSecondary,
  },
  formGroup: {
    gap: authSpacing.lg,
  },
  resendCode: {
    color: authColors.primary,
    fontWeight: '600',
    minHeight: 44,
    textAlignVertical: 'center',
    lineHeight: 44,
  },
  submitBtn: {
    marginTop: authSpacing.xs,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: authSpacing.xxl,
    minHeight: 44,
  },
  switchPrompt: {
    fontSize: 14,
    color: authColors.textSecondary,
  },
  switchLink: {
    paddingVertical: 6,
    paddingHorizontal: 4,
  },
  switchLinkText: {
    fontSize: 14,
    fontWeight: '700',
    color: authColors.primary,
  },
});
