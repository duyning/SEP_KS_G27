import * as Clipboard from 'expo-clipboard';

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
}

export async function saveQrImageToGallery(dataUrl: string, fileName: string): Promise<void> {
  if (typeof document === 'undefined') return;
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = fileName.endsWith('.png') ? fileName : `${fileName}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function shareQrImage(dataUrl: string, fileName: string, message: string): Promise<void> {
  if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    await navigator.share({ title: 'Mã VietQR NestHub', text: message });
    return;
  }
  await saveQrImageToGallery(dataUrl, fileName);
}
