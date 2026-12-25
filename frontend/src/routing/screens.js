/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp các định danh và thao tác dùng cho «screens».
 * Phụ thuộc nội bộ gồm «operations-navigation.js».
 * Được tham chiếu từ «audit-prototype.mjs», «App.jsx», «PublicNavbar.jsx», «PortalLayout.jsx», «BecomeHostPage.jsx», «HostOnboardingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «canAccess», «landingFor», «screen», «findScreen», «legacyTarget».
 * screens.js · F00541 · docs/modules/M04.md.
 */
import { operationsDestination } from './operations-navigation.js';
// Roles mirror SecurityConfig, including ADMIN access to host/staff areas.
export const roleLabels = { USER: 'Người thuê', ROOM_HOST: 'Chủ trọ', STAFF: 'Nhân viên vận hành', ADMIN: 'Quản trị viên' };
export const portalRoles = { public: null, favorites: ['USER', 'ROOM_HOST'], member: ['USER', 'ROOM_HOST', 'STAFF', 'ADMIN'], host: ['ROOM_HOST', 'ADMIN'], staff: ['STAFF', 'ADMIN'], admin: ['ADMIN'] };
/*
 * Đối chiếu vai trò với portalRoles. Portal chưa khai báo bị từ chối, portal công khai không đòi tài khoản.
 * Nhận «portal», «user» từ bên gọi.
 * Các điều kiện ảnh hưởng đến kết quả gồm «!Object.hasOwn(portalRoles, portal)».
 * Điểm gọi chính gồm «portalRoles.portal.includes».
 * H02611 được tham chiếu từ ScreenRoute, sessionDestination.
 */
export function canAccess(portal, user) {
  if (!Object.hasOwn(portalRoles, portal)) return false;
  return portalRoles[portal] === null || !!user && portalRoles[portal].includes(user.role);
}
/*
 * Xử lý «landingFor» trong phạm vi «screens.js».
 * Nhận «user» từ bên gọi.
 * H02612 nhận thao tác từ E00002, E02405.
 */
export function landingFor(user) { return ({ ROOM_HOST: '/host', STAFF: '/staff', ADMIN: '/admin' })[user?.role] || '/'; }

/*
 * Xử lý «screen» trong phạm vi «screens.js».
 * Nhận «source», «path», «portal», «title» · tiêu đề, «kind», «extra = {}» từ bên gọi.
 */
const screen = (source, path, portal, title, kind, extra = {}) => ({ source, path, portal, title, kind, integration: 'blocked', ...extra });
export const screens = [
  screen(null, '/collected-posts', 'public', 'Bài đăng tổng hợp', 'collectedPosts', { integration: 'connected' }),
  screen(null, '/staff/collected-posts', 'staff', 'Quản lý bài tổng hợp', 'collectedPosts', { integration: 'connected' }),
  screen('index.html', '/', 'public', 'Tìm phòng trọ tại Hòa Lạc', 'home'),
  screen('home.html', '/home', 'public', 'Trang chủ', 'redirect', { to: '/' }),
  screen('login.html', '/login', 'public', 'Đăng nhập', 'auth', { integration: 'connected' }),
  screen('register.html', '/register', 'public', 'Đăng ký', 'auth', { integration: 'connected' }),
  screen(null, '/terms', 'public', 'Điều khoản dịch vụ', 'legal', { policy: 'terms', integration: 'connected' }),
  screen(null, '/privacy', 'public', 'Chính sách bảo mật', 'legal', { policy: 'privacy', integration: 'connected' }),
  screen('search.html', '/search', 'public', 'Khám phá nhà trọ & Căn hộ tại Hòa Lạc', 'search'),
  screen('map-search.html', '/map', 'public', 'Bản đồ tìm nhà trọ Hòa Lạc', 'map'),
  screen('detail.html', '/properties/detail', 'public', 'Chi tiết nhà trọ', 'detail', { sections: ['Hình ảnh nhà trọ', 'Thông tin & tiện ích', 'Loại phòng & giá thuê', 'Vị trí', 'Đánh giá người thuê'], actions: ['Phòng yêu thích', 'Đặt lịch xem phòng', 'Báo cáo tin đăng'] }),
  screen('favorites.html', '/favorites', 'favorites', 'Phòng yêu thích', 'list', { integration:'connected', columns: ['Loại phòng', 'Khu vực', 'Giá thuê', 'Tình trạng'] }),
  screen(null, '/favorites/compare', 'favorites', 'So sánh phòng yêu thích', 'comparison', {integration:'connected'}),
  screen('bookings.html', '/bookings', 'member', 'Lịch xem phòng', 'list', { columns: ['Nhà trọ', 'Chủ trọ', 'Lịch hẹn', 'Trạng thái'], filters: ['Tất cả lịch hẹn', 'Chờ xác nhận', 'Đã xác nhận', 'Đã hoàn thành', 'Đã hủy'] }),
  screen('community.html', '/community', 'public', 'Cộng đồng Cư dân & Sinh viên Hòa Lạc', 'community'),
  screen(null, '/community/reports', 'member', 'Báo cáo của tôi', 'communityReports', { integration: 'connected' }),
  screen(null, '/messages', 'member', 'Tin nhắn', 'messages', {integration:'connected'}),
  screen('services.html', '/services', 'public', 'Dịch vụ', 'services'),
  screen('service-detail.html', '/services/detail', 'public', 'Chi tiết dịch vụ', 'detail', { sections: ['Thông tin dịch vụ', 'Loại dịch vụ', 'Khu vực phục vụ', 'Nhà cung cấp'], actions: ['Liên hệ nhà cung cấp'] }),
  screen('notifications.html', '/notifications', 'member', 'Thông báo của bạn', 'notifications'),
  screen(null, '/my-bills', 'member', 'Hóa đơn & thanh toán', 'tenantBills', { integration: 'connected' }),
  screen(null, '/my-advertisements', 'member', 'Quảng cáo của tôi', 'myAdvertisements', { integration: 'connected' }),
  screen('become-host.html', '/become-host', 'member', 'Đăng ký làm chủ trọ', 'becomeHost', { integration: 'connected' }),
  screen('profile.html', '/profile', 'member', 'Hồ sơ cá nhân', 'profile', { integration: 'partial' }),
  screen(null, '/contracts/sign', 'public', 'Ký hợp đồng', 'contractSigning', { integration: 'connected' }),
  screen('host-dashboard.html', '/host', 'host', 'Bảng điều khiển', 'dashboard', { metrics: ['Nhà trọ của tôi', 'Loại phòng', 'Phòng còn trống', 'Yêu cầu xem phòng'], sections: ['Tình trạng nhà trọ', 'Yêu cầu xem phòng gần đây', 'Thông báo vận hành'] }),
  screen(null, '/host/post-templates', 'host', 'Mẫu bài đăng', 'postTemplates', { integration: 'connected' }),
  screen('host-property.html', '/host/property', 'host', 'Nhà trọ của tôi', 'detail', { sections: ['Thông tin nhà trọ', 'Hồ sơ xác minh', 'Loại phòng & giá thuê', 'Vị trí & liên hệ'], links: [['Đăng ký nhà trọ', '/host/property/new'], ['Cập nhật thông tin', '/host/property/edit']] }),
  screen('host-property-create.html', '/host/property/new', 'host', 'Đăng ký nhà trọ', 'propertyForm'),
  screen('host-property-edit.html', '/host/property/edit', 'host', 'Cập nhật thông tin nhà trọ', 'propertyForm'),
  screen('host-room-types.html', '/host/room-types', 'host', 'Quản lý loại phòng', 'list', { columns: ['Loại phòng', 'Diện tích', 'Giá thuê / tháng', 'Phí dịch vụ', 'Phòng trống', 'Thao tác'], actions: ['Thêm loại phòng'] }),
  screen('host-rooms.html', '/host/rooms', 'host', 'Danh sách phòng', 'list', { columns: ['Số phòng', 'Loại phòng', 'Tầng', 'Tình trạng', 'Cập nhật lần cuối', 'Thao tác'], actions: ['Thêm phòng', 'Xác nhận phòng trống'], filters: ['Tất cả tình trạng', 'Còn trống', 'Đã có người thuê'] }),
  screen(null, '/host/utilities/electricity', 'host', 'Quản lý điện', 'utilitiesElectricity', { integration: 'connected' }),
  screen(null, '/host/utilities/electricity/settings', 'host', 'Cấu hình giá điện', 'utilitiesElectricitySettings', { integration: 'connected' }),
  screen(null, '/host/utilities/water', 'host', 'Quản lý nước', 'utilitiesWater', { integration: 'connected' }),
  screen(null, '/host/utilities/water/settings', 'host', 'Cấu hình thu nước', 'utilitiesWaterSettings', { integration: 'connected' }),
  screen(null, '/host/utilities/settings', 'host', 'Cấu hình điện nước', 'utilitiesSettings', { integration: 'connected' }),
  screen(null, '/host/billing', 'host', 'Hóa đơn & công nợ', 'hostBilling', { integration: 'connected' }),
  screen(null, '/host/billing/settings', 'host', 'Thiết lập thanh toán', 'hostBillingSettings', { integration: 'connected' }),
  screen(null, '/host/billing/accounts', 'host', 'Thiết lập thanh toán', 'hostInvoiceAccounts', { integration: 'merged', to: '/host/billing/settings' }),
  screen('host-room-availability.html', '/host/availability', 'host', 'Tình trạng phòng', 'redirect', { to: '/host/rooms', integration: 'merged' }),
  screen(null, '/host/room-sheet', 'host', 'Đồng bộ Google Sheets', 'roomSheet', { integration: 'connected' }),
  screen('host-viewing-requests.html', '/host/viewings', 'host', 'Yêu cầu xem phòng', 'list', { columns: ['Người thuê', 'Phòng quan tâm', 'Ngày xem', 'Số điện thoại', 'Trạng thái'], filters: ['Tất cả yêu cầu', 'Chờ xác nhận', 'Đã xác nhận', 'Đã hoàn thành', 'Đã hủy'] }),
  screen('host-support.html', '/host/support', 'host', 'Yêu cầu hỗ trợ', 'list', { columns: ['Mã yêu cầu', 'Nội dung', 'Nhà trọ', 'Ngày gửi', 'Trạng thái'], actions: ['Tạo yêu cầu hỗ trợ'] }),
  screen(null, '/host/messages', 'host', 'Tin nhắn & hỗ trợ', 'hostMessages', { integration: 'connected' }),
  screen('host-notifications.html', '/host/notifications', 'host', 'Trung tâm thông báo', 'notifications'),
  screen('staff-dashboard.html', '/staff', 'staff', 'Bảng điều khiển vận hành', 'dashboard', { metrics: ['Chờ xác minh nhà trọ', 'Báo cáo tin đăng', 'Đánh giá cần xác minh', 'Yêu cầu hỗ trợ'], sections: ['Công việc cần xử lý', 'Công việc gần đây', 'Nhật ký hoạt động'] }),
  screen('staff-host-registrations.html', '/staff/host-registrations', 'staff', 'Xác minh đăng ký chủ trọ', 'hostApplications', { integration: 'connected' }),
  screen('staff-host-registration-detail.html', '/staff/host-registrations/detail', 'staff', 'Chi tiết đăng ký làm chủ trọ', 'hostApplicationDetail', { integration: 'connected' }),

  screen(null, '/staff/service-applications', 'staff', 'Xét duyệt hồ sơ dịch vụ', 'list', { integration: 'connected' }),
  screen(null, '/staff/service-complaints', 'staff', 'Xử lý báo cáo dịch vụ', 'list', { integration: 'connected' }),
  screen('staff-property-verifications.html', '/staff/verifications', 'staff', 'Hồ sơ xác minh nhà trọ', 'list', { metrics: ['Tổng hồ sơ', 'Chờ xác minh', 'Cần bổ sung', 'Đã xử lý'], columns: ['Nhà trọ & mã hồ sơ', 'Chủ trọ / đại diện', 'Ngày gửi', 'Trạng thái', 'Cập nhật gần nhất', 'Thao tác'], filters: ['Tất cả trạng thái', 'Chờ xác minh', 'Cần bổ sung', 'Đã xác minh', 'Từ chối'] }),
  screen('staff-property-verification-detail.html', '/staff/verifications/detail', 'staff', 'Thẩm định hồ sơ xác minh', 'detail', { sections: ['Thông tin nhà trọ', 'Chủ trọ / Đại diện', 'Tài liệu xác minh', 'Lịch sử thẩm định'], actions: ['Yêu cầu bổ sung', 'Từ chối hồ sơ', 'Xác minh nhà trọ'] }),
  screen('staff-community-moderation.html', '/staff/community', 'staff', 'Kiểm duyệt cộng đồng', 'list', { metrics: ['Tổng bài viết', 'Chờ kiểm duyệt', 'Cần chỉnh sửa', 'Đã xử lý'], columns: ['Bài viết', 'Loại', 'Tác giả', 'Ngày gửi', 'Trạng thái', 'Thao tác'], filters: ['Tất cả trạng thái', 'Chờ kiểm duyệt', 'Cần chỉnh sửa', 'Đã duyệt', 'Từ chối'] }),
  screen('staff-community-moderation-detail.html', '/staff/community/detail', 'staff', 'Chi tiết thẩm định bài viết', 'detail', { sections: ['Nội dung bài viết', 'Tác giả & thông tin liên quan', 'Lịch sử kiểm duyệt'], actions: ['Yêu cầu chỉnh sửa', 'Từ chối bài viết', 'Duyệt bài viết'] }),
  screen('staff-assistance-requests.html', '/staff/assistance', 'staff', 'Yêu cầu hỗ trợ từ đối tác', 'list', { metrics: ['Tổng yêu cầu', 'Chờ xử lý', 'Đang xử lý', 'Đã hoàn tất'], columns: ['Mã yêu cầu & nội dung', 'Chủ trọ', 'Vấn đề', 'Ngày gửi', 'Trạng thái', 'Thao tác'], filters: ['Tất cả trạng thái', 'Chờ xử lý', 'Đang xử lý', 'Chờ chủ trọ bổ sung', 'Đã giải quyết'] }),
  screen('staff-assistance-request-detail.html', '/staff/assistance/detail', 'staff', 'Chi tiết yêu cầu hỗ trợ', 'supportDetail', { sections: ['Nội dung yêu cầu từ Chủ trọ', 'Thông tin liên quan (Nhà trọ)', 'Lịch sử xử lý & Nhật ký nghiệp vụ'] }),
  screen(null, '/admin/host-plans', 'admin', 'Gói chủ trọ', 'hostPlans', { integration:'connected' }),
  screen(null, '/admin/advertisements', 'admin', 'Quản lý quảng cáo', 'adminAdvertisements', { integration: 'connected' }),
  screen(null, '/admin/advertisements/packages', 'admin', 'Gói quảng cáo', 'adminAdvertisementsPackages', { integration: 'connected' }),
  screen(null, '/admin/advertisements/campaigns', 'admin', 'Chiến dịch quảng cáo', 'adminAdvertisementsCampaigns', { integration: 'connected' }),
  screen(null, '/admin/advertisements/placements', 'admin', 'Vị trí hiển thị quảng cáo', 'adminAdvertisementsPlacements', { integration: 'connected' }),
  screen(null, '/admin/advertisements/transactions', 'admin', 'Giao dịch quảng cáo', 'adminAdvertisementsTransactions', { integration: 'connected' }),
  screen(null, '/host/plan', 'host', 'Gói sử dụng', 'hostPlan', { integration:'connected' }),
  screen(null, '/host/advertisements', 'host', 'Quảng cáo', 'hostAdvertisements', { integration: 'connected' }),
  screen('admin-dashboard.html', '/admin', 'admin', 'Bảng điều khiển quản trị', 'admin', { integration: 'connected', metrics: ['Tài khoản hệ thống', 'Hồ sơ chờ xác minh', 'Bài viết chờ duyệt', 'Công việc cần xử lý'] }),
  screen(null, '/admin/community/reports', 'admin', 'Báo cáo bài viết cộng đồng', 'communityReports', { integration: 'connected' }),
  screen(null, '/admin/community/comment-reports', 'admin', 'Báo cáo bình luận cộng đồng', 'communityCommentReports', { integration: 'connected' }),
];
// Derive Admin routes from Staff screens so new operational modules are inherited.
screens.push(...screens.filter(item => item.portal === 'staff').map(item => ({
  ...item, source: null, path: operationsDestination('ADMIN', item.path), portal: 'admin',
  componentPath: item.path, ...(item.path === '/staff' ? { title: 'Hàng đợi vận hành' } : {}),
})));
/*
 * Điểm gọi chính gồm «screens.find».
 * Nhận «pathname» từ bên gọi.
 */
export const findScreen = pathname => screens.find(item => item.path === pathname);
/*
 * Điểm gọi chính gồm «screens.find».
 * Nhận «filename» từ bên gọi.
 */
export const legacyTarget = filename => screens.find(item => item.source === filename)?.path;
