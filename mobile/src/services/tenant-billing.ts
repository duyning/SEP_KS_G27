import { HostError, hostRequest } from './host';
export {
  TENANT_BILL_STATUS_LABELS,
  TENANT_PAYMENT_METHOD_LABELS,
  formatTenantDate,
  formatTenantMonth,
  formatTenantVnd,
} from './tenant-billing-format';

export type TenantInvoiceType = 'RENT_AND_SERVICE' | 'UTILITIES' | 'LEGACY_COMBINED';

export const TENANT_INVOICE_TYPE_LABELS: Record<TenantInvoiceType, string> = {
  RENT_AND_SERVICE: 'Tiền phòng & dịch vụ',
  UTILITIES: 'Tiền điện & nước',
  LEGACY_COMBINED: 'Hóa đơn trước đây',
};

export interface TenantBillSummary {
  id: number;
  billCode: string;
  propertyId: number;
  propertyName: string;
  roomId: number;
  roomNumber: string;
  month: string;
  kind: 'MAIN' | 'UTILITIES';
  invoiceType?: TenantInvoiceType;
  dueDate: string;
  issuedAt: string;
  status: 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED';
  overdue: boolean;
  totalAmount: string;
  paidAmount: string;
  outstanding: string;
  viewedAt?: string | null;
  pendingProofCount: number;
}

export interface TenantUtilitySnapshot {
  includesElectricity: boolean;
  electricityStart?: number | null;
  electricityEnd?: number | null;
  electricityConsumption?: number | null;
  electricityRate?: number | null;
  electricityAmount?: string;
  electricityReadOn?: string | null;
  includesWater: boolean;
  waterMode?: 'METER' | 'PER_PERSON' | 'FIXED' | null;
  waterStart?: number | null;
  waterEnd?: number | null;
  waterConsumption?: number | null;
  waterRate?: number | null;
  occupantCount?: number | null;
  waterAmount?: string;
  waterReadOn?: string | null;
}

export interface TenantPaymentRecord {
  id: number;
  paidOn: string;
  amount: string;
  method: 'CASH' | 'TRANSFER' | 'OTHER';
  note?: string | null;
  paymentSource?: string | null;
}

export interface TenantPaymentProof {
  id: number;
  amount: string;
  paidOn: string;
  reportedPaymentAt?: string | null;
  note?: string | null;
  proofImageData?: string | null;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  submissionStatus?: 'PENDING' | 'CONFIRMED' | 'REJECTED';
  confirmedAmount?: string | null;
  paymentTransactionId?: number | null;
  reviewNote?: string | null;
  reviewedAt?: string | null;
  createdAt: string;
}

export interface TenantPaymentQr {
  bankConfigured: boolean;
  paid: boolean;
  setupMethod?: 'MANUAL_ACCOUNT' | 'UPLOADED_QR' | string | null;
  qrImageUrl?: string | null;
  warningMessage?: string | null;
  bankCode?: string | null;
  bankName?: string | null;
  accountNumber?: string | null;
  accountHolder?: string | null;
  amount?: string | null;
  transferContent?: string | null;
  qrPayload?: string | null;
  qrDataUrl?: string | null;
  reconciliationMode?: string | null;
  reconciliationStatus?: string | null;
}

export interface TenantPaymentDisplay {
  showQr: boolean;
  showBankInformation: boolean;
  showTransferContent: boolean;
  paymentInstruction?: string | null;
  paymentNote?: string | null;
  allowedPaymentMethods?: 'BOTH' | 'BANK_TRANSFER' | 'CASH' | string | null;
  warningMessage?: string | null;
}

export interface TenantBillDetail {
  summary: TenantBillSummary;
  rentFrom?: string | null;
  rentThrough?: string | null;
  rentAmount: string;
  includesElectricity: boolean;
  includesWater: boolean;
  electricityAmount: string;
  waterAmount: string;
  utilitySnapshot?: TenantUtilitySnapshot | null;
  charges: { label: string; amount: string | number }[];
  payments: TenantPaymentRecord[];
  paymentProofs: TenantPaymentProof[];
  hostContact?: {
    name?: string | null;
    phone?: string | null;
    email?: string | null;
    contactInfo?: string | null;
  } | null;
  paymentQr?: TenantPaymentQr | null;
  paymentDisplay?: TenantPaymentDisplay | null;
}

export interface ProofSubmitPayload {
  amount: string;
  paidOn: string;
  reportedPaymentAt?: string | null;
  note?: string | null;
  proofImageData?: string | null;
  idempotencyKey?: string | null;
}

export async function fetchTenantBills(token: string, signal: AbortSignal): Promise<TenantBillSummary[]> {
  const data = await hostRequest<TenantBillSummary[]>('/tenant/bills', token, signal, undefined, 'GET');
  if (!Array.isArray(data)) throw new HostError('Danh sách phiếu thu từ máy chủ không hợp lệ.');
  return data;
}

export async function fetchTenantBillDetail(billId: number, token: string, signal: AbortSignal): Promise<TenantBillDetail> {
  const data = await hostRequest<TenantBillDetail>(`/tenant/bills/${billId}`, token, signal, undefined, 'GET');
  if (!data?.summary) throw new HostError('Chi tiết phiếu thu từ máy chủ không hợp lệ.');
  return data;
}

export async function submitTenantPaymentProof(
  billId: number,
  body: ProofSubmitPayload,
  token: string,
  signal: AbortSignal
): Promise<TenantBillDetail> {
  const data = await hostRequest<TenantBillDetail>(`/tenant/bills/${billId}/proofs`, token, signal, body, 'POST');
  if (!data?.summary) throw new HostError('Không gửi được yêu cầu xác nhận thanh toán.');
  return data;
}

export async function submitTenantPaymentConfirmation(
  billId: number,
  body: ProofSubmitPayload,
  token: string,
  signal: AbortSignal
): Promise<TenantBillDetail> {
  const data = await hostRequest<TenantBillDetail>(
    `/tenant/invoices/${billId}/payment-submissions`,
    token,
    signal,
    body,
    'POST'
  );
  if (!data?.summary) throw new HostError('Không thể gửi yêu cầu xác nhận thanh toán.');
  return data;
}

export async function registerPushToken(
  token: string,
  expoPushToken: string,
  platform: string,
  deviceName: string | null,
  signal: AbortSignal
): Promise<void> {
  await hostRequest('/notifications/push-tokens', token, signal, { token: expoPushToken, platform, deviceName }, 'POST');
}

export async function unregisterPushToken(token: string, expoPushToken: string, signal: AbortSignal): Promise<void> {
  await hostRequest('/notifications/push-tokens', token, signal, { token: expoPushToken }, 'DELETE');
}
