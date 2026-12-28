/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «login-view.tsx», «register-view.tsx».
 * Điểm đọc đầu tiên gồm «AuthScreenProps», «AuthScreen».
 * auth-screen.tsx · F01008 · docs/modules/M06.md.
 */
import { LoginView } from './login-view';
import { RegisterView } from './register-view';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
interface AuthScreenProps {
  mode: 'login' | 'register';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «mode === 'register'».
 * Nhận «{ mode }: AuthScreenProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function AuthScreen({ mode }: AuthScreenProps) {
  if (mode === 'register') {
    return <RegisterView />;
  }
  return <LoginView />;
}
