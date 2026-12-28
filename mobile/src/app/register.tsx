/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho «register».
 * Phụ thuộc nội bộ gồm «register-view.tsx».
 * Điểm đọc đầu tiên gồm «RegisterScreen».
 * register.tsx · F00988 · docs/modules/M04.md. Mở qua /register. Kiểm tra layout và phiên theo màn hình.
 */
import { RegisterView } from '@/components/auth/register-view';

/* Trả về cây giao diện cho React render. */
export default function RegisterScreen() {
  return <RegisterView />;
}
