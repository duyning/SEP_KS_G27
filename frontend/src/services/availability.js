/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các thao tác «availability» cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «AvailabilityNotice.jsx», «HostAvailabilityConfirmation.jsx», «RoomDetailModal.jsx», «RoomFavoriteCard.jsx», «RoomComparisonPage.jsx», «room-comparison.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «availabilityPresentation», «roomAvailability».
 * availability.js · F00549 · docs/modules/M04.md.
 */
export const AVAILABILITY_FRESHNESS_DAYS = 30;
export const AVAILABILITY_STALE_LABEL = `Quá ${AVAILABILITY_FRESHNESS_DAYS} ngày chưa xác nhận`;
const CONFIRMATION_WINDOW_MS = AVAILABILITY_FRESHNESS_DAYS * 24 * 60 * 60 * 1000;

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw», «!validDate || !['CURRENT', 'STALE'].includes(state)», «state === 'STALE'».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «date.getTime», «includes», «format».
 * H02672 được tham chiếu từ AvailabilityNotice, HostAvailabilityConfirmation.
 */
export function availabilityPresentation(value) {
  const raw = value?.availabilityConfirmedAt;
  const date = raw ? new Date(raw) : null;
  const validDate = date && Number.isFinite(date.getTime());
  const state = value?.availabilityConfirmationStatus;
  if (!validDate || !['CURRENT', 'STALE'].includes(state)) {
    return { state: 'UNCONFIRMED', text: 'Chưa xác nhận tình trạng phòng trống' };
  }
  const formatted = new Intl.DateTimeFormat('vi-VN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Ho_Chi_Minh' }).format(date);
  return { state, text: state === 'STALE'
    ? `${AVAILABILITY_STALE_LABEL} · Lần cuối: ${formatted}`
    : `Đã xác nhận: ${formatted}` };
}

// Existing Room dates are Vietnam local datetimes; do not parse them in the browser's timezone.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «raw && !/(?:Z|[+-]\d{2}:\d{2})$/.test(raw)», «timestamp», «!Number.isFinite(time) || time > now».
 * Nhận «room», «now = Date.now()» từ bên gọi.
 * Điểm gọi chính gồm «test», «Date.parse».
 * H02673 được tham chiếu từ RoomDetailModal.
 */
export function roomAvailability(room, now = Date.now()) {
  const raw = room?.confirmedAt;
  const timestamp = raw && !/(?:Z|[+-]\d{2}:\d{2})$/.test(raw) ? `${raw}+07:00` : raw;
  const time = timestamp ? Date.parse(timestamp) : NaN;
  const fallback = !Number.isFinite(time) || time > now ? 'UNCONFIRMED'
    : now - time > CONFIRMATION_WINDOW_MS ? 'STALE' : 'CURRENT';
  return { availabilityConfirmedAt: timestamp,
    availabilityConfirmationStatus: room?.confirmationStatus || fallback };
}
