/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «password-input.tsx».
 * Điểm đọc đầu tiên gồm «Props», «AuthField».
 * auth-field.tsx · F01003 · docs/modules/M06.md.
 */
import { Feather } from '@expo/vector-icons';
import { ComponentProps, forwardRef } from 'react';
import { TextInputInstance, TextInputProps } from 'react-native';
import { AuthInput } from './auth-input';
import { PasswordInput } from './password-input';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
type Props = TextInputProps & {
  label: string;
  icon: ComponentProps<typeof Feather>['name'];
  error?: string;
  password?: boolean;
  hint?: string;
};

export const AuthField = forwardRef<TextInputInstance, Props>(/* Các điều kiện ảnh hưởng đến kết quả gồm «password». Nhận «{ password, ...props }», «ref» từ bên gọi. Trả về cây giao diện cho React render. */ function AuthField(
  { password, ...props },
  ref
) {
  if (password) {
    return <PasswordInput ref={ref} {...props} />;
  }
  return <AuthInput ref={ref} {...props} />;
});
