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

function AppBootstrapShell() {
  const colorScheme = useColorScheme();
  const { user, loading, sessionError, retry } = useAuth();
  const [guestBypass, setGuestBypass] = useState(false);
  const splashHiddenRef = useRef(false);

  // Hide native splash cleanly after initial React frame renders (avoid blank screen or overlap)
  const handleRootLayout = () => {
    if (splashHiddenRef.current) return;
    splashHiddenRef.current = true;
    void SplashScreen.hideAsync().catch(() => {
      /* Splash may already be hidden on reload. */
    });
  };

  // Fallback safeguard so native splash is never stuck if onLayout is delayed
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!splashHiddenRef.current) {
        splashHiddenRef.current = true;
        void SplashScreen.hideAsync().catch(() => {});
      }
    }, 800);
    return () => clearTimeout(timer);
  }, []);

  const lastTokenRef = useRef<string | null>(null);
  const realtimeUserId=user?.userId;
  useEffect(()=>realtimeUserId?startRealtimeSignals():undefined,[realtimeUserId]);

  // Sync Expo push token when signed in, and deactivate cleanly on sign-out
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
  useEffect(() => {
    if (!user) return;
    return subscribeBillNotificationTap(billId => {
      router.push(`/bills/${billId}` as Href);
    });
  }, [user]);

  const showStartupLoading = loading && !user && !guestBypass;
  const showStartupError = !loading && Boolean(sessionError) && !user && !guestBypass;

  return (
    <View style={{ flex: 1, backgroundColor: '#FAFAF6' }} onLayout={handleRootLayout}>
      {showStartupLoading ? (
        <GlobalSplashLoading message={LOADING_MESSAGES.sessionRestore} />
      ) : showStartupError ? (
        <GlobalSplashLoading
          error={sessionError}
          errorTitle="Không thể xác thực phiên đăng nhập"
          onRetry={() => {
            void retry();
          }}
          retryLabel="Thử lại"
          onSecondaryAction={() => setGuestBypass(true)}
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
            <Modal animationType="none" onRequestClose={() => { /* Use the explicit logout action. */ }}>
              <PasswordForm key={user.userId} initialChange onExit={() => router.replace('/login')} />
            </Modal>
          )}
        </ThemeProvider>
      )}
      <GlobalLoadingOverlay />
    </View>
  );
}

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
