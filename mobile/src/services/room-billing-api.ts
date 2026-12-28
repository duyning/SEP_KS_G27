/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác phòng · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «host.ts», «room-billing.ts».
 * Được tham chiếu từ «bill-detail.tsx», «billing.tsx», «room-tenancy-sheets.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «validateLedger», «fetchBillingLedger», «fetchBillingDetail», «saveBillingSchedule», «saveBillingDraft», «issueBillingBill», «recordBillingPayment».
 * room-billing-api.ts · F01188 · docs/modules/M02.md.
 */
import { HostError, hostRequest } from './host';
import type {
  BillingBill,
  BillingDetail,
  BillingDraftPayload,
  BillingLedger,
  CheckoutStatement,
  BillingPaymentPayload,
  BillingSchedulePayload,
} from './room-billing';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «data: unknown» từ bên gọi.
 * Xử lý lỗi qua «HostError».
 * Điểm gọi trong mã gồm «fetchBillingLedger», «saveBillingSchedule».
 * H05555 được tham chiếu từ fetchBillingLedger, saveBillingSchedule.
 */
function validateLedger(data: unknown): BillingLedger {
  const c = data as Partial<BillingLedger> | null;
  if (
    !c ||
    typeof c.month !== 'string' ||
    !Array.isArray(c.candidates) ||
    !Array.isArray(c.bills) ||
    !Array.isArray(c.earlierDebt)
  ) {
    throw new HostError('Dữ liệu phiếu thu và công nợ từ máy chủ không hợp lệ.');
  }
  return c as BillingLedger;
}

export function approveSettlement(propertyId: number, item: CheckoutStatement, token: string, signal: AbortSignal) {
  return hostRequest<CheckoutStatement>(
    `/host/room-billing/settlements/${item.tenancyId}/approve?propertyId=${propertyId}`,
    token, signal, item.totals, 'POST'
  );
}

export async function fetchBillingLedger(
  propertyId: number,
  month: string,
  token: string,
  signal: AbortSignal
): Promise<BillingLedger> {
  const qs = new URLSearchParams({ propertyId: String(propertyId), month }).toString();
  const data = await hostRequest<BillingLedger>(
    `/host/room-billing?${qs}`,
    token,
    signal,
    undefined,
    'GET'
  );
  return validateLedger(data);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data?.bill || !Array.isArray(data.payments)».
 * Nhận «billId: number», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05557 được tham chiếu từ fetchDetail.
 */
export async function fetchBillingDetail(
  billId: number,
  token: string,
  signal: AbortSignal
): Promise<BillingDetail> {
  const data = await hostRequest<BillingDetail>(
    `/host/room-billing/${billId}`,
    token,
    signal,
    undefined,
    'GET'
  );
  if (!data?.bill || !Array.isArray(data.payments)) {
    throw new HostError('Chi tiết phiếu thu từ máy chủ không hợp lệ.');
  }
  return data;
}

/*
 * Điểm gọi chính gồm «hostRequest», «validateLedger».
 * Nhận «body: BillingSchedulePayload», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05558 được tham chiếu từ handleSaveSchedule.
 */
export async function saveBillingSchedule(
  body: BillingSchedulePayload,
  token: string,
  signal: AbortSignal
): Promise<BillingLedger> {
  const data = await hostRequest<BillingLedger>(
    '/host/room-billing/schedule',
    token,
    signal,
    body,
    'PUT'
  );
  return validateLedger(data);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data || !Number.isSafeInteger(data.id)».
 * Nhận «body: BillingDraftPayload», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05559 được tham chiếu từ handleSaveDraft, handleSaveAndIssue.
 */
export async function saveBillingDraft(
  body: BillingDraftPayload,
  token: string,
  signal: AbortSignal
): Promise<BillingBill> {
  const data = await hostRequest<BillingBill>(
    '/host/room-billing/draft',
    token,
    signal,
    body,
    'PUT'
  );
  if (!data || !Number.isSafeInteger(data.id)) {
    throw new HostError('Không nhận được mã phiếu thu sau khi lưu bản nháp.');
  }
  return data;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data || !Number.isSafeInteger(data.id)».
 * Nhận «billId: number», «revision: number», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05560 được tham chiếu từ handleConfirmIssue, handleSaveAndIssue.
 */
export async function issueBillingBill(
  billId: number,
  revision: number,
  token: string,
  signal: AbortSignal
): Promise<BillingBill> {
  const data = await hostRequest<BillingBill>(
    `/host/room-billing/${billId}/issue`,
    token,
    signal,
    { revision },
    'POST'
  );
  if (!data || !Number.isSafeInteger(data.id)) {
    throw new HostError('Không xác nhận được trạng thái phát hành phiếu thu.');
  }
  return data;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data?.bill || !Array.isArray(data.payments)».
 * Nhận «billId: number», «body: BillingPaymentPayload», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05561 được tham chiếu từ handleRecordPayment.
 */
export async function recordBillingPayment(
  billId: number,
  body: BillingPaymentPayload,
  token: string,
  signal: AbortSignal
): Promise<BillingDetail> {
  const data = await hostRequest<BillingDetail>(
    `/host/room-billing/${billId}/payments`,
    token,
    signal,
    body,
    'POST'
  );
  if (!data?.bill || !Array.isArray(data.payments)) {
    throw new HostError('Không xác nhận được kết quả ghi nhận thanh toán.');
  }
  return data;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ · email. */
export interface BillingEmailSendResult {
  billId: number;
  success: boolean;
  message?: string | null;
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «billId: number», «requestKey: string», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05562 được tham chiếu từ handleSendEmail.
 */
export async function sendBillingEmail(
  billId: number,
  requestKey: string,
  token: string,
  signal: AbortSignal
): Promise<BillingEmailSendResult> {
  return hostRequest<BillingEmailSendResult>(
    `/host/room-billing/${billId}/send-email`,
    token,
    signal,
    { requestKey },
    'POST'
  );
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «billId: number», «requestKey: string», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05563 được tham chiếu từ handleSendEmail.
 */
export async function remindBillingEmail(
  billId: number,
  requestKey: string,
  token: string,
  signal: AbortSignal
): Promise<BillingEmailSendResult> {
  return hostRequest<BillingEmailSendResult>(
    `/host/room-billing/${billId}/remind-email`,
    token,
    signal,
    { requestKey },
    'POST'
  );
}

/*
 * Điểm gọi chính gồm «hostRequest».
 * Nhận «billId: number», «reason: string | null», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
export async function cancelBillingBill(
  billId: number,
  reason: string | null,
  token: string,
  signal: AbortSignal
): Promise<BillingBill> {
  return hostRequest<BillingBill>(
    `/host/room-billing/${billId}/cancel`,
    token,
    signal,
    { reason },
    'POST'
  );
}
