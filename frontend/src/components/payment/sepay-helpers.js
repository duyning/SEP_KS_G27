/*
 * Module Thanh toán, hóa đơn và đặt cọc · Web React.
 * Cung cấp thành phần giao diện xử lý SePay.
 * Được tham chiếu từ «SepaySettings.jsx», «RoomListingQRModal.jsx», «AssignPropertyAccountDialog.jsx», «ReceivingAccountsSection.jsx», «sepay-and-qr-redesign.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «formatSepayDateTime», «pick», «maskAccountNumber», «resolveSepayStatus», «resolveWebhookStatus», «resolveTokenStatus», «normalizeBankToken».
 * sepay-helpers.js · F00366 · docs/modules/M02.md.
 */
const dateTimeFormatter = new Intl.DateTimeFormat('vi-VN', {
  hour: '2-digit',
  minute: '2-digit',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
});

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value», «Number.isNaN(parsed.getTime())», «!dd || !mo || !yyyy».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «parsed.getTime», «dateTimeFormatter.formatToParts», «pick», «dateTimeFormatter.format».
 */
/**
 * Format an ISO timestamp to Vietnamese display "HH:mm · dd/MM/yyyy".
 * Returns null if the timestamp is absent or invalid.
 */
export function formatSepayDateTime(value) {
  if (!value) return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return null;
  const parts = dateTimeFormatter.formatToParts(parsed);
  /*
   * Điểm gọi chính gồm «parts.find».
   * Nhận «type» · loại từ bên gọi.
   * Điểm gọi trong mã gồm «formatSepayDateTime».
   * H01560 được tham chiếu từ formatSepayDateTime.
   */
  const pick = type => parts.find(p => p.type === type)?.value || '';
  const hh = pick('hour');
  const mm = pick('minute');
  const dd = pick('day');
  const mo = pick('month');
  const yyyy = pick('year');
  if (!dd || !mo || !yyyy) return dateTimeFormatter.format(parsed);
  return `${hh}:${mm} · ${dd}/${mo}/${yyyy}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!cleaned», «cleaned.startsWith('****')».
 * Nhận «rawAccount» từ bên gọi.
 * Điểm gọi chính gồm «trim», «replace», «String», «cleaned.startsWith», «cleaned.slice».
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «checking», «!link», «loadError».
 * Nhận «{ link, checking = false, loadError = '' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «test».
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!link || !link.linked», «link.syncError», «link.lastWebhookAt».
 * Nhận «{ link, webhookLoaded = false } = {}» từ bên gọi.
 */
/**
 * Resolve Webhook verification status strictly from real backend fields.
 * Never claims Webhook is verified simply because SePay is linked.
 */
export function resolveWebhookStatus({ link, webhookLoaded = false } = {}) {
  if (!link || !link.linked) {
    return { key: 'unlinked', label: 'Chưa kết nối', tone: 'neutral' };
  }
  if (link.syncError) {
    return { key: 'error', label: 'Lỗi kết nối', tone: 'danger' };
  }
  if (link.lastWebhookAt) {
    return { key: 'verified', label: 'Đã xác thực', tone: 'success' };
  }
  if (webhookLoaded) {
    return { key: 'pending_verification', label: 'Chờ xác thực', tone: 'info' };
  }
  return { key: 'not_received', label: 'Chưa nhận Webhook', tone: 'warning' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «inspectError», «inspectedValid», «!link?.linked».
 * Nhận «{ link, inspectedValid = false, inspectError = '' } = {}» từ bên gọi.
 * Điểm gọi chính gồm «test».
 */
/**
 * Resolve API Token status metadata strictly from backend connection & live inspection state.
 */
export function resolveTokenStatus({ link, inspectedValid = false, inspectError = '' } = {}) {
  if (inspectError) {
    return { key: 'invalid', label: 'Token không hợp lệ', tone: 'danger' };
  }
  if (inspectedValid) {
    return { key: 'valid', label: 'Token hợp lệ', tone: 'success' };
  }
  if (!link?.linked) {
    return { key: 'not_configured', label: 'Chưa cấu hình', tone: 'neutral' };
  }
  if (link.syncError && /token|thu hồi|không hợp lệ/i.test(link.syncError)) {
    return { key: 'invalid', label: 'Token không hợp lệ', tone: 'danger' };
  }
  return { key: 'configured', label: 'Đang hoạt động', tone: 'success' };
}

/*
 * Điểm gọi chính gồm «replace», «toLowerCase», «String».
 * Nhận «value» từ bên gọi.
 * Điểm gọi trong mã gồm «matchesSepayAccount».
 * H01565 được tham chiếu từ matchesSepayAccount.
 */
function normalizeBankToken(value) {
  return String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «digits.length >= 4».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «digits.slice».
 * Điểm gọi trong mã gồm «matchesSepayAccount».
 * H01566 được tham chiếu từ matchesSepayAccount.
 */
function extractLastFourDigits(value) {
  const digits = String(value ?? '').replace(/\D/g, '');
  return digits.length >= 4 ? digits.slice(-4) : '';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!account || account.status !== 'ACTIVE'», «account.setupMethod === 'UPLOADED_QR'», «typeof account.sepaySupported === 'boolean'».
 * Nhận «account», «sepayLink» từ bên gọi.
 * Điểm gọi chính gồm «Boolean», «extractLastFourDigits», «filter», «map», «sepayLink.supportedAccounts.some», «Number».
 * Điểm gọi trong mã gồm «resolveAccountPurposes».
 */
/**
 * Determine whether a BankAccount record supports automated SePay reconciliation.
 * Prefers the authoritative backend `sepaySupported` flag when present; falls back to
 * matching against active `sepayLink.supportedAccounts` or primary `sepayLink` metadata.
 */
export function matchesSepayAccount(account, sepayLink) {
  if (!account || account.status !== 'ACTIVE') return false;
  if (account.setupMethod === 'UPLOADED_QR') return false;
  if (typeof account.sepaySupported === 'boolean') {
    return account.sepaySupported && (sepayLink ? Boolean(sepayLink.linked) : true);
  }
  if (!sepayLink?.linked) return false;

  const accTail = extractLastFourDigits(account.maskedAccountNumber || account.accountNumber);
  if (!accTail) return false;

  const candidates = [account.bankShortName, account.bankName, account.bankCode]
    .map(normalizeBankToken)
    .filter(Boolean);

  if (Array.isArray(sepayLink.supportedAccounts) && sepayLink.supportedAccounts.length > 0) {
    const matchedInList = sepayLink.supportedAccounts.some(item => {
      if (item.bankAccountId != null && account.id != null && Number(item.bankAccountId) === Number(account.id)) {
        return true;
      }
      const itemTail = extractLastFourDigits(item.maskedAccountNumber || item.accountTail);
      if (!itemTail || itemTail !== accTail) return false;
      const itemBank = normalizeBankToken(item.bankName || item.bankCode);
      if (!itemBank || candidates.length === 0) return true;
      return candidates.some(token => token === itemBank || token.includes(itemBank) || itemBank.includes(token));
    });
    if (matchedInList) return true;
  }

  const sepayTail = extractLastFourDigits(sepayLink.accountTail);
  if (!sepayTail || sepayTail !== accTail) return false;

  const sepayBank = normalizeBankToken(sepayLink.bankName);
  if (!sepayBank) return true;
  if (candidates.length === 0) return true;
  return candidates.some(token => token === sepayBank || token.includes(sepayBank) || sepayBank.includes(token));
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(account?.assignedProperties)», «assignedCount > 0».
 * Nhận «account» từ bên gọi.
 * Điểm gọi trong mã gồm «resolveAccountPurposes».
 */
/**
 * Derive unified payment scope strictly from property assignments.
 * Under the unified property payment account model, any account assigned to a property
 * always covers BOTH room deposits and ALL property invoices (no split deposit vs invoice toggle).
 */
export function resolveUnifiedPaymentScope(account) {
  const assignedCount = Array.isArray(account?.assignedProperties)
    ? account.assignedProperties.length
    : 0;
  if (assignedCount > 0) {
    return {
      assigned: true,
      label: 'Đặt cọc & Hóa đơn',
      description: 'Nhận toàn bộ tiền đặt cọc và tất cả hóa đơn của nhà trọ đã gán',
      tone: 'teal',
    };
  }
  return {
    assigned: false,
    label: 'Chưa gán nhà trọ',
    description: 'Gán cho nhà trọ để nhận tiền đặt cọc và hóa đơn',
    tone: 'neutral',
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!scope.assigned», «matchesSepayAccount(account, sepayLink)».
 * Nhận «account», «sepayLink» từ bên gọi.
 * Điểm gọi chính gồm «resolveUnifiedPaymentScope», «matchesSepayAccount», «items.push».
 */
/**
 * @deprecated Kept as compatibility alias for existing imports; returns unified scope list.
 */
export function resolveAccountPurposes(account, sepayLink) {
  const scope = resolveUnifiedPaymentScope(account);
  if (!scope.assigned) return [];
  const items = [{ key: 'unified', label: scope.label, tone: 'teal' }];
  if (matchesSepayAccount(account, sepayLink)) {
    items.push({ key: 'sepay', label: 'Đối soát SePay', tone: 'primary' });
  }
  return items;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!text», «typeof navigator === 'undefined' || !navigator.clipboard?.writeText».
 * Nhận «value», «label = 'nội dung'» từ bên gọi.
 * Điểm gọi chính gồm «String», «navigator.clipboard.writeText».
 * Xử lý lỗi qua «catch».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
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
