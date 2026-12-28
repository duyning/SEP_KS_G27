/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý Google.
 * Phụ thuộc nội bộ gồm «auth.ts».
 * Được tham chiếu từ «google-sign-in-button.tsx», «google-sign-in-button.web.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «GoogleSignInButtonProps».
 * google-sign-in.types.ts · F01011 · docs/modules/M06.md.
 */
import type { GoogleBrowserAttempt } from '@/services/auth';

/* Khai báo cấu trúc dữ liệu dùng cho Google. */
export interface GoogleSignInButtonProps {
  disabled: boolean;
  onCredential(idToken: string): Promise<void>;
  onBrowserCode(attempt: GoogleBrowserAttempt, code: string): Promise<void>;
  onError(message: string): void;
  onBusyChange(busy: boolean): void;
}
