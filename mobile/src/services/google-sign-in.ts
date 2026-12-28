/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp các thao tác Google cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.ts».
 * Được tham chiếu từ «google-sign-in-button.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «googleSignInAvailability», «isGoogleClientId», «startGoogleBrowser», «requestGoogleIdToken».
 * google-sign-in.ts · F01152 · docs/modules/M04.md.
 */
import Constants, { ExecutionEnvironment } from 'expo-constants';
import { Platform } from 'react-native';
import { openURL } from 'expo-linking';
import { AuthError, authApi, googleBrowserOrigin, type GoogleBrowserAttempt } from './auth';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Constants.executionEnvironment === ExecutionEnvironment.StoreClient», «googleBrowserOrigin()», «!webClientId || !isGoogleClientId(webClientId)».
 * Điểm gọi chính gồm «googleBrowserOrigin», «process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID.trim», «isGoogleClientId», «process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.trim».
 * Điểm gọi trong mã gồm «requestGoogleIdToken».
 * H05211 được tham chiếu từ GoogleSignInButton, requestGoogleIdToken.
 */
export function googleSignInAvailability(): { available: boolean; mode?: 'browser' | 'native'; reason?: string } {
  if (Constants.executionEnvironment === ExecutionEnvironment.StoreClient) {
    return googleBrowserOrigin()
      ? { available: true, mode: 'browser' }
      : { available: false, reason: 'Đăng nhập Google trên Expo Go cần địa chỉ HTTPS đã đăng ký của NestHub.' };
  }
  const webClientId = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID?.trim();
  if (!webClientId || !isGoogleClientId(webClientId)) {
    return { available: false, reason: 'Bản ứng dụng cần Web Client ID hợp lệ để đăng nhập Google.' };
  }
  if (Platform.OS === 'ios') {
    const iosClientId = process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim();
    if (!iosClientId || !isGoogleClientId(iosClientId) || !Constants.expoConfig?.ios?.bundleIdentifier) {
      return { available: false, reason: 'Cần iOS OAuth Client ID và Bundle ID tương ứng để bật đăng nhập Google.' };
    }
  }
  if (Platform.OS === 'android' && !Constants.expoConfig?.android?.package) {
    return { available: false, reason: 'Cần khai báo Android package và đăng ký SHA-1 trong Google Cloud trước khi tạo development build.' };
  }
  return { available: true, mode: 'native' };
}

/*
 * Điểm gọi chính gồm «test».
 * Nhận «value: string» từ bên gọi.
 * Điểm gọi trong mã gồm «googleSignInAvailability».
 * H05212 được tham chiếu từ googleSignInAvailability.
 */
function isGoogleClientId(value: string): boolean {
  return /^[\w-]+\.apps\.googleusercontent\.com$/.test(value);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!origin», «signal.aborted».
 * Nhận «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «googleBrowserOrigin», «authApi.startGoogleBrowser», «openURL».
 * Xử lý lỗi qua «AuthError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05213 được tham chiếu từ press.
 */
export async function startGoogleBrowser(signal: AbortSignal): Promise<GoogleBrowserAttempt> {
  const origin = googleBrowserOrigin();
  if (!origin) throw new AuthError('Chưa cấu hình địa chỉ HTTPS đăng nhập Google.', 'config');
  const attempt = await authApi.startGoogleBrowser(signal);
  if (signal.aborted) throw new AuthError('Đã hủy đăng nhập Google.', 'cancelled');
  // Only the public attempt ID goes to the browser. The redemption proof stays in the app.
  await openURL(`${origin}/api/auth/google/mobile/browser#${attempt.id}`);
  return attempt;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «availability.mode !== 'native'», «Platform.OS === 'android'», «!sdk.isSuccessResponse(response)».
 * Điểm gọi chính gồm «googleSignInAvailability», «sdk.GoogleSignin.configure», «trim», «process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID.trim», «sdk.GoogleSignin.hasPlayServices», «sdk.GoogleSignin.signIn».
 * Xử lý lỗi qua «AuthError», «catch», «error».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05214 được tham chiếu từ press.
 */
export async function requestGoogleIdToken(): Promise<string | null> {
  const availability = googleSignInAvailability();
  if (availability.mode !== 'native') {
    throw new AuthError(availability.reason ?? 'Hãy đăng nhập Google bằng trình duyệt trên Expo Go.', 'config');
  }
  // Import only after the Expo Go guard: loading the native SDK eagerly would
  // otherwise crash Expo Go, including ordinary email/password login.
  let sdk: typeof import('@react-native-google-signin/google-signin');
  try { sdk = await import('@react-native-google-signin/google-signin'); }
  catch { throw new AuthError('Bản ứng dụng chưa có Google Sign-In. Vui lòng tạo lại development build.', 'config'); }
  try {
    sdk.GoogleSignin.configure({
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID!.trim(),
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?.trim() || undefined,
      offlineAccess: false,
    });
    if (Platform.OS === 'android') await sdk.GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
    const response = await sdk.GoogleSignin.signIn();
    if (!sdk.isSuccessResponse(response)) return null;
    const token = response.data.idToken;
    if (!token) throw new AuthError('Google chưa trả về ID token. Kiểm tra Web Client ID của máy chủ.', 'config');
    return token;
  } catch (error) {
    if (error instanceof AuthError) throw error;
    if (sdk.isErrorWithCode(error)) {
      if (error.code === sdk.statusCodes.SIGN_IN_CANCELLED) return null;
      if (error.code === sdk.statusCodes.IN_PROGRESS) throw new AuthError('Đăng nhập Google đang được xử lý.', 'busy');
      if (error.code === sdk.statusCodes.PLAY_SERVICES_NOT_AVAILABLE) throw new AuthError('Thiết bị cần Google Play Services để đăng nhập Google.', 'config');
      if (error.code === 'DEVELOPER_ERROR' || error.code === '10') throw new AuthError('Cấu hình Google Android chưa khớp package, SHA-1 hoặc Web Client ID.', 'config');
    }
    throw new AuthError('Không thể đăng nhập Google. Vui lòng kiểm tra kết nối và cấu hình ứng dụng.', 'network');
  } finally {
    // Persist only the NestHub session. Do not silently reuse a cached Google
    // account after the user signs out of NestHub.
    await sdk.GoogleSignin.signOut().catch(() => undefined);
  }
}
