/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp các thao tác tài khoản và xác thực cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «account.tsx», «community.tsx», «_layout.tsx», «edit.tsx», «become-host.tsx», «[billId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AuthUser», «LoginValues», «RegisterValues», «VerifiedRegisterValues», «AuthField», «AuthFieldErrors», «AuthError».
 * auth.ts · F01139 · docs/modules/M06.md.
 */
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực · tài khoản. */
export interface AuthUser {
  userId: number;
  fullName: string;
  email: string;
  role: 'USER' | 'ROOM_HOST' | 'STAFF' | 'ADMIN';
  status: 'ACTIVE' | 'INACTIVE';
  phoneNumber?: string;
  googleAccount?: boolean;
  passwordChangeRequired?: boolean;
  phoneVerifiedAt?: string;
  organization?: string;
  preferredArea?: string;
  avatar?: string;
}
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
export interface LoginValues { email: string; password: string }
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
export interface RegisterValues extends LoginValues {
  fullName: string;
  confirmPassword: string;
}
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
export interface VerifiedRegisterValues extends RegisterValues { verificationToken: string }
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
export type AuthField = 'email' | 'password' | 'fullName' | 'phoneNumber' | 'confirmPassword' | 'organization' | 'preferredArea' | 'avatar' | 'oldPassword' | 'newPassword' | 'confirmNewPassword';
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
export type AuthFieldErrors = Partial<Record<AuthField, string>>;
/* Tổ chức phương thức và trạng thái cho tài khoản và xác thực. */
export class AuthError extends Error {
  /*
   * Xử lý «constructor» trong phạm vi tài khoản và xác thực.
   * Nhận «message: string», «giá trị theo khai báo», «public readonly status = 0», «public readonly fields: AuthFieldErrors = {}» từ bên gọi.
   */
  constructor(
    message: string,
    public readonly code: 'config' | 'network' | 'timeout' | 'cancelled' | 'response' | 'api' | 'validation' | 'storage' | 'busy',
    public readonly status = 0,
    public readonly fields: AuthFieldErrors = {},
  ) { super(message); this.name = 'AuthError'; }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!identifier», «!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^(?:0|\+84)[35789]\d{8}$/.test(identifier)», «!values.password.trim()».
 * Nhận «values: LoginValues» từ bên gọi.
 * Điểm gọi chính gồm «values.email.trim», «test», «values.password.trim».
 * Điểm gọi trong mã gồm «validateRegister», «login».
 * H05054 được tham chiếu từ handleSubmit, validateRegister.
 */
export function validateLogin(values: LoginValues): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const identifier = values.email.trim();
  if (!identifier) errors.email = 'Nhập email hoặc số điện thoại';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier) && !/^(?:0|\+84)[35789]\d{8}$/.test(identifier)) {
    errors.email = 'Email hoặc số điện thoại không hợp lệ';
  }
  if (!values.password.trim()) errors.password = 'Mật khẩu không được để trống';
  else if (values.password.length < 6) errors.password = 'Mật khẩu phải có ít nhất 6 ký tự';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!values.email.trim()», «!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())», «!values.fullName.trim()».
 * Nhận «values: RegisterValues» từ bên gọi.
 * Điểm gọi chính gồm «validateLogin», «values.email.trim», «test», «values.fullName.trim».
 * Điểm gọi trong mã gồm «register».
 * H05055 được tham chiếu từ handleSubmit, register.
 */
export function validateRegister(values: RegisterValues): AuthFieldErrors {
  const errors = validateLogin(values);
  if (!values.email.trim()) errors.email = 'Email không được để trống';
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Email không hợp lệ';
  if (!values.fullName.trim()) errors.fullName = 'Họ và tên không được để trống';
  if (!values.confirmPassword) errors.confirmPassword = 'Vui lòng xác nhận mật khẩu';
  else if (values.confirmPassword !== values.password) errors.confirmPassword = 'Mật khẩu xác nhận không khớp';
  return errors;
}

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
export interface ProfileValues { fullName: string; phoneNumber?: string; organization?: string; preferredArea?: string; avatar?: string }
/* Khai báo cấu trúc dữ liệu dùng cho mật khẩu. */
export interface PasswordValues { oldPassword: string; newPassword: string; confirmNewPassword: string }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!values.fullName.trim()», «values.fullName.trim().length > 100», «values.phoneNumber && !/^(?:0|\+84)[35789]\d{8}$/.test(values.phoneNumber.trim())».
 * Nhận «values: ProfileValues» từ bên gọi.
 * Điểm gọi chính gồm «values.fullName.trim», «test», «values.phoneNumber.trim», «values.organization.trim», «values.preferredArea.trim».
 * Điểm gọi trong mã gồm «updateProfile».
 * H05056 được tham chiếu từ save, updateProfile.
 */
export function validateProfile(values: ProfileValues): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  if (!values.fullName.trim()) errors.fullName = 'Họ và tên không được để trống';
  else if (values.fullName.trim().length > 100) errors.fullName = 'Họ và tên tối đa 100 ký tự';
  if (values.phoneNumber && !/^(?:0|\+84)[35789]\d{8}$/.test(values.phoneNumber.trim())) errors.phoneNumber = 'Số điện thoại Việt Nam không hợp lệ';
  if ((values.organization?.trim().length || 0) > 255) errors.organization = 'Tối đa 255 ký tự';
  if ((values.preferredArea?.trim().length || 0) > 255) errors.preferredArea = 'Tối đa 255 ký tự';
  if (values.avatar && (!/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(values.avatar) || values.avatar.length > 3495300)) errors.avatar = 'Chọn ảnh JPG, PNG hoặc WebP tối đa 2,5 MB';
  return errors;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!values.oldPassword.trim()», «!values.newPassword.trim() || values.newPassword.length < 6», «values.newPassword === values.oldPassword».
 * Nhận «values: PasswordValues», «initialChange = false» từ bên gọi.
 * Điểm gọi chính gồm «values.oldPassword.trim», «values.newPassword.trim», «test».
 * Điểm gọi trong mã gồm «changePassword».
 * H05057 được tham chiếu từ save, changePassword.
 */
export function validatePasswordChange(values: PasswordValues, initialChange = false): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  if (!values.oldPassword.trim()) errors.oldPassword = 'Nhập mật khẩu hiện tại';
  if (!values.newPassword.trim() || values.newPassword.length < 6) errors.newPassword = 'Mật khẩu mới phải có ít nhất 6 ký tự';
  else if (values.newPassword === values.oldPassword) errors.newPassword = 'Mật khẩu mới phải khác mật khẩu hiện tại';
  else if (initialChange && !/^(?=.*\p{Lu})(?=.*\p{Ll})(?=.*\p{Nd}).{8,}$/su.test(values.newPassword)) {
    errors.newPassword = 'Dùng ít nhất 8 ký tự, gồm chữ hoa, chữ thường và chữ số';
  }
  if (values.newPassword !== values.confirmNewPassword) errors.confirmNewPassword = 'Mật khẩu xác nhận không khớp';
  return errors;
}

const TOKEN_KEY = 'hlrcs.mobile.access-token';
let webToken: string | null = null;
/* Khai báo cấu trúc dữ liệu dùng cho token. */
export interface TokenStore {
  get(): Promise<string | null>;
  set(token: string): Promise<void>;
  clear(): Promise<void>;
}
// Web sessions deliberately expire when the JS runtime closes. Never use browser storage.
export const tokenStore: TokenStore = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS === 'web'».
   * Điểm gọi chính gồm «SecureStore.getItemAsync».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05058 được tham chiếu từ syncOnboarding, logout.
   */
  async get() { return Platform.OS === 'web' ? webToken : SecureStore.getItemAsync(TOKEN_KEY); },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS === 'web'».
   * Nhận «token» từ bên gọi.
   * Điểm gọi chính gồm «SecureStore.setItemAsync».
   */
  async set(token) {
    if (Platform.OS === 'web') webToken = token;
    else await SecureStore.setItemAsync(TOKEN_KEY, token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY });
  },
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS === 'web'».
   * Điểm gọi chính gồm «SecureStore.deleteItemAsync».
   */
  async clear() {
    if (Platform.OS === 'web') webToken = null;
    else await SecureStore.deleteItemAsync(TOKEN_KEY);
  },
};

/*
 * Tạo hoặc ghi nhận «record» trong phạm vi tài khoản và xác thực.
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi trong mã gồm «parseUser», «request», «parseSession».
 * H05061 được tham chiếu từ parseUser, request.
 */
function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}
/*
 * Xử lý «invalidResponse» trong phạm vi tài khoản và xác thực.
 * Điểm gọi trong mã gồm «parseUser», «request», «parseSession».
 * H05062 được tham chiếu từ parseUser, request.
 */
function invalidResponse(): AuthError { return new AuthError('Phản hồi từ máy chủ không hợp lệ. Vui lòng thử lại.', 'response'); }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «typeof value.phoneNumber === 'string'», «typeof value.googleAccount === 'boolean'».
 * Nhận «value: unknown» từ bên gọi.
 * Điểm gọi chính gồm «record», «value.fullName.trim», «value.email.trim», «includes», «some», «invalidResponse».
 * Xử lý lỗi qua «invalidResponse».
 * Điểm gọi trong mã gồm «parseSession», «updateProfile», «me».
 * H05063 được tham chiếu từ parseSession, updateProfile.
 */
function parseUser(value: unknown): AuthUser {
  if (!record(value) || !Number.isSafeInteger(value.userId) || (value.userId as number) <= 0 ||
      typeof value.fullName !== 'string' || !value.fullName.trim() ||
      typeof value.email !== 'string' || !value.email.trim() ||
      (value.passwordChangeRequired != null && typeof value.passwordChangeRequired !== 'boolean') ||
      !['USER', 'ROOM_HOST', 'STAFF', 'ADMIN'].includes(value.role as string) ||
      !['ACTIVE', 'INACTIVE'].includes(value.status as string) ||
      ['phoneNumber', 'organization', 'preferredArea', 'avatar'].some(key => value[key] != null && typeof value[key] !== 'string')) throw invalidResponse();
  // Pick public profile fields explicitly; access tokens never enter user state.
  return {
    userId: value.userId as number, fullName: value.fullName, email: value.email,
    role: value.role as AuthUser['role'], status: value.status as AuthUser['status'],
    ...(typeof value.phoneNumber === 'string' ? { phoneNumber: value.phoneNumber } : {}),
    ...(typeof value.googleAccount === 'boolean' ? { googleAccount: value.googleAccount } : {}),
    ...(typeof value.passwordChangeRequired === 'boolean' ? { passwordChangeRequired: value.passwordChangeRequired } : {}),
    ...(typeof value.phoneVerifiedAt === 'string' ? { phoneVerifiedAt: value.phoneVerifiedAt } : {}),
    ...(typeof value.organization === 'string' ? { organization: value.organization } : {}),
    ...(typeof value.preferredArea === 'string' ? { preferredArea: value.preferredArea } : {}),
    ...(typeof value.avatar === 'string' ? { avatar: value.avatar } : {}),
  };
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «biểu thức tại chỗ».
 * Điểm gọi chính gồm «process.env.EXPO_PUBLIC_API_URL.trim», «includes», «value.replace».
 * Xử lý lỗi qua «AuthError», «Error», «catch».
 * Điểm gọi trong mã gồm «request».
 * H05064 được tham chiếu từ request.
 */
function apiBase(): string {
  const value = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (!value) throw new AuthError('Chưa cấu hình EXPO_PUBLIC_API_URL. Vui lòng liên hệ người quản trị ứng dụng.', 'config');
  try {
    const url = new URL(value);
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) throw new Error();
  } catch { throw new AuthError('EXPO_PUBLIC_API_URL không hợp lệ. Cần địa chỉ máy chủ HTTP hoặc HTTPS.', 'config'); }
  return value.replace(/\/+$/, '');
}

const fields: AuthField[] = ['email', 'password', 'fullName', 'phoneNumber', 'confirmPassword', 'organization', 'preferredArea', 'avatar', 'oldPassword', 'newPassword', 'confirmNewPassword'];
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực · phiên. */
export interface AuthSessionResponse { user: AuthUser; accessToken: string }
/* Khai báo cấu trúc dữ liệu dùng cho Google. */
export interface GoogleBrowserAttempt { id: string; proof: string }
/* Khai báo cấu trúc dữ liệu dùng cho điện thoại. */
export interface PhoneChallenge { phoneNumber: string; expiresAt: string; resendAt: string }

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «base && /^https:\/\/[a-z0-9.-]+(?::[0-9]{1,5})?$/i.test(base)».
 * Điểm gọi chính gồm «replace», «process.env.EXPO_PUBLIC_GOOGLE_BROWSER_ORIGIN.trim», «process.env.EXPO_PUBLIC_API_URL.trim», «test».
 * Điểm gọi trong mã gồm «googleBrowserBase».
 * H05065 được tham chiếu từ googleBrowserBase, googleSignInAvailability.
 */
export function googleBrowserOrigin(): string | null {
  const base = (process.env.EXPO_PUBLIC_GOOGLE_BROWSER_ORIGIN?.trim() ||
    process.env.EXPO_PUBLIC_API_URL?.trim())?.replace(/\/$/, '');
  // The browser exchange must use an explicit HTTPS origin with no path or credentials.
  return base && /^https:\/\/[a-z0-9.-]+(?::[0-9]{1,5})?$/i.test(base) ? base : null;
}

const googleAttemptToken = /^[A-Za-z0-9_-]{43}$/;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!base».
 * Điểm gọi chính gồm «googleBrowserOrigin».
 * Xử lý lỗi qua «AuthError».
 * Điểm gọi trong mã gồm «startGoogleBrowser», «redeemGoogleBrowser».
 * H05066 được tham chiếu từ startGoogleBrowser, redeemGoogleBrowser.
 */
function googleBrowserBase(): string {
  const base = googleBrowserOrigin();
  if (!base) throw new AuthError('Đăng nhập Google trên Expo Go cần địa chỉ HTTPS của NestHub.', 'config');
  return base;
}

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
export interface AuthApi {
  sendPhoneOtp(phone: string, token: string, signal?: AbortSignal): Promise<PhoneChallenge>;
  verifyPhoneOtp(phone: string, code: string, token: string, signal?: AbortSignal): Promise<void>;
  login(values: LoginValues, signal?: AbortSignal): Promise<AuthSessionResponse>;
  googleLogin(idToken: string, signal?: AbortSignal): Promise<AuthSessionResponse>;
  startGoogleBrowser(signal?: AbortSignal): Promise<GoogleBrowserAttempt>;
  redeemGoogleBrowser(attempt: GoogleBrowserAttempt, code: string, signal?: AbortSignal): Promise<AuthSessionResponse>;
  sendRegistrationOtp(email: string, signal?: AbortSignal): Promise<void>;
  verifyRegistrationOtp(email: string, code: string, signal?: AbortSignal): Promise<string>;
  register(values: VerifiedRegisterValues, signal?: AbortSignal): Promise<AuthSessionResponse>;
  me(token: string, signal?: AbortSignal): Promise<AuthUser>;
  updateProfile(values: ProfileValues, token: string, signal?: AbortSignal): Promise<AuthUser>;
  changePassword(values: PasswordValues, token: string, signal?: AbortSignal): Promise<void>;
  logout(token: string, signal?: AbortSignal): Promise<void>;
}

/*
 * Dùng bộ gửi được truyền vào. Tách lỗi phản hồi, hết thời gian, hủy và mất kết nối để màn hình biết khi nào cần báo lỗi hoặc dừng chờ.
 * Nhận «fetcher: typeof fetch = (...args) => fetch(...args)», «timeoutMs = 15000» từ bên gọi.
 */
export function createAuthApi(fetcher: typeof fetch = (...args) => fetch(...args), timeoutMs = 15000): AuthApi {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal?.aborted», «controller.signal.aborted», «origin».
   * Nhận «path: string», «method: string», «body?: unknown», «token?: string», «signal?: AbortSignal», «origin?: string» từ bên gọi.
   * Điểm gọi chính gồm «apiBase», «abort», «signal.addEventListener», «controller.abort», «fetcher», «catch».
   * Các lời gọi cập nhật gồm «setTimeout».
   * Xử lý lỗi qua «AuthError», «Error», «invalidResponse».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * Điểm gọi trong mã gồm «sendPhoneOtp», «verifyPhoneOtp», «updateProfile».
   * H05068 được tham chiếu từ sendPhoneOtp, verifyPhoneOtp.
   */
  async function request(path: string, method: string, body?: unknown, token?: string, signal?: AbortSignal, origin?: string): Promise<unknown> {
    const base = origin ?? apiBase();
    const controller = new AbortController();
    let timedOut = false;
    /*
     * Điểm gọi chính gồm «controller.abort».
     * Điểm gọi trong mã gồm «request».
     * H05069 được tham chiếu từ request.
     */
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    signal?.addEventListener('abort', abort, { once: true });
    const timer = setTimeout(() => { timedOut = true; controller.abort(); }, timeoutMs);
    try {
      if (controller.signal.aborted) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
      const response = await fetcher(`${base}/api/auth${path}`, {
        method, signal: controller.signal, credentials: 'omit',
        ...(origin ? { redirect: 'error' as const } : {}),
        headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        ...(body ? { body: JSON.stringify(body) } : {}),
      });
      const result: unknown = await response.json().catch(() => null);
      if (controller.signal.aborted) throw new Error();
      if (!response.ok || (record(result) && result.success === false)) {
        const fieldErrors: AuthFieldErrors = {};
        if (record(result) && record(result.data)) {
          for (const key of fields) {
            const message = result.data[key];
            if (typeof message === 'string') fieldErrors[key] = message;
          }
        }
        const fallback = response.status === 401 ? 'Email hoặc mật khẩu không đúng, hoặc phiên đăng nhập đã hết hạn.' :
          response.status === 403 ? 'Bạn không có quyền thực hiện thao tác này.' : 'Không thể xử lý yêu cầu. Vui lòng thử lại.';
        throw new AuthError(record(result) && typeof result.message === 'string' && result.message.trim() ? result.message : fallback, 'api', response.status, fieldErrors);
      }
      if (!record(result) || result.success !== true || !Object.prototype.hasOwnProperty.call(result, 'data')) throw invalidResponse();
      return result.data;
    } catch (error) {
      if (timedOut) throw new AuthError('Máy chủ phản hồi quá lâu. Vui lòng thử lại.', 'timeout');
      if (signal?.aborted) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
      if (error instanceof AuthError) throw error;
      throw new AuthError('Không thể kết nối máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.', 'network');
    } finally {
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
    }
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
   * Nhận «data: unknown» từ bên gọi.
   * Điểm gọi chính gồm «parseUser», «record», «data.accessToken.trim», «test», «invalidResponse».
   * Xử lý lỗi qua «invalidResponse».
   * Điểm gọi trong mã gồm «googleLogin», «redeemGoogleBrowser», «login».
   * H05070 được tham chiếu từ googleLogin, redeemGoogleBrowser.
   */
  function parseSession(data: unknown): AuthSessionResponse {
    const user = parseUser(data);
    if (!record(data) || typeof data.accessToken !== 'string' || !data.accessToken.trim() || /\s/.test(data.accessToken)) throw invalidResponse();
    return { user, accessToken: data.accessToken };
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «Object.keys(errors).length».
   * Nhận «errors: AuthFieldErrors» từ bên gọi.
   * Xử lý lỗi qua «AuthError».
   * Điểm gọi trong mã gồm «updateProfile», «changePassword», «login».
   * H05071 được tham chiếu từ updateProfile, changePassword.
   */
  function validate(errors: AuthFieldErrors) {
    if (Object.keys(errors).length) throw new AuthError('Vui lòng kiểm tra thông tin đã nhập.', 'validation', 0, errors);
  }
  return {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Nhận «phone» · điện thoại, «token», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/profile/phone/send-otp → PhoneVerificationController.send».
     * Điểm gọi chính gồm «request», «record», «Date.parse», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async sendPhoneOtp(phone, token, signal) {
      const data=await request('/profile/phone/send-otp','POST',{phoneNumber:phone},token,signal);
      if(!record(data)||typeof data.phoneNumber!=='string'||typeof data.expiresAt!=='string'||typeof data.resendAt!=='string'||!Number.isFinite(Date.parse(data.expiresAt))||!Number.isFinite(Date.parse(data.resendAt)))throw invalidResponse();
      return {phoneNumber:data.phoneNumber,expiresAt:data.expiresAt,resendAt:data.resendAt};
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!record(data)||data.verified!==true».
     * Nhận «phone» · điện thoại, «code» · mã, «token», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/profile/phone/verify-otp → PhoneVerificationController.verify».
     * Điểm gọi chính gồm «request», «record», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     */
    async verifyPhoneOtp(phone, code, token, signal) {
      const data=await request('/profile/phone/verify-otp','POST',{phoneNumber:phone,code},token,signal);
      if(!record(data)||data.verified!==true)throw invalidResponse();
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «values.phoneNumber != null», «values.organization != null», «values.preferredArea != null».
     * Nhận «values», «token», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «PUT /api/auth/profile → AuthController.updateProfile».
     * Điểm gọi chính gồm «validate», «validateProfile», «parseUser», «request», «values.fullName.trim», «values.phoneNumber.trim».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async updateProfile(values, token, signal) {
      validate(validateProfile(values));
      return parseUser(await request('/profile', 'PUT', {
        fullName: values.fullName.trim(),
        ...(values.phoneNumber != null ? { phoneNumber: values.phoneNumber.trim() } : {}),
        ...(values.organization != null ? { organization: values.organization.trim() } : {}),
        ...(values.preferredArea != null ? { preferredArea: values.preferredArea.trim() } : {}),
        ...(values.avatar != null ? { avatar: values.avatar } : {}),
      }, token, signal));
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «data !== null».
     * Nhận «values», «token», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «PUT /api/auth/change-password → AuthController.changePassword».
     * Điểm gọi chính gồm «validate», «validatePasswordChange», «request», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     */
    async changePassword(values, token, signal) {
      validate(validatePasswordChange(values));
      const data = await request('/change-password', 'PUT', { oldPassword: values.oldPassword, newPassword: values.newPassword }, token, signal);
      if (data !== null) throw invalidResponse();
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «typeof idToken !== 'string' || !idToken.trim() || idToken.length > 8192 || /\s/.test(idToken)».
     * Nhận «idToken», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/google → AuthController.googleLogin».
     * Điểm gọi chính gồm «idToken.trim», «test», «parseSession», «request».
     * Xử lý lỗi qua «AuthError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async googleLogin(idToken, signal) {
      if (typeof idToken !== 'string' || !idToken.trim() || idToken.length > 8192 || /\s/.test(idToken)) {
        throw new AuthError('Google không trả về thông tin xác thực hợp lệ. Vui lòng thử lại.', 'validation');
      }
      return parseSession(await request('/google', 'POST', { idToken }, undefined, signal));
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
     * Nhận «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/google/mobile/start → GoogleBrowserSignInController.begin».
     * Điểm gọi chính gồm «request», «googleBrowserBase», «record», «googleAttemptToken.test», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async startGoogleBrowser(signal) {
      const data = await request('/google/mobile/start', 'POST', undefined, undefined, signal, googleBrowserBase());
      if (!record(data) || typeof data.id !== 'string' || typeof data.proof !== 'string' ||
        !googleAttemptToken.test(data.id) || !googleAttemptToken.test(data.proof)) throw invalidResponse();
      return { id: data.id, proof: data.proof };
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!/^[0-9]{8}$/.test(code)».
     * Nhận «attempt», «code» · mã, «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/google/mobile/redeem → GoogleBrowserSignInController.redeem».
     * Điểm gọi chính gồm «test», «parseSession», «request», «googleBrowserBase».
     * Xử lý lỗi qua «AuthError».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async redeemGoogleBrowser(attempt, code, signal) {
      if (!/^[0-9]{8}$/.test(code)) throw new AuthError('Nhập đủ 8 chữ số của mã xác nhận.', 'validation');
      return parseSession(await request('/google/mobile/redeem', 'POST',
        { id: attempt.id, proof: attempt.proof, code }, undefined, signal, googleBrowserBase()));
    },
    /*
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/login → AuthController.login».
     * Nhận «values», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «validate», «validateLogin», «parseSession», «request», «values.email.trim».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async login(values, signal) {
      validate(validateLogin(values));
      return parseSession(await request('/login', 'POST', { email: values.email.trim(), password: values.password }, undefined, signal));
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!record(data) || !Number.isInteger(data.expiresInSeconds)».
     * Nhận «email» · địa chỉ thư điện tử, «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register/otp/send → AuthController.sendRegistrationOtp».
     * Điểm gọi chính gồm «request», «email.trim», «record», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     * H05080 được tham chiếu từ handleSubmit.
     */
    async sendRegistrationOtp(email, signal) {
      const data = await request('/register/otp/send', 'POST', { identifier: email.trim() }, undefined, signal);
      if (!record(data) || !Number.isInteger(data.expiresInSeconds)) throw invalidResponse();
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!record(data) || typeof data.verificationToken !== 'string' || !data.verificationToken.trim()».
     * Nhận «email» · địa chỉ thư điện tử, «code» · mã, «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register/otp/verify → AuthController.verifyRegistrationOtp».
     * Điểm gọi chính gồm «request», «email.trim», «record», «data.verificationToken.trim», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     * H05081 được tham chiếu từ handleSubmit.
     */
    async verifyRegistrationOtp(email, code, signal) {
      const data = await request('/register/otp/verify', 'POST', { identifier: email.trim(), code }, undefined, signal);
      if (!record(data) || typeof data.verificationToken !== 'string' || !data.verificationToken.trim()) throw invalidResponse();
      return data.verificationToken;
    },
    /*
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/register → AuthController.register».
     * Nhận «values», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «validate», «validateRegister», «parseSession», «request», «values.fullName.trim», «values.email.trim».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async register(values, signal) {
      validate(validateRegister(values));
      return parseSession(await request('/register', 'POST', {
        fullName: values.fullName.trim(), email: values.email.trim(), password: values.password,
        verificationToken: values.verificationToken, role: 'USER',
      }, undefined, signal));
    },
    /*
     * Đường dẫn gửi yêu cầu gồm «GET /api/auth/me → AuthController.getCurrentUser».
     * Nhận «token», «signal» · tín hiệu hủy từ bên gọi.
     * Điểm gọi chính gồm «parseUser», «request».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     * H05083 · A00022.
     */
    async me(token, signal) { return parseUser(await request('/me', 'GET', undefined, token, signal)); },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «data !== null».
     * Nhận «token», «signal» · tín hiệu hủy từ bên gọi.
     * Đường dẫn gửi yêu cầu gồm «POST /api/auth/logout → AuthController.logout».
     * Điểm gọi chính gồm «request», «invalidResponse».
     * Xử lý lỗi qua «invalidResponse».
     */
    async logout(token, signal) {
      const data = await request('/logout', 'POST', undefined, token, signal);
      if (data !== null) throw invalidResponse();
    },
  };
}
export const authApi = createAuthApi();

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
export interface AuthSnapshot { user: AuthUser | null; loading: boolean; sessionError: AuthError | null }
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «error instanceof AuthError».
 * Nhận «error: unknown» từ bên gọi.
 * Điểm gọi trong mã gồm «submit».
 * H05085 được tham chiếu từ submit.
 */
function asAuthError(error: unknown): AuthError {
  return error instanceof AuthError ? error : new AuthError('Không thể lưu hoặc đọc phiên đăng nhập an toàn. Vui lòng thử lại.', 'storage');
}

// Independent of React so lifecycle, concurrency and storage failures can be tested directly.
/* Tổ chức phương thức và trạng thái cho tài khoản và xác thực · phiên. */
export class AuthSession {
  private state: AuthSnapshot = { user: null, loading: true, sessionError: null };
  private listeners = new Set<() => void>();
  private generation = 0;
  private active = false;
  private submitting = false;
  private controller?: AbortController;
  private storageQueue: Promise<unknown> = Promise.resolve();
  /*
   * Xử lý «constructor» trong phạm vi tài khoản và xác thực.
   * Nhận «private api: AuthApi = authApi», «private store: TokenStore = tokenStore» từ bên gọi.
   */
  constructor(private api: AuthApi = authApi, private store: TokenStore = tokenStore) {}
  getSnapshot = (): AuthSnapshot => this.state;
  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => { this.listeners.delete(listener); };
  };
  /*
   * Điểm gọi chính gồm «this.listeners.forEach», «listener».
   * Nhận «next: Partial<AuthSnapshot>» từ bên gọi.
   */
  private update(next: Partial<AuthSnapshot>) {
    this.state = { ...this.state, ...next };
    this.listeners.forEach(listener => listener());
  }
  /*
   * Điểm gọi chính gồm «this.storageQueue.then», «next.catch».
   * Nhận «operation: () => Promise<T>» từ bên gọi.
   */
  private storage<T>(operation: () => Promise<T>): Promise<T> {
    const next = this.storageQueue.then(operation);
    this.storageQueue = next.catch(() => undefined);
    return next;
  }
  /* Điểm gọi chính gồm «this.controller.abort». */
  private begin() {
    this.controller?.abort();
    this.controller = new AbortController();
    return { id: ++this.generation, signal: this.controller.signal };
  }
  /*
   * Xử lý «current» trong phạm vi tài khoản và xác thực.
   * Nhận «id: number» từ bên gọi.
   */
  private current(id: number) { return this.active && id === this.generation; }
  start = (): void => { this.active = true; void this.retry(); };
  stop = (): void => { this.active = false; ++this.generation; this.controller?.abort(); };
  retry = async (): Promise<void> => {
    if (!this.active || this.submitting) return;
    const { id, signal } = this.begin();
    this.update({ loading: true, sessionError: null });
    try {
      const token = await this.storage(() => this.store.get());
      if (!this.current(id)) return;
      const user = token ? await this.api.me(token, signal) : null;
      if (this.current(id)) this.update({ user });
    } catch (error) {
      if (!this.current(id)) return;
      const failure = asAuthError(error);
      // Connectivity failures retain the token for an explicit retry, never a cached user.
      if (failure.status === 401 || failure.status === 403) {
        try { await this.storage(() => this.store.clear()); }
        catch (storageError) {
          if (this.current(id)) this.update({ user: null, sessionError: asAuthError(storageError) });
          return;
        }
      }
      if (this.current(id)) this.update({ user: null, sessionError: failure });
    } finally { if (this.current(id)) this.update({ loading: false }); }
  };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «this.submitting», «!this.active», «failure.status === 401 && this.current(id) && this.state.user».
   * Nhận «action: (signal: AbortSignal, id: number) => Promise<void>» từ bên gọi.
   * Điểm gọi chính gồm «this.begin», «this.update», «action», «asAuthError», «this.current», «this.storage».
   * Xử lý lỗi qua «AuthError», «error», «throw».
   */
  private async submit(action: (signal: AbortSignal, id: number) => Promise<void>): Promise<void> {
    if (this.submitting) throw new AuthError('Yêu cầu đang được xử lý. Vui lòng chờ.', 'busy');
    if (!this.active) throw new AuthError('Phiên làm việc đã đóng. Vui lòng thử lại.', 'cancelled');
    this.submitting = true; // Set before the first await, including before React can rerender.
    const { id, signal } = this.begin();
    this.update({ loading: true, sessionError: null });
    try { await action(signal, id); }
    catch (error) {
      const failure = asAuthError(error);
      if (failure.status === 401 && this.current(id) && this.state.user) {
        await this.storage(() => this.store.clear());
        if (this.current(id)) this.update({ user: null });
      }
      if (this.current(id)) this.update({ sessionError: failure });
      throw failure;
    } finally {
      this.submitting = false;
      if (this.current(id)) this.update({ loading: false });
    }
  }
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!this.current(id)», «this.current(id)».
   * Nhận «action: (signal: AbortSignal) => Promise<AuthSessionResponse>» từ bên gọi.
   * Điểm gọi chính gồm «this.submit», «action», «this.current», «this.storage», «this.store.set», «this.store.clear».
   * Xử lý lỗi qua «AuthError», «catch».
   */
  private authenticate(action: (signal: AbortSignal) => Promise<AuthSessionResponse>) {
    return this.submit(async (signal, id) => {
      const session = await action(signal);
      if (!this.current(id)) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
      await this.storage(async () => {
        if (!this.current(id)) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
        try { await this.store.set(session.accessToken); }
        catch {
          // A native write can fail after partially writing; cleanup must also be awaited.
          try { await this.store.clear(); }
          catch { throw new AuthError('Không thể lưu và xóa phiên đăng nhập an toàn. Vui lòng thử lại.', 'storage'); }
          throw new AuthError('Không thể lưu phiên đăng nhập an toàn. Vui lòng thử lại.', 'storage');
        }
        if (!this.current(id)) {
          await this.store.clear();
          throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
        }
      });
      if (this.current(id)) this.update({ user: session.user });
    });
  }
  signIn = (values: LoginValues): Promise<void> => this.authenticate(signal => this.api.login(values, signal));
  signInWithGoogle = (idToken: string): Promise<void> => this.authenticate(signal => this.api.googleLogin(idToken, signal));
  signInWithGoogleCode = (attempt: GoogleBrowserAttempt, code: string): Promise<void> =>
    this.authenticate(signal => this.api.redeemGoogleBrowser(attempt, code, signal));
  signUp = (values: VerifiedRegisterValues): Promise<void> => this.authenticate(signal => this.api.register(values, signal));
  sendPhoneOtp = async (phone: string): Promise<PhoneChallenge> => {
    let result: PhoneChallenge | undefined;
    await this.submit(async (signal,id)=>{
      const token=await this.storage(()=>this.store.get());
      if(!token||!this.state.user)throw new AuthError('Vui lòng đăng nhập để xác minh số điện thoại.','api',401);
      if(!this.current(id))throw new AuthError('Phiên đã thay đổi.','cancelled');
      result=await this.api.sendPhoneOtp(phone,token,signal);
      if(!this.current(id))throw new AuthError('Phiên đã thay đổi.','cancelled');
    });
    if(!result)throw invalidResponse();return result;
  };
  verifyPhoneOtp = (phone: string,code: string): Promise<void> => this.submit(async(signal,id)=>{
    const token=await this.storage(()=>this.store.get());
    if(!token||!this.state.user)throw new AuthError('Vui lòng đăng nhập để xác minh số điện thoại.','api',401);
    if(!this.current(id))throw new AuthError('Phiên đã thay đổi.','cancelled');
    await this.api.verifyPhoneOtp(phone,code,token,signal);
    if(!this.current(id))throw new AuthError('Phiên đã thay đổi.','cancelled');
  });
  updateProfile = (values: ProfileValues): Promise<void> => this.submit(async (signal, id) => {
    const expectedUser = this.state.user?.userId;
    const token = await this.storage(() => this.store.get());
    if (!token || !expectedUser) throw new AuthError('Vui lòng đăng nhập để cập nhật hồ sơ.', 'api', 401);
    if (!this.current(id)) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
    const user = await this.api.updateProfile(values, token, signal);
    if (user.userId !== expectedUser) throw invalidResponse();
    if (this.current(id)) this.update({ user });
  });
  changePassword = (values: PasswordValues): Promise<void> => this.submit(async (signal, id) => {
    const initialChange = this.state.user?.passwordChangeRequired;
    const token = await this.storage(() => this.store.get());
    if (!token || !this.state.user) throw new AuthError('Vui lòng đăng nhập để đổi mật khẩu.', 'api', 401);
    if (!this.current(id)) throw new AuthError('Yêu cầu đã bị hủy.', 'cancelled');
    await this.api.changePassword(values, token, signal);
    if (initialChange && this.current(id)) {
      await this.storage(() => this.store.clear());
      if (this.current(id)) this.update({ user: null });
    }
  });
  signOut = (): Promise<void> => this.submit(async (signal, id) => {
    const token = await this.storage(() => this.store.get());
    let remoteError: unknown;
    if (token) {
      try { await this.api.logout(token, signal); } catch (error) { remoteError = error; }
    }
    await this.storage(() => this.store.clear());
    if (this.current(id)) this.update({ user: null });
    if (remoteError) throw remoteError;
  });
}
