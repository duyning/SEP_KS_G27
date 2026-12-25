/*
 * Tiện ích tạo liên kết chia sẻ phòng trọ và sao chép Clipboard cho ShareRoomModal.
 * Quy tắc an toàn URL:
 *   - Lấy origin công khai từ biến môi trường triển khai (VITE_PUBLIC_APP_URL / VITE_FRONTEND_URL)
 *     hoặc origin hiện tại của trình duyệt; tuyệt đối không hardcode địa chỉ cục bộ.
 *   - Chỉ giữ lại đường dẫn công khai /properties/detail cùng đúng cặp propertyId, roomTypeId.
 *   - Loại bỏ toàn bộ access token, tham số xác thực hoặc dữ liệu nhạy cảm khỏi liên kết chia sẻ.
 */

/**
 * Tạo liên kết chia sẻ công khai sạch cho phòng trọ đang xem.
 */
export function buildShareRoomUrl({
  propertyId,
  roomTypeId,
  publicBaseUrl = '',
  fallbackOrigin = '',
  pathname = '/properties/detail',
} = {}) {
  const rawBase = String(publicBaseUrl || fallbackOrigin || '').trim();
  if (!rawBase) return '';

  let origin = '';
  try {
    const parsedBase = new URL(rawBase);
    if (!['http:', 'https:'].includes(parsedBase.protocol)) return '';
    origin = parsedBase.origin;
  } catch {
    return '';
  }

  const cleanPath = String(pathname || '/properties/detail').startsWith('/')
    ? String(pathname || '/properties/detail')
    : `/${pathname}`;

  const url = new URL(cleanPath, origin);
  if (propertyId != null && String(propertyId).trim() !== '') {
    url.searchParams.set('propertyId', String(propertyId).trim());
  }
  if (roomTypeId != null && String(roomTypeId).trim() !== '') {
    url.searchParams.set('roomTypeId', String(roomTypeId).trim());
  }
  return url.toString();
}

/**
 * Kiểm tra tính hợp lệ của liên kết trước khi thực hiện sao chép.
 */
export function isValidShareUrl(url) {
  if (typeof url !== 'string' || !url.trim()) return false;
  try {
    const parsed = new URL(url.trim());
    return ['http:', 'https:'].includes(parsed.protocol) && Boolean(parsed.host);
  } catch {
    return false;
  }
}

/**
 * Sao chép chuỗi vào clipboard qua Clipboard API kèm phương án fallback execCommand('copy')
 * cho các trình duyệt hoặc môi trường không hỗ trợ Clipboard API.
 */
export async function copyTextWithFallback(text) {
  if (!text) return false;

  // Ưu tiên Clipboard API hiện đại
  if (
    typeof navigator !== 'undefined' &&
    navigator.clipboard &&
    typeof navigator.clipboard.writeText === 'function'
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Chuyển sang fallback bên dưới nếu quyền Clipboard bị hạn chế
    }
  }

  // Fallback bằng textarea ẩn + document.execCommand('copy')
  if (typeof document !== 'undefined' && document.body) {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    try {
      const ok = document.execCommand('copy');
      document.body.removeChild(textarea);
      return Boolean(ok);
    } catch {
      document.body.removeChild(textarea);
      return false;
    }
  }

  return false;
}
