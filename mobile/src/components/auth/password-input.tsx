/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý mật khẩu.
 * Phụ thuộc nội bộ gồm «auth-input.tsx», «tokens.ts».
 * Được tham chiếu từ «auth-field.tsx», «login-view.tsx», «register-view.tsx», «password-form.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PasswordInputProps», «PasswordInput», «toggleVisibility».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * password-input.tsx · F01015 · docs/modules/M06.md.
 */
import { Feather } from '@expo/vector-icons';
import { forwardRef, useState } from 'react';
import { Pressable, StyleSheet, TextInputInstance } from 'react-native';
import { AuthInput, AuthInputProps } from './auth-input';
import { authColors } from './tokens';

/* Khai báo cấu trúc dữ liệu dùng cho mật khẩu. */
export interface PasswordInputProps extends Omit<AuthInputProps, 'icon' | 'rightElement'> {
  icon?: AuthInputProps['icon'];
}

export const PasswordInput = forwardRef<TextInputInstance, PasswordInputProps>(/* Các điều kiện ảnh hưởng đến kết quả gồm «visible». Nhận «{ icon = 'lock', label, editable = true, ...rest }», «ref» từ bên gọi. Điểm gọi chính gồm «useState», «label.toLowerCase». Trả về cây giao diện cho React render. */ function PasswordInput(
  { icon = 'lock', label, editable = true, ...rest },
  ref
) {
  /* Trạng thái «visible» được cập nhật qua «setVisible». K04236 · Ban đầu false. true là cho phép hiện, false là yêu cầu ẩn. Nơi đặt lại gồm toggleVisibility. */
  const [visible, setVisible] = useState(false);

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!editable».
   * Các lời gọi cập nhật gồm «setVisible».
   * H04339 nhận thao tác từ E04618.
   */
  const toggleVisibility = () => {
    if (!editable) return;
    setVisible(prev => !prev);
  };

  const rightToggle = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={visible ? `Ẩn ${label.toLowerCase()}` : `Hiện ${label.toLowerCase()}`}
      accessibilityState={{ disabled: !editable }}
      disabled={!editable}
      /* khóa khi !editable · xét !editable · cập nhật qua setVisible. E04618 → H04339. */ onPress={toggleVisibility}
      hitSlop={6}
      style={({ pressed }) => [
        styles.eyeButton,
        pressed && styles.eyeButtonPressed,
        !editable && styles.eyeButtonDisabled,
      ]}
    >
      <Feather
        name={visible ? 'eye-off' : 'eye'}
        size={19}
        color={visible ? authColors.primary : authColors.textSecondary}
      />
    </Pressable>
  );

  return (
    <AuthInput
      ref={ref}
      icon={icon}
      label={label}
      editable={editable}
      secureTextEntry={!visible}
      rightElement={rightToggle}
      {...rest}
    />
  );
});

const styles = StyleSheet.create({
  eyeButton: {
    minWidth: 44,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 4,
  },
  eyeButtonPressed: {
    opacity: 0.7,
  },
  eyeButtonDisabled: {
    opacity: 0.5,
  },
});
