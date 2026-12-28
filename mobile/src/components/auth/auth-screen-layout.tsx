/*
 * Module Tài khoản và phân quyền · Mobile Expo.
 * Cung cấp thành phần giao diện xử lý tài khoản và xác thực · bố cục.
 * Phụ thuộc nội bộ gồm «tokens.ts».
 * Được tham chiếu từ «hero-illustration.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useIsCompact», «AuthScreenLayoutProps», «AuthScreenLayout».
 * auth-screen-layout.tsx · F01007 · docs/modules/M06.md.
 */
import { StatusBar } from 'expo-status-bar';
import { ReactNode } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleProp,
  StyleSheet,
  useWindowDimensions,
  View,
  ViewStyle,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { authColors, authSpacing } from './tokens';

/*
 * Điểm gọi chính gồm «useWindowDimensions».
 * Điểm gọi trong mã gồm «AuthScreenLayout».
 * H04322 được tham chiếu từ AuthScreenLayout, HeroIllustration.
 */
export function useIsCompact(): boolean {
  const { width, height } = useWindowDimensions();
  return height < 720 || width < 360;
}

/* Khai báo cấu trúc dữ liệu dùng cho tài khoản và xác thực · bố cục. */
interface AuthScreenLayoutProps {
  children: ReactNode;
  contentContainerStyle?: StyleProp<ViewStyle>;
  testID?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS === 'ios'», «isCompact».
 * Nhận «{ children, contentContainerStyle, testID, }: AuthScreenLayoutProps» từ bên gọi.
 * Điểm gọi chính gồm «useSafeAreaInsets», «useIsCompact».
 * Trả về cây giao diện cho React render.
 */
export function AuthScreenLayout({
  children,
  contentContainerStyle,
  testID,
}: AuthScreenLayoutProps) {
  const insets = useSafeAreaInsets();
  const isCompact = useIsCompact();

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right', 'bottom']} testID={testID}>
      <StatusBar style="dark" />
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={[
            styles.scrollContainer,
            {
              paddingHorizontal: isCompact ? authSpacing.xl : authSpacing.xxl,
              paddingBottom: Math.max(insets.bottom, 16) + authSpacing.lg,
            },
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View style={styles.contentWrapper}>
            {children}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: authColors.background,
  },
  keyboardView: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    paddingTop: authSpacing.sm,
  },
  contentWrapper: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
  },
});
