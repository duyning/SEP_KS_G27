/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Cung cấp các thao tác «viewings» cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «NotificationBell.jsx», «ProfileUpcomingViewings.jsx», «ViewingOffer.jsx», «ViewingUI.jsx», «ViewingRequestForm.jsx», «useUpcomingViewings.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «call», «canRequestViewing», «viewingDateRange», «asInstant», «formatViewingDate», «formatViewingSlot», «canScheduleViewing».
 * viewings.js · F00638 · docs/modules/M11.md.
 */
import { request } from './auth.js';

const basePath = '/api/viewings';
/*
 * Điểm gọi chính gồm «request».
 * Nhận «path», «options» từ bên gọi.
 * Điểm gọi trong mã gồm «create», «pending», «update».
 * H03556 được tham chiếu từ viewingApi.create, viewingApi.pending.
 */
const call = (path, options) => request(path, { basePath, ...options });
export const viewingStatuses = {
  PENDING: 'Chờ xác nhận',
  APPROVED: 'Đã xác nhận',
  REJECTED: 'Đã từ chối',
  CANCELLED: 'Đã hủy',
};
/*
 * Điểm gọi chính gồm «includes».
 * Nhận «user» từ bên gọi.
 * H03557 được tham chiếu từ useUpcomingViewings, DetailContent.
 */
export const canRequestViewing = user => ['USER', 'ROOM_HOST'].includes(user?.role);
export const VIEWING_MAX_DAYS = 30;
const vietnamDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Ho_Chi_Minh' });
/*
 * Điểm gọi chính gồm «vietnamDate.format», «now.getTime».
 * Nhận «now = new Date()» từ bên gọi.
 * H03558 được tham chiếu từ ViewingRequestForm, submit.
 */
export const viewingDateRange = (now = new Date()) => ({
  min: vietnamDate.format(now),
  max: vietnamDate.format(new Date(now.getTime() + VIEWING_MAX_DAYS * 86400000)),
});
const dateFormatter = new Intl.DateTimeFormat('vi-VN', {
  dateStyle: 'short', timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh',
});
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value && /(?:Z|[+-]\d\d:\d\d)$/.test(value)».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «test».
 * Điểm gọi trong mã gồm «formatViewingDate», «formatViewingSlot», «canScheduleViewing».
 * H03559 được tham chiếu từ formatViewingDate, formatViewingSlot.
 */
const asInstant = value => new Date(value && /(?:Z|[+-]\d\d:\d\d)$/.test(value) ? value : value + '+07:00');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isNaN(date.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «asInstant», «date.getTime», «dateFormatter.format».
 * H03560 được tham chiếu từ GeneralPreview, ViewingOffer.
 */
export const formatViewingDate = value => {
  const date = asInstant(value);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : dateFormatter.format(date);
};
const slotDate = new Intl.DateTimeFormat('en-GB', { dateStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
const slotTime = new Intl.DateTimeFormat('en-GB', { timeStyle: 'short', timeZone: 'Asia/Ho_Chi_Minh' });
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Number.isNaN(date.getTime())».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «asInstant», «date.getTime», «slotDate.format», «slotTime.format».
 * H03561 được tham chiếu từ ProfileUpcomingViewings, BookingsPage.
 */
export function formatViewingSlot(value) {
  const date = asInstant(value);
  return Number.isNaN(date.getTime()) ? 'Chưa cập nhật' : `${slotDate.format(date)} • ${slotTime.format(date)}`;
}
/*
 * Điểm gọi chính gồm «getTime», «asInstant», «Date.now».
 * Nhận «value» từ bên gọi.
 * H03562 được tham chiếu từ submit.
 */
export const canScheduleViewing = value => asInstant(value).getTime() - Date.now() >= 30 * 60_000;
/*
 * Điểm gọi chính gồm «getTime», «asInstant», «Date.now».
 * Nhận «value» từ bên gọi.
 * H03563 được tham chiếu từ ViewingDecision, ViewingSchedule.
 */
export const canReviewViewing = value => asInstant(value).getTime() - Date.now() > 15 * 60_000;
/*
 * Điểm gọi chính gồm «Boolean».
 * Nhận «item» từ bên gọi.
 * Điểm gọi trong mã gồm «canRespondViewingOffer».
 * H03564 được tham chiếu từ ViewingOffer, ViewingDecision.
 */
export const hasViewingOffer = item => item?.status === 'PENDING' && Boolean(item.offerFrom && item.offerExpiresAt);
/*
 * Điểm gọi chính gồm «hasViewingOffer», «getTime», «asInstant», «Date.now».
 * Nhận «item» từ bên gọi.
 * H03565 được tham chiếu từ ViewingOffer, ViewingDecision.
 */
export const canRespondViewingOffer = item => hasViewingOffer(item) && asInstant(item.offerExpiresAt).getTime() > Date.now();
/*
 * Điểm gọi chính gồm «encodeURIComponent».
 * Nhận «id» · định danh từ bên gọi.
 * H03566 nhận thao tác từ E00520, E01582.
 */
export const viewingLink = id => '/bookings?id=' + encodeURIComponent(id);
/*
 * Xử lý «viewingOfferLink» trong phạm vi lịch xem phòng.
 * Nhận «id» · định danh từ bên gọi.
 * H03567 nhận thao tác từ E00519, E03186.
 */
export const viewingOfferLink = id => '/notifications?' + new URLSearchParams({category:'VIEWING',kind:'TIME_OFFERED',q:'#'+id});
/*
 * Điểm gọi chính gồm «encodeURIComponent».
 * Nhận «id» · định danh từ bên gọi.
 */
export const hostViewingLink = id => '/host/viewings?id=' + encodeURIComponent(id);
/*
 * Xử lý «accommodationViewingLink» trong phạm vi tìm phòng · lịch xem phòng.
 * Nhận «item» từ bên gọi.
 * H03569 nhận thao tác từ E01210, E03188.
 */
export const accommodationViewingLink = item => '/properties/detail?' + new URLSearchParams({
  propertyId: item.propertyId, roomTypeId: item.roomTypeId,
});

export const viewingApi = {
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/viewings → ViewingController.create».
   * Nhận «body» · nội dung gửi từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H03570 được tham chiếu từ submit · A00412.
   */
  create: body => call('', { method: 'POST', body }),
  /*
   * Điểm gọi chính gồm «call».
   * Nhận «propertyId» · nhà trọ, «roomTypeId», «signal» · tín hiệu hủy từ bên gọi.
   * H03571 được tham chiếu từ DetailContent · A00414.
   */
  pending: (propertyId, roomTypeId, signal) => call('/pending?' + new URLSearchParams({ propertyId, roomTypeId }), { signal }),
  /*
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H03572 được tham chiếu từ submit · A00415.
   */
  update: (id, body) => call('/' + encodeURIComponent(id), { method: 'PUT', body }),
  /*
   * Điểm gọi chính gồm «request», «encodeURIComponent».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03573 được tham chiếu từ HostViewingDetail · A00202.
   */
  availability: (id, signal) => request('/viewings/' + encodeURIComponent(id) + '/availability', { basePath: '/api/host', signal }),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «status», «q», «sort !== 'newest'».
   * Nhận «page» · trang kết quả, «status» · trạng thái, «signal» · tín hiệu hủy, «{ q = '', sort = 'newest' } = {}» từ bên gọi.
   * Điểm gọi chính gồm «call».
   * H03574 được tham chiếu từ fetchMemberBookings, fetchProfileViewings · A00413.
   */
  list: (page, status, signal, { q = '', sort = 'newest' } = {}) => call('?' + new URLSearchParams({
    page, ...(status ? { status } : {}), ...(q ? { q } : {}), ...(sort !== 'newest' ? { sort } : {}),
  }), { signal }),
  /*
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * Nhận «id» · định danh, «signal» · tín hiệu hủy từ bên gọi.
   * H03575 được tham chiếu từ BookingDetail · A00417.
   */
  detail: (id, signal) => call('/' + encodeURIComponent(id), { signal }),
  /*
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H03576 được tham chiếu từ cancel · A00416.
   */
  cancel: (id, body) => call('/' + encodeURIComponent(id) + '/cancel', { method: 'POST', body }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/viewings/batch-approval → HostViewingController.approveBatch».
   * Nhận «body» · nội dung gửi từ bên gọi.
   * H03577 · A00201.
   */
  approveBatch: body => request('/viewings/batch-approval', { basePath: '/api/host', method: 'POST', body }),
  /*
   * Đường dẫn gửi yêu cầu gồm «POST /api/host/viewings/availability → HostViewingController.availability».
   * Nhận «body» · nội dung gửi từ bên gọi.
   * H03578 được tham chiếu từ approve · A00200.
   */
  applyAvailability: body => request('/viewings/availability', { basePath: '/api/host', method: 'POST', body }),
  /*
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H03579 được tham chiếu từ respond · A00410.
   */
  respondOffer: (id, body) => call('/' + encodeURIComponent(id) + '/offer-response', { method: 'POST', body }),
  /*
   * Điểm gọi chính gồm «request», «encodeURIComponent».
   * Nhận «id» · định danh, «body» · nội dung gửi từ bên gọi.
   * H03580 được tham chiếu từ decide · A00203.
   */
  decide: (id, body) => request('/viewings/' + encodeURIComponent(id) + '/decision', {
    basePath: '/api/host', method: 'POST', body,
  }),
  /*
   * Điểm gọi chính gồm «call».
   * Nhận «page» · trang kết quả, «unread», «signal» · tín hiệu hủy từ bên gọi.
   * H03581 · A00418.
   */
  inbox: (page, unread, signal) => call('/notifications?' + new URLSearchParams({ page, unread }), { signal }),
  /*
   * Điểm gọi chính gồm «call», «encodeURIComponent».
   * Nhận «id» · định danh từ bên gọi.
   * H03582 · A00419.
   */
  markRead: id => call('/notifications/' + encodeURIComponent(id) + '/read', { method: 'PUT' }),
};
