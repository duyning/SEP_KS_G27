/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp các thao tác thông báo cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «community-notifications.js», «notices.js».
 * Được tham chiếu từ «NotificationBell.jsx», «useHostSidebarBadges.js», «notification-summary.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «notificationSummary».
 * notification-summary.js · F00582 · docs/modules/M10.md.
 */
import {noticesApi} from './notices.js';
import {communityNotifications} from './community-notifications.js';

// These are separate inboxes: system/viewing notices and native community notices.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «includeCommunity».
 * Nhận «includeCommunity», «signal» · tín hiệu hủy từ bên gọi.
 * Điểm gọi chính gồm «Promise.all», «noticesApi.counts», «communityNotifications.count», «Promise.resolve».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 * H02936 được tham chiếu từ MemberBell, useHostSidebarBadges.
 */
export async function notificationSummary(includeCommunity, signal) {
  const [general, community] = await Promise.all([
    noticesApi.counts(signal),
    includeCommunity ? communityNotifications.count(signal) : Promise.resolve(0),
  ]);
  return {general: general.UNREAD, community, total: general.UNREAD + community};
}
