/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «inline-error».
 * Phụ thuộc nội bộ gồm «tokens.ts».
 * Được tham chiếu từ «account.tsx», «edit.tsx», «become-host.tsx», «[postId].tsx», «create.tsx», «favorites.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «InlineErrorProps», «InlineError».
 * inline-error.tsx · F01013 · docs/modules/M06.md.
 */
import { Feather } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import { authColors, authRadius, authSpacing } from './tokens';

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và phân quyền. */
interface InlineErrorProps {
  message?: string | null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!message».
 * Nhận «{ message }: InlineErrorProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function InlineError({ message }: InlineErrorProps) {
  if (!message) return null;

  return (
    <View style={styles.container} accessibilityRole="alert">
      <Feather name="alert-circle" size={18} color={authColors.error} style={styles.icon} />
      <Text style={styles.text}>{message}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: authColors.errorLight,
    borderWidth: 1,
    borderColor: authColors.errorBorder,
    borderRadius: authRadius.md,
    padding: authSpacing.md,
    gap: authSpacing.sm,
  },
  icon: {
    marginTop: 1,
  },
  text: {
    flex: 1,
    fontSize: 13,
    lineHeight: 19,
    color: authColors.error,
    fontWeight: '500',
  },
});
