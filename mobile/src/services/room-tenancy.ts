/*
 * Module Hợp đồng, thuê phòng và định danh · Mobile Expo.
 * Cung cấp các thao tác phòng · đợt thuê cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «host.ts», «room-billing.ts».
 * Được tham chiếu từ «contract-create.tsx», «room.tsx», «contract-wizard-steps.tsx», «date-picker-sheet.tsx», «room-tenancy-panel.tsx», «room-tenancy-sheets.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomOccupant», «RoomTenancy», «RoomTenancyProfile», «RoomTenancyMutationResult», «RoomTenancyDebtSummary», «isValidIsoDate», «normalizePhoneDigits».
 * room-tenancy.ts · F01199 · docs/modules/M03.md.
 */
import { HostError, hostRequest, type HostRoom } from './host';
import type { BillingLedger } from './room-billing';

/* Khai báo cấu trúc dữ liệu dùng cho phòng · người ở. */
export interface RoomOccupant {
  id: number | null;
  name: string;
  phone: string | null;
  joinedOn: string;
  leftOn: string | null;
  primaryTenant: boolean;
}

/* Khai báo cấu trúc dữ liệu dùng cho phòng · đợt thuê. */
export interface RoomTenancy {
  key: string;
  startDate: string;
  endDate: string;
  closedDate: string | null;
  monthlyRent: number | null;
  deposit: number | null;
  contractId: number | null;
  landlordSigned: boolean;
  tenantSigned: boolean;
  occupants: RoomOccupant[];
}

/* Khai báo cấu trúc dữ liệu dùng cho phòng · đợt thuê. */
export interface RoomTenancyProfile {
  today: string;
  current: RoomTenancy | null;
  history: RoomTenancy[];
}

/* Khai báo cấu trúc dữ liệu dùng cho phòng · đợt thuê. */
export interface RoomTenancyMutationResult {
  room?: HostRoom;
  profile: RoomTenancyProfile;
}

/* Khai báo cấu trúc dữ liệu dùng cho phòng · đợt thuê. */
export interface RoomTenancyDebtSummary {
  unpaidBillCount: number;
  totalOutstandingVnd: number;
  hasOverdue: boolean;
  checkedMonth: string;
}

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const PHONE_RE = /^[+0-9 ().-]{8,20}$/;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ISO_DATE_RE.test(raw)».
 * Nhận «value?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «trim», «String», «ISO_DATE_RE.test», «map», «raw.split», «Date.UTC».
 * Điểm gọi trong mã gồm «defaultOccupantJoinDate», «validateStartTenancyInput», «validateAddOccupantInput».
 * H05664 được tham chiếu từ IsoDatePickerContent, isDisabled.
 */
export function isValidIsoDate(value?: string | null): boolean {
  const raw = String(value ?? '').trim();
  if (!ISO_DATE_RE.test(raw)) return false;
  const [y, m, d] = raw.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «digits.startsWith('84') && digits.length === 11».
 * Nhận «value?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «replace», «String», «digits.startsWith», «digits.slice».
 * Điểm gọi trong mã gồm «validateStartTenancyInput», «validateAddOccupantInput».
 * H05665 được tham chiếu từ validateContractWizardDraft, validateStartTenancyInput.
 */
export function normalizePhoneDigits(value?: string | null): string {
  const digits = String(value ?? '').replace(/\D/g, '');
  if (digits.startsWith('84') && digits.length === 11) {
    return `0${digits.slice(2)}`;
  }
  return digits;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «parts.length === 0», «parts.length === 1».
 * Nhận «name?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «filter», «split», «trim», «String», «toUpperCase», «parts.slice».
 * H05666 được tham chiếu từ OccupantRow.
 */
export function occupantInitials(name?: string | null): string {
  const parts = String(name ?? '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'NT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[parts.length - 2][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!tenancy.contractId», «tenancy.landlordSigned && tenancy.tenantSigned», «tenancy.landlordSigned».
 * Nhận «tenancy: Pick< RoomTenancy, 'contractId' | 'landlordSigned' | 'tenantSigned' >» từ bên gọi.
 * H05667 được tham chiếu từ RoomCurrentTenancyPanel.
 */
export function tenancyContractStatusMeta(tenancy: Pick<
  RoomTenancy,
  'contractId' | 'landlordSigned' | 'tenantSigned'
>): {
  hasContract: boolean;
  label: string;
  tone: 'success' | 'warning' | 'neutral';
} {
  if (!tenancy.contractId) {
    return { hasContract: false, label: 'Chưa có hợp đồng', tone: 'neutral' };
  }
  if (tenancy.landlordSigned && tenancy.tenantSigned) {
    return { hasContract: true, label: 'Hai bên đã ký (2/2)', tone: 'success' };
  }
  if (tenancy.landlordSigned) {
    return { hasContract: true, label: 'Chủ trọ đã ký · Chờ bên thuê', tone: 'warning' };
  }
  if (tenancy.tenantSigned) {
    return { hasContract: true, label: 'Bên thuê đã ký · Chờ chủ trọ', tone: 'warning' };
  }
  return { hasContract: true, label: 'Chưa ký (0/2)', tone: 'warning' };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(tenancy.occupants)».
 * Nhận «tenancy: Pick<RoomTenancy, 'occupants'>» từ bên gọi.
 * Điểm gọi chính gồm «list.filter», «Boolean», «list.find».
 * H05668 được tham chiếu từ RoomCurrentTenancyPanel, RoomTenancyHistoryPanel.
 */
export function splitTenancyOccupants(tenancy: Pick<RoomTenancy, 'occupants'>): {
  primary: RoomOccupant | null;
  active: RoomOccupant[];
  former: RoomOccupant[];
} {
  const list = Array.isArray(tenancy.occupants) ? tenancy.occupants : [];
  const active = list.filter(person => !person.leftOn);
  const former = list.filter(person => Boolean(person.leftOn));
  const primary = list.find(person => person.primaryTenant) ?? list[0] ?? null;
  return { primary, active, former };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidIsoDate(today)», «today < lease.startDate», «today > lease.endDate».
 * Nhận «today: string», «lease: Pick<RoomTenancy, 'startDate' | 'endDate'>» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate».
 * H05669 được tham chiếu từ TenancyAddOccupantContent.
 */
export function defaultOccupantJoinDate(
  today: string,
  lease: Pick<RoomTenancy, 'startDate' | 'endDate'>
): string {
  if (!isValidIsoDate(today)) return lease.startDate;
  if (today < lease.startDate) return lease.startDate;
  if (today > lease.endDate) return lease.endDate;
  return today;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «lease.startDate <= today», «person.leftOn && person.leftOn > min && person.leftOn <= today».
 * Nhận «today: string», «lease: Pick<RoomTenancy, 'startDate' | 'occupants'>» từ bên gọi.
 * Điểm gọi trong mã gồm «validateCloseTenancyDate».
 * H05670 được tham chiếu từ TenancyCloseContent, validateCloseTenancyDate.
 */
export function earliestTenancyCloseDate(
  today: string,
  lease: Pick<RoomTenancy, 'startDate' | 'occupants'>
): string {
  let min = lease.startDate <= today ? lease.startDate : today;
  for (const person of lease.occupants || []) {
    if (person.leftOn && person.leftOn > min && person.leftOn <= today) {
      min = person.leftOn;
    }
  }
  return min;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «name.length < 2 || name.length > 150», «!PHONE_RE.test(phone) || normalizePhoneDigits(phone).length < 8», «!isValidIsoDate(input.startDate)».
 * Nhận «input: { name: string phone: string startDate: string endDate: string }» từ bên gọi.
 * Điểm gọi chính gồm «input.name.trim», «input.phone.trim», «PHONE_RE.test», «normalizePhoneDigits», «isValidIsoDate».
 * H05671 được tham chiếu từ handleSubmit.
 */
export function validateStartTenancyInput(input: {
  name: string;
  phone: string;
  startDate: string;
  endDate: string;
}): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const phone = input.phone.trim();

  if (name.length < 2 || name.length > 150) {
    errors.name = 'Nhập họ tên người thuê chính từ 2 đến 150 ký tự.';
  }
  if (!PHONE_RE.test(phone) || normalizePhoneDigits(phone).length < 8) {
    errors.phone = 'Nhập số điện thoại hợp lệ (từ 8 đến 20 ký tự).';
  }
  if (!isValidIsoDate(input.startDate)) {
    errors.startDate = 'Chọn ngày bắt đầu thuê hợp lệ.';
  }
  if (!isValidIsoDate(input.endDate)) {
    errors.endDate = 'Chọn ngày dự kiến kết thúc hợp lệ.';
  } else if (isValidIsoDate(input.startDate) && input.endDate < input.startDate) {
    errors.endDate = 'Ngày kết thúc phải bằng hoặc sau ngày bắt đầu thuê.';
  }
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «name.length < 2 || name.length > 150», «phone && (!PHONE_RE.test(phone) || normalizePhoneDigits(phone).length < 8)», «!isValidIsoDate(input.joinedOn)».
 * Nhận «input: { name: string phone: string joinedOn: string }», «lease: Pick<RoomTenancy, 'startDate' | 'endDate' | 'occupants'>» từ bên gọi.
 * Điểm gọi chính gồm «input.name.trim», «input.phone.trim», «PHONE_RE.test», «normalizePhoneDigits», «isValidIsoDate», «some».
 * H05672 được tham chiếu từ handleSubmit.
 */
export function validateAddOccupantInput(
  input: { name: string; phone: string; joinedOn: string },
  lease: Pick<RoomTenancy, 'startDate' | 'endDate' | 'occupants'>
): Record<string, string> {
  const errors: Record<string, string> = {};
  const name = input.name.trim();
  const phone = input.phone.trim();

  if (name.length < 2 || name.length > 150) {
    errors.name = 'Nhập họ tên người ở cùng từ 2 đến 150 ký tự.';
  }
  if (phone && (!PHONE_RE.test(phone) || normalizePhoneDigits(phone).length < 8)) {
    errors.phone = 'Số điện thoại chưa hợp lệ (8–20 ký tự) hoặc để trống.';
  }
  if (!isValidIsoDate(input.joinedOn)) {
    errors.joinedOn = 'Chọn ngày chuyển vào hợp lệ.';
  } else if (input.joinedOn < lease.startDate || input.joinedOn > lease.endDate) {
    errors.joinedOn = 'Ngày chuyển vào phải nằm trong kỳ thuê hiện tại.';
  }

  if (!errors.name && !errors.phone) {
    const targetDigits = phone ? normalizePhoneDigits(phone) : '';
    const duplicated = (lease.occupants || []).some(
      person =>
        !person.leftOn &&
        person.name.trim().toLowerCase() === name.toLowerCase() &&
        normalizePhoneDigits(person.phone) === targetDigits
    );
    if (duplicated) {
      errors.name = 'Người này đã có trong danh sách đang ở của đợt thuê.';
    }
  }
  return errors;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidIsoDate(date)», «date < person.joinedOn || date > today».
 * Nhận «date: string», «person: Pick<RoomOccupant, 'joinedOn'>», «today: string» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate».
 * H05673 được tham chiếu từ handleConfirm.
 */
export function validateOccupantLeaveDate(
  date: string,
  person: Pick<RoomOccupant, 'joinedOn'>,
  today: string
): string | null {
  if (!isValidIsoDate(date)) return 'Chọn ngày rời phòng hợp lệ.';
  if (date < person.joinedOn || date > today) {
    return 'Chọn ngày rời phòng từ ngày vào ở đến hôm nay.';
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidIsoDate(date)», «date > today», «date < earliest».
 * Nhận «date: string», «lease: Pick<RoomTenancy, 'startDate' | 'occupants'>», «today: string» từ bên gọi.
 * Điểm gọi chính gồm «isValidIsoDate», «earliestTenancyCloseDate».
 * H05674 được tham chiếu từ handleSubmit.
 */
export function validateCloseTenancyDate(
  date: string,
  lease: Pick<RoomTenancy, 'startDate' | 'occupants'>,
  today: string
): string | null {
  if (!isValidIsoDate(date)) return 'Chọn ngày trả phòng thực tế hợp lệ.';
  const earliest = earliestTenancyCloseDate(today, lease);
  if (date > today) return 'Ngày trả phòng không được lớn hơn hôm nay.';
  if (date < earliest) {
    return 'Ngày trả phòng phải từ ngày bắt đầu thuê (và sau ngày rời phòng gần nhất) đến hôm nay.';
  }
  return null;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!ledger», «bill.roomId !== roomId || seen.has(bill.id)», «bill.status === 'DRAFT' || bill.status === 'PAID'».
 * Nhận «ledger: Pick<BillingLedger, 'month' | 'bills' | 'earlierDebt'> | null | undefined», «roomId: number» từ bên gọi.
 * Điểm gọi chính gồm «seen.has», «seen.add», «Number».
 */
/**
 * Summarizes unpaid/partial bills for a specific room from the billing ledger
 * so the End Tenancy confirmation sheet displays accurate debt obligations.
 */
export function summarizeRoomOutstandingDebt(
  ledger: Pick<BillingLedger, 'month' | 'bills' | 'earlierDebt'> | null | undefined,
  roomId: number
): RoomTenancyDebtSummary | null {
  if (!ledger) return null;
  const seen = new Set<number>();
  let unpaidBillCount = 0;
  let totalOutstandingVnd = 0;
  let hasOverdue = false;

  const inspectList = [...(ledger.bills || []), ...(ledger.earlierDebt || [])];
  for (const bill of inspectList) {
    if (bill.roomId !== roomId || seen.has(bill.id)) continue;
    seen.add(bill.id);
    if (bill.status === 'DRAFT' || bill.status === 'PAID') continue;
    const outstanding = Number(bill.outstanding ?? 0);
    if (Number.isFinite(outstanding) && outstanding > 0) {
      unpaidBillCount += 1;
      totalOutstandingVnd += Math.round(outstanding);
      if (bill.overdue) hasOverdue = true;
    }
  }

  return {
    unpaidBillCount,
    totalOutstandingVnd,
    hasOverdue,
    checkedMonth: ledger.month,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ».
 * Nhận «value: unknown» từ bên gọi.
 * Xử lý lỗi qua «HostError».
 * Điểm gọi trong mã gồm «fetchRoomTenancyProfile», «startRoomTenancy», «addRoomOccupant».
 * H05676 được tham chiếu từ fetchRoomTenancyProfile, startRoomTenancy.
 */
function validateTenancyProfile(value: unknown): RoomTenancyProfile {
  const obj = value as Partial<RoomTenancyProfile> | null | undefined;
  if (
    !obj ||
    typeof obj.today !== 'string' ||
    !Array.isArray(obj.history) ||
    (obj.current != null && typeof obj.current.key !== 'string')
  ) {
    throw new HostError('Dữ liệu hồ sơ đợt thuê từ máy chủ không hợp lệ.', 502);
  }
  return obj as RoomTenancyProfile;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(roomId) || roomId < 1».
 * Nhận «roomId: number», «token: string», «signal: AbortSignal» từ bên gọi.
 * Điểm gọi chính gồm «hostRequest», «validateTenancyProfile».
 * Xử lý lỗi qua «HostError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05677 được tham chiếu từ ContractCreateContent, RoomDetailView.
 */
export async function fetchRoomTenancyProfile(
  roomId: number,
  token: string,
  signal: AbortSignal
): Promise<RoomTenancyProfile> {
  if (!Number.isSafeInteger(roomId) || roomId < 1) {
    throw new HostError('Mã phòng không hợp lệ.', 400);
  }
  const data = await hostRequest<RoomTenancyProfile>(
    `/host/rooms/${roomId}/tenancies`,
    token,
    signal
  );
  return validateTenancyProfile(data);
}

/*
 * Điểm gọi chính gồm «hostRequest», «validateTenancyProfile».
 * Nhận «roomId: number», «payload: { name: string phone: string startDate: string endDate: string }», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05678 được tham chiếu từ handleStartTenancy.
 */
export async function startRoomTenancy(
  roomId: number,
  payload: { name: string; phone: string; startDate: string; endDate: string },
  token: string,
  signal: AbortSignal
): Promise<RoomTenancyMutationResult> {
  const data = await hostRequest<{ room?: HostRoom; profile?: RoomTenancyProfile }>(
    `/host/rooms/${roomId}/tenancies`,
    token,
    signal,
    payload,
    'POST'
  );
  const profile = validateTenancyProfile(data?.profile ?? data);
  return { room: data?.room, profile };
}

/*
 * Điểm gọi chính gồm «hostRequest», «encodeURIComponent», «validateTenancyProfile».
 * Nhận «roomId: number», «tenancyKey: string», «payload: { name: string phone: string | null joinedOn: string }», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05679 được tham chiếu từ handleAddOccupant.
 */
export async function addRoomOccupant(
  roomId: number,
  tenancyKey: string,
  payload: { name: string; phone: string | null; joinedOn: string },
  token: string,
  signal: AbortSignal
): Promise<RoomTenancyProfile> {
  const data = await hostRequest<RoomTenancyProfile>(
    `/host/rooms/${roomId}/tenancies/${encodeURIComponent(tenancyKey)}/occupants`,
    token,
    signal,
    payload,
    'POST'
  );
  return validateTenancyProfile(data);
}

/*
 * Điểm gọi chính gồm «hostRequest», «encodeURIComponent», «validateTenancyProfile».
 * Nhận «roomId: number», «tenancyKey: string», «occupantId: number», «date: string», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05680 được tham chiếu từ handleMarkOccupantLeft.
 */
export async function markRoomOccupantLeft(
  roomId: number,
  tenancyKey: string,
  occupantId: number,
  date: string,
  token: string,
  signal: AbortSignal
): Promise<RoomTenancyProfile> {
  const data = await hostRequest<RoomTenancyProfile>(
    `/host/rooms/${roomId}/tenancies/${encodeURIComponent(tenancyKey)}/occupants/${occupantId}/leave`,
    token,
    signal,
    { date },
    'POST'
  );
  return validateTenancyProfile(data);
}

/*
 * Điểm gọi chính gồm «hostRequest», «encodeURIComponent», «validateTenancyProfile».
 * Nhận «roomId: number», «tenancyKey: string», «date: string», «token: string», «signal: AbortSignal» từ bên gọi.
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H05681 được tham chiếu từ handleCloseTenancy.
 */
export async function closeRoomTenancy(
  roomId: number,
  tenancyKey: string,
  date: string,
  token: string,
  signal: AbortSignal
): Promise<RoomTenancyMutationResult> {
  const data = await hostRequest<{ room?: HostRoom; profile?: RoomTenancyProfile }>(
    `/host/rooms/${roomId}/tenancies/${encodeURIComponent(tenancyKey)}/close`,
    token,
    signal,
    { date },
    'POST'
  );
  const profile = validateTenancyProfile(data?.profile ?? data);
  return { room: data?.room, profile };
}
