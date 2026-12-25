/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «primary-button».
 * Phụ thuộc nội bộ gồm «tokens.ts».
 * Được tham chiếu từ «account.tsx», «edit.tsx», «become-host.tsx», «favorites.tsx», «bill-detail.tsx», «billing.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PrimaryButtonProps», «PrimaryButton».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * primary-button.tsx · F01016 · docs/modules/M06.md. Các thao tác có thể đi qua A00260, A00023, A00024.
 */
import { Feather } from '@expo/vector-icons';
import { ComponentProps } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from 'react-native';
import { authColors, authRadius } from './tokens';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
interface PrimaryButtonProps {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  icon?: ComponentProps<typeof Feather>['name'];
  style?: StyleProp<ViewStyle>;
  testID?: string;
  accessibilityLabel?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  icon,
  style,
  testID = 'auth-submit',
  accessibilityLabel,
}: PrimaryButtonProps) {
  const isInactive = disabled || loading;

  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || title}
      accessibilityState={{ disabled: isInactive, busy: loading }}
      disabled={isInactive}
      /* khóa khi isInactive. E04619. Tra nơi truyền E03651, E03652. Đích có thể có A00260, A00023, A00024. */ onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        pressed && !isInactive && styles.buttonPressed,
        isInactive && styles.buttonDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color="#FFFFFF" size="small" />
      ) : (
        <>
          <Text style={styles.buttonText}>{title}</Text>
          {!!icon && (
            <Feather name={icon} size={17} color="#FFFFFF" style={styles.icon} />
          )}
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: authRadius.lg,
    backgroundColor: authColors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  buttonPressed: {
    backgroundColor: authColors.primaryDark,
    transform: [{ scale: 0.98 }],
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.2,
  },
  icon: {
    marginLeft: 8,
  },
});
