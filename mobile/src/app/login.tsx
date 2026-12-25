/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «login».
 * Phụ thuộc nội bộ gồm «login-view.tsx».
 * Điểm đọc đầu tiên gồm «LoginScreen».
 * login.tsx · F00987 · docs/modules/M04.md. Mở qua /login. Kiểm tra layout và phiên theo màn hình.
 */
import { LoginView } from '@/components/auth/login-view';

/* Trả về cây giao diện cho React render. */
export default function LoginScreen() {
  return <LoginView />;
}
