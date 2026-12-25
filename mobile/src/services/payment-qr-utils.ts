/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác thanh toán · mã QR cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «[billId].tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «base64ToUint8Array», «copyPaymentText», «writeQrPngToCache», «saveQrImageToGallery», «shareQrImage».
 * payment-qr-utils.ts · F01170 · docs/modules/M02.md.
 */
import * as Clipboard from 'expo-clipboard';
import { File, Paths } from 'expo-file-system';
import * as Haptics from 'expo-haptics';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import { Share } from 'react-native';

/*
 * Điểm gọi chính gồm «trim», «dataUrlOrBase64.replace», «globalThis.atob», «binary.charCodeAt».
 * Nhận «dataUrlOrBase64: string» từ bên gọi.
 * Điểm gọi trong mã gồm «writeQrPngToCache».
 * H05418 được tham chiếu từ writeQrPngToCache.
 */
export function base64ToUint8Array(dataUrlOrBase64: string): Uint8Array {
  const clean = dataUrlOrBase64.replace(/^data:image\/[a-zA-Z0-9.+-]+;base64,/, '').trim();
  const binary = globalThis.atob(clean);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

/*
 * Điểm gọi chính gồm «Clipboard.setStringAsync», «Haptics.notificationAsync».
 * Nhận «value: string» từ bên gọi.
 * Xử lý lỗi qua «catch».
 * H05419 được tham chiếu từ handleCopy.
 */
export async function copyPaymentText(value: string): Promise<void> {
  await Clipboard.setStringAsync(value);
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore haptic error on unsupported devices
  }
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «safeName.endsWith('.png')».
 * Nhận «dataUrl: string», «fileName: string» từ bên gọi.
 * Điểm gọi chính gồm «fileName.replace», «safeName.endsWith», «file.create», «file.write», «base64ToUint8Array».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «saveQrImageToGallery», «shareQrImage».
 * H05420 được tham chiếu từ saveQrImageToGallery, shareQrImage.
 */
async function writeQrPngToCache(dataUrl: string, fileName: string): Promise<string> {
  const safeName = fileName.replace(/[^A-Za-z0-9._-]/g, '_');
  const finalName = safeName.endsWith('.png') ? safeName : `${safeName}.png`;
  const file = new File(Paths.cache, finalName);
  file.create({ overwrite: true });
  file.write(base64ToUint8Array(dataUrl));
  return file.uri;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!permission.granted».
 * Nhận «dataUrl: string», «fileName: string» từ bên gọi.
 * Điểm gọi chính gồm «requestPermissionsAsync», «writeQrPngToCache», «Asset.create», «Haptics.notificationAsync».
 * Xử lý lỗi qua «Error», «catch».
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «await Sharing.isAvailableAsync()».
 * Nhận «dataUrl: string», «fileName: string», «message: string» từ bên gọi.
 * Điểm gọi chính gồm «writeQrPngToCache», «Sharing.isAvailableAsync», «Sharing.shareAsync», «Share.share».
 * H05422 được tham chiếu từ handleShareQr.
 */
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
