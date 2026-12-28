/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp các thao tác chủ trọ cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.ts», «host.ts».
 * Được tham chiếu từ «viewing.tsx», «host-appointment-calendar.tsx», «host-viewing-card.tsx», «host-viewing-sheets.tsx», «viewings-screen.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostViewingStatus», «HostViewingStatusFilter», «HostViewingSort», «HostPropertySummary», «HostViewingsPayload», «HostViewingStatusMeta», «pad2».
 * host-viewings.ts · F01166 · docs/modules/M11.md.
 */
import { hostRequest, HostError, type HostViewing } from './host';
import { tokenStore } from './auth';

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export type HostViewingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export type HostViewingStatusFilter = 'ALL' | 'PROCESSED' | HostViewingStatus;
/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export type HostViewingSort = 'time-asc' | 'time-desc' | 'newest';

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · nhà trọ. */
export interface HostPropertySummary {
  propertyId: number;
  name: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostViewingsPayload {
  properties: HostPropertySummary[];
  pendingRegistrationCount: number;
  viewings: HostViewing[];
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export interface HostViewingStatusMeta {
  label: string;
  headline: string;
  subtitle: string;
  icon: 'clock' | 'check-circle' | 'x-circle' | 'slash';
  bg: string;
  text: string;
  border: string;
  dot: string;
}

export const HOST_VIEWING_STATUS_META: Record<HostViewingStatus, HostViewingStatusMeta> = {
  PENDING: {
    label: 'Chờ xác nhận',
    headline: 'Đang chờ xác nhận',
    subtitle: 'Khách thuê đang chờ bạn phản hồi về lịch xem phòng này.',
    icon: 'clock',
    bg: '#FEF6E4',
    text: '#9A6700',
    border: '#F7DFAB',
    dot: '#D97706',
  },
  APPROVED: {
    label: 'Đã xác nhận',
    headline: 'Đã xác nhận lịch hẹn',
    subtitle: 'Khách thuê đã nhận thông báo xác nhận. Hãy chuẩn bị đón khách đúng giờ.',
    icon: 'check-circle',
    bg: '#E4F2E9',
    text: '#08786D',
    border: '#B4DFCE',
    dot: '#08786D',
  },
  REJECTED: {
    label: 'Đã từ chối',
    headline: 'Đã từ chối yêu cầu',
    subtitle: 'Yêu cầu xem phòng đã bị từ chối kèm lý do gửi tới khách thuê.',
    icon: 'x-circle',
    bg: '#FDF2F2',
    text: '#C93636',
    border: '#F8B4B4',
    dot: '#C93636',
  },
  CANCELLED: {
    label: 'Đã hủy',
    headline: 'Lịch xem phòng đã hủy',
    subtitle: 'Lịch hẹn đã bị hủy bởi khách thuê hoặc tự hủy do quá hạn xác nhận.',
    icon: 'slash',
    bg: '#F2F4F3',
    text: '#657570',
    border: '#DCE3DF',
    dot: '#657570',
  },
};

export const HOST_VIEWING_STATUS_FILTERS: readonly { id: HostViewingStatusFilter; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING', label: 'Chờ xác nhận' },
  { id: 'APPROVED', label: 'Đã xác nhận' },
  { id: 'REJECTED', label: 'Đã từ chối' },
  { id: 'CANCELLED', label: 'Đã hủy' },
  { id: 'PROCESSED', label: 'Đã xử lý' },
];

export const HOST_VIEWING_SORT_OPTIONS: readonly { id: HostViewingSort; label: string }[] = [
  { id: 'time-asc', label: 'Giờ hẹn sớm nhất' },
  { id: 'time-desc', label: 'Giờ hẹn muộn nhất' },
  { id: 'newest', label: 'Mới gửi gần đây' },
];

export const REJECT_REASON_PRESETS: readonly string[] = [
  'Không có thời gian tiếp khách',
  'Phòng không còn khả dụng',
  'Không thể sắp xếp lịch',
  'Lý do khác',
];

/**
 * Consistent property palette matching website's HostViewingRequestsPage.jsx.
 */
export const PROPERTY_COLOR_PALETTE: readonly string[] = [
  '#08786D', // Teal (primary NestHub)
  '#2563EB', // Blue
  '#BE185D', // Rose
  '#A16207', // Amber/Ochre
  '#7C3AED', // Purple
  '#C2410C', // Burnt Orange
];

export const REVIEW_LEAD_MINUTES = 15;
export const MAX_BATCH_APPROVAL_ITEMS = 50;
export const WEEKDAY_HEADERS_MON_FIRST = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'] as const;

const VN_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 86_400_000;

/*
 * Điểm gọi chính gồm «padStart», «String».
 * Nhận «n: number» từ bên gọi.
 * Điểm gọi trong mã gồm «extractDateKey», «extractTimeHHmm», «getTodayVietnamKey».
 * H05357 được tham chiếu từ extractDateKey, extractTimeHHmm.
 */
function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

/*
 * Điểm gọi chính gồm «trim», «toLowerCase», «replace», «normalize», «String».
 * Nhận «value?: string | null» từ bên gọi.
 * Điểm gọi trong mã gồm «filterAndSortDayViewings».
 * H05358 được tham chiếu từ filterAndSortDayViewings.
 */
function foldVi(value?: string | null): string {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .trim();
}

/*
 * Đọc hoặc tra cứu «getHostViewingStatusMeta» trong phạm vi chủ trọ · lịch xem phòng.
 * Nhận «status: string» từ bên gọi.
 * H05359 được tham chiếu từ HostViewingDetailScreen, ViewingRequestCard.
 */
export function getHostViewingStatusMeta(status: string): HostViewingStatusMeta {
  return (
    HOST_VIEWING_STATUS_META[status as HostViewingStatus] || {
      label: status,
      headline: status,
      subtitle: '',
      icon: 'clock',
      bg: '#F2F4F3',
      text: '#657570',
      border: '#DCE3DF',
      dot: '#657570',
    }
  );
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «!trimmed», «/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «iso.trim», «test», «Date.parse».
 * Điểm gọi trong mã gồm «extractDateKey», «extractTimeHHmm», «formatVietnamTimestamp».
 */
/**
 * Parses backend LocalDateTime strings (stored in Asia/Ho_Chi_Minh without offset)
 * or offset ISO strings into epoch milliseconds.
 */
export function parseHostViewingInstant(iso?: string | null): number {
  if (!iso) return Number.NaN;
  const trimmed = iso.trim();
  if (!trimmed) return Number.NaN;
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed) ? trimmed : `${trimmed}+07:00`;
  return Date.parse(normalized);
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «/^\d{4}-\d{2}-\d{2}$/.test(trimmed)», «/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «iso.trim», «test», «trimmed.slice», «parseHostViewingInstant», «vn.getUTCFullYear», «pad2».
 * Điểm gọi trong mã gồm «indexViewingsByDay», «findNearestDayWithViewings», «buildHostViewingTimeline».
 */
/**
 * Extracts YYYY-MM-DD in Vietnam timezone.
 */
export function extractDateKey(iso?: string | null): string {
  if (!iso) return '';
  const trimmed = iso.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  // LocalDateTime from Spring Boot is already Asia/Ho_Chi_Minh local wall-clock
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)) {
    return trimmed.slice(0, 10);
  }
  const ts = parseHostViewingInstant(trimmed);
  if (!Number.isFinite(ts)) return '';
  const vn = new Date(ts + VN_OFFSET_MS);
  return `${vn.getUTCFullYear()}-${pad2(vn.getUTCMonth() + 1)}-${pad2(vn.getUTCDate())}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)», «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «iso.trim», «test», «trimmed.slice», «parseHostViewingInstant», «pad2», «vn.getUTCHours».
 * Điểm gọi trong mã gồm «filterAndSortDayViewings», «groupViewingsByTimeSession», «selectEligibleIdsForFreeTime».
 */
/**
 * Extracts HH:mm in Vietnam timezone.
 */
export function extractTimeHHmm(iso?: string | null): string {
  if (!iso) return '';
  const trimmed = iso.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/.test(trimmed) && !/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)) {
    return trimmed.slice(11, 16);
  }
  const ts = parseHostViewingInstant(trimmed);
  if (!Number.isFinite(ts)) return '';
  const vn = new Date(ts + VN_OFFSET_MS);
  return `${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())}`;
}

/*
 * Điểm gọi chính gồm «vn.getUTCFullYear», «pad2», «vn.getUTCMonth», «vn.getUTCDate».
 * Nhận «nowMs = Date.now()» từ bên gọi.
 * H05363 được tham chiếu từ HostViewingDetailScreen, ViewingsScreen.
 */
export function getTodayVietnamKey(nowMs = Date.now()): string {
  const vn = new Date(nowMs + VN_OFFSET_MS);
  return `${vn.getUTCFullYear()}-${pad2(vn.getUTCMonth() + 1)}-${pad2(vn.getUTCDate())}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)».
 * Nhận «value?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «test», «d.getTime», «slice», «d.toISOString».
 * Điểm gọi trong mã gồm «formatDateKeyVi», «formatDayHeadingVi», «buildBatchApprovalPayload».
 * H05364 được tham chiếu từ formatDateKeyVi, formatDayHeadingVi.
 */
export function isValidDateKey(value?: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/*
 * Điểm gọi chính gồm «map», «dateKey.split», «Date.UTC».
 * Nhận «dateKey: string» từ bên gọi.
 * Điểm gọi trong mã gồm «shiftDateKey», «formatDayHeadingVi», «buildWeekDays».
 * H05365 được tham chiếu từ shiftDateKey, formatDayHeadingVi.
 */
export function parseDateKeyUtc(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

/*
 * Điểm gọi chính gồm «date.getUTCFullYear», «pad2», «date.getUTCMonth», «date.getUTCDate».
 * Nhận «date: Date» từ bên gọi.
 * Điểm gọi trong mã gồm «shiftDateKey», «buildWeekDays», «buildMonthGrid».
 * H05366 được tham chiếu từ shiftDateKey, buildWeekDays.
 */
export function formatUtcDateKey(date: Date): string {
  return `${date.getUTCFullYear()}-${pad2(date.getUTCMonth() + 1)}-${pad2(date.getUTCDate())}`;
}

/*
 * Điểm gọi chính gồm «parseDateKeyUtc», «formatUtcDateKey», «base.getTime».
 * Nhận «dateKey: string», «deltaDays: number» từ bên gọi.
 * H05367 được tham chiếu từ handleStep, handleSwipeWeek.
 */
export function shiftDateKey(dateKey: string, deltaDays: number): string {
  const base = parseDateKeyUtc(dateKey);
  return formatUtcDateKey(new Date(base.getTime() + deltaDays * DAY_MS));
}

/*
 * Điểm gọi chính gồm «map», «monthKey.split», «Date.UTC», «d.getUTCFullYear», «pad2», «d.getUTCMonth».
 * Nhận «monthKey: string», «deltaMonths: number» từ bên gọi.
 * H05368 được tham chiếu từ handleStep.
 */
export function shiftMonthKey(monthKey: string, deltaMonths: number): string {
  const [y, m] = monthKey.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1 + deltaMonths, 1));
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidDateKey(dateKey)».
 * Nhận «dateKey: string» từ bên gọi.
 * Điểm gọi chính gồm «isValidDateKey», «dateKey.split».
 * Điểm gọi trong mã gồm «formatDayHeadingVi», «buildHostViewingTimeline».
 * H05369 được tham chiếu từ WeeklyStrip, MonthlyGrid.
 */
export function formatDateKeyVi(dateKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const [y, m, d] = dateKey.split('-');
  return `${d}/${m}/${y}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!y || !m».
 * Nhận «monthKey: string» từ bên gọi.
 * Điểm gọi chính gồm «map», «monthKey.split».
 * H05370 được tham chiếu từ HostAppointmentCalendar.
 */
export function formatMonthTitleVi(monthKey: string): string {
  const [y, m] = monthKey.split('-').map(Number);
  if (!y || !m) return monthKey;
  return `Tháng ${m}/${y}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidDateKey(dateKey)», «dateKey === todayKey».
 * Nhận «dateKey: string», «todayKey: string» từ bên gọi.
 * Điểm gọi chính gồm «isValidDateKey», «parseDateKeyUtc», «d.getUTCDay», «formatDateKeyVi».
 * H05371 được tham chiếu từ HostViewingDetailScreen, ViewingsScreen.
 */
export function formatDayHeadingVi(dateKey: string, todayKey: string): string {
  if (!isValidDateKey(dateKey)) return dateKey;
  const d = parseDateKeyUtc(dateKey);
  const weekdayIdx = (d.getUTCDay() + 6) % 7; // 0 = Mon .. 6 = Sun
  const weekdayNames = ['Thứ 2', 'Thứ 3', 'Thứ 4', 'Thứ 5', 'Thứ 6', 'Thứ 7', 'Chủ nhật'];
  const prefix = dateKey === todayKey ? 'Hôm nay · ' : `${weekdayNames[weekdayIdx]}, `;
  return `${prefix}${formatDateKeyVi(dateKey)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «parseHostViewingInstant», «pad2», «vn.getUTCHours», «vn.getUTCMinutes», «vn.getUTCDate», «vn.getUTCMonth».
 * Điểm gọi trong mã gồm «buildHostViewingTimeline».
 * H05372 được tham chiếu từ buildHostViewingTimeline.
 */
export function formatVietnamTimestamp(iso?: string | null): string {
  const ts = parseHostViewingInstant(iso);
  if (!Number.isFinite(ts)) return '—';
  const vn = new Date(ts + VN_OFFSET_MS);
  return `${pad2(vn.getUTCHours())}:${pad2(vn.getUTCMinutes())} · ${pad2(vn.getUTCDate())}/${pad2(vn.getUTCMonth() + 1)}/${vn.getUTCFullYear()}`;
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface CalendarCell {
  dateKey: string;
  dayNumber: number;
  weekdayIndex: number; // 0 = T2 .. 6 = CN
  weekdayLabel: string;
  inCurrentMonth: boolean;
}

/*
 * Điểm gọi chính gồm «parseDateKeyUtc», «anchor.getUTCDay», «anchor.getTime», «anchorDateKey.slice», «formatUtcDateKey», «cells.push».
 * Nhận «anchorDateKey: string» từ bên gọi.
 */
/**
 * Returns the 7 days (Monday..Sunday) containing anchorDateKey.
 */
export function buildWeekDays(anchorDateKey: string): CalendarCell[] {
  const anchor = parseDateKeyUtc(anchorDateKey);
  const offsetFromMonday = (anchor.getUTCDay() + 6) % 7;
  const mondayMs = anchor.getTime() - offsetFromMonday * DAY_MS;
  const anchorMonth = anchorDateKey.slice(0, 7);
  const cells: CalendarCell[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(mondayMs + i * DAY_MS);
    const key = formatUtcDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getUTCDate(),
      weekdayIndex: i,
      weekdayLabel: WEEKDAY_HEADERS_MON_FIRST[i],
      inCurrentMonth: key.startsWith(anchorMonth),
    });
  }
  return cells;
}

/*
 * Điểm gọi chính gồm «map», «monthKey.split», «Date.UTC», «firstOfMonth.getUTCDay», «getUTCDate», «formatUtcDateKey».
 * Nhận «monthKey: string» từ bên gọi.
 */
/**
 * Returns a complete Monday-first calendar grid (35 or 42 cells) for monthKey (YYYY-MM).
 */
export function buildMonthGrid(monthKey: string): CalendarCell[] {
  const [year, month] = monthKey.split('-').map(Number);
  const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
  const offset = (firstOfMonth.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const totalCells = Math.ceil((offset + daysInMonth) / 7) * 7;
  const cells: CalendarCell[] = [];

  for (let i = 0; i < totalCells; i++) {
    const d = new Date(Date.UTC(year, month - 1, i - offset + 1));
    const key = formatUtcDateKey(d);
    cells.push({
      dateKey: key,
      dayNumber: d.getUTCDate(),
      weekdayIndex: i % 7,
      weekdayLabel: WEEKDAY_HEADERS_MON_FIRST[i % 7],
      inCurrentMonth: key.startsWith(monthKey),
    });
  }
  return cells;
}

/*
 * Điểm gọi chính gồm «sort», «sorted.forEach», «map.set».
 * Nhận «properties: readonly HostPropertySummary[]» từ bên gọi.
 */
/**
 * Assigns a stable, consistent color to every managed property in the session.
 */
export function buildPropertyColorMap(
  properties: readonly HostPropertySummary[]
): Map<number, string> {
  const map = new Map<number, string>();
  const sorted = [...properties].sort((a, b) => a.propertyId - b.propertyId);
  sorted.forEach((prop, index) => {
    map.set(prop.propertyId, PROPERTY_COLOR_PALETTE[index % PROPERTY_COLOR_PALETTE.length]);
  });
  return map;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface DayViewingMarker {
  dateKey: string;
  total: number;
  pending: number;
  approved: number;
  propertyIds: number[];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!key», «!entry», «item.status === 'PENDING'».
 * Nhận «viewings: readonly HostViewing[]» từ bên gọi.
 * Điểm gọi chính gồm «extractDateKey», «map.get», «map.set», «entry.propertyIds.includes», «entry.propertyIds.push».
 * H05376 được tham chiếu từ ViewingsScreen.
 */
export function indexViewingsByDay(
  viewings: readonly HostViewing[]
): Map<string, DayViewingMarker> {
  const map = new Map<string, DayViewingMarker>();
  for (const item of viewings) {
    const key = extractDateKey(item.scheduledDate);
    if (!key) continue;
    let entry = map.get(key);
    if (!entry) {
      entry = { dateKey: key, total: 0, pending: 0, approved: 0, propertyIds: [] };
      map.set(key, entry);
    }
    entry.total += 1;
    if (item.status === 'PENDING') entry.pending += 1;
    if (item.status === 'APPROVED') entry.approved += 1;
    if (!entry.propertyIds.includes(item.propertyId)) {
      entry.propertyIds.push(item.propertyId);
    }
  }
  return map;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface DayViewingStats {
  total: number;
  pending: number;
  approved: number;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.status === 'PENDING'», «item.status === 'APPROVED'».
 * Nhận «dayViewings: readonly HostViewing[]» từ bên gọi.
 * H05377 được tham chiếu từ ViewingsScreen.
 */
export function computeDayStats(dayViewings: readonly HostViewing[]): DayViewingStats {
  let pending = 0;
  let approved = 0;
  for (const item of dayViewings) {
    if (item.status === 'PENDING') pending += 1;
    else if (item.status === 'APPROVED') approved += 1;
  }
  return { total: dayViewings.length, pending, approved };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.status !== 'PENDING'», «!Number.isFinite(ts)».
 * Nhận «item: Pick<HostViewing, 'status' | 'scheduledDate'>», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseHostViewingInstant».
 * Điểm gọi trong mã gồm «selectEligibleIdsForFreeTime», «buildHostViewingTimeline».
 */
/**
 * Matches exact backend ViewingService.java rule:
 * Only PENDING bookings with > 15 minutes remaining before scheduledDate can be approved/rejected.
 */
export function isViewingEligibleForDecision(
  item: Pick<HostViewing, 'status' | 'scheduledDate'>,
  nowMs = Date.now()
): boolean {
  if (item.status !== 'PENDING') return false;
  const ts = parseHostViewingInstant(item.scheduledDate);
  if (!Number.isFinite(ts)) return false;
  return ts - nowMs > REVIEW_LEAD_MINUTES * 60_000;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^([01]\d|2[0-3]):[0-5]\d$/.test(fromTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(toTime)».
 * Nhận «fromTime: string», «toTime: string» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * Điểm gọi trong mã gồm «selectEligibleIdsForFreeTime», «buildBatchApprovalPayload».
 * H05379 được tham chiếu từ ViewingsScreen, selectEligibleIdsForFreeTime.
 */
export function isValidFreeTimeRange(fromTime: string, toTime: string): boolean {
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(fromTime) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(toTime)) {
    return false;
  }
  return fromTime < toTime;
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ · lịch xem phòng. */
export interface HostViewingFilterCriteria {
  search?: string;
  status?: HostViewingStatusFilter;
  fromTime?: string;
  toTime?: string;
  sort?: HostViewingSort;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «status === 'PROCESSED'», «item.status === 'PENDING'», «status !== 'ALL' && item.status !== status».
 * Nhận «dayViewings: readonly HostViewing[]», «criteria: HostViewingFilterCriteria = {}» từ bên gọi.
 * Điểm gọi chính gồm «foldVi», «dayViewings.filter», «extractTimeHHmm», «join», «filter», «hay.includes».
 * H05380 được tham chiếu từ ViewingsScreen.
 */
export function filterAndSortDayViewings(
  dayViewings: readonly HostViewing[],
  criteria: HostViewingFilterCriteria = {}
): HostViewing[] {
  const { search = '', status = 'ALL', fromTime = '', toTime = '', sort = 'time-asc' } = criteria;
  const query = foldVi(search);

  const filtered = dayViewings.filter(item => {
    if (status === 'PROCESSED') {
      if (item.status === 'PENDING') return false;
    } else if (status !== 'ALL' && item.status !== status) {
      return false;
    }

    const hhmm = extractTimeHHmm(item.scheduledDate);
    if (fromTime && hhmm && hhmm < fromTime) return false;
    if (toTime && hhmm && hhmm > toTime) return false;

    if (query) {
      const hay = foldVi(
        [item.renterName, item.renterPhone, item.roomType, item.propertyName, item.note]
          .filter(Boolean)
          .join(' ')
      );
      if (!hay.includes(query)) return false;
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    if (sort === 'time-desc') {
      return b.scheduledDate.localeCompare(a.scheduledDate) || b.bookingId - a.bookingId;
    }
    if (sort === 'newest') {
      return (b.createdAt || '').localeCompare(a.createdAt || '') || b.bookingId - a.bookingId;
    }
    return a.scheduledDate.localeCompare(b.scheduledDate) || a.bookingId - b.bookingId;
  });
}

/* Khai báo cấu trúc dữ liệu dùng cho phiên · nhóm. */
export interface TimelineSessionGroup {
  key: 'morning' | 'afternoon' | 'evening';
  title: string;
  rangeLabel: string;
  data: HostViewing[];
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(hour) || hour < 12», «hour < 18», «morning.length».
 * Nhận «viewings: readonly HostViewing[]» từ bên gọi.
 * Điểm gọi chính gồm «extractTimeHHmm», «Number», «hhmm.slice», «morning.push», «afternoon.push», «evening.push».
 * H05381 được tham chiếu từ ViewingsScreen.
 */
export function groupViewingsByTimeSession(
  viewings: readonly HostViewing[]
): TimelineSessionGroup[] {
  const morning: HostViewing[] = [];
  const afternoon: HostViewing[] = [];
  const evening: HostViewing[] = [];

  for (const item of viewings) {
    const hhmm = extractTimeHHmm(item.scheduledDate);
    const hour = Number(hhmm.slice(0, 2));
    if (!Number.isFinite(hour) || hour < 12) {
      morning.push(item);
    } else if (hour < 18) {
      afternoon.push(item);
    } else {
      evening.push(item);
    }
  }

  const groups: TimelineSessionGroup[] = [];
  if (morning.length) {
    groups.push({ key: 'morning', title: 'Buổi sáng', rangeLabel: 'Trước 12:00', data: morning });
  }
  if (afternoon.length) {
    groups.push({ key: 'afternoon', title: 'Buổi chiều', rangeLabel: '12:00 – 17:59', data: afternoon });
  }
  if (evening.length) {
    groups.push({ key: 'evening', title: 'Buổi tối', rangeLabel: 'Từ 18:00', data: evening });
  }
  return groups;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!fromTime || !toTime», «!isValidFreeTimeRange(fromTime, toTime)», «!isViewingEligibleForDecision(item, nowMs)».
 * Nhận «scopedDayViewings: readonly HostViewing[]», «options: { fromTime: string toTime: string nowMs?: number maxItems?: number }» từ bên gọi.
 * Điểm gọi chính gồm «Date.now», «isValidFreeTimeRange», «sort», «scopedDayViewings.filter», «isViewingEligibleForDecision», «extractTimeHHmm».
 */
/**
 * Selects eligible PENDING bookings in the host's chosen free time window [fromTime, toTime].
 * Respects website rules:
 * - fromTime < toTime required.
 * - Only PENDING bookings with > 15m before scheduled time.
 * - Caps selection to MAX_BATCH_APPROVAL_ITEMS (50), matching backend @Size(max = 50).
 */
export function selectEligibleIdsForFreeTime(
  scopedDayViewings: readonly HostViewing[],
  options: {
    fromTime: string;
    toTime: string;
    nowMs?: number;
    maxItems?: number;
  }
): { ok: true; ids: number[]; overflowCount: number } | { ok: false; error: string } {
  const { fromTime, toTime, nowMs = Date.now(), maxItems = MAX_BATCH_APPROVAL_ITEMS } = options;
  if (!fromTime || !toTime) {
    return { ok: false, error: 'Vui lòng chọn đầy đủ giờ bắt đầu và giờ kết thúc.' };
  }
  if (!isValidFreeTimeRange(fromTime, toTime)) {
    return { ok: false, error: 'Giờ bắt đầu phải trước giờ kết thúc.' };
  }

  const matches = scopedDayViewings
    .filter(item => {
      if (!isViewingEligibleForDecision(item, nowMs)) return false;
      const hhmm = extractTimeHHmm(item.scheduledDate);
      return Boolean(hhmm && hhmm >= fromTime && hhmm <= toTime);
    })
    .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate) || a.bookingId - b.bookingId);

  const selected = matches.slice(0, maxItems).map(item => item.bookingId);
  return {
    ok: true,
    ids: selected,
    overflowCount: Math.max(0, matches.length - selected.length),
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!uniqueDays.length», «upcoming».
 * Nhận «viewings: readonly HostViewing[]», «currentDayKey: string» từ bên gọi.
 * Điểm gọi chính gồm «sort», «filter», «viewings.map», «extractDateKey», «uniqueDays.find», «find».
 */
/**
 * Finds the nearest upcoming (or any other) date key with at least one viewing request.
 */
export function findNearestDayWithViewings(
  viewings: readonly HostViewing[],
  currentDayKey: string
): string | null {
  const uniqueDays = [...new Set(viewings.map(v => extractDateKey(v.scheduledDate)).filter(Boolean))].sort();
  if (!uniqueDays.length) return null;
  const upcoming = uniqueDays.find(d => d > currentDayKey);
  if (upcoming) return upcoming;
  const previous = [...uniqueDays].reverse().find(d => d < currentDayKey);
  return previous || null;
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface BatchApprovalRequestBody {
  from: string;
  to: string;
  items: { bookingId: number; expectedScheduledDate: string }[];
}

/*
 * Điểm gọi chính gồm «map», «hhmm.split», «pad2».
 * Nhận «hhmm: string» từ bên gọi.
 * Điểm gọi trong mã gồm «buildBatchApprovalPayload».
 * H05384 được tham chiếu từ buildBatchApprovalPayload.
 */
function addOneMinuteHHmm(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.min(23 * 60 + 59, h * 60 + m + 1);
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/*
 * Điểm gọi chính gồm «map», «hhmm.split», «pad2».
 * Nhận «hhmm: string» từ bên gọi.
 * Điểm gọi trong mã gồm «buildBatchApprovalPayload».
 * H05385 được tham chiếu từ buildBatchApprovalPayload.
 */
function subtractOneMinuteHHmm(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const total = Math.max(0, h * 60 + m - 1);
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!isValidDateKey(dayKey) || !items.length || items.length > MAX_BATCH_APPROVAL_ITEMS», «times.length !== items.length», «biểu thức tại chỗ».
 * Nhận «dayKey: string», «items: readonly HostViewing[]», «freeWindow?: { fromTime: string toTime: string }» từ bên gọi.
 * Điểm gọi chính gồm «isValidDateKey», «sort», «filter», «items.map», «extractTimeHHmm», «isValidFreeTimeRange».
 */
/**
 * Builds the exact BatchApproval DTO expected by POST /api/host/viewings/batch-approval.
 * - Uses explicit free-time window if provided and valid (and covering all selected items).
 * - Otherwise derives the tightest valid same-day window [from, to] with to > from.
 */
export function buildBatchApprovalPayload(
  dayKey: string,
  items: readonly HostViewing[],
  freeWindow?: { fromTime: string; toTime: string }
): BatchApprovalRequestBody | null {
  if (!isValidDateKey(dayKey) || !items.length || items.length > MAX_BATCH_APPROVAL_ITEMS) {
    return null;
  }
  const times = items.map(i => extractTimeHHmm(i.scheduledDate)).filter(Boolean).sort();
  if (times.length !== items.length) return null;

  let from = times[0];
  let to = times[times.length - 1];

  if (
    freeWindow &&
    isValidFreeTimeRange(freeWindow.fromTime, freeWindow.toTime) &&
    freeWindow.fromTime <= from &&
    freeWindow.toTime >= to
  ) {
    from = freeWindow.fromTime;
    to = freeWindow.toTime;
  } else if (from === to) {
    if (to < '23:59') to = addOneMinuteHHmm(to);
    else from = subtractOneMinuteHHmm(from);
  }

  return {
    from: `${dayKey}T${from}`,
    to: `${dayKey}T${to}`,
    items: items.map(i => ({
      bookingId: i.bookingId,
      expectedScheduledDate: i.scheduledDate,
    })),
  };
}

/* Khai báo cấu trúc dữ liệu dùng cho chủ trọ. */
export interface HostTimelineEntry {
  key: string;
  title: string;
  subtitle: string;
  timestamp: string | null;
  state: 'done' | 'active' | 'pending' | 'danger';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.createdAt», «item.status === 'PENDING'», «eligible».
 * Nhận «item: HostViewing», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «formatVietnamTimestamp», «isViewingEligibleForDecision», «entries.push», «extractTimeHHmm», «formatDateKeyVi», «extractDateKey».
 */
/**
 * Builds an honest vertical progress timeline using ONLY real timestamps from backend.
 * Never fabricates a COMPLETED status (backend enum is PENDING | APPROVED | REJECTED | CANCELLED).
 */
export function buildHostViewingTimeline(
  item: HostViewing,
  nowMs = Date.now()
): HostTimelineEntry[] {
  const entries: HostTimelineEntry[] = [
    {
      key: 'requested',
      title: 'Khách đã gửi yêu cầu xem phòng',
      subtitle: `${item.renterName || 'Khách thuê'} đăng ký xem ${item.roomType}`,
      timestamp: item.createdAt ? formatVietnamTimestamp(item.createdAt) : null,
      state: 'done',
    },
  ];

  if (item.status === 'PENDING') {
    const eligible = isViewingEligibleForDecision(item, nowMs);
    entries.push({
      key: 'decision',
      title: eligible ? 'Chờ bạn xác nhận lịch' : 'Đã qua hạn xác nhận trước 15 phút',
      subtitle: eligible
        ? 'Xác nhận hoặc từ chối trước giờ hẹn ít nhất 15 phút'
        : 'Hệ thống sẽ tự động hủy yêu cầu do quá hạn phản hồi',
      timestamp: null,
      state: eligible ? 'active' : 'danger',
    });
    entries.push({
      key: 'appointment',
      title: 'Lịch hẹn xem phòng dự kiến',
      subtitle: `${extractTimeHHmm(item.scheduledDate)} · ${formatDateKeyVi(extractDateKey(item.scheduledDate))}`,
      timestamp: null,
      state: 'pending',
    });
  } else if (item.status === 'APPROVED') {
    entries.push({
      key: 'decision',
      title: 'Bạn đã xác nhận lịch xem phòng',
      subtitle: 'Thông báo xác nhận đã được gửi tới khách thuê',
      timestamp: item.processedAt ? formatVietnamTimestamp(item.processedAt) : null,
      state: 'done',
    });
    const ts = parseHostViewingInstant(item.scheduledDate);
    entries.push({
      key: 'appointment',
      title: 'Thời gian đón khách xem phòng',
      subtitle: `${extractTimeHHmm(item.scheduledDate)} · ${formatDateKeyVi(extractDateKey(item.scheduledDate))}`,
      timestamp: null,
      state: Number.isFinite(ts) && ts > nowMs ? 'active' : 'done',
    });
  } else if (item.status === 'REJECTED') {
    entries.push({
      key: 'decision',
      title: 'Đã từ chối yêu cầu',
      subtitle: item.decisionReason || 'Đã gửi thông báo từ chối tới khách thuê',
      timestamp: item.processedAt ? formatVietnamTimestamp(item.processedAt) : null,
      state: 'danger',
    });
  } else {
    entries.push({
      key: 'decision',
      title: 'Lịch hẹn đã bị hủy',
      subtitle: item.decisionReason || 'Yêu cầu xem phòng không còn hiệu lực',
      timestamp: item.processedAt ? formatVietnamTimestamp(item.processedAt) : null,
      state: 'danger',
    });
  }

  return entries;
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface PartialApprovalOutcome {
  succeeded: HostViewing[];
  failed: { item: HostViewing; reason: string; status: number }[];
}

export const hostViewingApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «typeof count !== 'number' || !Number.isFinite(count) || count < 0».
   * Nhận «bookingId: number», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «signal.addEventListener», «hostRequest», «encodeURIComponent», «signal.removeEventListener».
   * Xử lý lỗi qua «HostError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  async availability(bookingId: number, signal?: AbortSignal): Promise<number> {
    const token = await tokenStore.get();
    if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
    const controller = new AbortController();
    /* Điểm gọi chính gồm «controller.abort». */
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort);
    try {
      const count = await hostRequest<number>(
        `/host/viewings/${encodeURIComponent(bookingId)}/availability`,
        token,
        controller.signal
      );
      if (typeof count !== 'number' || !Number.isFinite(count) || count < 0) {
        throw new HostError('Không thể xác định số phòng trống hiện tại.', 502);
      }
      return count;
    } finally {
      signal?.removeEventListener('abort', onAbort);
    }
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «payload.status === 'REJECTED' && payload.reason».
   * Nhận «bookingId: number», «payload: { status: 'APPROVED' | 'REJECTED' reason?: string expectedScheduledDate: string }», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «signal.addEventListener», «hostRequest», «encodeURIComponent», «payload.reason.trim», «signal.removeEventListener».
   * Xử lý lỗi qua «HostError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05390 được tham chiếu từ handleConfirm, handleReject.
   */
  async decide(
    bookingId: number,
    payload: {
      status: 'APPROVED' | 'REJECTED';
      reason?: string;
      expectedScheduledDate: string;
    },
    signal?: AbortSignal
  ): Promise<HostViewing> {
    const token = await tokenStore.get();
    if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
    const controller = new AbortController();
    /* Điểm gọi chính gồm «controller.abort». */
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort);
    try {
      return await hostRequest<HostViewing>(
        `/host/viewings/${encodeURIComponent(bookingId)}/decision`,
        token,
        controller.signal,
        {
          status: payload.status,
          expectedScheduledDate: payload.expectedScheduledDate,
          ...(payload.status === 'REJECTED' && payload.reason
            ? { reason: payload.reason.trim() }
            : {}),
        },
        'POST'
      );
    } finally {
      signal?.removeEventListener('abort', onAbort);
    }
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «Array.isArray(data)».
   * Nhận «payload: BatchApprovalRequestBody», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «tokenStore.get», «signal.addEventListener», «hostRequest», «signal.removeEventListener».
   * Xử lý lỗi qua «HostError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05392 được tham chiếu từ handleBatchSubmit.
   */
  async approveBatch(
    payload: BatchApprovalRequestBody,
    signal?: AbortSignal
  ): Promise<HostViewing[]> {
    const token = await tokenStore.get();
    if (!token) throw new HostError('Phiên đăng nhập đã hết hạn.', 401);
    const controller = new AbortController();
    /* Điểm gọi chính gồm «controller.abort». */
    const onAbort = () => controller.abort();
    signal?.addEventListener('abort', onAbort);
    try {
      const data = await hostRequest<HostViewing[]>(
        '/host/viewings/batch-approval',
        token,
        controller.signal,
        payload,
        'POST'
      );
      return Array.isArray(data) ? data : [];
    } finally {
      signal?.removeEventListener('abort', onAbort);
    }
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «signal?.aborted», «err instanceof HostError», «err instanceof Error».
   * Nhận «items: readonly HostViewing[]», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «this.decide», «succeeded.push», «failed.push».
   * Xử lý lỗi qua «err».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   */
  /**
   * Processes items individually via POST /api/host/viewings/{id}/decision when atomic batch-approval
   * encounters a conflict on one or more items, reporting exact partial-success outcomes.
   */
  async approveIndividually(
    items: readonly HostViewing[],
    signal?: AbortSignal
  ): Promise<PartialApprovalOutcome> {
    const succeeded: HostViewing[] = [];
    const failed: { item: HostViewing; reason: string; status: number }[] = [];

    for (const item of items) {
      if (signal?.aborted) break;
      try {
        const updated = await this.decide(
          item.bookingId,
          { status: 'APPROVED', expectedScheduledDate: item.scheduledDate },
          signal
        );
        succeeded.push(updated);
      } catch (err) {
        const status = err instanceof HostError ? err.status : 0;
        const reason =
          err instanceof Error ? err.message : 'Không thể xác nhận yêu cầu xem phòng này.';
        failed.push({ item, reason, status });
        if (status === 401 || status === 403) break;
      }
    }

    return { succeeded, failed };
  },
};
