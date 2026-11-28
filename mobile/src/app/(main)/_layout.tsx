import { View } from 'react-native';
import AppTabs from '@/components/app-tabs';
import { TroMayFloatingAssistant } from '@/components/tro-may/tro-may-floating-assistant';

// Discovery is public; account actions enforce authentication when used.
// Single shared TroMayFloatingAssistant lives at tab layout level so it never duplicates across tabs.
export default function MainLayout() {
  return (
    <View style={{ flex: 1 }}>
      <AppTabs />
      <TroMayFloatingAssistant />
    </View>
  );
}
