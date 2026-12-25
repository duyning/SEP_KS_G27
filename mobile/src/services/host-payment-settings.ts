/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác chủ trọ · thanh toán · cấu hình cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «host.ts».
 * Được tham chiếu từ «payment-settings.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PaymentSetupMethod», «BankDirectoryItem», «HostBankAccountSummary», «HostBankAccountListResponse», «QrUploadResult», «fetchSupportedBanks», «fetchHostBankAccounts».
 * host-payment-settings.ts · F01159 · docs/modules/M02.md.
 */
import { getApiBase } from './accommodations';
import { HostError, hostRequest } from './host';

/* Khai báo cấu trúc dữ liệu dùng cho thanh toán. */
export type PaymentSetupMethod = 'MANUAL_ACCOUNT' | 'UPLOADED_QR';

/* Khai báo cấu trúc dữ liệu dùng cho ngân hàng. */
export interface BankDirectoryItem {
  bin: string;
  bankCode: string;
  name: string;
  shortName: string;
  logoUrl?: string | null;
  transferSupported: boolean;
  lookupSupported: boolean;
  active: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · ngân hàng · tài khoản. */
export interface HostBankAccountSummary {
  id: number;
  setupMethod: PaymentSetupMethod;
  bankBin?: string | null;
  bankCode?: string | null;
  bankName?: string | null;
  bankShortName?: string | null;
  bankLogoUrl?: string | null;
  nickname?: string | null;
  accountHolder?: string | null;
  maskedAccountNumber?: string | null;
  qrImageId?: string | null;
  qrImageUrl?: string | null;
  status: 'ACTIVE' | 'INACTIVE';
  defaultAccount: boolean;
  assignedProperties: { propertyId: number; name: string; mode: string }[];
  unpaidInvoiceCount: number;
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · ngân hàng · tài khoản. */
export interface HostBankAccountListResponse {
  summary: {
    totalAccounts: number;
    activeAccounts: number;
    propertiesWithAccount: number;
    propertiesWithoutAccount: number;
    propertiesWithInvalidAccount: number;
  };
  accounts: HostBankAccountSummary[];
}

/* Khai báo cấu trúc dữ liệu dùng cho mã QR. */
export interface QrUploadResult {
  assetId: string;
  qrImageUrl: string;
  qrImageDataUrl: string;
  contentType: string;
  sizeBytes: number;
  warningMessage: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «q.trim()».
 * Nhận «token: string», «signal: AbortSignal», «q = ''» từ bên gọi.
 * Điểm gọi chính gồm «q.trim», «encodeURIComponent», «hostRequest».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05271 được tham chiếu từ fetchAll.
 */
export async function fetchSupportedBanks(token: string, signal: AbortSignal, q = ''): Promise<BankDirectoryItem[]> {
  const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return hostRequest<BankDirectoryItem[]>(`/banks${qs}`, token, signal, undefined, 'GET');
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05272 được tham chiếu từ fetchAll.
 */
export async function fetchHostBankAccounts(token: string, signal: AbortSignal): Promise<HostBankAccountListResponse> {
  return hostRequest<HostBankAccountListResponse>('/host/payment-accounts', token, signal, undefined, 'GET');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «!response.ok || result?.success !== true || !result?.data?.assetId».
 * Nhận «file: { uri: string name?: string type?: string }», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «form.append», «fetch», «getApiBase», «catch», «response.json».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05273 được tham chiếu từ handlePickQrImage.
 */
export async function uploadHostPaymentQrImage(
  file: { uri: string; name?: string; type?: string },
  token: string,
  signal: AbortSignal
): Promise<QrUploadResult> {
  if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
  const form = new FormData();
  form.append('file', {
    uri: file.uri,
    name: file.name || 'payment-qr.png',
    type: file.type || 'image/png',
  } as unknown as Blob);

  const response = await fetch(`${getApiBase()}/api/host/payment-accounts/qr-upload`, {
    method: 'POST',
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/json',
    },
    body: form,
  });
  const result = await response.json().catch(() => null);
  if (!response.ok || result?.success !== true || !result?.data?.assetId) {
    throw new HostError(result?.message || 'Không thể tải lên ảnh mã QR.', response.status);
  }
  return result.data as QrUploadResult;
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «giá trị theo khai báo», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05274 được tham chiếu từ handleCreate.
 */
export async function createHostBankAccount(
  body: {
    setupMethod: PaymentSetupMethod;
    bankBin?: string | null;
    accountNumber?: string | null;
    accountHolder?: string | null;
    nickname?: string | null;
    qrImageId?: string | null;
    setAsDefault?: boolean;
  },
  token: string,
  signal: AbortSignal
) {
  return hostRequest('/host/payment-accounts', token, signal, body, 'POST');
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «id: number», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05275 được tham chiếu từ handleSetDefault.
 */
export async function setDefaultHostBankAccount(id: number, token: string, signal: AbortSignal) {
  return hostRequest(`/host/payment-accounts/${id}/default`, token, signal, undefined, 'PATCH');
}
