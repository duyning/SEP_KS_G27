/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong «use-theme».
 * Phụ thuộc nội bộ gồm «theme.ts», «use-color-scheme.ts».
 * Được tham chiếu từ «themed-text.tsx», «themed-view.tsx», «collapsible.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useTheme».
 * use-theme.ts · F01136 · docs/modules/M04.md.
 */
/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «scheme === 'dark'».
 * Điểm gọi chính gồm «useColorScheme».
 * H05035 được tham chiếu từ ThemedText, ThemedView.
 */
export function useTheme() {
  const scheme = useColorScheme();
  const theme = scheme === 'dark' ? 'dark' : 'light';

  return Colors[theme];
}
