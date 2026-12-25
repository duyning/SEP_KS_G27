/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp trạng thái và thao tác dùng chung cho tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «auth.ts».
 * Được tham chiếu từ «account.tsx», «community.tsx», «services.tsx», «_layout.tsx», «edit.tsx», «security.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AuthContextValue», «AuthProvider», «useAuth».
 * auth-context.tsx · F01122 · docs/modules/M06.md.
 */
import { createContext, useContext, useEffect, useState, useSyncExternalStore, type PropsWithChildren } from 'react';
import { AuthSession, type AuthSnapshot, type GoogleBrowserAttempt, type LoginValues, type VerifiedRegisterValues, type ProfileValues, type PasswordValues } from '../services/auth';

export type { AuthUser } from '../services/auth';
/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
export interface AuthContextValue extends Omit<AuthSnapshot, 'sessionError'> {
  sessionError: string | null;
  retry(): Promise<void>;
  signIn(values: LoginValues): Promise<void>;
  signInWithGoogle(idToken: string): Promise<void>;
  signInWithGoogleCode(attempt: GoogleBrowserAttempt, code: string): Promise<void>;
  signUp(values: VerifiedRegisterValues): Promise<void>;
  signOut(): Promise<void>;
  updateProfile(values: ProfileValues): Promise<void>;
  sendPhoneOtp(phone: string): Promise<import('../services/auth').PhoneChallenge>;
  verifyPhoneOtp(phone: string,code: string): Promise<void>;
  changePassword(values: PasswordValues): Promise<void>;
}
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

/*
 * Điểm gọi chính gồm «useState», «useSyncExternalStore», «session.start».
 * Nhận «{ children }: PropsWithChildren» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [session]».
 * Trả về cây giao diện cho React render.
 */
export function AuthProvider({ children }: PropsWithChildren) {
  const [session] = useState(() => new AuthSession());
  const snapshot = useSyncExternalStore(session.subscribe, session.getSnapshot, session.getSnapshot);
  /* Hiệu ứng liên quan đến «session.start» khi phụ thuộc thay đổi, gồm «session». */
  useEffect(() => {
    session.start();
    return session.stop;
  }, [session]);
  return (
    <AuthContext.Provider value={{ ...snapshot, sessionError: snapshot.sessionError?.message ?? null, retry: session.retry, signIn: session.signIn, signInWithGoogle: session.signInWithGoogle, signInWithGoogleCode: session.signInWithGoogleCode, signUp: session.signUp, signOut: session.signOut, updateProfile: session.updateProfile, sendPhoneOtp: session.sendPhoneOtp, verifyPhoneOtp: session.verifyPhoneOtp, changePassword: session.changePassword }}>
      {children}
    </AuthContext.Provider>
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!context».
 * Điểm gọi chính gồm «useContext».
 * Xử lý lỗi qua «Error».
 * H04973 được tham chiếu từ ProfileScreen, CommunityFeedScreen.
 */
export function useAuth(): AuthContextValue {
  /* Nhận «context» · ngữ cảnh từ «AuthContext». */
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth phải được sử dụng bên trong AuthProvider.');
  return context;
}
