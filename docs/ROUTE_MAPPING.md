# Định tuyến và đường dẫn cũ

Web nạp screens từ [screens.js](../frontend/src/routing/screens.js), kể cả các màn Staff được nhân sang Admin qua operationsDestination. ScreenRoute kiểm tra canAccess trước khi dựng giao diện. Người chưa đăng nhập đi /login, có thể giữ from gồm query và hash. Đăng xuất chủ động xóa đích quay lại. Vai trò không phù hợp đi landingFor. Admin mở màn Staff dùng đường dẫn Admin và cùng component nghiệp vụ. Redirect của cấu hình giữ truy vấn và neo. LegacyRedirect xử lý tên tệp cũ. /viewing/:houseId có Route riêng. Mẫu * là nhánh cuối. Xem [App.jsx](../frontend/src/App.jsx) và [PortalScreens](../frontend/src/pages/PortalScreens.jsx).

Expo dùng tệp dưới mobile/src/app. Bỏ nhóm (main) khi hiển thị đường dẫn, giữ tham số [tên]. Xem [_layout](../mobile/src/app/_layout.tsx) và [layout chính](../mobile/src/app/%28main%29/_layout.tsx). Tên đường dẫn không chứng minh quyền truy cập. Cần kiểm tra API đích ở [ma trận](AUTHORIZATION_MATRIX.md).

## Web

| Mã và đích | Đường dẫn | Màn hình | Vai trò hoặc guard | Chuyển tới hoặc dùng chung |
| --- | --- | --- | --- | --- |
| [R00001](../frontend/src/pages/public/CollectedPostsPage.jsx) | `/collected-posts` | Bài đăng tổng hợp | Công khai | — |
| [R00002](../frontend/src/pages/staff/StaffCollectedPostsPage.jsx) | `/staff/collected-posts` | Quản lý bài tổng hợp | STAFF, ADMIN | — |
| [R00003](../frontend/src/pages/public/HomePage.jsx) | `/` | Tìm phòng trọ tại Hòa Lạc | Công khai | — |
| [R00004](../frontend/src/App.jsx) | `/home` | Trang chủ | Công khai | `/` |
| [R00005](../frontend/src/pages/AuthPage.jsx) | `/login` | Đăng nhập | Công khai | — |
| [R00006](../frontend/src/pages/AuthPage.jsx) | `/register` | Đăng ký | Công khai | — |
| [R00007](../frontend/src/pages/LegalPolicyPage.jsx) | `/terms` | Điều khoản dịch vụ | Công khai | — |
| [R00008](../frontend/src/pages/LegalPolicyPage.jsx) | `/privacy` | Chính sách bảo mật | Công khai | — |
| [R00009](../frontend/src/pages/public/SearchPage.jsx) | `/search` | Khám phá nhà trọ & Căn hộ tại Hòa Lạc | Công khai | — |
| [R00010](../frontend/src/pages/public/MapSearchPage.jsx) | `/map` | Bản đồ tìm nhà trọ Hòa Lạc | Công khai | — |
| [R00011](../frontend/src/pages/public/DetailPage.jsx) | `/properties/detail` | Chi tiết nhà trọ | Công khai | — |
| [R00012](../frontend/src/pages/public/FavoritesPage.jsx) | `/favorites` | Phòng yêu thích | USER, ROOM_HOST | — |
| [R00013](../frontend/src/pages/public/RoomComparisonPage.jsx) | `/favorites/compare` | So sánh phòng yêu thích | USER, ROOM_HOST | — |
| [R00014](../frontend/src/pages/public/BookingsPage.jsx) | `/bookings` | Lịch xem phòng | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00015](../frontend/src/pages/public/CommunityPage.jsx) | `/community` | Cộng đồng Cư dân & Sinh viên Hòa Lạc | Công khai | — |
| [R00016](../frontend/src/pages/CommunityReportsPage.jsx) | `/community/reports` | Báo cáo của tôi | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00017](../frontend/src/pages/MessagesPage.jsx) | `/messages` | Tin nhắn | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00018](../frontend/src/pages/public/ServicesPage.jsx) | `/services` | Dịch vụ | Công khai | — |
| [R00019](../frontend/src/pages/public/ServiceDetailPage.jsx) | `/services/detail` | Chi tiết dịch vụ | Công khai | — |
| [R00020](../frontend/src/pages/public/NotificationsPage.jsx) | `/notifications` | Thông báo của bạn | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00021](../frontend/src/pages/public/TenantBillsPage.jsx) | `/my-bills` | Hóa đơn & thanh toán | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00022](../frontend/src/pages/HostOnboardingPage.jsx) | `/become-host` | Đăng ký làm chủ trọ | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00023](../frontend/src/pages/ProfilePage.jsx) | `/profile` | Hồ sơ cá nhân | USER, ROOM_HOST, STAFF, ADMIN | — |
| [R00024](../frontend/src/pages/ContractSigningPage.jsx) | `/contracts/sign` | Ký hợp đồng | Công khai | — |
| [R00025](../frontend/src/pages/host/HostDashboardPage.jsx) | `/host` | Bảng điều khiển | ROOM_HOST, ADMIN | — |
| [R00026](../frontend/src/pages/host/HostPostTemplatesPage.jsx) | `/host/post-templates` | Mẫu bài đăng | ROOM_HOST, ADMIN | — |
| [R00027](../frontend/src/pages/host/HostManagementWorkspace.jsx) | `/host/property` | Nhà trọ của tôi | ROOM_HOST, ADMIN | — |
| [R00028](../frontend/src/pages/host/HostPropertyCreatePage.jsx) | `/host/property/new` | Đăng ký nhà trọ | ROOM_HOST, ADMIN | — |
| [R00029](../frontend/src/pages/host/HostPropertyEditPage.jsx) | `/host/property/edit` | Cập nhật thông tin nhà trọ | ROOM_HOST, ADMIN | — |
| [R00030](../frontend/src/pages/host/HostManagementWorkspace.jsx) | `/host/room-types` | Quản lý loại phòng | ROOM_HOST, ADMIN | — |
| [R00031](../frontend/src/pages/host/HostManagementWorkspace.jsx) | `/host/rooms` | Danh sách phòng | ROOM_HOST, ADMIN | — |
| [R00032](../frontend/src/pages/host/ElectricityManagementPage.jsx) | `/host/utilities/electricity` | Quản lý điện | ROOM_HOST, ADMIN | — |
| [R00033](../frontend/src/pages/host/ElectricitySettingsPage.jsx) | `/host/utilities/electricity/settings` | Cấu hình giá điện | ROOM_HOST, ADMIN | — |
| [R00034](../frontend/src/pages/host/WaterManagementPage.jsx) | `/host/utilities/water` | Quản lý nước | ROOM_HOST, ADMIN | — |
| [R00035](../frontend/src/pages/host/WaterSettingsPage.jsx) | `/host/utilities/water/settings` | Cấu hình thu nước | ROOM_HOST, ADMIN | — |
| [R00036](../frontend/src/pages/host/UtilityConfigurationPage.jsx) | `/host/utilities/settings` | Cấu hình điện nước | ROOM_HOST, ADMIN | — |
| [R00037](../frontend/src/pages/host/HostBillingPage.jsx) | `/host/billing` | Hóa đơn & công nợ | ROOM_HOST, ADMIN | — |
| [R00038](../frontend/src/pages/host/HostBillingSettingsPage.jsx) | `/host/billing/settings` | Thiết lập thanh toán | ROOM_HOST, ADMIN | — |
| [R00039](../frontend/src/pages/host/HostInvoiceAccountsPage.jsx) | `/host/billing/accounts` | Thiết lập thanh toán | ROOM_HOST, ADMIN | `/host/billing/settings` |
| [R00040](../frontend/src/App.jsx) | `/host/availability` | Tình trạng phòng | ROOM_HOST, ADMIN | `/host/rooms` |
| [R00041](../frontend/src/pages/host/HostRoomSheetPage.jsx) | `/host/room-sheet` | Đồng bộ Google Sheets | ROOM_HOST, ADMIN | — |
| [R00042](../frontend/src/pages/host/HostViewingRequestsPage.jsx) | `/host/viewings` | Yêu cầu xem phòng | ROOM_HOST, ADMIN | — |
| [R00043](../frontend/src/pages/host/HostSupportPage.jsx) | `/host/support` | Yêu cầu hỗ trợ | ROOM_HOST, ADMIN | — |
| [R00044](../frontend/src/pages/host/messages/HostMessagesPage.jsx) | `/host/messages` | Tin nhắn & hỗ trợ | ROOM_HOST, ADMIN | — |
| [R00045](../frontend/src/pages/host/HostNotificationsPage.jsx) | `/host/notifications` | Trung tâm thông báo | ROOM_HOST, ADMIN | — |
| [R00046](../frontend/src/pages/staff/StaffDashboardPage.jsx) | `/staff` | Bảng điều khiển vận hành | STAFF, ADMIN | — |
| [R00047](../frontend/src/pages/staff/StaffHostRegistrationsPage.jsx) | `/staff/host-registrations` | Xác minh đăng ký chủ trọ | STAFF, ADMIN | — |
| [R00048](../frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx) | `/staff/host-registrations/detail` | Chi tiết đăng ký làm chủ trọ | STAFF, ADMIN | — |
| [R00049](../frontend/src/pages/staff/StaffServiceApplicationsPage.jsx) | `/staff/service-applications` | Xét duyệt hồ sơ dịch vụ | STAFF, ADMIN | — |
| [R00050](../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx) | `/staff/service-complaints` | Xử lý báo cáo dịch vụ | STAFF, ADMIN | — |
| [R00051](../frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx) | `/staff/verifications` | Hồ sơ xác minh nhà trọ | STAFF, ADMIN | — |
| [R00052](../frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx) | `/staff/verifications/detail` | Thẩm định hồ sơ xác minh | STAFF, ADMIN | — |
| [R00053](../frontend/src/pages/staff/StaffCommunityModerationPage.jsx) | `/staff/community` | Kiểm duyệt cộng đồng | STAFF, ADMIN | — |
| [R00054](../frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx) | `/staff/community/detail` | Chi tiết thẩm định bài viết | STAFF, ADMIN | — |
| [R00055](../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx) | `/staff/assistance` | Yêu cầu hỗ trợ từ đối tác | STAFF, ADMIN | — |
| [R00056](../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx) | `/staff/assistance/detail` | Chi tiết yêu cầu hỗ trợ | STAFF, ADMIN | — |
| [R00057](../frontend/src/pages/admin/AdminHostPlansPage.jsx) | `/admin/host-plans` | Gói chủ trọ | ADMIN | — |
| [R00058](../frontend/src/components/HostPlans.jsx) | `/host/plan` | Gói sử dụng | ROOM_HOST, ADMIN | — |
| [R00059](../frontend/src/pages/admin/AdminDashboardPage.jsx) | `/admin` | Bảng điều khiển quản trị | ADMIN | — |
| [R00060](../frontend/src/pages/CommunityReportsPage.jsx) | `/admin/community/reports` | Báo cáo bài viết cộng đồng | ADMIN | — |
| [R00061](../frontend/src/pages/CommunityCommentReportsPage.jsx) | `/admin/community/comment-reports` | Báo cáo bình luận cộng đồng | ADMIN | — |
| [R00062](../frontend/src/pages/staff/StaffCollectedPostsPage.jsx) | `/admin/collected-posts` | Quản lý bài tổng hợp | ADMIN | `/staff/collected-posts` |
| [R00063](../frontend/src/pages/staff/StaffDashboardPage.jsx) | `/admin/operations` | Hàng đợi vận hành | ADMIN | `/staff` |
| [R00064](../frontend/src/pages/staff/StaffHostRegistrationsPage.jsx) | `/admin/host-registrations` | Xác minh đăng ký chủ trọ | ADMIN | `/staff/host-registrations` |
| [R00065](../frontend/src/pages/staff/StaffHostRegistrationDetailPage.jsx) | `/admin/host-registrations/detail` | Chi tiết đăng ký làm chủ trọ | ADMIN | `/staff/host-registrations/detail` |
| [R00066](../frontend/src/pages/staff/StaffServiceApplicationsPage.jsx) | `/admin/service-applications` | Xét duyệt hồ sơ dịch vụ | ADMIN | `/staff/service-applications` |
| [R00067](../frontend/src/pages/staff/StaffServiceComplaintsPage.jsx) | `/admin/service-complaints` | Xử lý báo cáo dịch vụ | ADMIN | `/staff/service-complaints` |
| [R00068](../frontend/src/pages/staff/StaffPropertyVerificationsPage.jsx) | `/admin/verifications` | Hồ sơ xác minh nhà trọ | ADMIN | `/staff/verifications` |
| [R00069](../frontend/src/pages/staff/StaffPropertyVerificationDetailPage.jsx) | `/admin/verifications/detail` | Thẩm định hồ sơ xác minh | ADMIN | `/staff/verifications/detail` |
| [R00070](../frontend/src/pages/staff/StaffCommunityModerationPage.jsx) | `/admin/community` | Kiểm duyệt cộng đồng | ADMIN | `/staff/community` |
| [R00071](../frontend/src/pages/staff/StaffCommunityModerationDetailPage.jsx) | `/admin/community/detail` | Chi tiết thẩm định bài viết | ADMIN | `/staff/community/detail` |
| [R00072](../frontend/src/pages/staff/StaffAssistanceRequestsPage.jsx) | `/admin/assistance` | Yêu cầu hỗ trợ từ đối tác | ADMIN | `/staff/assistance` |
| [R00073](../frontend/src/pages/staff/StaffAssistanceRequestDetailPage.jsx) | `/admin/assistance/detail` | Chi tiết yêu cầu hỗ trợ | ADMIN | `/staff/assistance/detail` |
| [R00074](../frontend/src/pages/public/RoomDepositPage.jsx) | `/viewing/:houseId` | Đặt cọc | Ngoài ScreenRoute | — |
| [R00075](../frontend/src/App.jsx) | `/account` | Điều hướng | Đối chiếu tại đích | `/profile` |
| [R00076](../frontend/src/App.jsx) | `*` | Trang không tồn tại | Đối chiếu tại đích | — |
| [R00077](../frontend/src/App.jsx) | `/index.html` | Điều hướng | Đối chiếu tại đích | `/` |
| [R00078](../frontend/src/App.jsx) | `/home.html` | Điều hướng | Đối chiếu tại đích | `/home` |
| [R00079](../frontend/src/App.jsx) | `/login.html` | Điều hướng | Đối chiếu tại đích | `/login` |
| [R00080](../frontend/src/App.jsx) | `/register.html` | Điều hướng | Đối chiếu tại đích | `/register` |
| [R00081](../frontend/src/App.jsx) | `/search.html` | Điều hướng | Đối chiếu tại đích | `/search` |
| [R00082](../frontend/src/App.jsx) | `/map-search.html` | Điều hướng | Đối chiếu tại đích | `/map` |
| [R00083](../frontend/src/App.jsx) | `/detail.html` | Điều hướng | Đối chiếu tại đích | `/properties/detail` |
| [R00084](../frontend/src/App.jsx) | `/favorites.html` | Điều hướng | Đối chiếu tại đích | `/favorites` |
| [R00085](../frontend/src/App.jsx) | `/bookings.html` | Điều hướng | Đối chiếu tại đích | `/bookings` |
| [R00086](../frontend/src/App.jsx) | `/community.html` | Điều hướng | Đối chiếu tại đích | `/community` |
| [R00087](../frontend/src/App.jsx) | `/services.html` | Điều hướng | Đối chiếu tại đích | `/services` |
| [R00088](../frontend/src/App.jsx) | `/service-detail.html` | Điều hướng | Đối chiếu tại đích | `/services/detail` |
| [R00089](../frontend/src/App.jsx) | `/notifications.html` | Điều hướng | Đối chiếu tại đích | `/notifications` |
| [R00090](../frontend/src/App.jsx) | `/become-host.html` | Điều hướng | Đối chiếu tại đích | `/become-host` |
| [R00091](../frontend/src/App.jsx) | `/profile.html` | Điều hướng | Đối chiếu tại đích | `/profile` |
| [R00092](../frontend/src/App.jsx) | `/host-dashboard.html` | Điều hướng | Đối chiếu tại đích | `/host` |
| [R00093](../frontend/src/App.jsx) | `/host-property.html` | Điều hướng | Đối chiếu tại đích | `/host/property` |
| [R00094](../frontend/src/App.jsx) | `/host-property-create.html` | Điều hướng | Đối chiếu tại đích | `/host/property/new` |
| [R00095](../frontend/src/App.jsx) | `/host-property-edit.html` | Điều hướng | Đối chiếu tại đích | `/host/property/edit` |
| [R00096](../frontend/src/App.jsx) | `/host-room-types.html` | Điều hướng | Đối chiếu tại đích | `/host/room-types` |
| [R00097](../frontend/src/App.jsx) | `/host-rooms.html` | Điều hướng | Đối chiếu tại đích | `/host/rooms` |
| [R00098](../frontend/src/App.jsx) | `/host-room-availability.html` | Điều hướng | Đối chiếu tại đích | `/host/availability` |
| [R00099](../frontend/src/App.jsx) | `/host-viewing-requests.html` | Điều hướng | Đối chiếu tại đích | `/host/viewings` |
| [R00100](../frontend/src/App.jsx) | `/host-support.html` | Điều hướng | Đối chiếu tại đích | `/host/support` |
| [R00101](../frontend/src/App.jsx) | `/host-notifications.html` | Điều hướng | Đối chiếu tại đích | `/host/notifications` |
| [R00102](../frontend/src/App.jsx) | `/staff-dashboard.html` | Điều hướng | Đối chiếu tại đích | `/staff` |
| [R00103](../frontend/src/App.jsx) | `/staff-host-registrations.html` | Điều hướng | Đối chiếu tại đích | `/staff/host-registrations` |
| [R00104](../frontend/src/App.jsx) | `/staff-host-registration-detail.html` | Điều hướng | Đối chiếu tại đích | `/staff/host-registrations/detail` |
| [R00105](../frontend/src/App.jsx) | `/staff-property-verifications.html` | Điều hướng | Đối chiếu tại đích | `/staff/verifications` |
| [R00106](../frontend/src/App.jsx) | `/staff-property-verification-detail.html` | Điều hướng | Đối chiếu tại đích | `/staff/verifications/detail` |
| [R00107](../frontend/src/App.jsx) | `/staff-community-moderation.html` | Điều hướng | Đối chiếu tại đích | `/staff/community` |
| [R00108](../frontend/src/App.jsx) | `/staff-community-moderation-detail.html` | Điều hướng | Đối chiếu tại đích | `/staff/community/detail` |
| [R00109](../frontend/src/App.jsx) | `/staff-assistance-requests.html` | Điều hướng | Đối chiếu tại đích | `/staff/assistance` |
| [R00110](../frontend/src/App.jsx) | `/staff-assistance-request-detail.html` | Điều hướng | Đối chiếu tại đích | `/staff/assistance/detail` |
| [R00111](../frontend/src/App.jsx) | `/admin-dashboard.html` | Điều hướng | Đối chiếu tại đích | `/admin` |

## Expo

| Mã và đích | Đường dẫn | Màn hình | Vai trò hoặc guard | Chuyển tới hoặc dùng chung |
| --- | --- | --- | --- | --- |
| [R00112](../mobile/src/app/%28main%29/account.tsx) | `/account` | account | Kiểm tra layout và phiên theo màn hình | — |
| [R00113](../mobile/src/app/%28main%29/community.tsx) | `/community` | community | Kiểm tra layout và phiên theo màn hình | — |
| [R00114](../mobile/src/app/%28main%29/explore.tsx) | `/explore` | explore | Kiểm tra layout và phiên theo màn hình | — |
| [R00115](../mobile/src/app/%28main%29/home.tsx) | `/home` | home | Kiểm tra layout và phiên theo màn hình | — |
| [R00116](../mobile/src/app/%28main%29/host/room-types.tsx) | `/host/room-types` | room-types | Kiểm tra layout và phiên theo màn hình | — |
| [R00117](../mobile/src/app/%28main%29/host/rooms.tsx) | `/host/rooms` | rooms | Kiểm tra layout và phiên theo màn hình | — |
| [R00118](../mobile/src/app/%28main%29/host/viewings.tsx) | `/host/viewings` | viewings | Kiểm tra layout và phiên theo màn hình | — |
| [R00119](../mobile/src/app/%28main%29/services.tsx) | `/services` | services | Kiểm tra layout và phiên theo màn hình | — |
| [R00120](../mobile/src/app/account/edit.tsx) | `/account/edit` | edit | Kiểm tra layout và phiên theo màn hình | — |
| [R00121](../mobile/src/app/account/security.tsx) | `/account/security` | security | Kiểm tra layout và phiên theo màn hình | — |
| [R00122](../mobile/src/app/become-host.tsx) | `/become-host` | become-host | Kiểm tra layout và phiên theo màn hình | — |
| [R00123](../mobile/src/app/bills/%5BbillId%5D.tsx) | `/bills/[billId]` | &#91;billId&#93; | Kiểm tra layout và phiên theo màn hình | — |
| [R00124](../mobile/src/app/bills/index.tsx) | `/bills` | index | Kiểm tra layout và phiên theo màn hình | — |
| [R00125](../mobile/src/app/community/%5BpostId%5D.tsx) | `/community/[postId]` | &#91;postId&#93; | Kiểm tra layout và phiên theo màn hình | — |
| [R00126](../mobile/src/app/community/create.tsx) | `/community/create` | create | Kiểm tra layout và phiên theo màn hình | — |
| [R00127](../mobile/src/app/community/mine.tsx) | `/community/mine` | mine | Kiểm tra layout và phiên theo màn hình | — |
| [R00128](../mobile/src/app/favorites.tsx) | `/favorites` | favorites | Kiểm tra layout và phiên theo màn hình | — |
| [R00129](../mobile/src/app/host/bill-detail.tsx) | `/host/bill-detail` | bill-detail | Kiểm tra layout và phiên theo màn hình | — |
| [R00130](../mobile/src/app/host/billing.tsx) | `/host/billing` | billing | Kiểm tra layout và phiên theo màn hình | — |
| [R00131](../mobile/src/app/host/contract-create.tsx) | `/host/contract-create` | contract-create | Kiểm tra layout và phiên theo màn hình | — |
| [R00132](../mobile/src/app/host/contract-sign.tsx) | `/host/contract-sign` | contract-sign | Kiểm tra layout và phiên theo màn hình | — |
| [R00133](../mobile/src/app/host/contract.tsx) | `/host/contract` | contract | Kiểm tra layout và phiên theo màn hình | — |
| [R00134](../mobile/src/app/host/discovery.tsx) | `/host/discovery` | discovery | Kiểm tra layout và phiên theo màn hình | — |
| [R00135](../mobile/src/app/host/notifications.tsx) | `/host/notifications` | notifications | Kiểm tra layout và phiên theo màn hình | — |
| [R00136](../mobile/src/app/host/payment-settings.tsx) | `/host/payment-settings` | payment-settings | Kiểm tra layout và phiên theo màn hình | — |
| [R00137](../mobile/src/app/host/properties.tsx) | `/host/properties` | properties | Kiểm tra layout và phiên theo màn hình | — |
| [R00138](../mobile/src/app/host/property-change.tsx) | `/host/property-change` | property-change | Kiểm tra layout và phiên theo màn hình | — |
| [R00139](../mobile/src/app/host/property-management.tsx) | `/host/property-management` | property-management | Kiểm tra layout và phiên theo màn hình | — |
| [R00140](../mobile/src/app/host/property-registration.tsx) | `/host/property-registration` | property-registration | Kiểm tra layout và phiên theo màn hình | — |
| [R00141](../mobile/src/app/host/property.tsx) | `/host/property` | property | Kiểm tra layout và phiên theo màn hình | — |
| [R00142](../mobile/src/app/host/room-setup.tsx) | `/host/room-setup` | room-setup | Kiểm tra layout và phiên theo màn hình | — |
| [R00143](../mobile/src/app/host/room-type-detail.tsx) | `/host/room-type-detail` | room-type-detail | Kiểm tra layout và phiên theo màn hình | — |
| [R00144](../mobile/src/app/host/room-type.tsx) | `/host/room-type` | room-type | Kiểm tra layout và phiên theo màn hình | — |
| [R00145](../mobile/src/app/host/room.tsx) | `/host/room` | room | Kiểm tra layout và phiên theo màn hình | — |
| [R00146](../mobile/src/app/host/utilities.tsx) | `/host/utilities` | utilities | Kiểm tra layout và phiên theo màn hình | — |
| [R00147](../mobile/src/app/host/viewing.tsx) | `/host/viewing` | viewing | Kiểm tra layout và phiên theo màn hình | — |
| [R00148](../mobile/src/app/index.tsx) | `/` | index | Kiểm tra layout và phiên theo màn hình | — |
| [R00149](../mobile/src/app/login.tsx) | `/login` | login | Kiểm tra layout và phiên theo màn hình | — |
| [R00150](../mobile/src/app/register.tsx) | `/register` | register | Kiểm tra layout và phiên theo màn hình | — |
| [R00151](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx) | `/rooms/[roomTypeId]` | &#91;roomTypeId&#93; | Kiểm tra layout và phiên theo màn hình | — |
| [R00152](../mobile/src/app/rooms/compare.tsx) | `/rooms/compare` | compare | Kiểm tra layout và phiên theo màn hình | — |
| [R00153](../mobile/src/app/services/%5BserviceId%5D.tsx) | `/services/[serviceId]` | &#91;serviceId&#93; | Kiểm tra layout và phiên theo màn hình | — |
| [R00154](../mobile/src/app/services/register.tsx) | `/services/register` | register | Kiểm tra layout và phiên theo màn hình | — |
| [R00155](../mobile/src/app/services/reports.tsx) | `/services/reports` | reports | Kiểm tra layout và phiên theo màn hình | — |
| [R00156](../mobile/src/app/services/requests.tsx) | `/services/requests` | requests | Kiểm tra layout và phiên theo màn hình | — |
| [R00157](../mobile/src/app/viewings/%5BbookingId%5D.tsx) | `/viewings/[bookingId]` | &#91;bookingId&#93; | Kiểm tra layout và phiên theo màn hình | — |
| [R00158](../mobile/src/app/viewings/book.tsx) | `/viewings/book` | book | Kiểm tra layout và phiên theo màn hình | — |
| [R00159](../mobile/src/app/viewings/index.tsx) | `/viewings` | index | Kiểm tra layout và phiên theo màn hình | — |

## Điều hướng bằng hàm

Giá trị động được rút gọn. Liên kết JSX khai báo ở bảng sự kiện.

| Vị trí | Trong hàm | Điều hướng | Đích hoặc biểu thức |
| --- | --- | --- | --- |
| [check-route-scroll.cjs](../frontend/scripts/check-route-scroll.cjs#L95) | [H00294 check](../frontend/scripts/check-route-scroll.cjs#L31) | `navigate` | `Tìm phòng` |
| [check-route-scroll.cjs](../frontend/scripts/check-route-scroll.cjs#L120) | [H00294 check](../frontend/scripts/check-route-scroll.cjs#L31) | `navigate` | `Cộng đồng` |
| [check-route-scroll.cjs](../frontend/scripts/check-route-scroll.cjs#L124) | [H00294 check](../frontend/scripts/check-route-scroll.cjs#L31) | `navigate` | `Tìm phòng` |
| [check-route-scroll.cjs](../frontend/scripts/check-route-scroll.cjs#L126) | [H00294 check](../frontend/scripts/check-route-scroll.cjs#L31) | `navigate` | `Cộng đồng` |
| [CommunityNotificationInbox.jsx](../frontend/src/components/CommunityNotificationInbox.jsx#L104) | [H00400 act](../frontend/src/components/CommunityNotificationInbox.jsx#L88) | `navigate` | `destination` |
| [CommunityPrototype.jsx](../frontend/src/components/CommunityPrototype.jsx#L150) | [H00459 myPosts](../frontend/src/components/CommunityPrototype.jsx#L150) | `navigate` | `/login` |
| [CommunityPrototype.jsx](../frontend/src/components/CommunityPrototype.jsx#L152) | [H00460 closeDetail](../frontend/src/components/CommunityPrototype.jsx#L152) | `navigate` | `{pathname:route.pathname,search:route.search,hash:…}` |
| [HostManagementShell.jsx](../frontend/src/components/HostManagementShell.jsx#L174) | [H00589 goToTab](../frontend/src/components/HostManagementShell.jsx#L169) | `navigate` | `resolveScopedTabHref(tab.path, currentPropertyId)` |
| [RoomUtilitiesPage.jsx](../frontend/src/components/RoomUtilitiesPage.jsx#L708) | [H00979 handleBackToRooms](../frontend/src/components/RoomUtilitiesPage.jsx#L706) | `navigate` | `…` |
| [RoomUtilitiesPage.jsx](../frontend/src/components/RoomUtilitiesPage.jsx#L719) | [H00966 RoomUtilitiesPage](../frontend/src/components/RoomUtilitiesPage.jsx#L462) | `navigate` | `href` |
| [ViewingOffer.jsx](../frontend/src/components/ViewingOffer.jsx#L46) | [H01145 respond](../frontend/src/components/ViewingOffer.jsx#L40) | `navigate` | `…` |
| [BillingDetailDrawer.jsx](../frontend/src/components/billing/BillingDetailDrawer.jsx#L383) | [H01222 handleViewContract](../frontend/src/components/billing/BillingDetailDrawer.jsx#L377) | `navigate` | `…` |
| [HostTopbar.jsx](../frontend/src/components/layout/HostTopbar.jsx#L61) | [H01388 handleLogout](../frontend/src/components/layout/HostTopbar.jsx#L56) | `navigate` | `/login` |
| [HostTopbar.jsx](../frontend/src/components/layout/HostTopbar.jsx#L63) | [H01388 handleLogout](../frontend/src/components/layout/HostTopbar.jsx#L56) | `navigate` | `/login` |
| [PublicNavbar.jsx](../frontend/src/components/layout/PublicNavbar.jsx#L107) | [H01394 signOut](../frontend/src/components/layout/PublicNavbar.jsx#L103) | `navigate` | `/login` |
| [FavoritesContext.jsx](../frontend/src/context/FavoritesContext.jsx#L85) | [H01898 mutate](../frontend/src/context/FavoritesContext.jsx#L84) | `navigate` | `/login` |
| [MessagingContext.jsx](../frontend/src/context/MessagingContext.jsx#L81) | [H01914 openId](../frontend/src/context/MessagingContext.jsx#L78) | `navigate` | `…` |
| [MessagingContext.jsx](../frontend/src/context/MessagingContext.jsx#L91) | [H01915 openTo](../frontend/src/context/MessagingContext.jsx#L90) | `navigate` | `/login` |
| [AuthPage.jsx](../frontend/src/pages/AuthPage.jsx#L181) | [H01969 goToRegister](../frontend/src/pages/AuthPage.jsx#L178) | `navigate` | `/register` |
| [AuthPage.jsx](../frontend/src/pages/AuthPage.jsx#L192) | [H01970 goToLogin](../frontend/src/pages/AuthPage.jsx#L189) | `navigate` | `/login` |
| [BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx#L362) | [H01987 onClick](../frontend/src/pages/BecomeHostPage.jsx#L347) | `navigate` | `/profile` |
| [BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx#L389) | [H01988 signOut](../frontend/src/pages/BecomeHostPage.jsx#L385) | `navigate` | `/login` |
| [BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx#L391) | [H01988 signOut](../frontend/src/pages/BecomeHostPage.jsx#L385) | `navigate` | `/login` |
| [BecomeHostPage.jsx](../frontend/src/pages/BecomeHostPage.jsx#L494) | [H01977 BecomeHostPage](../frontend/src/pages/BecomeHostPage.jsx#L63) | `navigate` | `/profile` |
| [InitialPasswordPage.jsx](../frontend/src/pages/InitialPasswordPage.jsx#L90) | [H02042 submit](../frontend/src/pages/InitialPasswordPage.jsx#L66) | `navigate` | `/login` |
| [InitialPasswordPage.jsx](../frontend/src/pages/InitialPasswordPage.jsx#L121) | [H02040 InitialPasswordPage](../frontend/src/pages/InitialPasswordPage.jsx#L28) | `navigate` | `/login` |
| [ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx#L192) | [H02064 finishPassword](../frontend/src/pages/ProfilePage.jsx#L192) | `navigate` | `/login` |
| [ProfilePage.jsx](../frontend/src/pages/ProfilePage.jsx#L201) | [H02065 signOut](../frontend/src/pages/ProfilePage.jsx#L201) | `navigate` | `/login` |
| [ElectricityManagementPage.jsx](../frontend/src/pages/host/ElectricityManagementPage.jsx#L545) | [H02098 ElectricityManagementPage](../frontend/src/pages/host/ElectricityManagementPage.jsx#L61) | `navigate` | `0` |
| [ElectricityManagementPage.jsx](../frontend/src/pages/host/ElectricityManagementPage.jsx#L552) | [H02098 ElectricityManagementPage](../frontend/src/pages/host/ElectricityManagementPage.jsx#L61) | `navigate` | `0` |
| [ElectricitySettingsPage.jsx](../frontend/src/pages/host/ElectricitySettingsPage.jsx#L218) | [H02118 ElectricitySettingsPage](../frontend/src/pages/host/ElectricitySettingsPage.jsx#L43) | `navigate` | `0` |
| [ElectricitySettingsPage.jsx](../frontend/src/pages/host/ElectricitySettingsPage.jsx#L225) | [H02118 ElectricitySettingsPage](../frontend/src/pages/host/ElectricitySettingsPage.jsx#L43) | `navigate` | `0` |
| [HostBillingPage.jsx](../frontend/src/pages/host/HostBillingPage.jsx#L125) | [H02123 HostBillingPage](../frontend/src/pages/host/HostBillingPage.jsx#L28) | `navigate` | `0` |
| [HostPropertyEditForm.jsx](../frontend/src/pages/host/HostPropertyEditForm.jsx#L240) | [H02163 HostPropertyEditForm](../frontend/src/pages/host/HostPropertyEditForm.jsx#L236) | `navigate` | `state.data.propertyId ? … : …` |
| [HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx#L351) | [H02214 openSetup](../frontend/src/pages/host/HostRoomTypesPage.jsx#L351) | `navigate` | `… + property.propertyId + …` |
| [HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx#L841) | [H02223 HostRoomTypesPage](../frontend/src/pages/host/HostRoomTypesPage.jsx#L795) | `navigate` | `…` |
| [HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx#L844) | [H02223 HostRoomTypesPage](../frontend/src/pages/host/HostRoomTypesPage.jsx#L795) | `navigate` | `…` |
| [HostRoomTypesPage.jsx](../frontend/src/pages/host/HostRoomTypesPage.jsx#L854) | [H02223 HostRoomTypesPage](../frontend/src/pages/host/HostRoomTypesPage.jsx#L795) | `navigate` | `…` |
| [UtilityConfigurationPage.jsx](../frontend/src/pages/host/UtilityConfigurationPage.jsx#L241) | [H02284 UtilityConfigurationPage](../frontend/src/pages/host/UtilityConfigurationPage.jsx#L49) | `navigate` | `0` |
| [UtilityConfigurationPage.jsx](../frontend/src/pages/host/UtilityConfigurationPage.jsx#L248) | [H02284 UtilityConfigurationPage](../frontend/src/pages/host/UtilityConfigurationPage.jsx#L49) | `navigate` | `0` |
| [WaterManagementPage.jsx](../frontend/src/pages/host/WaterManagementPage.jsx#L560) | [H02290 WaterManagementPage](../frontend/src/pages/host/WaterManagementPage.jsx#L65) | `navigate` | `0` |
| [WaterManagementPage.jsx](../frontend/src/pages/host/WaterManagementPage.jsx#L567) | [H02290 WaterManagementPage](../frontend/src/pages/host/WaterManagementPage.jsx#L65) | `navigate` | `0` |
| [WaterSettingsPage.jsx](../frontend/src/pages/host/WaterSettingsPage.jsx#L237) | [H02310 WaterSettingsPage](../frontend/src/pages/host/WaterSettingsPage.jsx#L44) | `navigate` | `0` |
| [WaterSettingsPage.jsx](../frontend/src/pages/host/WaterSettingsPage.jsx#L244) | [H02310 WaterSettingsPage](../frontend/src/pages/host/WaterSettingsPage.jsx#L44) | `navigate` | `0` |
| [AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx#L95) | [H02345 schedule](../frontend/src/pages/public/AccommodationDetailPage.jsx#L88) | `navigate` | `/login` |
| [AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx#L106) | [H02342 DetailContent](../frontend/src/pages/public/AccommodationDetailPage.jsx#L40) | `navigate` | `location.pathname+location.search` |
| [AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx#L114) | [H02346 back](../frontend/src/pages/public/AccommodationDetailPage.jsx#L114) | `navigate` | `-1` |
| [AccommodationDetailPage.jsx](../frontend/src/pages/public/AccommodationDetailPage.jsx#L114) | [H02346 back](../frontend/src/pages/public/AccommodationDetailPage.jsx#L114) | `navigate` | `withSearchOrigin(…,origin)` |
| [CommunityPage.jsx](../frontend/src/pages/public/CommunityPage.jsx#L295) | [H02370 openForm](../frontend/src/pages/public/CommunityPage.jsx#L294) | `navigate` | `/login` |
| [NotificationsPage.jsx](../frontend/src/pages/public/NotificationsPage.jsx#L73) | [H02407 NoticeViewing](../frontend/src/pages/public/NotificationsPage.jsx#L61) | `navigate` | `…` |
| [SearchPage.jsx](../frontend/src/pages/public/SearchPage.jsx#L226) | [H02457 SearchPage](../frontend/src/pages/public/SearchPage.jsx#L113) | `navigate` | `…` |
| [SearchPage.jsx](../frontend/src/pages/public/SearchPage.jsx#L528) | [H02470 handleToggleMapPickMode](../frontend/src/pages/public/SearchPage.jsx#L514) | `navigate` | `qs ? … : …` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L125) | [H03848 switchWorkspace](../mobile/src/app/%28main%29/account.tsx#L118) | `router.replace` | `/home` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L161) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/account/edit` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L161) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/account/security` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L169) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/login` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L169) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/register` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L175) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/login?redirect=%2Fbecome-host` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L179) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/account/edit` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L198) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/become-host` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L204) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `… as Href` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L206) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `… as Href` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L208) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.navigate` | `… as Href` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L210) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `… as Href` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L212) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/favorites` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L215) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/account/edit` |
| [account.tsx](../mobile/src/app/%28main%29/account.tsx#L217) | [H03845 ProfileScreen](../mobile/src/app/%28main%29/account.tsx#L36) | `router.push` | `/account/security` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L309) | [H03857 onPress](../mobile/src/app/%28main%29/community.tsx#L309) | `router.push` | `/login` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L314) | [H03856 handleOpenCreate](../mobile/src/app/%28main%29/community.tsx#L300) | `router.push` | `/community/create` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L325) | [H03858 handleOpenMyPosts](../mobile/src/app/%28main%29/community.tsx#L322) | `router.push` | `/login` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L328) | [H03858 handleOpenMyPosts](../mobile/src/app/%28main%29/community.tsx#L322) | `router.push` | `/community/mine` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L337) | [H03851 CommunityFeedScreen](../mobile/src/app/%28main%29/community.tsx#L92) | `router.push` | `{ pathname: …, params: { postId: String(post.id) }, }` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L406) | [H03862 handleSubmitReport](../mobile/src/app/%28main%29/community.tsx#L397) | `router.push` | `/login` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L731) | [H03851 CommunityFeedScreen](../mobile/src/app/%28main%29/community.tsx#L92) | `router.push` | `/login` |
| [community.tsx](../mobile/src/app/%28main%29/community.tsx#L738) | [H03851 CommunityFeedScreen](../mobile/src/app/%28main%29/community.tsx#L92) | `router.push` | `{ pathname: …, params: { editPostId: String(post.id) }, }` |
| [explore.tsx](../mobile/src/app/%28main%29/explore.tsx#L169) | [H03864 ExploreScreen](../mobile/src/app/%28main%29/explore.tsx#L66) | `router.push` | `{ pathname: …, params: { roomTypeId: room.roomTypeId, propertyId: room.propertyId, }, }` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L82) | [H03895 ServicesTabScreen](../mobile/src/app/%28main%29/services.tsx#L54) | `router.push` | `{ pathname: … as Href as never, params: { serviceId: String(item.serviceId) }, }` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L97) | [H03897 handleOpenRequest](../mobile/src/app/%28main%29/services.tsx#L95) | `router.push` | `/login?redirect=%2Fservices` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L115) | [H03898 handleOpenRequests](../mobile/src/app/%28main%29/services.tsx#L112) | `router.push` | `/login?redirect=%2Fservices%2Frequests` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L118) | [H03898 handleOpenRequests](../mobile/src/app/%28main%29/services.tsx#L112) | `router.push` | `… as Href` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L129) | [H03899 handleOpenReports](../mobile/src/app/%28main%29/services.tsx#L126) | `router.push` | `/login?redirect=%2Fservices%2Freports` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L132) | [H03899 handleOpenReports](../mobile/src/app/%28main%29/services.tsx#L126) | `router.push` | `… as Href` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L143) | [H03900 handleOpenRegister](../mobile/src/app/%28main%29/services.tsx#L140) | `router.push` | `/login?redirect=%2Fservices%2Fregister` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L146) | [H03900 handleOpenRegister](../mobile/src/app/%28main%29/services.tsx#L140) | `router.push` | `… as Href` |
| [services.tsx](../mobile/src/app/%28main%29/services.tsx#L391) | [H03901 onPress](../mobile/src/app/%28main%29/services.tsx#L391) | `router.push` | `… as Href` |
| [_layout.tsx](../mobile/src/app/_layout.tsx#L109) | [H03902 AppBootstrapShell](../mobile/src/app/_layout.tsx#L44) | `router.push` | `… as Href` |
| [_layout.tsx](../mobile/src/app/_layout.tsx#L166) | [H03902 AppBootstrapShell](../mobile/src/app/_layout.tsx#L44) | `router.replace` | `/login` |
| [become-host.tsx](../mobile/src/app/become-host.tsx#L282) | [H03915 handleGoBack](../mobile/src/app/become-host.tsx#L266) | `router.back` | — |
| [become-host.tsx](../mobile/src/app/become-host.tsx#L284) | [H03915 handleGoBack](../mobile/src/app/become-host.tsx#L266) | `router.replace` | `/home` |
| [become-host.tsx](../mobile/src/app/become-host.tsx#L687) | [H03924 handleOpenHostPortal](../mobile/src/app/become-host.tsx#L685) | `router.replace` | `/home` |
| [become-host.tsx](../mobile/src/app/become-host.tsx#L798) | [H03912 BecomeHostScreen](../mobile/src/app/become-host.tsx#L77) | `router.replace` | `/home` |
| [become-host.tsx](../mobile/src/app/become-host.tsx#L948) | [H03912 BecomeHostScreen](../mobile/src/app/become-host.tsx#L77) | `router.replace` | `/home` |
| [&#91;billId&#93;.tsx](../mobile/src/app/bills/%5BbillId%5D.tsx#L302) | [H03926 TenantBillDetailScreen](../mobile/src/app/bills/%5BbillId%5D.tsx#L74) | `router.back` | — |
| [index.tsx](../mobile/src/app/bills/index.tsx#L138) | [H03933 TenantBillsScreen](../mobile/src/app/bills/index.tsx#L51) | `router.back` | — |
| [index.tsx](../mobile/src/app/bills/index.tsx#L213) | [H03933 TenantBillsScreen](../mobile/src/app/bills/index.tsx#L51) | `router.push` | `… as Href` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L217) | [H03942 handleBack](../mobile/src/app/community/%5BpostId%5D.tsx#L216) | `router.back` | — |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L218) | [H03942 handleBack](../mobile/src/app/community/%5BpostId%5D.tsx#L216) | `router.replace` | `/community` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L284) | [H03945 handleSubmitReport](../mobile/src/app/community/%5BpostId%5D.tsx#L274) | `router.push` | `/login` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L314) | [H03946 handlePostComment](../mobile/src/app/community/%5BpostId%5D.tsx#L311) | `router.push` | `/login` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L449) | [H03938 CommunityPostDetailScreen](../mobile/src/app/community/%5BpostId%5D.tsx#L72) | `router.push` | `{ pathname: …, params: { editPostId: String(post.id) }, }` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L644) | [H03938 CommunityPostDetailScreen](../mobile/src/app/community/%5BpostId%5D.tsx#L72) | `router.push` | `/login` |
| [&#91;postId&#93;.tsx](../mobile/src/app/community/%5BpostId%5D.tsx#L651) | [H03938 CommunityPostDetailScreen](../mobile/src/app/community/%5BpostId%5D.tsx#L72) | `router.push` | `{ pathname: …, params: { editPostId: String(target.id) }, }` |
| [create.tsx](../mobile/src/app/community/create.tsx#L208) | [H03952 onPress](../mobile/src/app/community/create.tsx#L205) | `router.back` | — |
| [create.tsx](../mobile/src/app/community/create.tsx#L222) | [H03953 onPress](../mobile/src/app/community/create.tsx#L220) | `router.back` | — |
| [create.tsx](../mobile/src/app/community/create.tsx#L740) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.back` | — |
| [create.tsx](../mobile/src/app/community/create.tsx#L752) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.push` | `/login` |
| [create.tsx](../mobile/src/app/community/create.tsx#L753) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.back` | — |
| [create.tsx](../mobile/src/app/community/create.tsx#L784) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.replace` | `/community/mine` |
| [create.tsx](../mobile/src/app/community/create.tsx#L790) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.replace` | `/community` |
| [create.tsx](../mobile/src/app/community/create.tsx#L810) | [H03949 CreateCommunityPostScreen](../mobile/src/app/community/create.tsx#L91) | `router.back` | — |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L294) | [H03975 handleBack](../mobile/src/app/community/mine.tsx#L293) | `router.back` | — |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L295) | [H03975 handleBack](../mobile/src/app/community/mine.tsx#L293) | `router.replace` | `/community` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L312) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `/community/create` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L329) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `/login` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L410) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `{ pathname: …, params: { postId: String(item.id), mine: … }, }` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L470) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `{ pathname: …, params: { postId: String(item.id), mine: … }, }` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L483) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `{ pathname: …, params: { editPostId: String(item.id) }, }` |
| [mine.tsx](../mobile/src/app/community/mine.tsx#L534) | [H03969 MyCommunityPostsScreen](../mobile/src/app/community/mine.tsx#L88) | `router.push` | `/community/create` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L141) | [H03979 handleBack](../mobile/src/app/favorites.tsx#L140) | `router.back` | — |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L142) | [H03979 handleBack](../mobile/src/app/favorites.tsx#L140) | `router.replace` | `/home` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L152) | [H03980 handleDiscover](../mobile/src/app/favorites.tsx#L150) | `router.navigate` | `user?.role === … ? … : …` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L239) | [H03976 FavoritesScreen](../mobile/src/app/favorites.tsx#L60) | `router.push` | `{ pathname: …, params: { propertyId: room.propertyId, roomTypeId: room.roomTypeId }, }` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L403) | [H03976 FavoritesScreen](../mobile/src/app/favorites.tsx#L60) | `router.push` | `/login` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L406) | [H03976 FavoritesScreen](../mobile/src/app/favorites.tsx#L60) | `router.push` | `/register` |
| [favorites.tsx](../mobile/src/app/favorites.tsx#L539) | [H03976 FavoritesScreen](../mobile/src/app/favorites.tsx#L60) | `router.push` | `/rooms/compare` |
| [bill-detail.tsx](../mobile/src/app/host/bill-detail.tsx#L277) | [H03986 BillDetailScreen](../mobile/src/app/host/bill-detail.tsx#L83) | `router.back` | — |
| [bill-detail.tsx](../mobile/src/app/host/bill-detail.tsx#L278) | [H03986 BillDetailScreen](../mobile/src/app/host/bill-detail.tsx#L83) | `router.replace` | `/host/billing` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L597) | [H04009 renderBillCard](../mobile/src/app/host/billing.tsx#L586) | `router.push` | `{ pathname: …, params: { id: String(item.id) }, }` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L782) | [H04010 renderCandidateCard](../mobile/src/app/host/billing.tsx#L671) | `router.push` | `{ pathname: …, params: { id: String(mainBill.id) }, }` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L798) | [H04010 renderCandidateCard](../mobile/src/app/host/billing.tsx#L671) | `router.push` | `{ pathname: …, params: { id: String(cov.id) }, }` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L837) | [H04010 renderCandidateCard](../mobile/src/app/host/billing.tsx#L671) | `router.push` | `{ pathname: …, params: { id: String(utilBill.id) }, }` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L860) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.back` | — |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L861) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.replace` | `/home` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L891) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.back` | — |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L899) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.replace` | `/home` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L1087) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.push` | `… as Href` |
| [billing.tsx](../mobile/src/app/host/billing.tsx#L1103) | [H03992 HostBillingScreen](../mobile/src/app/host/billing.tsx#L103) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId), month }, }` |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L291) | [H04012 ContractCreateContent](../mobile/src/app/host/contract-create.tsx#L104) | `router.replace` | `{ pathname: …, params: { roomId: String(roomId), contractId: String(savedContractId), }, }` |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L545) | [H04022 handleNextOrSubmit](../mobile/src/app/host/contract-create.tsx#L475) | `router.replace` | `{ pathname: …, params: { id: String(room.roomId), tab: …, notice: …, }, }` |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L588) | [H04024 handleBackHeader](../mobile/src/app/host/contract-create.tsx#L586) | `router.back` | — |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L589) | [H04024 handleBackHeader](../mobile/src/app/host/contract-create.tsx#L586) | `router.replace` | `{ pathname: …, params: { id: String(roomId) } }` |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L590) | [H04024 handleBackHeader](../mobile/src/app/host/contract-create.tsx#L586) | `router.replace` | `/host/rooms` |
| [contract-create.tsx](../mobile/src/app/host/contract-create.tsx#L644) | [H04012 ContractCreateContent](../mobile/src/app/host/contract-create.tsx#L104) | `router.replace` | `{ pathname: …, params: { roomId: String(room.roomId), contractId: String(tenancyProfile!.current!.contractId), }, }` |
| [contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx#L340) | [H04032 handleBack](../mobile/src/app/host/contract-sign.tsx#L339) | `router.back` | — |
| [contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx#L342) | [H04032 handleBack](../mobile/src/app/host/contract-sign.tsx#L339) | `router.replace` | `{ pathname: …, params: { roomId: String(roomId), ...(contract ? { contractId: String(contract.id) } : {}), }, }` |
| [contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx#L350) | [H04032 handleBack](../mobile/src/app/host/contract-sign.tsx#L339) | `router.replace` | `/host/rooms` |
| [contract-sign.tsx](../mobile/src/app/host/contract-sign.tsx#L381) | [H04026 ContractSignContent](../mobile/src/app/host/contract-sign.tsx#L77) | `router.push` | `{ pathname: …, params: { roomId: String(roomId), contractId: String(contract.id) }, }` |
| [contract.tsx](../mobile/src/app/host/contract.tsx#L288) | [H04037 handleBack](../mobile/src/app/host/contract.tsx#L286) | `router.back` | — |
| [contract.tsx](../mobile/src/app/host/contract.tsx#L290) | [H04037 handleBack](../mobile/src/app/host/contract.tsx#L286) | `router.replace` | `{ pathname: …, params: { id: String(roomId) } }` |
| [contract.tsx](../mobile/src/app/host/contract.tsx#L292) | [H04037 handleBack](../mobile/src/app/host/contract.tsx#L286) | `router.replace` | `/host/rooms` |
| [contract.tsx](../mobile/src/app/host/contract.tsx#L541) | [H04034 RoomContractDetailContent](../mobile/src/app/host/contract.tsx#L99) | `router.replace` | `{ pathname: …, params: { roomId: String(roomId) }, }` |
| [contract.tsx](../mobile/src/app/host/contract.tsx#L888) | [H04034 RoomContractDetailContent](../mobile/src/app/host/contract.tsx#L99) | `router.push` | `{ pathname: …, params: { roomId: String(roomId), contractId: String(contract.id), }, }` |
| [notifications.tsx](../mobile/src/app/host/notifications.tsx#L21) | [H04045 Notifications](../mobile/src/app/host/notifications.tsx#L21) | `router.push` | `{pathname:…,params:{id:item.bookingId}}` |
| [payment-settings.tsx](../mobile/src/app/host/payment-settings.tsx#L296) | [H04047 HostPaymentSettingsMobileScreen](../mobile/src/app/host/payment-settings.tsx#L62) | `router.back` | — |
| [property-change.tsx](../mobile/src/app/host/property-change.tsx#L346) | [H04061 handleBack](../mobile/src/app/host/property-change.tsx#L338) | `router.back` | — |
| [property-change.tsx](../mobile/src/app/host/property-change.tsx#L348) | [H04061 handleBack](../mobile/src/app/host/property-change.tsx#L338) | `router.replace` | `/home` |
| [property-change.tsx](../mobile/src/app/host/property-change.tsx#L779) | [H04055 PropertyChangeScreen](../mobile/src/app/host/property-change.tsx#L92) | `router.back` | — |
| [property-change.tsx](../mobile/src/app/host/property-change.tsx#L1010) | [H04055 PropertyChangeScreen](../mobile/src/app/host/property-change.tsx#L92) | `router.back` | — |
| [property-change.tsx](../mobile/src/app/host/property-change.tsx#L1011) | [H04055 PropertyChangeScreen](../mobile/src/app/host/property-change.tsx#L92) | `router.replace` | `/home` |
| [property-management.tsx](../mobile/src/app/host/property-management.tsx#L31) | [H04071 back](../mobile/src/app/host/property-management.tsx#L31) | `router.back` | — |
| [property-management.tsx](../mobile/src/app/host/property-management.tsx#L31) | [H04071 back](../mobile/src/app/host/property-management.tsx#L31) | `router.replace` | `{pathname:…,params:{id:propertyId}}` |
| [property.tsx](../mobile/src/app/host/property.tsx#L44) | [H04083 handleBack](../mobile/src/app/host/property.tsx#L42) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L631) | [H04109 onPress](../mobile/src/app/host/room-setup.tsx#L631) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L642) | [H04110 onPress](../mobile/src/app/host/room-setup.tsx#L639) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L650) | [H04108 handleBack](../mobile/src/app/host/room-setup.tsx#L614) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L1255) | [H04086 MultiFloorRoomSetupScreen](../mobile/src/app/host/room-setup.tsx#L138) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L1257) | [H04086 MultiFloorRoomSetupScreen](../mobile/src/app/host/room-setup.tsx#L138) | `router.replace` | `{ pathname: …, params: propertyId != null ? { propertyId: String(propertyId) } : undefined, }` |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L1275) | [H04086 MultiFloorRoomSetupScreen](../mobile/src/app/host/room-setup.tsx#L138) | `router.back` | — |
| [room-setup.tsx](../mobile/src/app/host/room-setup.tsx#L1288) | [H04086 MultiFloorRoomSetupScreen](../mobile/src/app/host/room-setup.tsx#L138) | `router.back` | — |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L296) | [H04139 handleBack](../mobile/src/app/host/room-type-detail.tsx#L294) | `router.back` | — |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L298) | [H04139 handleBack](../mobile/src/app/host/room-type-detail.tsx#L294) | `router.replace` | `/host/room-types` |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L310) | [H04140 openManagedRooms](../mobile/src/app/host/room-type-detail.tsx#L308) | `router.push` | `{ pathname: …, params: { propertyId: String(resolvedPropertyId), roomTypeId: String(roomTypeId), }, }` |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L326) | [H04141 openEditScreen](../mobile/src/app/host/room-type-detail.tsx#L324) | `router.push` | `{ pathname: …, params: { propertyId: String(resolvedPropertyId), id: String(roomTypeId), }, }` |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L399) | [H04143 handleConfirmDelete](../mobile/src/app/host/room-type-detail.tsx#L384) | `router.replace` | `{ pathname: …, params: { ...(resolvedPropertyId != null ? { propertyId: String(resolvedPropertyId) } : {}), notice: …, }, }` |
| [room-type-detail.tsx](../mobile/src/app/host/room-type-detail.tsx#L1053) | [H04147 RoomPreviewRow](../mobile/src/app/host/room-type-detail.tsx#L1029) | `router.push` | `{ pathname: …, params: { id: String(room.roomId) } }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L325) | [H04149 RoomTypeEditorContent](../mobile/src/app/host/room-type.tsx#L106) | `router.back` | — |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L327) | [H04149 RoomTypeEditorContent](../mobile/src/app/host/room-type.tsx#L106) | `router.replace` | `{ pathname: …, params: Number.isSafeInteger(propertyId) ? { propertyId: String(propertyId) } : undefined, }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L390) | [H04163 handleBackPress](../mobile/src/app/host/room-type.tsx#L387) | `router.back` | — |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L393) | [H04163 handleBackPress](../mobile/src/app/host/room-type.tsx#L387) | `router.replace` | `{ pathname: …, params: Number.isSafeInteger(propertyId) ? { propertyId: String(propertyId) } : undefined, }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L548) | [H04167 handleConfirmDelete](../mobile/src/app/host/room-type.tsx#L531) | `router.replace` | `{ pathname: …, params: { propertyId: String(original.propertyId), notice: …, }, }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L1154) | [H04149 RoomTypeEditorContent](../mobile/src/app/host/room-type.tsx#L106) | `router.replace` | `{ pathname: …, params: { propertyId: String(original.propertyId), id: String(original.roomTypeId), }, }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L1165) | [H04149 RoomTypeEditorContent](../mobile/src/app/host/room-type.tsx#L106) | `router.push` | `{ pathname: …, params: { propertyId: String(original.propertyId), roomTypeId: String(original.roomTypeId), }, }` |
| [room-type.tsx](../mobile/src/app/host/room-type.tsx#L1200) | [H04149 RoomTypeEditorContent](../mobile/src/app/host/room-type.tsx#L106) | `router.push` | `{ pathname: …, params: { propertyId: String(original.propertyId), roomTypeId: String(original.roomTypeId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L351) | [H04177 handleBack](../mobile/src/app/host/room.tsx#L349) | `router.back` | — |
| [room.tsx](../mobile/src/app/host/room.tsx#L353) | [H04177 handleBack](../mobile/src/app/host/room.tsx#L349) | `router.replace` | `/host/rooms` |
| [room.tsx](../mobile/src/app/host/room.tsx#L785) | [H04171 RoomDetailView](../mobile/src/app/host/room.tsx#L120) | `router.push` | `{ pathname: …, params: { roomId: String(room.roomId), ...(contractId != null ? { contractId: String(contractId) } : displayContract ? { contractId` |
| [room.tsx](../mobile/src/app/host/room.tsx#L798) | [H04171 RoomDetailView](../mobile/src/app/host/room.tsx#L120) | `router.push` | `{ pathname: …, params: { roomId: String(room.roomId), contractId: String(contractId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L807) | [H04171 RoomDetailView](../mobile/src/app/host/room.tsx#L120) | `router.push` | `{ pathname: …, params: { roomId: String(room.roomId), propertyId: String(room.propertyId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L862) | [H04171 RoomDetailView](../mobile/src/app/host/room.tsx#L120) | `router.push` | `{ pathname: …, params: { id: String(room.roomId), propertyId: String(room.propertyId), mode: …, }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L874) | [H04171 RoomDetailView](../mobile/src/app/host/room.tsx#L120) | `router.push` | `{ pathname: …, params: { propertyId: String(room.propertyId), id: String(room.roomTypeId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L1101) | [H04187 openUtilitiesForRoom](../mobile/src/app/host/room.tsx#L1100) | `router.push` | `{ pathname: …, params: { propertyId: String(room.propertyId), roomId: String(room.roomId), ...(month ? { month } : {}), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L1118) | [H04188 openBillingForRoom](../mobile/src/app/host/room.tsx#L1117) | `router.push` | `{ pathname: …, params: { propertyId: String(room.propertyId), roomId: String(room.roomId), ...(month ? { month } : {}), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L1559) | [H04186 RoomDetailBody](../mobile/src/app/host/room.tsx#L919) | `router.push` | `{ pathname: …, params: { propertyId: String(room.propertyId), roomId: String(room.roomId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L1568) | [H04186 RoomDetailBody](../mobile/src/app/host/room.tsx#L919) | `router.push` | `{ pathname: …, params: { propertyId: String(room.propertyId), roomId: String(room.roomId), }, }` |
| [room.tsx](../mobile/src/app/host/room.tsx#L1758) | [H04191 RoomForm](../mobile/src/app/host/room.tsx#L1713) | `router.back` | — |
| [room.tsx](../mobile/src/app/host/room.tsx#L1759) | [H04191 RoomForm](../mobile/src/app/host/room.tsx#L1713) | `router.replace` | `/host/rooms` |
| [utilities.tsx](../mobile/src/app/host/utilities.tsx#L305) | [H04201 handleBack](../mobile/src/app/host/utilities.tsx#L303) | `router.back` | — |
| [utilities.tsx](../mobile/src/app/host/utilities.tsx#L306) | [H04201 handleBack](../mobile/src/app/host/utilities.tsx#L303) | `router.replace` | `/home` |
| [utilities.tsx](../mobile/src/app/host/utilities.tsx#L752) | [H04193 HostUtilitiesScreen](../mobile/src/app/host/utilities.tsx#L82) | `router.back` | — |
| [utilities.tsx](../mobile/src/app/host/utilities.tsx#L763) | [H04193 HostUtilitiesScreen](../mobile/src/app/host/utilities.tsx#L82) | `router.replace` | `/home` |
| [viewing.tsx](../mobile/src/app/host/viewing.tsx#L170) | [H04216 handleBack](../mobile/src/app/host/viewing.tsx#L169) | `router.back` | — |
| [viewing.tsx](../mobile/src/app/host/viewing.tsx#L171) | [H04216 handleBack](../mobile/src/app/host/viewing.tsx#L169) | `router.replace` | `/host/viewings` |
| [&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L112) | [H04229 back](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L112) | `router.back` | — |
| [&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L112) | [H04229 back](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L112) | `router.replace` | `/home` |
| [&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L130) | [H04231 startBooking](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L127) | `router.push` | `…` |
| [&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L137) | [H04231 startBooking](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L127) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId), roomTypeId: String(roomTypeId) }, }` |
| [&#91;roomTypeId&#93;.tsx](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L204) | [H04228 RoomDetailContent](../mobile/src/app/rooms/%5BroomTypeId%5D.tsx#L86) | `router.push` | `{ pathname: …, params: { propertyId: room.propertyId, roomTypeId: room.roomTypeId } }` |
| [compare.tsx](../mobile/src/app/rooms/compare.tsx#L217) | [H04244 handleBack](../mobile/src/app/rooms/compare.tsx#L216) | `router.back` | — |
| [compare.tsx](../mobile/src/app/rooms/compare.tsx#L218) | [H04244 handleBack](../mobile/src/app/rooms/compare.tsx#L216) | `router.replace` | `/favorites` |
| [compare.tsx](../mobile/src/app/rooms/compare.tsx#L223) | [H04245 handleChangeRooms](../mobile/src/app/rooms/compare.tsx#L222) | `router.push` | `{ pathname: …, params: { compare: … } }` |
| [compare.tsx](../mobile/src/app/rooms/compare.tsx#L387) | [H04234 RoomComparisonScreen](../mobile/src/app/rooms/compare.tsx#L54) | `router.push` | `{ pathname: …, params: { propertyId: col.data.summary.propertyId, roomTypeId: col.data.summary.roomTypeId, }, }` |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L188) | [H04249 handleBack](../mobile/src/app/services/%5BserviceId%5D.tsx#L187) | `router.back` | — |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L189) | [H04249 handleBack](../mobile/src/app/services/%5BserviceId%5D.tsx#L187) | `router.replace` | `… as Href` |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L200) | [H04247 ServiceDetailScreen](../mobile/src/app/services/%5BserviceId%5D.tsx#L107) | `router.push` | `…/services/${serviceId}…` |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L566) | [H04247 ServiceDetailScreen](../mobile/src/app/services/%5BserviceId%5D.tsx#L107) | `router.push` | `… as Href` |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L626) | [H04253 onPress](../mobile/src/app/services/%5BserviceId%5D.tsx#L626) | `router.push` | `… as Href` |
| [&#91;serviceId&#93;.tsx](../mobile/src/app/services/%5BserviceId%5D.tsx#L643) | [H04254 onPress](../mobile/src/app/services/%5BserviceId%5D.tsx#L643) | `router.push` | `… as Href` |
| [register.tsx](../mobile/src/app/services/register.tsx#L219) | [H04257 leaveScreen](../mobile/src/app/services/register.tsx#L218) | `router.back` | — |
| [register.tsx](../mobile/src/app/services/register.tsx#L220) | [H04257 leaveScreen](../mobile/src/app/services/register.tsx#L218) | `router.replace` | `… as Href` |
| [register.tsx](../mobile/src/app/services/register.tsx#L612) | [H04255 ServiceRegistrationScreen](../mobile/src/app/services/register.tsx#L87) | `router.push` | `/login?redirect=%2Fservices%2Fregister` |
| [register.tsx](../mobile/src/app/services/register.tsx#L682) | [H04255 ServiceRegistrationScreen](../mobile/src/app/services/register.tsx#L87) | `router.replace` | `… as Href` |
| [reports.tsx](../mobile/src/app/services/reports.tsx#L153) | [H04274 handleBack](../mobile/src/app/services/reports.tsx#L152) | `router.back` | — |
| [reports.tsx](../mobile/src/app/services/reports.tsx#L154) | [H04274 handleBack](../mobile/src/app/services/reports.tsx#L152) | `router.replace` | `… as Href` |
| [reports.tsx](../mobile/src/app/services/reports.tsx#L175) | [H04271 MyServiceReportsScreen](../mobile/src/app/services/reports.tsx#L52) | `router.push` | `/login?redirect=%2Fservices%2Freports` |
| [reports.tsx](../mobile/src/app/services/reports.tsx#L275) | [H04271 MyServiceReportsScreen](../mobile/src/app/services/reports.tsx#L52) | `router.replace` | `… as Href` |
| [requests.tsx](../mobile/src/app/services/requests.tsx#L145) | [H04278 handleBack](../mobile/src/app/services/requests.tsx#L144) | `router.back` | — |
| [requests.tsx](../mobile/src/app/services/requests.tsx#L146) | [H04278 handleBack](../mobile/src/app/services/requests.tsx#L144) | `router.replace` | `… as Href` |
| [requests.tsx](../mobile/src/app/services/requests.tsx#L167) | [H04275 MyServiceRequestsScreen](../mobile/src/app/services/requests.tsx#L58) | `router.push` | `/login?redirect=%2Fservices%2Frequests` |
| [requests.tsx](../mobile/src/app/services/requests.tsx#L319) | [H04275 MyServiceRequestsScreen](../mobile/src/app/services/requests.tsx#L58) | `router.replace` | `… as Href` |
| [requests.tsx](../mobile/src/app/services/requests.tsx#L367) | [H04275 MyServiceRequestsScreen](../mobile/src/app/services/requests.tsx#L58) | `router.push` | `{ pathname: … as Href as never, params: { serviceId: String(id) }, }` |
| [&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L160) | [H04282 handleBack](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L159) | `router.back` | — |
| [&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L161) | [H04282 handleBack](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L159) | `router.replace` | `… as Href` |
| [&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L370) | [H04280 ViewingAppointmentDetailScreen](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65) | `router.push` | `{ pathname: …, params: { propertyId: item.propertyId, roomTypeId: item.roomTypeId, }, }` |
| [&#91;bookingId&#93;.tsx](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L470) | [H04280 ViewingAppointmentDetailScreen](../mobile/src/app/viewings/%5BbookingId%5D.tsx#L65) | `router.push` | `{ pathname: …, params: { propertyId: item.propertyId, roomTypeId: item.roomTypeId, }, }` |
| [book.tsx](../mobile/src/app/viewings/book.tsx#L269) | [H04298 handleBack](../mobile/src/app/viewings/book.tsx#L268) | `router.back` | — |
| [book.tsx](../mobile/src/app/viewings/book.tsx#L270) | [H04298 handleBack](../mobile/src/app/viewings/book.tsx#L268) | `router.replace` | `/explore` |
| [book.tsx](../mobile/src/app/viewings/book.tsx#L398) | [H04290 RoomViewingBookingScreen](../mobile/src/app/viewings/book.tsx#L91) | `router.replace` | `…` |
| [book.tsx](../mobile/src/app/viewings/book.tsx#L508) | [H04290 RoomViewingBookingScreen](../mobile/src/app/viewings/book.tsx#L91) | `router.replace` | `… as Href` |
| [book.tsx](../mobile/src/app/viewings/book.tsx#L515) | [H04290 RoomViewingBookingScreen](../mobile/src/app/viewings/book.tsx#L91) | `router.replace` | `/explore` |
| [index.tsx](../mobile/src/app/viewings/index.tsx#L113) | [H04304 handleBack](../mobile/src/app/viewings/index.tsx#L112) | `router.back` | — |
| [index.tsx](../mobile/src/app/viewings/index.tsx#L114) | [H04304 handleBack](../mobile/src/app/viewings/index.tsx#L112) | `router.replace` | `/home` |
| [index.tsx](../mobile/src/app/viewings/index.tsx#L124) | [H04302 MyViewingAppointmentsScreen](../mobile/src/app/viewings/index.tsx#L52) | `router.push` | `{ pathname: …, params: { bookingId: String(item.bookingId) }, }` |
| [index.tsx](../mobile/src/app/viewings/index.tsx#L168) | [H04302 MyViewingAppointmentsScreen](../mobile/src/app/viewings/index.tsx#L52) | `router.push` | `/login?redirect=%2Fviewings` |
| [index.tsx](../mobile/src/app/viewings/index.tsx#L370) | [H04302 MyViewingAppointmentsScreen](../mobile/src/app/viewings/index.tsx#L52) | `router.replace` | `/explore` |
| [auth-header.tsx](../mobile/src/components/auth/auth-header.tsx#L39) | [H04318 handleBack](../mobile/src/components/auth/auth-header.tsx#L34) | `router.back` | — |
| [auth-header.tsx](../mobile/src/components/auth/auth-header.tsx#L41) | [H04318 handleBack](../mobile/src/components/auth/auth-header.tsx#L34) | `router.replace` | `/login` |
| [auth-header.tsx](../mobile/src/components/auth/auth-header.tsx#L92) | [H04317 AuthHeader](../mobile/src/components/auth/auth-header.tsx#L28) | `router.replace` | `/home` |
| [login-view.tsx](../mobile/src/components/auth/login-view.tsx#L126) | [H04336 handleSubmit](../mobile/src/components/auth/login-view.tsx#L102) | `router.replace` | `postLoginTarget` |
| [login-view.tsx](../mobile/src/components/auth/login-view.tsx#L154) | [H04337 handleGoogleCredential](../mobile/src/components/auth/login-view.tsx#L148) | `router.replace` | `postLoginTarget` |
| [login-view.tsx](../mobile/src/components/auth/login-view.tsx#L285) | [H04334 LoginView](../mobile/src/components/auth/login-view.tsx#L52) | `router.push` | `/register` |
| [register-view.tsx](../mobile/src/components/auth/register-view.tsx#L141) | [H04343 handleSubmit](../mobile/src/components/auth/register-view.tsx#L108) | `router.replace` | `/home` |
| [register-view.tsx](../mobile/src/components/auth/register-view.tsx#L162) | [H04344 handleBack](../mobile/src/components/auth/register-view.tsx#L160) | `router.back` | — |
| [register-view.tsx](../mobile/src/components/auth/register-view.tsx#L164) | [H04344 handleBack](../mobile/src/components/auth/register-view.tsx#L160) | `router.replace` | `/login` |
| [favorite-header-button.tsx](../mobile/src/components/favorites/favorite-header-button.tsx#L82) | [H04377 FavoriteHeaderButton](../mobile/src/components/favorites/favorite-header-button.tsx#L44) | `router.push` | `/favorites` |
| [home-header.tsx](../mobile/src/components/home/home-header.tsx#L53) | [H04405 handleNavigateLogin](../mobile/src/components/home/home-header.tsx#L49) | `router.push` | `/login` |
| [home-welcome.tsx](../mobile/src/components/home/home-welcome.tsx#L56) | [H04412 HomeWelcomeSection](../mobile/src/components/home/home-welcome.tsx#L23) | `router.push` | `/login` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L216) | [H04421 handleCardPress](../mobile/src/components/home/tenant-home.tsx#L215) | `router.push` | `{ pathname: …, params: { roomTypeId: item.roomTypeId, propertyId: item.propertyId } }` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L226) | [H04422 handleNavigateExplore](../mobile/src/components/home/tenant-home.tsx#L224) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L236) | [H04423 handleOpenMapDiscovery](../mobile/src/components/home/tenant-home.tsx#L234) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L247) | [H04424 handleSeeAll](../mobile/src/components/home/tenant-home.tsx#L244) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L258) | [H04425 handleSelectCategory](../mobile/src/components/home/tenant-home.tsx#L256) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L269) | [H04426 handleApplyFilters](../mobile/src/components/home/tenant-home.tsx#L267) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L323) | [H04431 handleHostBannerPress](../mobile/src/components/home/tenant-home.tsx#L320) | `router.replace` | `/home` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L327) | [H04431 handleHostBannerPress](../mobile/src/components/home/tenant-home.tsx#L320) | `router.push` | `/login?redirect=%2Fbecome-host` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L331) | [H04431 handleHostBannerPress](../mobile/src/components/home/tenant-home.tsx#L320) | `router.push` | `/become-host` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L358) | [H04432 renderListHeader](../mobile/src/components/home/tenant-home.tsx#L344) | `router.navigate` | `/explore` |
| [tenant-home.tsx](../mobile/src/components/home/tenant-home.tsx#L392) | [H04432 renderListHeader](../mobile/src/components/home/tenant-home.tsx#L344) | `router.navigate` | `… as Href` |
| [host-list-screen.tsx](../mobile/src/components/host/host-list-screen.tsx#L32) | [H04498 HostListScreen](../mobile/src/components/host/host-list-screen.tsx#L25) | `router.push` | `{pathname:…,params:{id:item.roomId}}` |
| [host-ui.tsx](../mobile/src/components/host/host-ui.tsx#L38) | [H04500 HostPage](../mobile/src/components/host/host-ui.tsx#L37) | `router.replace` | `/home` |
| [host-ui.tsx](../mobile/src/components/host/host-ui.tsx#L62) | [H04504 PropertyCard](../mobile/src/components/host/host-ui.tsx#L62) | `router.push` | `{pathname:…,params:{id:item.propertyId&#124;&#124;…,registrationId:item.registrationId&#124;&#124;…}}` |
| [host-ui.tsx](../mobile/src/components/host/host-ui.tsx#L72) | [H04505 ViewingCard](../mobile/src/components/host/host-ui.tsx#L72) | `router.push` | `{pathname:…,params:{id:item.bookingId}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L33) | [H04527 go](../mobile/src/components/host/landlord-dashboard.tsx#L33) | `router.push` | `/host/properties` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L33) | [H04527 go](../mobile/src/components/host/landlord-dashboard.tsx#L33) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L33) | [H04527 go](../mobile/src/components/host/landlord-dashboard.tsx#L33) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L33) | [H04527 go](../mobile/src/components/host/landlord-dashboard.tsx#L33) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L34) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `/host/notifications` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L36) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…,status:…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L38) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `/host/properties` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L38) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L38) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `{pathname:…,params:{propertyId:scope&#124;&#124;…}}` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L39) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.push` | `/host/properties` |
| [landlord-dashboard.tsx](../mobile/src/components/host/landlord-dashboard.tsx#L40) | [H04526 LandlordDashboard](../mobile/src/components/host/landlord-dashboard.tsx#L27) | `router.navigate` | `/explore` |
| [my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L283) | [H04537 MyPropertiesScreen](../mobile/src/components/host/my-properties-screen.tsx#L128) | `router.push` | `{ pathname: …, ...(firstOwned?.propertyId ? { params: { propertyId: String(firstOwned.propertyId) } } : {}), }` |
| [my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L306) | [H04537 MyPropertiesScreen](../mobile/src/components/host/my-properties-screen.tsx#L128) | `router.push` | `{ pathname: …, ...(firstOwned?.propertyId ? { params: { propertyId: String(firstOwned.propertyId) } } : {}), }` |
| [my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L427) | [H04537 MyPropertiesScreen](../mobile/src/components/host/my-properties-screen.tsx#L128) | `router.push` | `/host/property-registration` |
| [my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L499) | [H04537 MyPropertiesScreen](../mobile/src/components/host/my-properties-screen.tsx#L128) | `router.push` | `/host/property-registration` |
| [my-properties-screen.tsx](../mobile/src/components/host/my-properties-screen.tsx#L577) | [H04542 PropertyItemCard](../mobile/src/components/host/my-properties-screen.tsx#L543) | `router.push` | `{ pathname: …, params: { id: item.propertyId != null ? String(item.propertyId) : …, registrationId: item.registrationId != null ? String(item.regi` |
| [onboarding-stage1-form.tsx](../mobile/src/components/host/onboarding-stage1-form.tsx#L200) | [H04543 OnboardingStage1Form](../mobile/src/components/host/onboarding-stage1-form.tsx#L57) | `router.push` | `/account/edit` |
| [property-detail-content.tsx](../mobile/src/components/host/property-detail-content.tsx#L123) | [H04587 handleOpenPropertyChange](../mobile/src/components/host/property-detail-content.tsx#L121) | `router.push` | `{ pathname: …, params: { registrationId: String(changeEntry.registrationId), ...(changeEntry.propertyId ? { propertyId: String(changeEntry.propert` |
| [room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx#L234) | [H04722 openRoomSetup](../mobile/src/components/host/room-types-screen.tsx#L232) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx#L247) | [H04723 openDetail](../mobile/src/components/host/room-types-screen.tsx#L246) | `router.push` | `{ pathname: …, params: { propertyId: String(item.propertyId), id: String(item.roomTypeId) }, }` |
| [room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx#L259) | [H04724 openRoomsForType](../mobile/src/components/host/room-types-screen.tsx#L258) | `router.push` | `{ pathname: …, params: { propertyId: String(item.propertyId), roomTypeId: String(item.roomTypeId) }, }` |
| [room-types-screen.tsx](../mobile/src/components/host/room-types-screen.tsx#L271) | [H04725 openEditType](../mobile/src/components/host/room-types-screen.tsx#L270) | `router.push` | `{ pathname: …, params: { propertyId: String(item.propertyId), id: String(item.roomTypeId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L423) | [H04761 handlePressRoom](../mobile/src/components/host/rooms-screen.tsx#L418) | `router.push` | `{ pathname: …, params: { id: String(room.roomId) } }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L562) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L937) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L952) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L1072) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L1080) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [rooms-screen.tsx](../mobile/src/components/host/rooms-screen.tsx#L1088) | [H04743 RoomsContent](../mobile/src/components/host/rooms-screen.tsx#L97) | `router.push` | `{ pathname: …, params: { propertyId: String(propertyId) }, }` |
| [viewings-screen.tsx](../mobile/src/components/host/viewings-screen.tsx#L457) | [H04818 ViewingsScreen](../mobile/src/components/host/viewings-screen.tsx#L79) | `router.push` | `{ pathname: …, params: { id: String(item.bookingId) } }` |
| [viewings-screen.tsx](../mobile/src/components/host/viewings-screen.tsx#L826) | [H04844 renderEmpty](../mobile/src/components/host/viewings-screen.tsx#L809) | `router.push` | `/host/properties` |
| [viewings-screen.tsx](../mobile/src/components/host/viewings-screen.tsx#L845) | [H04844 renderEmpty](../mobile/src/components/host/viewings-screen.tsx#L809) | `router.push` | `/host/property-registration` |
| [private-profile-gate.tsx](../mobile/src/components/profile/private-profile-gate.tsx#L27) | [H04863 PrivateProfileGate](../mobile/src/components/profile/private-profile-gate.tsx#L24) | `router.push` | `/login` |
| [profile-ui.tsx](../mobile/src/components/profile/profile-ui.tsx#L45) | [H04866 back](../mobile/src/components/profile/profile-ui.tsx#L45) | `router.back` | — |
| [profile-ui.tsx](../mobile/src/components/profile/profile-ui.tsx#L45) | [H04866 back](../mobile/src/components/profile/profile-ui.tsx#L45) | `router.replace` | `/home` |
| [tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L491) | [H04940 handleApplyCriteriaToExplore](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L486) | `router.navigate` | `/explore` |
| [tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L503) | [H04941 handleOpenManualFilters](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L499) | `router.navigate` | `/explore` |
| [tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L515) | [H04934 TroMayBottomSheet](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L312) | `router.push` | `{ pathname: …, params: { roomTypeId: item.roomTypeId, propertyId: item.propertyId, }, }` |
| [tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L555) | [H04944 handleOpenCompare](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L551) | `router.push` | `/rooms/compare` |
| [tro-may-bottom-sheet.tsx](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L561) | [H04945 handleLogin](../mobile/src/components/tro-may/tro-may-bottom-sheet.tsx#L559) | `router.push` | `/login` |
| [use-listing-favorites.ts](../mobile/src/hooks/use-listing-favorites.ts#L33) | [H05017 toggle](../mobile/src/hooks/use-listing-favorites.ts#L32) | `router.push` | `/login` |
