/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Mobile Expo.
 * Màn hình hoặc route cho bố cục.
 * Phụ thuộc nội bộ gồm «tokens.ts», «index.ts», «password-form.tsx», «auth-context.tsx», «favorites-context.tsx», «host-context.tsx», «host-mode-context.tsx».
 * Điểm đọc đầu tiên gồm «AppBootstrapShell», «handleRootLayout», «RootLayout».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * _layout.tsx · F00957 · docs/modules/M04.md.
 */
import { DarkTheme, DefaultTheme, type Href, router, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useRef, useState } from 'react';
import { Modal, useColorScheme, View } from 'react-native';
import { authColors } from '@/components/auth/tokens';
import {
  GlobalLoadingOverlay,
  GlobalSplashLoading,
  LOADING_MESSAGES,
} from '@/components/loading';
import { AuthProvider, useAuth } from '@/context/auth-context';
import { FavoritesProvider } from '@/context/favorites-context';
import { HostProvider } from '@/context/host-context';
import { HostModeProvider } from '@/context/host-mode-context';
import { LoadingProvider } from '@/context/loading-context';
import { RoomSearchProvider } from '@/context/room-search-context';
import { TroMayProvider } from '@/context/tro-may-context';
import { tokenStore } from '@/services/auth';
import {
  clearDevicePushToken,
  subscribeBillNotificationTap,
  syncDevicePushToken,
} from '@/services/push-notifications';
import { PasswordForm } from '@/components/profile/password-form';
import {startRealtimeSignals} from '@/services/realtime-signals';

void SplashScreen.preventAutoHideAsync();

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!splashHiddenRef.current», «realtimeUserId», «user».
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useEffect [realtimeUserId]», «useEffect [user]».
 * Điểm gọi chính gồm «useColorScheme», «useAuth», «useState», «useRef», «catch», «SplashScreen.hideAsync».
 * Các lời gọi cập nhật gồm «setTimeout».
 * Trả về cây giao diện cho React render.
 */
function AppBootstrapShell() {
  const colorScheme = useColorScheme();
  const { user, loading, sessionError, retry } = useAuth();
  /* Trạng thái «guestBypass» được cập nhật qua «setGuestBypass». */
  const [guestBypass, setGuestBypass] = useState(false);
  /* Giữ «splashHiddenRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const splashHiddenRef = useRef(false);

  // Hide native splash cleanly after initial React frame renders (avoid blank screen or overlap)
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «splashHiddenRef.current».
   * Điểm gọi chính gồm «catch», «SplashScreen.hideAsync».
   * H03903 nhận thao tác từ E03757.
   */
  const handleRootLayout = () => {
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    void SplashScreen.hideAsync().catch(() => {
      /* Splash may already be hidden on reload. */
    });
  };

  // Fallback safeguard so native splash is never stuck if onLayout is delayed
  /* Hiệu ứng liên quan đến «setTimeout», «catch», «SplashScreen.hideAsync» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K03367 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!splashHiddenRef.current) {
        splashHiddenRef.current = true;
        void SplashScreen.hideAsync().catch(() => {});
      }
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  /* Giữ «lastTokenRef» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const lastTokenRef = useRef<string | null>(null);
  const realtimeUserId=user?.userId;
  /* Hiệu ứng liên quan đến «startRealtimeSignals» khi phụ thuộc thay đổi, gồm «realtimeUserId». */
  useEffect(()=>realtimeUserId?startRealtimeSignals():undefined,[realtimeUserId]);

  // Sync Expo push token when signed in, and deactivate cleanly on sign-out
  /* Hiệu ứng liên quan đến «catch», «then», «tokenStore.get» khi phụ thuộc thay đổi, gồm «user». Hàm trả về phụ trách dọn dẹp. K03370 · Có nhánh dọn tài nguyên qua controller.abort. */
  useEffect(() => {
    const controller = new AbortController();
    if (user) {
      void tokenStore.get().then(token => {
        if (!token || controller.signal.aborted) return;
        lastTokenRef.current = token;
        return syncDevicePushToken(user.userId, token, controller.signal);
      }).catch(() => {
        /* Permission denied or simulator — never fake registration */
      });
    } else if (lastTokenRef.current) {
      const prevToken = lastTokenRef.current;
      lastTokenRef.current = null;
      void clearDevicePushToken(prevToken);
    }
    return () => controller.abort();
  }, [user]);

  // Open invoice detail directly when user taps a billing push notification
  /* Hiệu ứng liên quan đến «subscribeBillNotificationTap», «router.push» khi phụ thuộc thay đổi, gồm «user». */
  useEffect(() => {
    if (!user) return;
    return subscribeBillNotificationTap(billId => {
      router.push(`/bills/${billId}` as Href);
    });
  }, [user]);

  const showStartupLoading = loading && !user && !guestBypass;
  const showStartupError = !loading && Boolean(sessionError) && !user && !guestBypass;

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF6' }} /* xét splashHiddenRef.current. E03757 → H03903. */ onLayout={handleRootLayout}>
      {showStartupLoading ? (
        <GlobalSplashLoading message={LOADING_MESSAGES.sessionRestore} />
      ) : showStartupError ? (
        <GlobalSplashLoading
          error={sessionError}
          errorTitle="Không thể xác thực phiên đăng nhập"
          /* hiển thị phụ thuộc nhánh của showStartupError. E03758. */ onRetry={() => {
            void retry();
          }}
          retryLabel="Thử lại"
          /* hiển thị phụ thuộc nhánh của showStartupError · cập nhật qua setGuestBypass. E03759. Setter cục bộ, xem effect khi giá trị đổi. */ onSecondaryAction={() => setGuestBypass(true)}
          secondaryLabel="Tiếp tục không đăng nhập"
        />
      ) : (
        <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
          <Stack
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: authColors.background },
            }}
          >
            <Stack.Screen name="(main)" />
            <Stack.Screen name="rooms/[roomTypeId]" />
            <Stack.Screen name="rooms/compare" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="viewings/index" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="viewings/book" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="viewings/[bookingId]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="services/[serviceId]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="services/requests" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="services/register" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="services/reports" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="community/create" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="community/[postId]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="community/mine" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="become-host" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/property-change" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/utilities" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/billing" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/bill-detail" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/contract-create" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="host/contract-sign" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="bills/index" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="bills/[billId]" options={{ animation: 'slide_from_right' }} />
            <Stack.Screen name="login" options={{ animation: 'fade' }} />
            <Stack.Screen name="register" options={{ animation: 'slide_from_right' }} />
          </Stack>
          {user?.passwordChangeRequired && (
            <Modal animationType="none" /* hiển thị phụ thuộc user?.passwordChangeRequired. E03760. */ onRequestClose={() => { /* Use the explicit logout action. */ }}>
              <PasswordForm key={user.userId} initialChange /* hiển thị phụ thuộc user?.passwordChangeRequired. E03761. */ onExit={() => router.replace('/login')} />
            </Modal>
          )}
        </ThemeProvider>
      )}
      <GlobalLoadingOverlay />
    </View>
  );
}

/* Trả về cây giao diện cho React render. */
export default function RootLayout() {
  return (
    <LoadingProvider>
      <AuthProvider>
        <FavoritesProvider>
          <HostProvider>
            <HostModeProvider>
              <RoomSearchProvider>
                <TroMayProvider>
                  <AppBootstrapShell />
                </TroMayProvider>
              </RoomSearchProvider>
            </HostModeProvider>
          </HostProvider>
        </FavoritesProvider>
      </AuthProvider>
    </LoadingProvider>
  );
}
