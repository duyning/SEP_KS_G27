/*
 * Module Thanh toán, hóa đơn và đặt cọc · Mobile Expo.
 * Cung cấp các thao tác phòng · hóa đơn và công nợ cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «bill-detail.tsx», «billing.tsx», «billing-sheets.tsx», «room-billing-api.ts», «room-billing-export.ts», «room-billing-export.web.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «BillKind», «InvoiceType», «BillStatus», «EmailStatus», «PaymentMethod», «BillingStatusFilter», «BillingSchedule».
 */
/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn. room-billing.ts · F01191 · docs/modules/M02.md. */
export type BillKind = 'MAIN' | 'UTILITIES';
/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn · loại. */
export type InvoiceType = 'RENT_AND_SERVICE' | 'UTILITIES' | 'LEGACY_COMBINED';
/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn. */
export type BillStatus = 'DRAFT' | 'UNPAID' | 'PARTIAL' | 'PAID' | 'CANCELLED';
/* Khai báo cấu trúc dữ liệu dùng cho email. */
export type EmailStatus = 'NOT_SENT' | 'PENDING' | 'SENT' | 'FAILED';
/* Khai báo cấu trúc dữ liệu dùng cho thanh toán. */
export type PaymentMethod = 'CASH' | 'TRANSFER' | 'OTHER';
/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export type BillingStatusFilter =
  | 'ALL'
  | 'UNPAID'
  | 'PARTIAL'
  | 'PAID'
  | 'OVERDUE'
  | 'DRAFT'
  | 'CANCELLED'
  | 'EARLIER';

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingSchedule {
  cycleMonths: number;
  dueDay: number;
  firstDueDate: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingProposedRent {
  from: string;
  through: string;
  amount: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ · điện nước. */
export interface BillingUtilityCharge {
  readOn: string;
  electricityAmount: string;
  waterAmount: string;
  electricityStart?: number | string | null;
  electricityEnd?: number | string | null;
  electricityRate?: number | string | null;
  waterMode?: string | null;
  waterStart?: number | string | null;
  waterEnd?: number | string | null;
  waterRate?: number | string | null;
  occupantCount?: number | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingCharge {
  label: string;
  amount: string | number;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn. */
export interface CoveringBillSummary {
  id: number;
  month: string;
  status: BillStatus;
  overdue: boolean;
  dueDate: string;
  rentFrom: string | null;
  rentThrough: string | null;
  totalAmount: string;
  paidAmount: string;
  outstanding: string;
  pendingProofCount: number;
  invoiceType?: InvoiceType;
}

/* Khai báo cấu trúc dữ liệu dùng cho tổng quan. */
export interface DashboardStats {
  issuedInMonthTotal: string;
  issuedInMonthCount: number;
  draftInMonthCount: number;
  collectedInMonthTotal: string;
  collectedInMonthCount: number;
  debtInMonthTotal: string;
  debtInMonthCount: number;
  overdueInMonthCount: number;
  carryoverDebtTotal: string;
  carryoverDebtCount: number;
  totalOutstandingDebt: string;
  unbilledDueTotal: string;
  unbilledDueRoomCount: number;
  missingConfigRoomCount: number;
  prepaidRoomCount: number;
  recognizedMonthlyAccrualTotal: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingCandidate {
  roomId: number;
  roomNumber: string;
  tenantName: string | null;
  floor: string | null;
  tenancyKey: string;
  startDate: string;
  ended: boolean;
  issue: string | null;
  schedule: BillingSchedule | null;
  scheduleLocked: boolean;
  rent: BillingProposedRent | null;
  dueDate: string | null;
  utilityDueDate: string | null;
  utilities: BillingUtilityCharge | null;
  suggestedCharges: BillingCharge[];
  mainBillId: number | null;
  mainIssued: boolean;
  utilityBillId: number | null;
  utilitiesAlreadyBilled: boolean;
  billingCycleMonths?: number | null;
  billingPeriodStart?: string | null;
  billingPeriodEnd?: string | null;
  paidThroughDate?: string | null;
  nextBillingDate?: string | null;
  deferredToNextMonth?: boolean;
  monthlyBillingStatus?: string | null;
  rentPrepaid?: boolean;
  canCreateServiceOnlyBill?: boolean;
  coveringBill?: CoveringBillSummary | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ · hóa đơn. */
export interface BillingBill {
  id: number;
  revision: number;
  propertyId: number;
  roomId: number;
  tenancyKey: string;
  roomNumber: string;
  tenantName: string | null;
  month: string;
  kind: BillKind;
  invoiceType?: InvoiceType;
  dueDate: string;
  issuedAt: string | null;
  status: BillStatus;
  overdue: boolean;
  rentFrom: string | null;
  rentThrough: string | null;
  rentAmount: string;
  includesUtilities: boolean;
  electricityAmount: string;
  waterAmount: string;
  charges: BillingCharge[];
  totalAmount: string;
  paidAmount: string;
  outstanding: string;
  emailStatus?: EmailStatus | null;
  emailRecipient?: string | null;
  emailSentAt?: string | null;
  emailSendCount?: number | null;
  emailLastError?: string | null;
  cancelledAt?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ · thanh toán. */
export interface BillingPayment {
  id: number;
  paidOn: string;
  amount: string;
  method: PaymentMethod;
  note: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingDetail {
  bill: BillingBill;
  payments: BillingPayment[];
}

export interface CheckoutStatement {
  tenancyId: number;
  roomNumber: string;
  tenantName: string;
  approvedAt: string | null;
  changed: boolean;
  totals: {
    start: string;
    checkout: string;
    chargedThrough: string;
    rent: string;
    services: string;
    other: string;
    electricity: string;
    water: string;
    issued: string;
    paid: string;
    collect: string;
    refund: string;
    warning: string | null;
  };
}

export interface BillingLedger {
  settlements?: CheckoutStatement[];
  month: string;
  today: string;
  candidates: BillingCandidate[];
  bills: BillingBill[];
  earlierDebt: BillingBill[];
  rentServiceStats?: DashboardStats | null;
  utilityStats?: DashboardStats | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingPeriodPayload {
  propertyId: number;
  roomId: number;
  tenancyKey: string;
  month: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingSchedulePayload {
  period: BillingPeriodPayload;
  cycleMonths: number;
  dueDay: number;
  firstDueDate: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingDraftPayload {
  period: BillingPeriodPayload;
  kind: BillKind;
  revision: number | null;
  dueDate: string;
  rentAmount: string;
  includeUtilities: boolean;
  charges: { label: string; amount: string }[];
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ · thanh toán. */
export interface BillingPaymentPayload {
  requestKey: string;
  amount: string;
  paidOn: string;
  method: PaymentMethod;
  note: string | null;
}

export const INVOICE_TYPE_LABELS: Record<InvoiceType, string> = {
  RENT_AND_SERVICE: 'Tiền phòng & dịch vụ',
  UTILITIES: 'Tiền điện & nước',
  LEGACY_COMBINED: 'Hóa đơn trước đây',
};

export const BILL_STATUS_LABELS: Record<BillStatus, string> = {
  DRAFT: 'Bản nháp',
  UNPAID: 'Chưa thanh toán',
  PARTIAL: 'Thanh toán một phần',
  PAID: 'Đã thanh toán',
  CANCELLED: 'Đã hủy',
};

export const EMAIL_STATUS_LABELS: Record<EmailStatus, string> = {
  NOT_SENT: 'Chưa gửi email',
  PENDING: 'Đang gửi email',
  SENT: 'Đã gửi email',
  FAILED: 'Gửi email lỗi',
};

export const PAYMENT_METHOD_LABELS: Record<PaymentMethod, string> = {
  CASH: 'Tiền mặt',
  TRANSFER: 'Chuyển khoản',
  OTHER: 'Khác',
};

/*
 * Điểm gọi chính gồm «replace», «String».
 * Nhận «value: string | number | bigint | null | undefined» từ bên gọi.
 * Điểm gọi trong mã gồm «vndValue», «formatVndInput», «validatePaymentInput».
 * H05567 được tham chiếu từ vndValue, formatVndInput.
 */
export function vndDigits(value: string | number | bigint | null | undefined): string {
  return String(value ?? '').replace(/[.\s,]/g, '');
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof value === 'bigint'», «value >= 0n», «/^\d+$/.test(digits)».
 * Nhận «value: string | number | bigint | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «vndDigits», «test», «BigInt».
 * Điểm gọi trong mã gồm «formatBillMoney», «billPaidPercent», «billTotals».
 * H05568 được tham chiếu từ BillDetailScreen, renderBillCard.
 */
export function vndValue(value: string | number | bigint | null | undefined): bigint {
  if (typeof value === 'bigint') return value >= 0n ? value : 0n;
  const digits = vndDigits(value);
  return /^\d+$/.test(digits) ? BigInt(digits) : 0n;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «negative».
 * Nhận «value: bigint» từ bên gọi.
 * Điểm gọi chính gồm «toString», «absStr.replace».
 * Điểm gọi trong mã gồm «formatVndInput», «formatBillMoney».
 * H05569 được tham chiếu từ formatVndInput, formatBillMoney.
 */
function groupVndBigInt(value: bigint): string {
  const negative = value < 0n;
  const absStr = (negative ? -value : value).toString();
  const grouped = absStr.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return negative ? `-${grouped}` : grouped;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits», «!/^\d+$/.test(digits)».
 * Nhận «value: string | number | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «vndDigits», «test», «String», «groupVndBigInt», «BigInt».
 * H05570 nhận thao tác từ E04806, E04807, E04822.
 */
export function formatVndInput(value: string | number | null | undefined): string {
  const digits = vndDigits(value);
  if (!digits) return '';
  if (!/^\d+$/.test(digits)) return String(value ?? '');
  return groupVndBigInt(BigInt(digits));
}

/*
 * Điểm gọi chính gồm «groupVndBigInt», «vndValue».
 * Nhận «value: string | number | bigint | null | undefined» từ bên gọi.
 * Điểm gọi trong mã gồm «validatePaymentInput».
 * H05571 được tham chiếu từ BillDetailScreen, handleRecordPayment.
 */
export function formatBillMoney(value: string | number | bigint | null | undefined): string {
  return `${groupVndBigInt(vndValue(value))}đ`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «id == null».
 * Nhận «id: number | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «padStart», «String».
 * Điểm gọi trong mã gồm «filterBills», «buildBillsCsv».
 * H05572 được tham chiếu từ BillDetailScreen, handleConfirmIssue.
 */
export function formatBillCode(id: number | null | undefined): string {
  if (id == null) return '#—';
  return `#${String(id).padStart(3, '0')}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!month || !/^\d{4}-\d{2}$/.test(month)».
 * Nhận «month?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «test», «month.split».
 * Điểm gọi trong mã gồm «buildBillsCsv».
 * H05573 được tham chiếu từ BillDetailScreen, HostBillingScreen.
 */
export function formatBillingMonthShort(month?: string | null): string {
  if (!month || !/^\d{4}-\d{2}$/.test(month)) return month || '';
  const [year, m] = month.split('-');
  return `${m}/${year}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «test», «iso.split».
 * H05574 được tham chiếu từ BillDetailScreen, renderBillCard.
 */
export function formatIsoDateShort(iso?: string | null): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso || '—';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!bill || bill.status === 'DRAFT' || bill.status === 'CANCELLED'», «total <= 0n», «paid >= total».
 * Nhận «bill: Pick<BillingBill, 'status' | 'totalAmount' | 'paidAmount'> | null» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «Number».
 * H05575 được tham chiếu từ BillDetailScreen.
 */
export function billPaidPercent(bill: Pick<BillingBill, 'status' | 'totalAmount' | 'paidAmount'> | null): number {
  if (!bill || bill.status === 'DRAFT' || bill.status === 'CANCELLED') return 0;
  const total = vndValue(bill.totalAmount);
  if (total <= 0n) return 0;
  const paid = vndValue(bill.paidAmount);
  if (paid >= total) return 100;
  if (paid <= 0n) return 0;
  const pct = Number((paid * 100n) / total);
  // Never report 100% if paid < total
  return Math.min(99, Math.max(0, pct));
}

/* Khai báo cấu trúc dữ liệu dùng cho hóa đơn và công nợ. */
export interface BillingTotals {
  total: bigint;
  paid: bigint;
  outstanding: bigint;
  issuedCount: number;
  unpaidCount: number;
  overdueCount: number;
  draftCount: number;
  paidPercent: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill.status === 'DRAFT'», «bill.status === 'CANCELLED'», «bOut > 0n».
 * Nhận «bills: readonly BillingBill[]» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «Number».
 */
/**
 * Financial KPIs strictly exclude DRAFT bills (only officially issued bills count toward debt/collection).
 */
export function billTotals(bills: readonly BillingBill[]): BillingTotals {
  let total = 0n;
  let paid = 0n;
  let outstanding = 0n;
  let issuedCount = 0;
  let unpaidCount = 0;
  let overdueCount = 0;
  let draftCount = 0;

  for (const bill of bills) {
    if (bill.status === 'DRAFT') {
      draftCount++;
      continue;
    }
    if (bill.status === 'CANCELLED') {
      continue;
    }
    const bTotal = vndValue(bill.totalAmount);
    const bPaid = vndValue(bill.paidAmount);
    const bOut = vndValue(bill.outstanding);
    total += bTotal;
    paid += bPaid;
    outstanding += bOut;
    issuedCount++;
    if (bOut > 0n) unpaidCount++;
    if (bill.overdue) overdueCount++;
  }

  let paidPercent = 0;
  if (total > 0n) {
    if (paid >= total) paidPercent = 100;
    else if (paid > 0n) paidPercent = Math.min(99, Number((paid * 100n) / total));
  }

  return {
    total,
    paid,
    outstanding,
    issuedCount,
    unpaidCount,
    overdueCount,
    draftCount,
    paidPercent,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!candidate?.utilities».
 * Nhận «candidate: BillingCandidate | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «vndValue».
 * Điểm gọi trong mã gồm «candidateNeedsSupplementalUtilities».
 * H05577 được tham chiếu từ renderCandidateCard, candidateNeedsSupplementalUtilities.
 */
export function candidateUtilitiesTotal(candidate: BillingCandidate | null | undefined): bigint {
  if (!candidate?.utilities) return 0n;
  return vndValue(candidate.utilities.electricityAmount) + vndValue(candidate.utilities.waterAmount);
}

/*
 * Điểm gọi chính gồm «Boolean», «candidateUtilitiesTotal».
 * Nhận «candidate: BillingCandidate | null | undefined» từ bên gọi.
 * Điểm gọi trong mã gồm «candidateNeedsBilling».
 * H05578 được tham chiếu từ renderCandidateCard, candidateNeedsBilling.
 */
export function candidateNeedsSupplementalUtilities(candidate: BillingCandidate | null | undefined): boolean {
  return Boolean(
    candidate &&
      !candidate.issue &&
      candidate.utilities &&
      !candidate.utilitiesAlreadyBilled &&
      !candidate.utilityBillId &&
      candidateUtilitiesTotal(candidate) > 0n
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!candidate», «candidate.issue», «!candidate.mainBillId».
 * Nhận «candidate: BillingCandidate | null | undefined» từ bên gọi.
 * Điểm gọi chính gồm «candidateNeedsSupplementalUtilities».
 */
export function candidateNeedsBilling(candidate: BillingCandidate | null | undefined): boolean {
  if (!candidate) return false;
  if (candidate.issue) return true;
  if (!candidate.mainBillId) {
    if (candidate.deferredToNextMonth || candidate.monthlyBillingStatus === 'PREPAID') {
      return candidateNeedsSupplementalUtilities(candidate);
    }
    if (candidate.coveringBill && !candidate.canCreateServiceOnlyBill) {
      return candidateNeedsSupplementalUtilities(candidate);
    }
    return true;
  }
  return candidateNeedsSupplementalUtilities(candidate);
}

/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize».
 * Nhận «text?: string | null» từ bên gọi.
 * Điểm gọi trong mã gồm «filterBills», «filterCandidates».
 * H05580 được tham chiếu từ filterBills, filterCandidates.
 */
function foldVi(text?: string | null): string {
  return (text || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'EARLIER'», «options.roomId != null && bill.roomId !== options.roomId», «status !== 'ALL' && status !== 'EARLIER'».
 * Nhận «bills: readonly BillingBill[]», «earlierDebt: readonly BillingBill[]», «options: { status?: BillingStatusFilter roomId?: number | null query?: string } = {}» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «source.filter», «formatBillCode», «hay.includes».
 * H05581 được tham chiếu từ HostBillingScreen.
 */
export function filterBills(
  bills: readonly BillingBill[],
  earlierDebt: readonly BillingBill[],
  options: {
    status?: BillingStatusFilter;
    roomId?: number | null;
    query?: string;
  } = {}
): BillingBill[] {
  const status = options.status || 'ALL';
  const source = status === 'EARLIER' ? earlierDebt : bills;
  const q = foldVi(options.query);

  return source.filter(bill => {
    if (options.roomId != null && bill.roomId !== options.roomId) return false;
    if (status !== 'ALL' && status !== 'EARLIER') {
      if (status === 'OVERDUE') {
        if (!bill.overdue) return false;
      } else if (bill.status !== status) {
        return false;
      }
    }
    if (q) {
      const code = formatBillCode(bill.id);
      const hay = foldVi(`${code} ${bill.id} p.${bill.roomNumber} phong ${bill.roomNumber} ${bill.roomNumber} ${bill.tenantName || ''}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «options.roomId != null && candidate.roomId !== options.roomId», «q», «!hay.includes(q)».
 * Nhận «candidates: readonly BillingCandidate[]», «options: { roomId?: number | null query?: string } = {}» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «candidates.filter», «hay.includes».
 * H05582 được tham chiếu từ HostBillingScreen.
 */
export function filterCandidates(
  candidates: readonly BillingCandidate[],
  options: { roomId?: number | null; query?: string } = {}
): BillingCandidate[] {
  const q = foldVi(options.query);
  return candidates.filter(candidate => {
    if (options.roomId != null && candidate.roomId !== options.roomId) return false;
    if (q) {
      const hay = foldVi(`p.${candidate.roomNumber} phong ${candidate.roomNumber} ${candidate.roomNumber} ${candidate.tenantName || ''} ${candidate.floor || ''}`);
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(n) || n < 1», «n === 1».
 * Nhận «cycleMonths?: number | null» từ bên gọi.
 * Điểm gọi chính gồm «Number».
 * H05583 được tham chiếu từ renderCandidateCard, BillingScheduleContent.
 */
export function describeCycle(cycleMonths?: number | null): string {
  const n = Number(cycleMonths);
  if (!Number.isInteger(n) || n < 1) return 'Chưa thiết lập';
  if (n === 1) return 'Hằng tháng';
  return `Mỗi ${n} tháng`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(dueDay) || dueDay < 29 || dueDay > 31», «dueDay === 31».
 * Nhận «dueDay: number» từ bên gọi.
 * H05584 được tham chiếu từ BillingScheduleContent.
 */
export function describeDueDayRule(dueDay: number): string {
  if (!Number.isInteger(dueDay) || dueDay < 29 || dueDay > 31) return '';
  return `Quy tắc ngày cuối tháng: với tháng không có ngày ${dueDay} (ví dụ tháng 2${dueDay === 31 ? ', 4, 6, 9, 11' : ''}), hạn thu tự động áp dụng vào ngày cuối cùng của tháng đó.`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!digits || !/^\d{1,20}$/.test(digits)», «amount <= 0n», «amount > maxDebt».
 * Nhận «input: { amountText: string paidOn: string todayIso: string outstanding: string | bigint }» từ bên gọi.
 * Điểm gọi chính gồm «vndValue», «vndDigits», «test», «BigInt», «formatBillMoney».
 * H05585 được tham chiếu từ BillingPaymentContent.
 */
export function validatePaymentInput(input: {
  amountText: string;
  paidOn: string;
  todayIso: string;
  outstanding: string | bigint;
}): {
  valid: boolean;
  error: string | null;
  amount: bigint;
  remainingAfter: bigint;
} {
  const maxDebt = vndValue(input.outstanding);
  const digits = vndDigits(input.amountText);
  if (!digits || !/^\d{1,20}$/.test(digits)) {
    return {
      valid: false,
      error: 'Nhập số tiền thanh toán hợp lệ (VND nguyên).',
      amount: 0n,
      remainingAfter: maxDebt,
    };
  }
  const amount = BigInt(digits);
  if (amount <= 0n) {
    return {
      valid: false,
      error: 'Số tiền thanh toán phải lớn hơn 0đ.',
      amount: 0n,
      remainingAfter: maxDebt,
    };
  }
  if (amount > maxDebt) {
    return {
      valid: false,
      error: `Số tiền vượt quá dư nợ hiện tại (${formatBillMoney(maxDebt)}).`,
      amount,
      remainingAfter: 0n,
    };
  }
  if (!input.paidOn || !/^\d{4}-\d{2}-\d{2}$/.test(input.paidOn)) {
    return {
      valid: false,
      error: 'Chọn ngày thanh toán hợp lệ.',
      amount,
      remainingAfter: maxDebt - amount,
    };
  }
  if (input.todayIso && input.paidOn > input.todayIso) {
    return {
      valid: false,
      error: 'Ngày thu tiền không thể ở tương lai.',
      amount,
      remainingAfter: maxDebt - amount,
    };
  }
  return {
    valid: true,
    error: null,
    amount,
    remainingAfter: maxDebt - amount,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isSupplemental», «!input.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)», «!/^\d{1,12}$/.test(rentDigits)».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «vndDigits», «test», «input.charges.i.label.trim», «vndValue», «cleanCharges.push», «BigInt».
 * H05586 được tham chiếu từ BillingDraftContent.
 */
export function validateDraftInput(input: {
  kind: BillKind;
  dueDate: string;
  rentText: string;
  includeUtilities: boolean;
  utilities: BillingUtilityCharge | null;
  utilitiesBlockedByOtherBill: boolean;
  charges: readonly { label: string; amount: string }[];
}): {
  valid: boolean;
  error: string | null;
  rentAmount: string;
  totalAmount: bigint;
  cleanCharges: { label: string; amount: string }[];
} {
  const isSupplemental = input.kind === 'UTILITIES';
  const rentDigits = isSupplemental ? '0' : vndDigits(input.rentText) || '0';

  if (!input.dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.dueDate)) {
    return {
      valid: false,
      error: 'Chọn hạn thanh toán hợp lệ (YYYY-MM-DD).',
      rentAmount: rentDigits,
      totalAmount: 0n,
      cleanCharges: [],
    };
  }
  if (!/^\d{1,12}$/.test(rentDigits)) {
    return {
      valid: false,
      error: 'Tiền phòng phải là số tiền VND nguyên hợp lệ.',
      rentAmount: '0',
      totalAmount: 0n,
      cleanCharges: [],
    };
  }

  const cleanCharges: { label: string; amount: string }[] = [];
  if (!isSupplemental) {
    for (let i = 0; i < input.charges.length; i++) {
      const label = input.charges[i].label.trim();
      const amount = vndDigits(input.charges[i].amount);
      if (!label || !/^\d{1,12}$/.test(amount) || vndValue(amount) <= 0n) {
        return {
          valid: false,
          error: `Kiểm tra tên khoản phí và số tiền lớn hơn 0đ ở dòng phí #${i + 1}.`,
          rentAmount: rentDigits,
          totalAmount: 0n,
          cleanCharges: [],
        };
      }
      cleanCharges.push({ label, amount });
    }
  }

  if (input.includeUtilities) {
    if (!input.utilities) {
      return {
        valid: false,
        error: 'Điện nước kỳ này chưa được chốt trong mục Ghi điện nước.',
        rentAmount: rentDigits,
        totalAmount: 0n,
        cleanCharges,
      };
    }
    if (input.utilitiesBlockedByOtherBill) {
      return {
        valid: false,
        error: 'Khoản điện nước kỳ này đã nằm trong phiếu khác — không thể tính trùng.',
        rentAmount: rentDigits,
        totalAmount: 0n,
        cleanCharges,
      };
    }
  }

  const rentVal = BigInt(rentDigits);
  const utilVal =
    input.includeUtilities && input.utilities
      ? vndValue(input.utilities.electricityAmount) + vndValue(input.utilities.waterAmount)
      : 0n;
  const chargesVal = cleanCharges.reduce((sum, item) => sum + BigInt(item.amount), 0n);
  const totalAmount = rentVal + utilVal + chargesVal;

  if (totalAmount <= 0n) {
    return {
      valid: false,
      error: 'Phiếu thu phải có tổng số tiền lớn hơn 0đ.',
      rentAmount: rentDigits,
      totalAmount,
      cleanCharges,
    };
  }

  return {
    valid: true,
    error: null,
    rentAmount: rentDigits,
    totalAmount,
    cleanCharges,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isInteger(input.cycleMonths) || input.cycleMonths < 1 || input.cycleMonths > 24», «!Number.isInteger(input.dueDay) || input.dueDay < 1 || input.dueDay > 31», «!input.firstDueDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.firstDueDate)».
 * Nhận «input: { cycleMonths: number dueDay: number firstDueDate: string }» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * H05587 được tham chiếu từ handleSave.
 */
export function validateScheduleInput(input: {
  cycleMonths: number;
  dueDay: number;
  firstDueDate: string;
}): string | null {
  if (!Number.isInteger(input.cycleMonths) || input.cycleMonths < 1 || input.cycleMonths > 24) {
    return 'Chọn chu kỳ thu tiền từ 1 đến 24 tháng.';
  }
  if (!Number.isInteger(input.dueDay) || input.dueDay < 1 || input.dueDay > 31) {
    return 'Ngày thu dự định phải từ ngày 1 đến ngày 31.';
  }
  if (!input.firstDueDate || !/^\d{4}-\d{2}-\d{2}$/.test(input.firstDueDate)) {
    return 'Chọn hạn thanh toán lần đầu hợp lệ.';
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof globalThis.crypto?.randomUUID === 'function'», «typeof globalThis.crypto?.getRandomValues === 'function'».
 * Điểm gọi chính gồm «toLowerCase», «globalThis.crypto.randomUUID», «globalThis.crypto.getRandomValues», «join», «str.slice».
 */
/**
 * Generates an RFC 4122 lowercase UUID v4 matching RoomBillingRequest.Payment.requestKey.
 */
export function generatePaymentRequestKey(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID().toLowerCase();
  }
  /*
   * Điểm gọi chính gồm «padStart», «n.toString».
   * Nhận «n: number» từ bên gọi.
   */
  const hex = (n: number) => n.toString(16).padStart(2, '0');
  const bytes = new Uint8Array(16);
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const str = Array.from(bytes, hex).join('');
  return `${str.slice(0, 8)}-${str.slice(8, 12)}-${str.slice(12, 16)}-${str.slice(16, 20)}-${str.slice(20)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «bill.kind === 'UTILITIES'», «bill.overdue», «bill.includesUtilities».
 * Nhận «bills: readonly BillingBill[]», «meta: { propertyName?: string month?: string } = {}» từ bên gọi.
 * Điểm gọi chính gồm «bills.map», «formatBillCode», «formatBillingMonthShort», «join», «map», «cols.map».
 * H05590 được tham chiếu từ exportBillsCsvReport.
 */
export function buildBillsCsv(
  bills: readonly BillingBill[],
  meta: { propertyName?: string; month?: string } = {}
): string {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «/[",\n\r]/.test(str)».
   * Nhận «value: unknown» từ bên gọi.
   * Điểm gọi chính gồm «String», «test», «str.replace».
   */
  const escape = (value: unknown) => {
    const str = String(value ?? '');
    return /[",\n\r]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const header = [
    'Mã phiếu',
    'Nhà trọ',
    'Phòng',
    'Người thuê',
    'Kỳ thu',
    'Loại phiếu',
    'Hạn thanh toán',
    'Trạng thái thanh toán',
    'Quá hạn',
    'Tiền phòng (đ)',
    'Tiền điện (đ)',
    'Tiền nước (đ)',
    'Tổng phải thu (đ)',
    'Đã thu (đ)',
    'Còn thiếu (đ)',
  ];
  const rows = bills.map(bill => [
    formatBillCode(bill.id),
    meta.propertyName || '',
    `P.${bill.roomNumber}`,
    bill.tenantName || '',
    formatBillingMonthShort(bill.month || meta.month),
    bill.kind === 'UTILITIES' ? 'Điện nước bổ sung' : 'Phiếu chính',
    bill.dueDate || '',
    BILL_STATUS_LABELS[bill.status] || bill.status,
    bill.overdue ? 'Quá hạn' : 'Không',
    bill.rentAmount || '0',
    bill.includesUtilities ? bill.electricityAmount || '0' : '0',
    bill.includesUtilities ? bill.waterAmount || '0' : '0',
    bill.totalAmount || '0',
    bill.status === 'DRAFT' ? '0' : bill.paidAmount || '0',
    bill.status === 'DRAFT' ? '0' : bill.outstanding || '0',
  ]);
  return '\uFEFF' + [header, ...rows].map(cols => cols.map(escape).join(',')).join('\r\n');
}
