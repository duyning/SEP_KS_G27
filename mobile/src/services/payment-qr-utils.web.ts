/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác thanh toán · mã QR cho component, hook hoặc màn hình gọi đến.
 * Điểm đọc đầu tiên gồm «base64ToUint8Array», «copyPaymentText», «saveQrImageToGallery», «shareQrImage».
 * payment-qr-utils.web.ts · F01171 · docs/modules/M02.md.
 */
import * as Clipboard from 'expo-clipboard';

/*
 * Điểm gọi chính gồm «trim», «dataUrlOrBase64.replace», «globalThis.atob», «binary.charCodeAt».
 * Nhận «dataUrlOrBase64: string» từ bên gọi.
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
 * Điểm gọi chính gồm «Clipboard.setStringAsync».
 * Nhận «value: string» từ bên gọi.
 */
export async function copyPaymentText(value: string): Promise<void> {
  await Clipboard.setStringAsync(value);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof document === 'undefined'», «fileName.endsWith('.png')».
 * Nhận «dataUrl: string», «fileName: string» từ bên gọi.
 * Điểm gọi chính gồm «document.createElement», «fileName.endsWith», «document.body.appendChild», «link.click», «document.body.removeChild».
 * Điểm gọi trong mã gồm «shareQrImage».
 * H05425 được tham chiếu từ shareQrImage.
 */
export async function saveQrImageToGallery(dataUrl: string, fileName: string): Promise<void> {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof navigator !== 'undefined' && typeof navigator.share === 'function'».
 * Nhận «dataUrl: string», «fileName: string», «message: string» từ bên gọi.
 * Điểm gọi chính gồm «navigator.share», «saveQrImageToGallery».
 */
export async function shareQrImage(dataUrl: string, fileName: string, message: string): Promise<void> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    await navigator.share({ title: 'Mã VietQR NestHub', text: message });
    return;
  }
  await saveQrImageToGallery(dataUrl, fileName);
}
