/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác điện thoại · xác minh cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «phone-verification-sheet.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PhoneVerificationStep», «OtpChallengeTiming», «ComputedOtpTimings», «normalizeVietnamPhone», «isValidVietnamMobile», «formatVietnamPhoneDisplay», «maskVietnamPhone».
 */
/* Khai báo cấu trúc dữ liệu dùng cho điện thoại · xác minh. phone-verification.ts · F01172 · docs/modules/M04.md. */
export type PhoneVerificationStep = 'PHONE_ENTRY' | 'OTP_VERIFICATION';

/* Khai báo cấu trúc dữ liệu dùng cho OTP. */
export interface OtpChallengeTiming {
  phoneNumber: string;
  resendAt: string;
  expiresAt: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho OTP. */
export interface ComputedOtpTimings {
  resendSecondsLeft: number;
  expiresSecondsLeft: number;
  canResend: boolean;
  isExpired: boolean;
  resendCountdownLabel: string;
}

const VN_MOBILE_PATTERN = /^0[35789]\d{8}$/;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!input», «cleaned.startsWith('+84')».
 * Nhận «input?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «replace», «input.trim», «cleaned.startsWith», «cleaned.slice».
 * Điểm gọi trong mã gồm «isValidVietnamMobile», «formatVietnamPhoneDisplay», «maskVietnamPhone».
 */
/**
 * Normalize Vietnamese mobile phone numbers to 10-digit 0xxxxxxxxx format,
 * matching backend PhoneVerificationService.normalize.
 */
export function normalizeVietnamPhone(input?: string | null): string {
  if (!input) return '';
  const cleaned = input.trim().replace(/[\s.-]/g, '');
  if (cleaned.startsWith('+84')) {
    return `0${cleaned.slice(3)}`;
  }
  return cleaned;
}

/*
 * Điểm gọi chính gồm «normalizeVietnamPhone», «VN_MOBILE_PATTERN.test».
 * Nhận «input?: string | null» từ bên gọi.
 */
/**
 * Validate Vietnamese mobile number according to backend rules: ^(0|\+84)[35789]\d{8}$
 */
export function isValidVietnamMobile(input?: string | null): boolean {
  const normalized = normalizeVietnamPhone(input);
  return VN_MOBILE_PATTERN.test(normalized);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «normalized.length !== 10».
 * Nhận «input?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «normalizeVietnamPhone», «input.trim», «normalized.slice».
 */
/**
 * Format phone nicely for input display (e.g. 0912 345 678) without altering value semantics.
 */
export function formatVietnamPhoneDisplay(input?: string | null): string {
  const normalized = normalizeVietnamPhone(input);
  if (normalized.length !== 10) return input?.trim() || '';
  return `${normalized.slice(0, 4)} ${normalized.slice(4, 7)} ${normalized.slice(7)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «normalized.length === 10», «normalized.length >= 6».
 * Nhận «input?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «normalizeVietnamPhone», «normalized.slice».
 */
/**
 * Mask middle digits for OTP header display (e.g. 0912 *** 678).
 */
export function maskVietnamPhone(input?: string | null): string {
  const normalized = normalizeVietnamPhone(input);
  if (normalized.length === 10) {
    return `${normalized.slice(0, 4)} *** ${normalized.slice(7)}`;
  }
  if (normalized.length >= 6) {
    return `${normalized.slice(0, 3)} *** ${normalized.slice(-3)}`;
  }
  return normalized || '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!raw».
 * Nhận «raw: string», «maxLength = 6» từ bên gọi.
 * Điểm gọi chính gồm «raw.replace», «digits.slice».
 */
/**
 * Keep strictly numeric characters as a string so leading zeros are never lost.
 * Supports pasting formatted codes (e.g. "048 291") or SMS snippets.
 */
export function sanitizeOtpInput(raw: string, maxLength = 6): string {
  if (!raw) return '';
  const digits = raw.replace(/\D/g, '');
  return digits.slice(0, maxLength);
}

/*
 * Điểm gọi chính gồm «padStart», «String».
 * Nhận «totalSeconds: number» từ bên gọi.
 * Điểm gọi trong mã gồm «computeOtpTimings».
 */
/**
 * Format seconds into MM:SS (e.g. 00:45, 01:00).
 */
export function formatCountdownMMSS(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = Math.floor(safe / 60);
  const seconds = safe % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!challenge», «Number.isFinite(resendAtMs)», «Number.isFinite(expiresAtMs)».
 * Nhận «challenge: OtpChallengeTiming | null», «nowMs: number = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «Date.parse», «formatCountdownMMSS».
 */
/**
 * Derive resend wait & OTP expiry strictly from backend timestamps (never hardcoded).
 */
export function computeOtpTimings(
  challenge: OtpChallengeTiming | null,
  nowMs: number = Date.now()
): ComputedOtpTimings {
  if (!challenge) {
    return {
      resendSecondsLeft: 0,
      expiresSecondsLeft: 0,
      canResend: false,
      isExpired: false,
      resendCountdownLabel: '00:00',
    };
  }
  const resendAtMs = Date.parse(challenge.resendAt);
  const expiresAtMs = Date.parse(challenge.expiresAt);

  const resendSecondsLeft = Number.isFinite(resendAtMs)
    ? Math.max(0, Math.ceil((resendAtMs - nowMs) / 1000))
    : 0;
  const expiresSecondsLeft = Number.isFinite(expiresAtMs)
    ? Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000))
    : 0;

  return {
    resendSecondsLeft,
    expiresSecondsLeft,
    canResend: resendSecondsLeft <= 0,
    isExpired: Number.isFinite(expiresAtMs) && expiresAtMs <= nowMs,
    resendCountdownLabel: formatCountdownMMSS(resendSecondsLeft),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!message», «!match», «Number.isFinite(seconds) && seconds > 0».
 * Nhận «message?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «message.match», «Number».
 */
/**
 * Extract wait seconds from a backend 429 rate-limit message if provided.
 */
export function extractRateLimitSeconds(message?: string | null): number | null {
  if (!message) return null;
  const match = message.match(/(\d+)\s*giây/i);
  if (!match) return null;
  const seconds = Number(match[1]);
  return Number.isFinite(seconds) && seconds > 0 ? seconds : null;
}
