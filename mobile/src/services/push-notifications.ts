import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { registerPushToken, unregisterPushToken } from './tenant-billing';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

let registeredToken: string | null = null;
let registeredUserId: number | null = null;

export function getRegisteredPushToken(): string | null {
  return registeredToken;
}

export async function syncDevicePushToken(
  userId: number,
  authToken: string,
  signal: AbortSignal
): Promise<string | null> {
  if (Platform.OS === 'web') return null;

  // Android 13+ requires creating a notification channel BEFORE requesting runtime permission.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('billing', {
      name: 'Phiếu thu & thanh toán',
      // SDK 58 exports this enum through NotificationChannelManager.types; the import rule misses the barrel.
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.HIGH,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#0D9488',
    });
  }

  if (!Device.isDevice) {
    return null;
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;
  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }
  if (finalStatus !== 'granted') {
    return null;
  }

  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    (Constants as { easConfig?: { projectId?: string } }).easConfig?.projectId;
  if (!projectId) {
    return null;
  }

  const tokenData = await Notifications.getExpoPushTokenAsync({ projectId });
  const pushToken = tokenData?.data?.trim();
  if (!pushToken) return null;

  if (registeredToken === pushToken && registeredUserId === userId) {
    return pushToken;
  }

  await registerPushToken(
    authToken,
    pushToken,
    Platform.OS,
    Device.deviceName ?? Device.modelName ?? null,
    signal
  );
  registeredToken = pushToken;
  registeredUserId = userId;
  return pushToken;
}

export async function clearDevicePushToken(authToken: string | null): Promise<void> {
  const tokenToClear = registeredToken;
  registeredToken = null;
  registeredUserId = null;
  if (!tokenToClear || !authToken) return;
  const controller = new AbortController();
  try {
    await unregisterPushToken(authToken, tokenToClear, controller.signal);
  } catch {
    /* Non-blocking cleanup on sign-out */
  }
}

export function extractBillIdFromNotificationData(data: unknown): number | null {
  if (!data || typeof data !== 'object') return null;
  const raw = (data as Record<string, unknown>).billId;
  const parsed = typeof raw === 'number' ? raw : Number(raw);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : null;
}

export function subscribeBillNotificationTap(onOpenBill: (billId: number) => void): () => void {
  if (Platform.OS === 'web') return () => {};

  void Notifications.getLastNotificationResponseAsync()
    .then(response => {
      const billId = extractBillIdFromNotificationData(response?.notification?.request?.content?.data);
      if (billId) onOpenBill(billId);
    })
    .catch(() => {});

  const sub = Notifications.addNotificationResponseReceivedListener(response => {
    const billId = extractBillIdFromNotificationData(response?.notification?.request?.content?.data);
    if (billId) onOpenBill(billId);
  });

  return () => {
    sub.remove();
  };
}
