/*
 * Module Xem phòng và lịch hẹn · Mobile Expo.
 * Cung cấp các thao tác lịch xem phòng cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «auth.ts».
 * Được tham chiếu từ «[bookingId].tsx», «book.tsx», «index.tsx», «service-sheets.tsx», «appointment-status-timeline.tsx», «booking-date-time-picker.tsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ViewingStatus», «ViewingSortOption», «ViewingAppointment», «ViewingRoomMeta», «ViewingSummary», «ViewingPage», «CreateViewingPayload».
 * viewing-appointments.ts · F01211 · docs/modules/M11.md.
 */
import { getApiBase, requestJson } from './accommodations';
import { tokenStore } from './auth';

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export type ViewingStatus = 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export type ViewingSortOption = 'newest' | 'oldest' | 'appointment';

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingAppointment {
  bookingId: number;
  propertyId: number;
  propertyName: string;
  roomTypeId: number;
  roomType: string;
  renterName: string;
  renterPhone: string;
  scheduledDate: string;
  status: ViewingStatus;
  note?: string | null;
  createdAt?: string | null;
  decisionReason?: string | null;
  processedAt?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng · phòng. */
export interface ViewingRoomMeta {
  price: number;
  areaSqm?: number | null;
  address?: string | null;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingSummary {
  counts: Partial<Record<ViewingStatus, number>>;
  upcoming: number;
  ended: number;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingPage {
  items: ViewingAppointment[];
  hasNext: boolean;
  coverImages: Record<number, string>;
  rooms: Record<number, ViewingRoomMeta>;
  summary: ViewingSummary;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface CreateViewingPayload {
  propertyId: number;
  roomTypeId: number;
  scheduledDate: string;
  contactName: string;
  contactPhone: string;
  note?: string;
}

export const VIEWING_MAX_DAYS = 30;
export const BOOKING_LEAD_MINUTES = 30;
export const REVIEW_LEAD_MINUTES = 15;
export const VIEWING_NAME_LIMIT = 120;
export const VIEWING_NOTE_LIMIT = 1000;
export const CANCEL_REASON_LIMIT = 500;

export const VIEWING_STATUS_FILTERS: { id: ViewingStatus | 'ALL'; label: string }[] = [
  { id: 'ALL', label: 'Tất cả' },
  { id: 'PENDING', label: 'Chờ xác nhận' },
  { id: 'APPROVED', label: 'Đã xác nhận' },
  { id: 'REJECTED', label: 'Đã từ chối' },
  { id: 'CANCELLED', label: 'Đã hủy' },
];

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingStatusMeta {
  label: string;
  detailHeadline: string;
  detailSubtitle: string;
  bg: string;
  text: string;
  border: string;
}

export const VIEWING_STATUS_META: Record<ViewingStatus, ViewingStatusMeta> = {
  PENDING: {
    label: 'Chờ xác nhận',
    detailHeadline: 'Chờ chủ trọ xác nhận',
    detailSubtitle:
      'Yêu cầu đã được gửi đến chủ trọ. Lịch hẹn chỉ có hiệu lực sau khi chủ trọ đồng ý.',
    bg: '#FEF6E4',
    text: '#9A6700',
    border: '#F7DFAB',
  },
  APPROVED: {
    label: 'Đã xác nhận',
    detailHeadline: 'Chủ trọ đã xác nhận lịch',
    detailSubtitle:
      'Hãy đến đúng giờ hẹn hoặc liên hệ chủ trọ nếu có thay đổi đột xuất.',
    bg: '#E4F2E9',
    text: '#08786D',
    border: '#B4DFCE',
  },
  REJECTED: {
    label: 'Đã từ chối',
    detailHeadline: 'Chủ trọ đã từ chối yêu cầu',
    detailSubtitle:
      'Bạn có thể xem lý do bên dưới hoặc chọn một khung giờ khác phù hợp hơn.',
    bg: '#FDF2F2',
    text: '#C93636',
    border: '#F8B4B4',
  },
  CANCELLED: {
    label: 'Đã hủy',
    detailHeadline: 'Lịch xem phòng đã hủy',
    detailSubtitle: 'Lịch hẹn này không còn hiệu lực. Bạn có thể đặt lịch mới bất cứ lúc nào.',
    bg: '#F2F4F3',
    text: '#657570',
    border: '#DCE3DF',
  },
};

/* Khai báo cấu trúc dữ liệu dùng cho nhóm. */
export interface TimeSlotGroup {
  id: 'morning' | 'afternoon' | 'evening';
  label: string;
  slots: readonly string[];
}

/**
 * Suggested viewing times (Vietnam time, UTC+7).
 * Note: Backend does not expose a renter slot-availability endpoint, so UI always labels
 * these honestly as proposed times for host confirmation rather than claiming live availability.
 */
export const SUGGESTED_TIME_GROUPS: readonly TimeSlotGroup[] = [
  { id: 'morning', label: 'Buổi sáng', slots: ['08:00', '09:00', '10:00', '11:00'] },
  { id: 'afternoon', label: 'Buổi chiều', slots: ['13:00', '14:00', '15:00', '16:00', '17:00'] },
  { id: 'evening', label: 'Buổi tối', slots: ['18:00', '19:00', '20:00'] },
];

export const CANCEL_REASON_PRESETS: readonly string[] = [
  'Đã tìm được phòng khác',
  'Không sắp xếp được thời gian',
  'Không còn nhu cầu',
  'Lý do khác',
];

const WEEKDAY_SHORT_VI = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7'] as const;
const VN_OFFSET_MS = 7 * 60 * 60 * 1000;

/* Tổ chức phương thức và trạng thái cho lịch xem phòng. */
export class ViewingApiError extends Error {
  readonly status: number;

  /*
   * Xử lý «constructor» trong phạm vi lịch xem phòng.
   * Nhận «message: string», «status = 0» từ bên gọi.
   */
  constructor(message: string, status = 0) {
    super(message);
    this.name = 'ViewingApiError';
    this.status = status;
  }
}

/*
 * Kiểm tra điều kiện «canRequestViewing» trong phạm vi lịch xem phòng.
 * Nhận «role?: string | null» từ bên gọi.
 * H05802 được tham chiếu từ RoomViewingBookingScreen, load.
 */
export function canRequestViewing(role?: string | null): boolean {
  return role === 'USER' || role === 'ROOM_HOST';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!iso», «!trimmed», «/(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «iso.trim», «test», «Date.parse».
 * Điểm gọi trong mã gồm «canModifyPendingViewing», «isUpcomingAppointment», «formatViewingTime».
 * H05803 được tham chiếu từ canModifyPendingViewing, isUpcomingAppointment.
 */
export function parseVietnamInstant(iso?: string | null): number {
  if (!iso) return Number.NaN;
  const trimmed = iso.trim();
  if (!trimmed) return Number.NaN;
  const normalized = /(?:Z|[+-]\d{2}:\d{2})$/.test(trimmed) ? trimmed : `${trimmed}+07:00`;
  return Date.parse(normalized);
}

/*
 * Điểm gọi chính gồm «vn.getUTCFullYear», «vn.getUTCMonth», «vn.getUTCDate», «vn.getUTCHours», «vn.getUTCMinutes», «vn.getUTCDay».
 * Nhận «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi trong mã gồm «buildSelectableDates», «formatViewingTime», «formatViewingDate».
 * H05804 được tham chiếu từ buildSelectableDates, formatViewingTime.
 */
export function getVietnamDateParts(nowMs = Date.now()): {
  year: number;
  month: number;
  day: number;
  hours: number;
  minutes: number;
  weekday: number;
  dateStr: string;
  timeStr: string;
} {
  const vn = new Date(nowMs + VN_OFFSET_MS);
  const year = vn.getUTCFullYear();
  const month = vn.getUTCMonth() + 1;
  const day = vn.getUTCDate();
  const hours = vn.getUTCHours();
  const minutes = vn.getUTCMinutes();
  const weekday = vn.getUTCDay();
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «getVietnamDateParts», «buildSelectableDates», «formatViewingDate».
   * H05805 được tham chiếu từ getVietnamDateParts.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    year,
    month,
    day,
    hours,
    minutes,
    weekday,
    dateStr: `${year}-${pad(month)}-${pad(day)}`,
    timeStr: `${pad(hours)}:${pad(minutes)}`,
  };
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface SelectableDateOption {
  dateStr: string;
  weekdayLabel: string;
  dayNumber: number;
  monthNumber: number;
  year: number;
  isToday: boolean;
  isTomorrow: boolean;
}

/*
 * Điểm gọi chính gồm «getVietnamDateParts», «Date.UTC», «d.getUTCFullYear», «d.getUTCMonth», «d.getUTCDate», «d.getUTCDay».
 * Nhận «nowMs = Date.now()», «maxDays = VIEWING_MAX_DAYS» từ bên gọi.
 * Điểm gọi trong mã gồm «getViewingDateBounds».
 * H05806 được tham chiếu từ RoomViewingBookingScreen, ServiceRequestSheet.
 */
export function buildSelectableDates(
  nowMs = Date.now(),
  maxDays = VIEWING_MAX_DAYS
): SelectableDateOption[] {
  const today = getVietnamDateParts(nowMs);
  const baseUtc = Date.UTC(today.year, today.month - 1, today.day);
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «getVietnamDateParts», «buildSelectableDates», «formatViewingDate».
   * H05807 được tham chiếu từ buildSelectableDates.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  const options: SelectableDateOption[] = [];

  for (let offset = 0; offset <= maxDays; offset++) {
    const d = new Date(baseUtc + offset * 86_400_000);
    const year = d.getUTCFullYear();
    const month = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    const weekday = d.getUTCDay();
    options.push({
      dateStr: `${year}-${pad(month)}-${pad(day)}`,
      weekdayLabel: WEEKDAY_SHORT_VI[weekday],
      dayNumber: day,
      monthNumber: month,
      year,
      isToday: offset === 0,
      isTomorrow: offset === 1,
    });
  }
  return options;
}

/*
 * Điểm gọi chính gồm «buildSelectableDates».
 * Nhận «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi trong mã gồm «isValidDateTimeSlot».
 * H05808 được tham chiếu từ HorizontalDatePicker, isValidDateTimeSlot.
 */
export function getViewingDateBounds(nowMs = Date.now()): { minDate: string; maxDate: string } {
  const dates = buildSelectableDates(nowMs, VIEWING_MAX_DAYS);
  return {
    minDate: dates[0].dateStr,
    maxDate: dates[dates.length - 1].dateStr,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)», «!Number.isFinite(dayCheck.getTime()) || dayCheck.toISOString().slice(0, 10) !== dateStr», «dateStr < minDate || dateStr > maxDate».
 * Nhận «dateStr: string», «timeStr: string», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «test», «dayCheck.getTime», «slice», «dayCheck.toISOString», «getViewingDateBounds», «Date.parse».
 * Điểm gọi trong mã gồm «validateViewingForm».
 * H05809 được tham chiếu từ RoomViewingBookingScreen, handleSelectDate.
 */
export function isValidDateTimeSlot(
  dateStr: string,
  timeStr: string,
  nowMs = Date.now()
): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(timeStr)) {
    return false;
  }
  const dayCheck = new Date(`${dateStr}T00:00:00Z`);
  if (!Number.isFinite(dayCheck.getTime()) || dayCheck.toISOString().slice(0, 10) !== dateStr) {
    return false;
  }
  const { minDate, maxDate } = getViewingDateBounds(nowMs);
  if (dateStr < minDate || dateStr > maxDate) return false;
  const instant = Date.parse(`${dateStr}T${timeStr}:00+07:00`);
  if (!Number.isFinite(instant)) return false;
  return instant >= nowMs + BOOKING_LEAD_MINUTES * 60_000;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «cleaned.startsWith('+84') && cleaned.length === 12».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi chính gồm «raw.replace», «cleaned.startsWith», «cleaned.slice».
 * Điểm gọi trong mã gồm «validateViewingForm».
 * H05810 được tham chiếu từ validateViewingForm.
 */
export function normalizeVietnamPhone(raw: string): string {
  const cleaned = raw.replace(/[\s.()-]/g, '');
  if (cleaned.startsWith('+84') && cleaned.length === 12) {
    return `0${cleaned.slice(3)}`;
  }
  return cleaned;
}

/*
 * Điểm gọi chính gồm «raw.replace», «test».
 * Nhận «raw: string» từ bên gọi.
 * Điểm gọi trong mã gồm «validateViewingForm».
 * H05811 được tham chiếu từ validateViewingForm.
 */
export function isValidVietnamPhone(raw: string): boolean {
  const cleaned = raw.replace(/[\s.()-]/g, '');
  return /^(?:0|\+84)[35789]\d{8}$/.test(cleaned);
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingFormInput {
  date: string;
  time: string;
  contactName: string;
  contactPhone: string;
  note?: string;
}

/* Khai báo cấu trúc dữ liệu dùng cho lịch xem phòng. */
export interface ViewingFormErrors {
  date?: string;
  time?: string;
  contactName?: string;
  contactPhone?: string;
  note?: string;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!input.date», «!input.time», «input.date && !isValidDateTimeSlot(input.date, input.time, nowMs)».
 * Nhận «input: ViewingFormInput», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «input.contactName.trim», «trim», «isValidDateTimeSlot», «input.contactPhone.trim», «isValidVietnamPhone», «normalizeVietnamPhone».
 * H05812 được tham chiếu từ handleContinue, handleConfirmSubmit.
 */
export function validateViewingForm(
  input: ViewingFormInput,
  nowMs = Date.now()
): { ok: true; scheduledDate: string; contactName: string; contactPhone: string; note?: string } | { ok: false; errors: ViewingFormErrors; message: string } {
  const errors: ViewingFormErrors = {};
  const trimmedName = input.contactName.trim();
  const trimmedNote = (input.note || '').trim();

  if (!input.date) {
    errors.date = 'Vui lòng chọn ngày xem phòng.';
  }
  if (!input.time) {
    errors.time = 'Vui lòng chọn khung giờ xem phòng.';
  } else if (input.date && !isValidDateTimeSlot(input.date, input.time, nowMs)) {
    errors.time = `Chọn giờ cách hiện tại ít nhất ${BOOKING_LEAD_MINUTES} phút và trong ${VIEWING_MAX_DAYS} ngày tới (giờ Việt Nam).`;
  }

  if (!trimmedName) {
    errors.contactName = 'Vui lòng nhập họ và tên liên hệ.';
  } else if (trimmedName.length > VIEWING_NAME_LIMIT) {
    errors.contactName = `Họ và tên tối đa ${VIEWING_NAME_LIMIT} ký tự.`;
  }

  if (!input.contactPhone.trim()) {
    errors.contactPhone = 'Vui lòng nhập số điện thoại liên hệ.';
  } else if (!isValidVietnamPhone(input.contactPhone)) {
    errors.contactPhone = 'Số điện thoại di động Việt Nam không hợp lệ (VD: 0912345678).';
  }

  if (trimmedNote.length > VIEWING_NOTE_LIMIT) {
    errors.note = `Ghi chú tối đa ${VIEWING_NOTE_LIMIT} ký tự.`;
  }

  const firstError =
    errors.date || errors.time || errors.contactName || errors.contactPhone || errors.note;
  if (firstError) {
    return { ok: false, errors, message: firstError };
  }

  return {
    ok: true,
    scheduledDate: `${input.date}T${input.time}:00`,
    contactName: trimmedName,
    contactPhone: normalizeVietnamPhone(input.contactPhone),
    note: trimmedNote || undefined,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.status !== 'PENDING'», «!Number.isFinite(scheduled)».
 * Nhận «item: Pick<ViewingAppointment, 'status' | 'scheduledDate'>», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseVietnamInstant».
 */
/**
 * Exact match to ViewingService.java:
 * Only PENDING bookings with > 15 minutes remaining before scheduledDate can be updated or cancelled.
 */
export function canModifyPendingViewing(
  item: Pick<ViewingAppointment, 'status' | 'scheduledDate'>,
  nowMs = Date.now()
): boolean {
  if (item.status !== 'PENDING') return false;
  const scheduled = parseVietnamInstant(item.scheduledDate);
  if (!Number.isFinite(scheduled)) return false;
  return scheduled - nowMs > REVIEW_LEAD_MINUTES * 60_000;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.status === 'REJECTED' || item.status === 'CANCELLED'», «item.status === 'PENDING'».
 * Nhận «item: Pick<ViewingAppointment, 'status' | 'scheduledDate'>», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «parseVietnamInstant».
 * Điểm gọi trong mã gồm «groupAppointments», «buildAppointmentTimeline».
 */
/**
 * Cancelled and rejected bookings are NEVER grouped under Upcoming.
 * Approved bookings whose scheduled time has passed move to History.
 */
export function isUpcomingAppointment(
  item: Pick<ViewingAppointment, 'status' | 'scheduledDate'>,
  nowMs = Date.now()
): boolean {
  if (item.status === 'REJECTED' || item.status === 'CANCELLED') return false;
  const scheduled = parseVietnamInstant(item.scheduledDate);
  if (item.status === 'PENDING') {
    return !Number.isFinite(scheduled) || scheduled > nowMs;
  }
  return Number.isFinite(scheduled) && scheduled > nowMs;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «isUpcomingAppointment(item, nowMs)».
 * Nhận «items: readonly ViewingAppointment[]», «nowMs = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «isUpcomingAppointment», «upcoming.push», «history.push».
 * H05815 được tham chiếu từ MyViewingAppointmentsScreen.
 */
export function groupAppointments(
  items: readonly ViewingAppointment[],
  nowMs = Date.now()
): { upcoming: ViewingAppointment[]; history: ViewingAppointment[] } {
  const upcoming: ViewingAppointment[] = [];
  const history: ViewingAppointment[] = [];
  for (const item of items) {
    if (isUpcomingAppointment(item, nowMs)) upcoming.push(item);
    else history.push(item);
  }
  return { upcoming, history };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!match».
 * Nhận «dateStr: string» từ bên gọi.
 * Điểm gọi chính gồm «exec».
 * H05816 được tham chiếu từ RoomViewingBookingScreen, HorizontalDatePicker.
 */
export function formatDateStrVi(dateStr: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return dateStr;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «parseVietnamInstant», «getVietnamDateParts».
 * H05817 được tham chiếu từ ViewingAppointmentDetailScreen, ViewingAppointmentCard.
 */
export function formatViewingTime(iso?: string | null): string {
  const ts = parseVietnamInstant(iso);
  if (!Number.isFinite(ts)) return '—';
  return getVietnamDateParts(ts).timeStr;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «parseVietnamInstant», «getVietnamDateParts», «pad».
 * H05818 được tham chiếu từ ViewingAppointmentDetailScreen, ViewingAppointmentCard.
 */
export function formatViewingDate(iso?: string | null): string {
  const ts = parseVietnamInstant(iso);
  if (!Number.isFinite(ts)) return 'Chưa cập nhật';
  const parts = getVietnamDateParts(ts);
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «getVietnamDateParts», «buildSelectableDates», «formatViewingDate».
   * H05819 được tham chiếu từ formatViewingDate.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${WEEKDAY_SHORT_VI[parts.weekday]}, ${pad(parts.day)}/${pad(parts.month)}/${parts.year}`;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isFinite(ts)».
 * Nhận «iso?: string | null» từ bên gọi.
 * Điểm gọi chính gồm «parseVietnamInstant», «getVietnamDateParts», «pad».
 * Điểm gọi trong mã gồm «buildAppointmentTimeline».
 * H05820 được tham chiếu từ RoomViewingBookingScreen, CancelAppointmentSheet.
 */
export function formatViewingDateTime(iso?: string | null): string {
  const ts = parseVietnamInstant(iso);
  if (!Number.isFinite(ts)) return 'Chưa cập nhật';
  const parts = getVietnamDateParts(ts);
  /*
   * Điểm gọi chính gồm «padStart», «String».
   * Nhận «n: number» từ bên gọi.
   * Điểm gọi trong mã gồm «getVietnamDateParts», «buildSelectableDates», «formatViewingDate».
   * H05821 được tham chiếu từ formatViewingDateTime.
   */
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${parts.timeStr} · ${pad(parts.day)}/${pad(parts.month)}/${parts.year}`;
}

/* Khai báo cấu trúc dữ liệu dùng cho xem phòng và lịch hẹn. */
export interface TimelineStep {
  key: string;
  title: string;
  subtitle?: string;
  timestamp?: string | null;
  state: 'done' | 'active' | 'pending' | 'danger';
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.createdAt», «item.status === 'PENDING'», «item.status === 'APPROVED'».
 * Nhận «item: ViewingAppointment» từ bên gọi.
 * Điểm gọi chính gồm «formatViewingDateTime», «steps.push», «isUpcomingAppointment».
 */
/**
 * Builds an honest appointment timeline using ONLY real timestamps returned by the backend.
 */
export function buildAppointmentTimeline(item: ViewingAppointment): TimelineStep[] {
  const steps: TimelineStep[] = [
    {
      key: 'requested',
      title: 'Đã gửi yêu cầu xem phòng',
      subtitle: 'Yêu cầu đã được chuyển tới chủ trọ',
      timestamp: item.createdAt ? formatViewingDateTime(item.createdAt) : null,
      state: 'done',
    },
  ];

  if (item.status === 'PENDING') {
    steps.push({
      key: 'decision',
      title: 'Chờ chủ trọ xác nhận',
      subtitle: 'Chủ trọ cần phản hồi trước giờ hẹn ít nhất 15 phút',
      timestamp: null,
      state: 'active',
    });
    steps.push({
      key: 'visit',
      title: 'Đến xem phòng theo lịch hẹn',
      subtitle: `Dự kiến ${formatViewingDateTime(item.scheduledDate)}`,
      timestamp: null,
      state: 'pending',
    });
  } else if (item.status === 'APPROVED') {
    steps.push({
      key: 'decision',
      title: 'Chủ trọ đã xác nhận lịch hẹn',
      subtitle: item.decisionReason || 'Lịch hẹn đã được đồng ý',
      timestamp: item.processedAt ? formatViewingDateTime(item.processedAt) : null,
      state: 'done',
    });
    steps.push({
      key: 'visit',
      title: 'Thời gian xem phòng',
      subtitle: formatViewingDateTime(item.scheduledDate),
      timestamp: null,
      state: isUpcomingAppointment(item) ? 'active' : 'done',
    });
  } else if (item.status === 'REJECTED') {
    steps.push({
      key: 'decision',
      title: 'Chủ trọ đã từ chối yêu cầu',
      subtitle: item.decisionReason || 'Chủ trọ không thể sắp xếp lịch này',
      timestamp: item.processedAt ? formatViewingDateTime(item.processedAt) : null,
      state: 'danger',
    });
  } else {
    steps.push({
      key: 'decision',
      title: 'Lịch xem phòng đã hủy',
      subtitle: item.decisionReason || 'Lịch hẹn đã kết thúc',
      timestamp: item.processedAt ? formatViewingDateTime(item.processedAt) : null,
      state: 'danger',
    });
  }

  return steps;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!token», «init.body», «response.status === 401».
 * Nhận «path: string», «init: RequestInit = {}», «fallbackError = 'Không thể kết nối đến hệ thống lịch xem phòng.'» từ bên gọi.
 * Điểm gọi chính gồm «tokenStore.get», «requestJson», «getApiBase».
 * Xử lý lỗi qua «ViewingApiError».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * Điểm gọi trong mã gồm «list», «pending», «detail».
 * H05823 được tham chiếu từ viewingApi.list, viewingApi.pending.
 */
async function authorizedJson<T>(
  path: string,
  init: RequestInit = {},
  fallbackError = 'Không thể kết nối đến hệ thống lịch xem phòng.'
): Promise<T> {
  const token = await tokenStore.get();
  if (!token) {
    throw new ViewingApiError('Vui lòng đăng nhập để sử dụng lịch xem phòng.', 401);
  }
  const { response, result } = await requestJson(`${getApiBase()}/api/viewings${path}`, {
    ...init,
    headers: {
      Accept: 'application/json',
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      Authorization: `Bearer ${token}`,
      ...(init.headers as Record<string, string> | undefined),
    },
  });

  if (response.status === 401) {
    throw new ViewingApiError('Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.', 401);
  }
  if (!response.ok || !result || result.success === false) {
    throw new ViewingApiError(result?.message || fallbackError, response.status || 500);
  }
  return result.data as T;
}

export const viewingApi = {
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «params.status && params.status !== 'ALL'», «params.q?.trim()», «params.sort && params.sort !== 'newest'».
   * Nhận «giá trị theo khai báo», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «query.set», «String», «params.q.trim», «authorizedJson», «query.toString», «Boolean».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05824 được tham chiếu từ fetchFirstPage.
   */
  async list(
    params: {
      status?: ViewingStatus | 'ALL';
      page?: number;
      q?: string;
      sort?: ViewingSortOption;
    } = {},
    signal?: AbortSignal
  ): Promise<ViewingPage> {
    const query = new URLSearchParams();
    query.set('page', String(params.page ?? 0));
    if (params.status && params.status !== 'ALL') query.set('status', params.status);
    if (params.q?.trim()) query.set('q', params.q.trim());
    if (params.sort && params.sort !== 'newest') query.set('sort', params.sort);

    const data = await authorizedJson<Partial<ViewingPage>>(
      `?${query.toString()}`,
      { method: 'GET', signal },
      'Chưa thể tải danh sách lịch xem phòng.'
    );
    return {
      items: Array.isArray(data?.items) ? data.items : [],
      hasNext: Boolean(data?.hasNext),
      coverImages: data?.coverImages && typeof data.coverImages === 'object' ? data.coverImages : {},
      rooms: data?.rooms && typeof data.rooms === 'object' ? data.rooms : {},
      summary: {
        counts: data?.summary?.counts || {},
        upcoming: data?.summary?.upcoming ?? 0,
        ended: data?.summary?.ended ?? 0,
      },
    };
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «data && typeof data.bookingId === 'number'».
   * Nhận «propertyId: number», «roomTypeId: number», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «String», «authorizedJson», «query.toString».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05825 được tham chiếu từ load.
   */
  async pending(
    propertyId: number,
    roomTypeId: number,
    signal?: AbortSignal
  ): Promise<ViewingAppointment | null> {
    const query = new URLSearchParams({
      propertyId: String(propertyId),
      roomTypeId: String(roomTypeId),
    });
    const data = await authorizedJson<ViewingAppointment | null>(
      `/pending?${query.toString()}`,
      { method: 'GET', signal },
      'Không thể kiểm tra lịch hẹn hiện tại.'
    );
    return data && typeof data.bookingId === 'number' ? data : null;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data.bookingId !== 'number'».
   * Nhận «bookingId: number», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «authorizedJson», «encodeURIComponent».
   * Xử lý lỗi qua «ViewingApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05826 được tham chiếu từ ViewingAppointmentDetailScreen, load.
   */
  async detail(bookingId: number, signal?: AbortSignal): Promise<ViewingAppointment> {
    const data = await authorizedJson<ViewingAppointment>(
      `/${encodeURIComponent(bookingId)}`,
      { method: 'GET', signal },
      'Không tìm thấy lịch xem phòng.'
    );
    if (!data || typeof data.bookingId !== 'number') {
      throw new ViewingApiError('Dữ liệu lịch xem phòng không hợp lệ.', 502);
    }
    return data;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data.bookingId !== 'number'».
   * Nhận «payload: CreateViewingPayload», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «authorizedJson».
   * Xử lý lỗi qua «ViewingApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05827 được tham chiếu từ handleConfirmSubmit.
   */
  async create(
    payload: CreateViewingPayload,
    signal?: AbortSignal
  ): Promise<ViewingAppointment> {
    const data = await authorizedJson<ViewingAppointment>(
      '',
      { method: 'POST', body: JSON.stringify(payload), signal },
      'Chưa thể gửi yêu cầu xem phòng.'
    );
    if (!data || typeof data.bookingId !== 'number') {
      throw new ViewingApiError('Máy chủ chưa xác nhận lịch xem phòng.', 502);
    }
    return data;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data.bookingId !== 'number'».
   * Nhận «bookingId: number», «payload: CreateViewingPayload», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «authorizedJson», «encodeURIComponent».
   * Xử lý lỗi qua «ViewingApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05828 được tham chiếu từ handleRescheduleSubmit, handleConfirmSubmit.
   */
  async update(
    bookingId: number,
    payload: CreateViewingPayload,
    signal?: AbortSignal
  ): Promise<ViewingAppointment> {
    const data = await authorizedJson<ViewingAppointment>(
      `/${encodeURIComponent(bookingId)}`,
      { method: 'PUT', body: JSON.stringify(payload), signal },
      'Chưa thể cập nhật lịch xem phòng.'
    );
    if (!data || typeof data.bookingId !== 'number') {
      throw new ViewingApiError('Máy chủ chưa xác nhận cập nhật lịch.', 502);
    }
    return data;
  },

  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!data || typeof data.bookingId !== 'number'».
   * Nhận «bookingId: number», «reason?: string», «signal?: AbortSignal» từ bên gọi.
   * Điểm gọi chính gồm «authorizedJson», «encodeURIComponent», «reason.trim».
   * Xử lý lỗi qua «ViewingApiError».
   * Trả về Promise khi thao tác bất đồng bộ kết thúc.
   * H05829 được tham chiếu từ handleConfirmCancel.
   */
  async cancel(
    bookingId: number,
    reason?: string,
    signal?: AbortSignal
  ): Promise<ViewingAppointment> {
    const data = await authorizedJson<ViewingAppointment>(
      `/${encodeURIComponent(bookingId)}/cancel`,
      {
        method: 'POST',
        body: JSON.stringify({ reason: reason?.trim() || '' }),
        signal,
      },
      'Chưa thể hủy lịch xem phòng.'
    );
    if (!data || typeof data.bookingId !== 'number') {
      throw new ViewingApiError('Máy chủ chưa xác nhận hủy lịch.', 502);
    }
    return data;
  },
};
