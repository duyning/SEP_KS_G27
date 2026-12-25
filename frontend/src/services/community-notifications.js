/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp các thao tác cộng đồng · thông báo cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Được tham chiếu từ «CommunityNotificationInbox.jsx», «notification-summary.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «inbox», «count», «read», «readAll», «deleteRead», «destination», «notificationChanged».
 * community-notifications.js · F00558 · docs/modules/M10.md.
 */
import { request } from './auth.js';

const basePath = '/api/community/notifications';
export const communityNotifications = {
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/notifications → CommunityNotificationController.inbox».
   * Nhận «page» · trang kết quả, «unread», «signal» · tín hiệu hủy từ bên gọi.
   * H02704 được tham chiếu từ CommunityNotificationInbox · A00073.
   */
  inbox: (page, unread, signal) => request(`?page=${page}&unread=${unread}`, { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/notifications/unread-count → CommunityNotificationController.unread».
   * Nhận «signal» · tín hiệu hủy từ bên gọi.
   * H02705 được tham chiếu từ notificationSummary · A00074.
   */
  count: signal => request('/unread-count', { basePath, signal }),
  /*
   * Đường dẫn gửi yêu cầu gồm «PUT /api/community/notifications/{id}/read → CommunityNotificationController.read».
   * Nhận «id» · định danh từ bên gọi.
   * H02706 được tham chiếu từ act · A00075.
   */
  read: id => request(`/${id}/read`, { basePath, method: 'PUT' }),
  /* Đường dẫn gửi yêu cầu gồm «PUT /api/community/notifications/read-all → CommunityNotificationController.readAll». H02707 được tham chiếu từ act · A00076. */
  readAll: () => request('/read-all', { basePath, method: 'PUT' }),
  /* Đường dẫn gửi yêu cầu gồm «DELETE /api/community/notifications/read → CommunityNotificationController.deleteRead». H02708 được tham chiếu từ act · A00077. */
  deleteRead: () => request('/read', { basePath, method: 'DELETE' }),
  /*
   * Đường dẫn gửi yêu cầu gồm «GET /api/community/notifications/{id}/destination → CommunityNotificationController.destination».
   * Nhận «id» · định danh từ bên gọi.
   * H02709 được tham chiếu từ act · A00078.
   */
  destination: id => request(`/${id}/destination`, { basePath }),
};
/* Điểm gọi chính gồm «window.dispatchEvent». H02710 được tham chiếu từ act. */
export const notificationChanged = () => window.dispatchEvent(new Event('hlrcs:community-notifications'));
export const notificationLabels = {
  APPROVED: 'Bài viết đã được duyệt', NEED_CHANGES: 'Bài viết cần chỉnh sửa',
  REJECTED: 'Bài viết bị từ chối', HIDDEN: 'Bài viết đã bị ẩn',
  COMMENT: 'Bình luận mới', REPLY: 'Phản hồi mới',
  COMMENT_HIDDEN: 'Bình luận đã bị gỡ',
  POST_REPORT_RESOLVED: 'Báo cáo bài viết đã được xử lý',
  POST_REPORT_DISMISSED: 'Báo cáo bài viết đã được xem xét',
  COMMENT_REPORT_RESOLVED: 'Báo cáo bình luận đã được xử lý',
  COMMENT_REPORT_DISMISSED: 'Báo cáo bình luận đã được xem xét',
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.kind === 'COMMENT'», «item.kind === 'REPLY'», «item.kind === 'COMMENT_HIDDEN'».
 * Nhận «item» từ bên gọi.
 * H02711 được tham chiếu từ CommunityNotificationInbox.
 */
export function notificationText(item) {
  if (item.kind === 'COMMENT') return `${item.actor} đã bình luận bài viết “${item.postTitle}”.`;
  if (item.kind === 'REPLY') return `${item.actor} đã trả lời bình luận của bạn trong “${item.postTitle}”.`;
  if (item.kind === 'COMMENT_HIDDEN') return `Bình luận của bạn trong “${item.postTitle}” đã bị gỡ do vi phạm quy định cộng đồng.`;
  if (item.kind === 'POST_REPORT_RESOLVED') return `Báo cáo của bạn về bài viết “${item.postTitle}” đã được xử lý (đã ẩn bài viết).`;
  if (item.kind === 'POST_REPORT_DISMISSED') return `Báo cáo của bạn về bài viết “${item.postTitle}” đã được xem xét và đóng.`;
  if (item.kind === 'COMMENT_REPORT_RESOLVED') return `Báo cáo của bạn về bình luận trong “${item.postTitle}” đã được xử lý (đã gỡ bình luận).`;
  if (item.kind === 'COMMENT_REPORT_DISMISSED') return `Báo cáo của bạn về bình luận trong “${item.postTitle}” đã được xem xét và đóng.`;
  return `“${item.postTitle}” — ${notificationLabels[item.kind] || 'Cập nhật bài viết'}.`;
}
/*
 * Điểm gọi chính gồm «format».
 * Nhận «value» từ bên gọi.
 * H02712 được tham chiếu từ CommunityNotificationInbox.
 */
export function notificationDate(value) {
  const date = new Date(value);
  const time = new Intl.DateTimeFormat('vi-VN', { hour: '2-digit', minute: '2-digit' }).format(date);
  const day = new Intl.DateTimeFormat('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(date);
  return `${time} · ${day}`;
}
