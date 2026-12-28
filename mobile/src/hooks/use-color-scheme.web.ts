/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong «use-color-scheme».
 * Điểm đọc đầu tiên gồm «subscribe», «useColorScheme».
 * use-color-scheme.web.ts · F01131 · docs/modules/M04.md.
 */
import { useSyncExternalStore } from 'react';
import { useColorScheme as useRNColorScheme } from 'react-native';

/* Xử lý «subscribe» trong phạm vi «use-color-scheme.web.ts». */
/**
 * To support static rendering, this value needs to be re-calculated on the client side for web
 */
const subscribe = () => () => {};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasHydrated».
 * Điểm gọi chính gồm «useSyncExternalStore», «useRNColorScheme».
 */
export function useColorScheme() {
  const hasHydrated = useSyncExternalStore(subscribe, () => true, () => false);

  const colorScheme = useRNColorScheme();

  if (hasHydrated) {
    return colorScheme;
  }

  return 'light';
}
