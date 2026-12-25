/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tài khoản và xác thực.
 * Phụ thuộc nội bộ gồm «tokens.ts».
 * Điểm đọc đầu tiên gồm «AuthFooterProps», «AuthFooter».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * auth-footer.tsx · F01004 · docs/modules/M06.md.
 */
import { Feather } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { authColors, authSpacing } from './tokens';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực. */
interface AuthFooterProps {
  mode: 'login' | 'register';
  onSwitch: () => void;
  disabled?: boolean;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isLogin».
 * Nhận «{ mode, onSwitch, disabled = false }: AuthFooterProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function AuthFooter({ mode, onSwitch, disabled = false }: AuthFooterProps) {
  const isLogin = mode === 'login';

  const promptText = isLogin ? 'Bạn chưa có tài khoản?' : 'Bạn đã có tài khoản?';
  const actionText = isLogin ? 'Đăng ký ngay' : 'Đăng nhập';

  return (
    <View style={styles.container}>
      <View style={styles.switchRow}>
        <Text style={styles.promptText}>{promptText}</Text>
        <Pressable
          accessibilityRole="link"
          accessibilityLabel={actionText}
          accessibilityState={{ disabled }}
          disabled={disabled}
          /* khóa khi disabled. E04598. */ onPress={onSwitch}
          hitSlop={8}
          style={({ pressed }) => [
            styles.switchLink,
            pressed && styles.switchLinkPressed,
            disabled && styles.disabled,
          ]}
        >
          <Text style={styles.actionText}>{actionText}</Text>
          <Feather name="arrow-up-right" size={14} color={authColors.primary} />
        </Pressable>
      </View>

      <View style={styles.bottomBrand}>
        <View style={styles.divider} />
        <Text style={styles.brandSubtext}>NestHub • Kết nối nơi ở, an tâm mỗi ngày</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: authSpacing.md,
    marginTop: authSpacing.lg,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
  },
  promptText: {
    fontSize: 14,
    lineHeight: 20,
    color: authColors.textSecondary,
  },
  switchLink: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 44,
    paddingVertical: 10,
    paddingHorizontal: 4,
    gap: 2,
  },
  switchLinkPressed: {
    opacity: 0.7,
  },
  actionText: {
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
    color: authColors.primary,
  },
  bottomBrand: {
    alignItems: 'center',
    gap: 8,
    paddingTop: authSpacing.xs,
  },
  divider: {
    width: 28,
    height: 3,
    borderRadius: 2,
    backgroundColor: authColors.border,
  },
  brandSubtext: {
    fontSize: 11,
    lineHeight: 16,
    color: authColors.textSecondary,
  },
  disabled: {
    opacity: 0.5,
  },
});
