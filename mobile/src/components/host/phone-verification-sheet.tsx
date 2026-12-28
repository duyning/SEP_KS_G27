/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý điện thoại · xác minh · bảng tính.
 * Phụ thuộc nội bộ gồm «tokens.ts», «animated-pressable.tsx», «motion.ts», «auth-context.tsx», «auth.ts», «host-onboarding-upload.ts», «phone-verification.ts».
 * Được tham chiếu từ «become-host.tsx», «onboarding-phone-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneVerificationSheetProps», «PhoneVerificationSheet», «PhoneVerificationSheetContent», «triggerErrorShake», «handleSafeClose», «handleBackdropPress», «handleRequestClose».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * phone-verification-sheet.tsx · F01062 · docs/modules/M04.md. Các thao tác có thể đi qua A00260, A00261.
 */
import {subscribeUiClock,stopUiClock} from '@/services/ui-clock';
import { Feather } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  type TextInputInstance,
  useWindowDimensions,
  View,
} from 'react-native';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { authColors as c, authRadius } from '@/components/auth/tokens';
import { AnimatedPressable } from '@/components/home/animated-pressable';
import { MotionTokens, triggerHaptic, useReducedMotionPreference } from '@/constants/motion';
import { useAuth } from '@/context/auth-context';
import { tokenStore, type PhoneChallenge } from '@/services/auth';
import { confirmPhoneVerification } from '@/services/host-onboarding-upload';
import {
  computeOtpTimings,
  extractRateLimitSeconds,
  formatCountdownMMSS,
  isValidVietnamMobile,
  maskVietnamPhone,
  normalizeVietnamPhone,
  sanitizeOtpInput,
  type PhoneVerificationStep,
} from '@/services/phone-verification';

/* Khai báo cấu trúc dữ liệu dùng cho điện thoại · xác minh · bảng tính. */
export interface PhoneVerificationSheetProps {
  visible: boolean;
  initialPhone?: string;
  /** Label for the final confirmation CTA. Defaults to "Xác minh và lưu" because the API verifies OTP and persists the verified phone to profile. */
  confirmLabel?: string;
  onClose: () => void;
  onVerified: (phoneNumber: string) => void;
}

const OTP_LENGTH = 6;
const OTP_INDICES = [0, 1, 2, 3, 4, 5] as const;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!props.visible».
 * Nhận «props: PhoneVerificationSheetProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function PhoneVerificationSheet(props: PhoneVerificationSheetProps) {
  if (!props.visible) return null;
  return <PhoneVerificationSheetContent {...props} />;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «reducedMotion», «shakeTick === 0 || reducedMotion», «!completedSuccess».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [backdropOpacity, reducedMotion, sheetTranslateY]», «useEffect [shakeTick, reducedMotion, errorShakeX]», «useEffect [completedSuccess, reducedMotion, successScale]».
 * Điểm gọi chính gồm «useAuth», «useSafeAreaInsets», «useWindowDimensions», «useReducedMotionPreference», «useState», «normalizeVietnamPhone».
 * Các lời gọi cập nhật gồm «setKeyboardHeight», «setNowMs», «setTimeout».
 * Trả về cây giao diện cho React render.
 */
function PhoneVerificationSheetContent({
  initialPhone,
  confirmLabel = 'Xác minh và lưu',
  onClose,
  onVerified,
}: PhoneVerificationSheetProps) {
  const { sendPhoneOtp, verifyPhoneOtp, retry } = useAuth();
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const reducedMotion = useReducedMotionPreference();

  /* Trạng thái «step» được cập nhật qua «setStep». K04472 · Nơi đặt lại gồm handleChangePhone, handleSendOtp. */
  const [step, setStep] = useState<PhoneVerificationStep>('PHONE_ENTRY');
  /* Trạng thái «phoneInput» được cập nhật qua «setPhoneInput». K04473 · Nơi đặt lại gồm handleSendOtp. */
  const [phoneInput, setPhoneInput] = useState(() => normalizeVietnamPhone(initialPhone) || '');
  /* Trạng thái «phoneTouched» được cập nhật qua «setPhoneTouched». K04474 · Nơi đặt lại gồm handleSendOtp. */
  const [phoneTouched, setPhoneTouched] = useState(false);
  /* Trạng thái «phoneError» được cập nhật qua «setPhoneError». K04475 · Nơi đặt lại gồm handleChangePhone, handleSendOtp. */
  const [phoneError, setPhoneError] = useState<string | null>(null);
  /* Trạng thái «rateLimitUntilMs» được cập nhật qua «setRateLimitUntilMs». K04476 · Nơi đặt lại gồm handleSendOtp. */
  const [rateLimitUntilMs, setRateLimitUntilMs] = useState<number | null>(null);

  /* Trạng thái «challenge» được cập nhật qua «setChallenge». K04477 · Nơi đặt lại gồm handleSendOtp, handleResendOtp. */
  const [challenge, setChallenge] = useState<PhoneChallenge | null>(null);
  /* Trạng thái «otpCode» được cập nhật qua «setOtpCode». K04478 · Nơi đặt lại gồm handleChangePhone, handleSendOtp, handleResendOtp. */
  const [otpCode, setOtpCode] = useState('');
  /* Trạng thái «otpFocused» được cập nhật qua «setOtpFocused». */
  const [otpFocused, setOtpFocused] = useState(false);
  /* Trạng thái «otpError» được cập nhật qua «setOtpError». K04480 · Nơi đặt lại gồm handleChangePhone, handleSendOtp, handleResendOtp. */
  const [otpError, setOtpError] = useState<string | null>(null);
  /* Trạng thái «otpNotice» được cập nhật qua «setOtpNotice». K04481 · Nơi đặt lại gồm handleChangePhone, handleSendOtp, handleResendOtp. */
  const [otpNotice, setOtpNotice] = useState<string | null>(null);
  /* Trạng thái «verifiedOnServer» được cập nhật qua «setVerifiedOnServer». K04482 · Nơi đặt lại gồm handleChangePhone, handleSendOtp, handleResendOtp. */
  const [verifiedOnServer, setVerifiedOnServer] = useState(false);
  /* Trạng thái «completedSuccess» được cập nhật qua «setCompletedSuccess». K04483 · Nơi đặt lại gồm handleVerifyAndSave. */
  const [completedSuccess, setCompletedSuccess] = useState(false);

  /* Trạng thái «sending» được cập nhật qua «setSending». K04484 · Ban đầu false. true là đang gửi, false là không có lượt gửi đang chạy. Nơi đặt lại gồm handleSendOtp. */
  const [sending, setSending] = useState(false);
  /* Trạng thái «resending» được cập nhật qua «setResending». K04485 · Nơi đặt lại gồm handleResendOtp. */
  const [resending, setResending] = useState(false);
  /* Trạng thái «verifying» được cập nhật qua «setVerifying». K04486 · Nơi đặt lại gồm handleVerifyAndSave. */
  const [verifying, setVerifying] = useState(false);
  /* Trạng thái «nowMs» được cập nhật qua «setNowMs» trong «PhoneVerificationSheetContent». K04487 · Nơi đặt lại gồm handleSendOtp, handleResendOtp. */
  const [nowMs, setNowMs] = useState(() => Date.now());
  /* Trạng thái «keyboardHeight» được cập nhật qua «setKeyboardHeight» trong «PhoneVerificationSheetContent». */
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  /* Giữ «lockRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lockRef = useRef(false);
  /* Giữ «mountedRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const mountedRef = useRef(true);
  /* Giữ «phoneInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const phoneInputRef = useRef<TextInputInstance | null>(null);
  /* Giữ «otpInputRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const otpInputRef = useRef<TextInputInstance | null>(null);
  /* Giữ «successTimerRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const successTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Reanimated shared values (sheet entrance, error shake, success pop)
  const sheetTranslateY = useSharedValue(reducedMotion ? 0 : 40);
  const backdropOpacity = useSharedValue(reducedMotion ? 1 : 0);
  const errorShakeX = useSharedValue(0);
  const successScale = useSharedValue(reducedMotion ? 1 : 0.7);
  /* Trạng thái «shakeTick» được cập nhật qua «setShakeTick». K04498 · Nơi đặt lại gồm triggerErrorShake. */
  const [shakeTick, setShakeTick] = useState(0);

  /* Hiệu ứng liên quan đến «backdropOpacity.set», «sheetTranslateY.set», «withTiming» khi phụ thuộc thay đổi, gồm «backdropOpacity», «reducedMotion», «sheetTranslateY». Hàm trả về phụ trách dọn dẹp. K04499 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    mountedRef.current = true;
    if (reducedMotion) {
      backdropOpacity.set(1);
      sheetTranslateY.set(0);
    } else {
      backdropOpacity.set(withTiming(1, MotionTokens.timing.fade));
      sheetTranslateY.set(withSpring(0, MotionTokens.spring.sheet));
    }
    return () => {
      mountedRef.current = false;
      if (successTimerRef.current) clearTimeout(successTimerRef.current);
    };
  }, [backdropOpacity, reducedMotion, sheetTranslateY]);

  /* Hiệu ứng liên quan đến «errorShakeX.set», «withSequence», «withTiming» khi phụ thuộc thay đổi, gồm «shakeTick», «reducedMotion», «errorShakeX». */
  useEffect(() => {
    if (shakeTick === 0 || reducedMotion) return;
    errorShakeX.set(
      withSequence(
        withTiming(-7, { duration: 45 }),
        withTiming(7, { duration: 45 }),
        withTiming(-5, { duration: 45 }),
        withTiming(5, { duration: 45 }),
        withTiming(0, { duration: 45 })
      )
    );
  }, [shakeTick, reducedMotion, errorShakeX]);

  /* Hiệu ứng liên quan đến «successScale.set», «withSpring» khi phụ thuộc thay đổi, gồm «completedSuccess», «reducedMotion», «successScale». */
  useEffect(() => {
    if (!completedSuccess) return;
    successScale.set(reducedMotion ? 1 : withSpring(1, MotionTokens.spring.checkPop));
  }, [completedSuccess, reducedMotion, successScale]);

  // Track real keyboard height accurately on both iOS and Android
  /* Hiệu ứng liên quan đến «Keyboard.addListener», «setKeyboardHeight», «showSub.remove» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    const showEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSub = Keyboard.addListener(showEvent, event => {
      const height = event.endCoordinates?.height ?? 0;
      setKeyboardHeight(height > 0 ? height : 0);
    });
    const hideSub = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  // 1-second ticker strictly when a countdown or expiry is active
  /* Hiệu ứng liên quan đến «subscribeUiClock», «setNowMs», «Date.now» khi phụ thuộc thay đổi, gồm «challenge», «rateLimitUntilMs». Hàm trả về phụ trách dọn dẹp. */
  useEffect(() => {
    if (!challenge && !rateLimitUntilMs) return;
    const interval = subscribeUiClock(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => stopUiClock(interval);
  }, [challenge, rateLimitUntilMs]);

  // Focus OTP input gently when entering OTP_VERIFICATION
  /* Hiệu ứng liên quan đến «setTimeout», «clearTimeout» khi phụ thuộc thay đổi, gồm «step», «completedSuccess», «reducedMotion». Hàm trả về phụ trách dọn dẹp. K04504 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    if (step !== 'OTP_VERIFICATION' || completedSuccess) return;
    const focusTimer = setTimeout(() => {
      otpInputRef.current?.focus();
    }, reducedMotion ? 40 : 180);
    return () => clearTimeout(focusTimer);
  }, [step, completedSuccess, reducedMotion]);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!reducedMotion».
   * Điểm gọi chính gồm «triggerHaptic».
   * Các lời gọi cập nhật gồm «setShakeTick».
   * Điểm gọi trong mã gồm «handleSendOtp», «handleResendOtp», «handleVerifyAndSave».
   * H04562 được tham chiếu từ handleSendOtp, handleResendOtp.
   */
  const triggerErrorShake = () => {
    void triggerHaptic('medium');
    if (!reducedMotion) setShakeTick(prev => prev + 1);
  };

  const backdropAnimStyle = useAnimatedStyle(() => ({
    opacity: backdropOpacity.value,
  }));

  const sheetAnimStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: sheetTranslateY.value }],
  }));

  const otpShakeStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: errorShakeX.value }],
  }));

  const successIconStyle = useAnimatedStyle(() => ({
    transform: [{ scale: successScale.value }],
  }));

  const isBusy = sending || resending || verifying || completedSuccess;
  const normalizedPhone = normalizeVietnamPhone(phoneInput);
  const phoneIsValid = isValidVietnamMobile(phoneInput);
  const rateLimitSecondsLeft = rateLimitUntilMs
    ? Math.max(0, Math.ceil((rateLimitUntilMs - nowMs) / 1000))
    : 0;
  const isRateLimited = rateLimitSecondsLeft > 0;

  const inlinePhoneValidation =
    phoneError ||
    (phoneTouched && phoneInput.trim().length > 0 && !phoneIsValid
      ? 'Số điện thoại Việt Nam gồm 10 chữ số, bắt đầu bằng 03, 05, 07, 08 hoặc 09.'
      : null);

  const timings = computeOtpTimings(challenge, nowMs);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isBusy».
   * Điểm gọi chính gồm «Keyboard.dismiss», «onClose».
   * Điểm gọi trong mã gồm «handleRequestClose».
   * H04563 nhận thao tác từ E05160.
   */
  const handleSafeClose = () => {
    if (isBusy) return;
    Keyboard.dismiss();
    onClose();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isBusy», «keyboardHeight > 0».
   * Điểm gọi chính gồm «Keyboard.dismiss», «onClose».
   * H04564 nhận thao tác từ E05159.
   */
  const handleBackdropPress = () => {
    if (isBusy) return;
    // Do not accidentally close sheet while user has keyboard open typing phone or OTP
    if (keyboardHeight > 0) {
      Keyboard.dismiss();
      return;
    }
    onClose();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isBusy», «step === 'OTP_VERIFICATION' && !verifiedOnServer».
   * Điểm gọi chính gồm «handleChangePhone», «handleSafeClose».
   * H04565 nhận thao tác từ E05158.
   */
  const handleRequestClose = () => {
    if (isBusy) return;
    if (step === 'OTP_VERIFICATION' && !verifiedOnServer) {
      handleChangePhone();
      return;
    }
    handleSafeClose();
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «isBusy».
   * Các lời gọi cập nhật gồm «setStep», «setOtpCode», «setOtpError», «setOtpNotice», «setVerifiedOnServer», «setPhoneError».
   * Điểm gọi trong mã gồm «handleRequestClose».
   * H04566 nhận thao tác từ E05166.
   */
  const handleChangePhone = () => {
    if (isBusy) return;
    setStep('PHONE_ENTRY');
    setOtpCode('');
    setOtpError(null);
    setOtpNotice(null);
    setVerifiedOnServer(false);
    setPhoneError(null);
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || isBusy || isRateLimited», «!phoneIsValid», «!mountedRef.current».
   * Điểm gọi chính gồm «triggerErrorShake», «sendPhoneOtp», «normalizeVietnamPhone», «Date.now», «triggerHaptic», «extractRateLimitSeconds».
   * Các lời gọi cập nhật gồm «setPhoneTouched», «setPhoneError», «setSending», «setChallenge», «setPhoneInput», «setOtpCode».
   * Xử lý lỗi qua «cause».
   * H04567 nhận thao tác từ E05163, E05165.
   */
  const handleSendOtp = async () => {
    if (lockRef.current || isBusy || isRateLimited) return;
    setPhoneTouched(true);

    if (!phoneIsValid) {
      setPhoneError('Nhập số điện thoại di động Việt Nam hợp lệ (ví dụ: 0912345678).');
      triggerErrorShake();
      return;
    }

    lockRef.current = true;
    setSending(true);
    setPhoneError(null);

    try {
      const nextChallenge = await sendPhoneOtp(normalizedPhone);
      if (!mountedRef.current) return;
      setChallenge(nextChallenge);
      setPhoneInput(normalizeVietnamPhone(nextChallenge.phoneNumber) || normalizedPhone);
      setOtpCode('');
      setOtpError(null);
      setOtpNotice(null);
      setVerifiedOnServer(false);
      setRateLimitUntilMs(null);
      setNowMs(Date.now());
      setStep('OTP_VERIFICATION');
      void triggerHaptic('light');
    } catch (cause) {
      if (!mountedRef.current) return;
      const message =
        cause instanceof Error ? cause.message : 'Chưa thể gửi mã xác minh. Vui lòng thử lại.';
      setPhoneError(message);
      const waitSec = extractRateLimitSeconds(message);
      if (waitSec) {
        setRateLimitUntilMs(Date.now() + waitSec * 1000);
        setNowMs(Date.now());
      }
      triggerErrorShake();
    } finally {
      lockRef.current = false;
      if (mountedRef.current) setSending(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || isBusy || !challenge || !timings.canResend», «!mountedRef.current», «cause instanceof Error».
   * Điểm gọi chính gồm «sendPhoneOtp», «Date.now», «triggerHaptic», «otpInputRef.current.focus», «extractRateLimitSeconds», «toISOString».
   * Các lời gọi cập nhật gồm «setResending», «setOtpError», «setOtpNotice», «setChallenge», «setOtpCode», «setVerifiedOnServer».
   * Xử lý lỗi qua «cause».
   * H04568 nhận thao tác từ E05171.
   */
  const handleResendOtp = async () => {
    if (lockRef.current || isBusy || !challenge || !timings.canResend) return;

    lockRef.current = true;
    setResending(true);
    setOtpError(null);
    setOtpNotice(null);

    try {
      const nextChallenge = await sendPhoneOtp(challenge.phoneNumber);
      if (!mountedRef.current) return;
      setChallenge(nextChallenge);
      setOtpCode('');
      setVerifiedOnServer(false);
      setNowMs(Date.now());
      setOtpNotice('Đã gửi lại mã xác minh mới.');
      void triggerHaptic('light');
      otpInputRef.current?.focus();
    } catch (cause) {
      if (!mountedRef.current) return;
      const message =
        cause instanceof Error ? cause.message : 'Chưa thể gửi lại mã. Vui lòng thử lại.';
      setOtpError(message);
      const waitSec = extractRateLimitSeconds(message);
      if (waitSec && challenge) {
        setChallenge({
          ...challenge,
          resendAt: new Date(Date.now() + waitSec * 1000).toISOString(),
        });
        setNowMs(Date.now());
      }
      triggerErrorShake();
    } finally {
      lockRef.current = false;
      if (mountedRef.current) setResending(false);
    }
  };

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «lockRef.current || isBusy || !challenge», «!verifiedOnServer», «otpCode.length !== OTP_LENGTH».
   * Điểm gọi chính gồm «triggerErrorShake», «Keyboard.dismiss», «verifyPhoneOtp», «tokenStore.get», «confirmPhoneVerification», «retry».
   * Các lời gọi cập nhật gồm «setOtpError», «setVerifying», «setOtpNotice», «setVerifiedOnServer», «setCompletedSuccess», «setTimeout».
   * Xử lý lỗi qua «Error», «cause».
   * H04569 nhận thao tác từ E05172.
   */
  const handleVerifyAndSave = async () => {
    if (lockRef.current || isBusy || !challenge) return;

    if (!verifiedOnServer) {
      if (otpCode.length !== OTP_LENGTH) {
        setOtpError('Vui lòng nhập đủ 6 chữ số xác minh.');
        triggerErrorShake();
        return;
      }
      if (timings.isExpired) {
        setOtpError('Mã xác minh đã hết hạn. Vui lòng nhấn "Gửi lại mã".');
        triggerErrorShake();
        return;
      }
    }

    lockRef.current = true;
    setVerifying(true);
    setOtpError(null);
    setOtpNotice(null);
    Keyboard.dismiss();

    try {
      if (!verifiedOnServer) {
        await verifyPhoneOtp(challenge.phoneNumber, otpCode);
        if (!mountedRef.current) return;
        setVerifiedOnServer(true);
      }

      const token = await tokenStore.get();
      if (!token) {
        throw new Error('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.');
      }

      await confirmPhoneVerification(challenge.phoneNumber, token);
      await retry();
      if (!mountedRef.current) return;

      setCompletedSuccess(true);
      void triggerHaptic('success');

      const verifiedPhone = challenge.phoneNumber;
      successTimerRef.current = setTimeout(() => {
        if (mountedRef.current) {
          onVerified(verifiedPhone);
        }
      }, reducedMotion ? 120 : 520);
    } catch (cause) {
      if (!mountedRef.current) return;
      const message =
        cause instanceof Error ? cause.message : 'Chưa thể xác minh số điện thoại. Vui lòng thử lại.';
      if (message.includes('xác minh OTP') || message.includes('hết hạn')) {
        setVerifiedOnServer(false);
      }
      setOtpError(message);
      triggerErrorShake();
    } finally {
      lockRef.current = false;
      if (mountedRef.current) setVerifying(false);
    }
  };

  // Compute safe adaptive sheet height bounded above keyboard + top safe area
  const bottomInset = keyboardHeight > 0 ? keyboardHeight + 6 : Math.max(insets.bottom, 16);
  const sheetMaxHeight = Math.max(260, windowHeight - bottomInset - insets.top - 16);

  const canSubmitPhone = phoneIsValid && !isBusy && !isRateLimited;
  const canSubmitOtp =
    !isBusy &&
    (verifiedOnServer || (otpCode.length === OTP_LENGTH && !timings.isExpired));

  const primaryOtpCtaLabel = verifying
    ? 'Đang xác minh…'
    : verifiedOnServer
      ? 'Lưu số điện thoại'
      : confirmLabel;

  return (
    <Modal
      transparent
      visible
      statusBarTranslucent
      animationType="none"
      /* xét isBusy. E05158 → H04565. */ onRequestClose={handleRequestClose}
    >
      <View style={s.modalRoot}>
        {/* Backdrop blocks all touches to underlying registration wizard */}
        <Animated.View style={[s.backdrop, backdropAnimStyle]}>
          <Pressable
            style={StyleSheet.absoluteFill}
            accessibilityLabel="Đóng hộp thoại xác minh"
            /* xét isBusy. E05159 → H04564. */ onPress={handleBackdropPress}
          />
        </Animated.View>

        {/* Bottom-docked adaptive sheet */}
        <View
          style={[s.sheetDock, { paddingBottom: bottomInset }]}
          pointerEvents="box-none"
        >
          <Animated.View
            accessibilityViewIsModal
            style={[s.sheet, { maxHeight: sheetMaxHeight }, sheetAnimStyle]}
          >
            <View style={s.handle} />

            {/* Compact Header */}
            <View style={s.header}>
              <View style={s.headerLeft}>
                <View style={s.headerIconBadge}>
                  <Feather
                    name={
                      completedSuccess
                        ? 'check'
                        : step === 'PHONE_ENTRY'
                          ? 'smartphone'
                          : 'shield'
                    }
                    size={16}
                    color={c.primary}
                  />
                </View>
                <Text accessibilityRole="header" style={s.headerTitle} numberOfLines={1}>
                  {completedSuccess
                    ? 'Xác minh hoàn tất'
                    : step === 'PHONE_ENTRY'
                      ? 'Xác minh số điện thoại'
                      : 'Nhập mã xác minh'}
                </Text>
              </View>

              <AnimatedPressable
                accessibilityRole="button"
                accessibilityLabel="Đóng"
                disabled={isBusy}
                hitSlop={6}
                style={[s.closeBtn, isBusy && { opacity: 0.45 }]}
                /* khóa khi isBusy · xét isBusy. E05160 → H04563. */ onPress={handleSafeClose}
              >
                <Feather name="x" size={19} color={c.forestInk} />
              </AnimatedPressable>
            </View>

            <ScrollView
              bounces={false}
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={s.scrollContent}
            >
              {completedSuccess ? (
                <View style={s.successState}>
                  <Animated.View style={[s.successCircle, successIconStyle]}>
                    <Feather name="check" size={26} color="#FFFFFF" />
                  </Animated.View>
                  <Text style={s.successTitle}>Đã xác minh số điện thoại</Text>
                  <Text style={s.successSub}>
                    {challenge ? maskVietnamPhone(challenge.phoneNumber) : ''} đã được lưu vào tài
                    khoản của bạn.
                  </Text>
                </View>
              ) : step === 'PHONE_ENTRY' ? (
                <Animated.View
                  key="step-phone"
                  entering={reducedMotion ? undefined : FadeIn.duration(180)}
                  exiting={reducedMotion ? undefined : FadeOut.duration(110)}
                  style={s.stepContainer}
                >
                  <Text style={s.subtitle}>
                    Nhập số điện thoại để nhận mã xác minh tài khoản.
                  </Text>

                  <View style={s.fieldBlock}>
                    <Text style={s.fieldLabel}>Số điện thoại di động</Text>

                    <Animated.View style={otpShakeStyle}>
                      <View
                        style={[
                          s.phoneInputBox,
                          Boolean(inlinePhoneValidation) && s.inputBoxError,
                        ]}
                      >
                        <View style={s.countryTag}>
                          <Text style={s.countryTagText}>VN +84</Text>
                        </View>
                        <View style={s.phoneDivider} />
                        <TextInput
                          ref={phoneInputRef}
                          style={s.phoneInput}
                          value={phoneInput}
                          /* «Nhập số điện thoại» · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · cập nhật qua setPhoneInput, setPhoneError. E05161. */ onChangeText={value => {
                            setPhoneInput(value.replace(/[^\d+\s.-]/g, '').slice(0, 16));
                            setPhoneError(null);
                          }}
                          /* «Nhập số điện thoại» · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · cập nhật qua setPhoneTouched. E05162. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setPhoneTouched(true)}
                          placeholder="Nhập số điện thoại"
                          placeholderTextColor={c.textMuted}
                          keyboardType="phone-pad"
                          autoComplete="tel"
                          textContentType="telephoneNumber"
                          returnKeyType="done"
                          editable={!isBusy}
                          /* «Nhập số điện thoại» · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · xét lockRef.current || isBusy || isRateLimited · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setPhoneTouched, setPhoneError, setSending. E05163 → H04567. Đích có thể có A00260. */ onSubmitEditing={() => {
                            if (canSubmitPhone) void handleSendOtp();
                          }}
                          accessibilityLabel="Số điện thoại di động"
                        />
                        {phoneInput.length > 0 && !isBusy ? (
                          <Pressable
                            accessibilityLabel="Xóa số điện thoại"
                            hitSlop={8}
                            style={s.clearInputBtn}
                            /* hiển thị phụ thuộc nhánh của phoneInput.length > 0 && !isBusy · cập nhật qua setPhoneInput, setPhoneError. E05164. */ onPress={() => {
                              setPhoneInput('');
                              setPhoneError(null);
                              phoneInputRef.current?.focus();
                            }}
                          >
                            <Feather name="x-circle" size={16} color={c.textMuted} />
                          </Pressable>
                        ) : null}
                      </View>
                    </Animated.View>

                    {inlinePhoneValidation ? (
                      <View style={s.errorRow} accessibilityRole="alert">
                        <Feather name="alert-circle" size={14} color={c.error} />
                        <Text style={s.errorText}>{inlinePhoneValidation}</Text>
                      </View>
                    ) : null}

                    {isRateLimited ? (
                      <Text style={s.rateLimitText}>
                        Có thể gửi lại mã sau {formatCountdownMMSS(rateLimitSecondsLeft)}.
                      </Text>
                    ) : null}
                  </View>

                  <AnimatedPressable
                    scaleTo={0.985}
                    accessibilityRole="button"
                    accessibilityLabel={sending ? 'Đang gửi mã' : 'Gửi mã xác minh'}
                    accessibilityState={{ disabled: !canSubmitPhone, busy: sending }}
                    disabled={!canSubmitPhone}
                    style={[s.primaryBtn, !canSubmitPhone && s.primaryBtnDisabled]}
                    /* khóa khi !canSubmitPhone · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · xét lockRef.current || isBusy || isRateLimited · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setPhoneTouched, setPhoneError, setSending. E05165 → H04567. Đích có thể có A00260. */ onPress={() => {
                      void handleSendOtp();
                    }}
                  >
                    {sending ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : null}
                    <Text style={s.primaryBtnText}>
                      {sending
                        ? 'Đang gửi mã…'
                        : isRateLimited
                          ? `Thử lại sau ${formatCountdownMMSS(rateLimitSecondsLeft)}`
                          : 'Gửi mã xác minh'}
                    </Text>
                  </AnimatedPressable>
                </Animated.View>
              ) : (
                <Animated.View
                  key="step-otp"
                  entering={reducedMotion ? undefined : FadeIn.duration(180)}
                  exiting={reducedMotion ? undefined : FadeOut.duration(110)}
                  style={s.stepContainer}
                >
                  <Text style={s.subtitle}>
                    Nhập mã 6 chữ số được gửi đến số điện thoại của bạn.
                  </Text>

                  {/* Masked Phone Identity + Change Number */}
                  <View style={s.phonePillRow}>
                    <View style={s.phonePillLeft}>
                      <Feather name="phone" size={14} color={c.primary} />
                      <Text style={s.phonePillText}>
                        {challenge ? maskVietnamPhone(challenge.phoneNumber) : ''}
                      </Text>
                    </View>
                    <AnimatedPressable
                      scaleTo={0.97}
                      accessibilityRole="button"
                      accessibilityLabel="Đổi số điện thoại"
                      disabled={isBusy}
                      hitSlop={6}
                      style={[s.changePhoneBtn, isBusy && { opacity: 0.45 }]}
                      /* khóa khi isBusy · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · xét isBusy · cập nhật qua setStep, setOtpCode, setOtpError. E05166 → H04566. */ onPress={handleChangePhone}
                    >
                      <Text style={s.changePhoneText}>Đổi số</Text>
                    </AnimatedPressable>
                  </View>

                  {/* Unified Single TextInput + 6 Visual OTP Boxes */}
                  <Animated.View style={[s.otpGroup, otpShakeStyle]}>
                    <Pressable
                      accessible={false}
                      style={s.otpBoxesRow}
                      /* hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY'. E05167. */ onPress={() => otpInputRef.current?.focus()}
                    >
                      {OTP_INDICES.map(index => {
                        const char = otpCode[index] || '';
                        const isActiveSlot =
                          otpFocused &&
                          !verifiedOnServer &&
                          (index === otpCode.length ||
                            (otpCode.length === OTP_LENGTH && index === OTP_LENGTH - 1));
                        const hasError = Boolean(otpError);

                        return (
                          <View
                            key={index}
                            style={[
                              s.otpCell,
                              Boolean(char) && s.otpCellFilled,
                              isActiveSlot && s.otpCellActive,
                              hasError && s.otpCellError,
                            ]}
                          >
                            {char ? <Text style={s.otpCellText}>{char}</Text> : null}
                            {isActiveSlot && !char ? <View style={s.otpCaret} /> : null}
                          </View>
                        );
                      })}

                      {/* Single underlying TextInput handling typing, backspace, paste & OS OTP autofill */}
                      <TextInput
                        ref={otpInputRef}
                        style={s.hiddenOtpInput}
                        value={otpCode}
                        /* hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · cập nhật qua setOtpCode, setOtpError. E05168 → H05431. */ onChangeText={raw => {
                          const sanitized = sanitizeOtpInput(raw, OTP_LENGTH);
                          setOtpCode(sanitized);
                          setOtpError(null);
                        }}
                        /* hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · cập nhật qua setOtpFocused. E05169. Setter cục bộ, xem effect khi giá trị đổi. */ onFocus={() => setOtpFocused(true)}
                        /* hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · cập nhật qua setOtpFocused. E05170. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setOtpFocused(false)}
                        keyboardType="number-pad"
                        textContentType="oneTimeCode"
                        autoComplete={Platform.OS === 'android' ? 'sms-otp' : 'one-time-code'}
                        maxLength={OTP_LENGTH}
                        caretHidden
                        editable={!isBusy && !verifiedOnServer}
                        accessibilityLabel="Nhập mã xác minh 6 chữ số"
                      />
                    </Pressable>

                    {otpError ? (
                      <View style={s.errorRow} accessibilityRole="alert">
                        <Feather name="alert-circle" size={14} color={c.error} />
                        <Text style={s.errorText}>{otpError}</Text>
                      </View>
                    ) : timings.isExpired && !verifiedOnServer ? (
                      <View style={s.errorRow} accessibilityRole="alert">
                        <Feather name="clock" size={14} color={c.error} />
                        <Text style={s.errorText}>
                          Mã xác minh đã hết hạn. Vui lòng chọn Gửi lại mã.
                        </Text>
                      </View>
                    ) : otpNotice ? (
                      <View style={s.noticeRow} accessibilityRole="status">
                        <Feather name="check-circle" size={14} color={c.primary} />
                        <Text style={s.noticeText}>{otpNotice}</Text>
                      </View>
                    ) : verifiedOnServer ? (
                      <View style={s.noticeRow} accessibilityRole="status">
                        <Feather name="check-circle" size={14} color={c.primary} />
                        <Text style={s.noticeText}>
                          Mã OTP đã hợp lệ. Nhấn nút bên dưới để hoàn tất lưu số điện thoại.
                        </Text>
                      </View>
                    ) : null}
                  </Animated.View>

                  {/* Resend Countdown / Action Row (Strictly driven by backend timestamps) */}
                  {!verifiedOnServer ? (
                    <View style={s.resendRow}>
                      <Text style={s.resendPrompt}>Chưa nhận được mã?</Text>
                      {resending ? (
                        <View style={s.resendingRow}>
                          <ActivityIndicator size="small" color={c.primary} />
                          <Text style={s.resendWaitText}>Đang gửi lại…</Text>
                        </View>
                      ) : timings.canResend ? (
                        <AnimatedPressable
                          scaleTo={0.97}
                          accessibilityRole="button"
                          accessibilityLabel="Gửi lại mã xác minh"
                          disabled={isBusy}
                          hitSlop={8}
                          style={s.resendBtn}
                          /* khóa khi isBusy · hiển thị phụ thuộc nhánh của timings.canResend · xét lockRef.current || isBusy || !challenge || !timings.canResend · có thể gọi POST /api/auth/profile/phone/send-otp · cập nhật qua setResending, setOtpError, setOtpNotice. E05171 → H04568. Đích có thể có A00260. */ onPress={() => {
                            void handleResendOtp();
                          }}
                        >
                          <Text style={s.resendActionText}>Gửi lại mã</Text>
                        </AnimatedPressable>
                      ) : (
                        <Text style={s.resendWaitText}>
                          Gửi lại sau {timings.resendCountdownLabel}
                        </Text>
                      )}
                    </View>
                  ) : null}

                  {/* Primary Verify & Save CTA */}
                  <AnimatedPressable
                    scaleTo={0.985}
                    accessibilityRole="button"
                    accessibilityLabel={primaryOtpCtaLabel}
                    accessibilityState={{ disabled: !canSubmitOtp, busy: verifying }}
                    disabled={!canSubmitOtp}
                    style={[s.primaryBtn, !canSubmitOtp && s.primaryBtnDisabled]}
                    /* khóa khi !canSubmitOtp · hiển thị phụ thuộc nhánh của step === 'PHONE_ENTRY' · xét lockRef.current || isBusy || !challenge · có thể gọi POST /api/auth/profile/phone/verify-otp · cập nhật qua setOtpError, setVerifying, setOtpNotice. E05172 → H04569. Đích có thể có A00261. */ onPress={() => {
                      void handleVerifyAndSave();
                    }}
                  >
                    {verifying ? <ActivityIndicator size="small" color="#FFFFFF" /> : null}
                    <Text style={s.primaryBtnText}>{primaryOtpCtaLabel}</Text>
                  </AnimatedPressable>
                </Animated.View>
              )}
            </ScrollView>
          </Animated.View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  modalRoot: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(20, 45, 41, 0.48)',
  },
  sheetDock: {
    width: '100%',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: c.surface,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 14,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.14,
    shadowRadius: 14,
    elevation: 10,
  },
  handle: {
    width: 38,
    height: 4,
    borderRadius: 2,
    backgroundColor: c.border,
    alignSelf: 'center',
    marginBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 8,
  },
  headerLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  headerIconBadge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 18,
    lineHeight: 24,
    fontWeight: '700',
    color: c.forestInk,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 4,
  },
  stepContainer: {
    gap: 14,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: c.textSecondary,
  },
  fieldBlock: {
    gap: 7,
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.forestInk,
  },
  phoneInputBox: {
    height: 50,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: c.border,
    backgroundColor: c.background,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 10,
  },
  inputBoxError: {
    borderColor: c.error,
    backgroundColor: '#FFF8F8',
  },
  countryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: c.softMint,
  },
  countryTagText: {
    fontSize: 12.5,
    fontWeight: '700',
    color: c.primary,
  },
  phoneDivider: {
    width: 1,
    height: 22,
    backgroundColor: c.border,
  },
  phoneInput: {
    flex: 1,
    height: '100%',
    fontSize: 16,
    fontWeight: '600',
    color: c.forestInk,
    letterSpacing: 0.4,
  },
  clearInputBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 2,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: c.error,
    fontWeight: '500',
  },
  noticeRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    marginTop: 2,
  },
  noticeText: {
    flex: 1,
    fontSize: 13,
    lineHeight: 18,
    color: c.primary,
    fontWeight: '500',
  },
  rateLimitText: {
    fontSize: 12.5,
    color: c.textSecondary,
  },
  phonePillRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: c.background,
    borderWidth: 1,
    borderColor: c.border,
  },
  phonePillLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  phonePillText: {
    fontSize: 14.5,
    fontWeight: '700',
    color: c.forestInk,
    letterSpacing: 0.3,
  },
  changePhoneBtn: {
    minHeight: 34,
    paddingHorizontal: 10,
    borderRadius: authRadius.round,
    backgroundColor: c.softMint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  changePhoneText: {
    fontSize: 13,
    fontWeight: '700',
    color: c.primary,
  },
  otpGroup: {
    gap: 8,
  },
  otpBoxesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    position: 'relative',
  },
  otpCell: {
    flex: 1,
    height: 52,
    borderRadius: 13,
    borderWidth: 1.5,
    borderColor: c.border,
    backgroundColor: c.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpCellFilled: {
    borderColor: c.forestInk,
    backgroundColor: c.surface,
  },
  otpCellActive: {
    borderColor: c.primary,
    borderWidth: 2,
    backgroundColor: '#F1FAF8',
  },
  otpCellError: {
    borderColor: c.error,
    backgroundColor: '#FFF8F8',
  },
  otpCellText: {
    fontSize: 21,
    fontWeight: '700',
    color: c.forestInk,
  },
  otpCaret: {
    width: 2,
    height: 22,
    borderRadius: 1,
    backgroundColor: c.primary,
  },
  hiddenOtpInput: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    opacity: 0.015,
    fontSize: 20,
    color: 'transparent',
    zIndex: 2,
  },
  resendRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 36,
    gap: 8,
  },
  resendPrompt: {
    fontSize: 13.5,
    color: c.textSecondary,
  },
  resendingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  resendWaitText: {
    fontSize: 13.5,
    fontWeight: '600',
    color: c.textSecondary,
    fontVariant: ['tabular-nums'],
  },
  resendBtn: {
    minHeight: 36,
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  resendActionText: {
    fontSize: 14,
    fontWeight: '700',
    color: c.primary,
  },
  primaryBtn: {
    height: 50,
    borderRadius: 14,
    backgroundColor: c.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 2,
  },
  primaryBtnDisabled: {
    opacity: 0.48,
  },
  primaryBtnText: {
    fontSize: 15.5,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  successState: {
    alignItems: 'center',
    paddingVertical: 16,
    gap: 10,
  },
  successCircle: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: c.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 17,
    fontWeight: '700',
    color: c.forestInk,
  },
  successSub: {
    fontSize: 13.5,
    lineHeight: 20,
    color: c.textSecondary,
    textAlign: 'center',
  },
});
