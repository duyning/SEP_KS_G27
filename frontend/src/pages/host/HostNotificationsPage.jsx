/*
 * Module Thông báo và realtime · Web React.
 * Màn hình hoặc route cho chủ trọ · thông báo.
 * Phụ thuộc nội bộ gồm «NotificationsPage.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostNotificationsPage».
 * HostNotificationsPage.jsx · F00483 · docs/modules/M10.md. Mở qua /host/notifications. ROOM_HOST, ADMIN.
 */
import NotificationsPage from '../public/NotificationsPage.jsx';

/* Trả về cây giao diện cho React render. */
export default function HostNotificationsPage() {
  return <NotificationsPage host />;
}
