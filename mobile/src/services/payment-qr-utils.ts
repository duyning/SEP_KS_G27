import * as Clipboard from 'expo-clipboard';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

export function base64ToUint8Array(dataUrlOrBase64: string): Uint8Array {
  const clean = dataUrlOrBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  const binary = globalThis.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function copyPaymentText(value: string): Promise<void> {
  await Clipboard.setStringAsync(value);
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore haptic error on unsupported devices
  }
}

async function writeQrPngToCache(dataUrl: string, fileName: string): Promise<string> {
  const safeName = fileName.replace(/[^A-Za-z0-9._-]/g, '_');
  const finalName = safeName.endsWith('.png') ? safeName : `${safeName}.png`;
  const file = new File(Paths.cache, finalName);
  file.create({ overwrite: true });
  file.write(base64ToUint8Array(dataUrl));
  return file.uri;
}

/**
 * Requests minimal write-only photo library permission and saves the VietQR PNG image.
 */
export async function saveQrImageToGallery(dataUrl: string, fileName: string): Promise<void> {
  const permission = await requestPermissionsAsync(true, ['photo']);
  if (!permission.granted) {
    throw new Error('Cần cấp quyền lưu ảnh vào thư viện để tải mã VietQR.');
  }
  const uri = await writeQrPngToCache(dataUrl, fileName);
  await Asset.create(uri);
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore haptic error
  }
}

export async function shareQrImage(dataUrl: string, fileName: string, message: string): Promise<void> {
  const uri = await writeQrPngToCache(dataUrl, fileName);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: 'image/png',
      dialogTitle: 'Chia sẻ mã VietQR thanh toán',
    });
    return;
  }
  await Share.share({
    title: 'Mã VietQR thanh toán NestHub',
    message,
    url: uri,
  });
}
