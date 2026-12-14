const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/**
 * Format an ISO timestamp to Vietnamese display "HH:mm · dd/MM/yyyy".
 * Returns null if the timestamp is absent or invalid.
 */
export function formatSepayDateTime(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const parts = dateTimeFormatter.formatToParts(parsed);
  const pick = type => parts.find(p => p.type === type)?.value || '';
  const hh = pick('hour');
  const mm = pick('minute');
  const dd = pick('day');
  const mo = pick('month');
  const yyyy = pick('year');
  if (!dd || !mo || !yyyy) return dateTimeFormatter.format(parsed);
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

/**
 * Mask a bank account number to show only the last 4 characters ("****6248").
 * Never exposes the full account number in summary or selection UI.
 */
export function maskAccountNumber(rawAccount) {
  const cleaned = String(rawAccount ?? '').replace(/\s+/g, '').trim();
  if (!cleaned) return '****';
  if (cleaned.startsWith('****')) return cleaned;
  const tail = cleaned.slice(-4);
  return `****${tail}`;
}

/**
 * Resolve the UI status badge metadata strictly from backend link data and live request states.
 * Never infers connection success or invalid token without backend confirmation.
 */
export function resolveSepayStatus({ link, checking = false, loadError = '' } = {}) {
  if (checking) {
    return { key: 'checking', label: 'Đang kiểm tra', tone: 'info' };
  }
  if (!link) {
    return {
      key: 'error',
      label: loadError ? 'Lỗi kết nối' : 'Chưa tải được',
      tone: 'danger',
    };
  }
  if (!link.linked) {
    return { key: 'unlinked', label: 'Chưa liên kết', tone: 'neutral' };
  }
  if (link.syncError) {
    const looksInvalidToken = /token|thu hồi|không hợp lệ/i.test(link.syncError);
    return {
      key: looksInvalidToken ? 'token_invalid' : 'sync_error',
      label: looksInvalidToken ? 'Token không hợp lệ' : 'Lỗi kết nối',
      tone: 'danger',
    };
  }
  return { key: 'linked', label: 'Đã liên kết', tone: 'success' };
}

/**
 * Copy text using Clipboard API with safe error handling.
 * Returns { ok: boolean, message: string } so callers never report false success.
 */
export async function copyToClipboardSafe(value, label = 'nội dung') {
  const text = String(value ?? '');
  if (!text) {
    return { ok: false, message: `Không có ${label} để sao chép.` };
  }
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    return { ok: false, message: 'Trình duyệt không hỗ trợ sao chép tự động. Vui lòng chọn và sao chép thủ công.' };
  }
  try {
    await navigator.clipboard.writeText(text);
    return { ok: true, message: `Đã sao chép ${label}.` };
  } catch {
    return { ok: false, message: `Không thể sao chép ${label}. Vui lòng sao chép thủ công.` };
  }
}

export const SEPAY_PORTAL_URL = 'https://my.sepay.vn';

export const SEPAY_FEATURE_GATE_CONFIG = {
  screenKey: 'roomDeposit',
  featureKey: 'ROOM_DEPOSIT',
  returnPath: '/host/billing/settings',
  menuLabel: 'Thiết lập thanh toán',
  iconName: 'Landmark',
  title: 'Mở khóa thiết lập thanh toán SePay',
  description:
    'Liên kết tài khoản SePay cá nhân để nhận tiền cọc giữ phòng trực tiếp và tự động đối soát giao dịch chuyển khoản.',
  benefits: [
    {
      iconName: 'Landmark',
      title: 'Liên kết SePay cá nhân',
      description: 'Nhận tiền cọc trực tiếp vào tài khoản ngân hàng của chủ trọ qua mã VietQR.',
    },
    {
      iconName: 'QrCode',
      title: 'Mã QR danh sách phòng',
      description: 'Chia sẻ mã QR để khách xem phòng trống và gửi yêu cầu đặt cọc nhanh chóng.',
    },
    {
      iconName: 'Settings',
      title: 'Đối soát giao dịch tự động',
      description: 'Hỗ trợ đồng bộ giao dịch và cấu hình webhook nhận thông báo chuyển khoản tức thời.',
    },
  ],
};
