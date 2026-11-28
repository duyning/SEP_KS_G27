import { getApiBase } from './accommodations';
import { HostError, hostRequest } from './host';

export type PaymentSetupMethod = 'MANUAL_ACCOUNT' | 'UPLOADED_QR';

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

export interface QrUploadResult {
  assetId: string;
  qrImageUrl: string;
  qrImageDataUrl: string;
  contentType: string;
  sizeBytes: number;
  warningMessage: string;
}

export async function fetchSupportedBanks(token: string, signal: AbortSignal, q = ''): Promise<BankDirectoryItem[]> {
  const qs = q.trim() ? `?q=${encodeURIComponent(q.trim())}` : '';
  return hostRequest<BankDirectoryItem[]>(`/banks${qs}`, token, signal, undefined, 'GET');
}

export async function fetchHostBankAccounts(token: string, signal: AbortSignal): Promise<HostBankAccountListResponse> {
  return hostRequest<HostBankAccountListResponse>('/host/payment-accounts', token, signal, undefined, 'GET');
}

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

export async function setDefaultHostBankAccount(id: number, token: string, signal: AbortSignal) {
  return hostRequest(`/host/payment-accounts/${id}/default`, token, signal, undefined, 'PATCH');
}
