/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý «themed-view».
 * Phụ thuộc nội bộ gồm «theme.ts», «use-theme.ts».
 * Được tham chiếu từ «hint-row.tsx», «collapsible.tsx», «web-badge.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ThemedViewProps», «ThemedView».
 * themed-view.tsx · F01110 · docs/modules/M04.md.
 */
import { View, type ViewProps } from 'react-native';

import { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/* Khai báo cấu trúc dữ liệu dùng cho khởi chạy, giao diện chung và kiểm thử. */
export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
  type?: ThemeColor;
};

/*
 * Điểm gọi chính gồm «useTheme».
 * Nhận «{ style, lightColor, darkColor, type, ...otherProps }: ThemedViewProps» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ThemedView({ style, lightColor, darkColor, type, ...otherProps }: ThemedViewProps) {
  const theme = useTheme();

  return <View style={[{ backgroundColor: theme[type ?? 'background'] }, style]} {...otherProps} />;
}
