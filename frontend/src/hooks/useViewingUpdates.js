/*
 * Module Xem phòng và lịch hẹn · Web React.
 * Quản lý dữ liệu hoặc vòng đời React dùng trong lịch xem phòng.
 * Phụ thuộc nội bộ gồm «useRealtime.js».
 * Được tham chiếu từ «HostPlans.jsx», «RoomBillingPage.jsx», «HostRoomsPage.jsx», «HostViewingRequestsPage.jsx», «AccommodationDetailPage.jsx», «NotificationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «useViewingUpdates».
 * useViewingUpdates.js · F00455 · docs/modules/M11.md.
 */
import useRealtime from './useRealtime.js';

/*
 * Điểm gọi chính gồm «useRealtime».
 * Nhận «userId» · tài khoản, «onChange» · báo thay đổi, «types=['booking.*']» từ bên gọi.
 */
/** Compatibility hook over the shared connection, filtered by the active screen. */
export function useViewingUpdates(userId,onChange,types=['booking.*']){
  useRealtime(onChange,{types,scopes:[`user:${userId}`],enabled:!!userId});
}
