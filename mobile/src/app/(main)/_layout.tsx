/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho bố cục.
 * Phụ thuộc nội bộ gồm «app-tabs.tsx», «tro-may-floating-assistant.tsx».
 * Điểm đọc đầu tiên gồm «MainLayout».
 * _layout.tsx · F00948 · docs/modules/M04.md.
 */
import { View } from 'react-native';
import AppTabs from '@/components/app-tabs';
import { TroMayFloatingAssistant } from '@/components/tro-may/tro-may-floating-assistant';

// Discovery is public; account actions enforce authentication when used.
// Single shared TroMayFloatingAssistant lives at tab layout level so it never duplicates across tabs.
/* Trả về cây giao diện cho React render. */
export default function MainLayout() {
  return (
    <View style={{ flex: 1 }}>
      <AppTabs />
      <TroMayFloatingAssistant />
    </View>
  );
}
