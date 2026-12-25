/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Màn hình hoặc route cho «PortalScreens».
 * Phụ thuộc nội bộ gồm «HostPlans.jsx», «CommunityCommentReportsPage.jsx», «CommunityReportsPage.jsx», «MessagesPage.jsx», «AdminDashboardPage.jsx», «AdminHostPlansPage.jsx», «ElectricityManagementPage.jsx».
 * Được tham chiếu từ «App.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PortalScreens».
 * PortalScreens.jsx · F00470 · docs/modules/M04.md.
 */
import {HostPlanPage} from '../components/HostPlans.jsx';
import {lazyPage as lazy} from '../routing/lazy-page.js';

// Public Pages (lazy-loaded per route)
const HomePage = lazy(() => import('./public/HomePage.jsx'));
const SearchPage = lazy(() => import('./public/SearchPage.jsx'));
const MapSearchPage = lazy(() => import('./public/MapSearchPage.jsx'));
const DetailPage = lazy(() => import('./public/DetailPage.jsx'));
const FavoritesPage = lazy(() => import('./public/FavoritesPage.jsx'));
const RoomComparisonPage = lazy(() => import('./public/RoomComparisonPage.jsx'));
const BookingsPage = lazy(() => import('./public/BookingsPage.jsx'));
const CommunityPage = lazy(() => import('./public/CommunityPage.jsx'));
const MessagesPage = lazy(() => import('./MessagesPage.jsx'));
const ServicesPage = lazy(() => import('./public/ServicesPage.jsx'));
const ServiceDetailPage = lazy(() => import('./public/ServiceDetailPage.jsx'));
const NotificationsPage = lazy(() => import('./public/NotificationsPage.jsx'));
const TenantBillsPage = lazy(() => import('./public/TenantBillsPage.jsx'));
const MyAdvertisementsPage = lazy(() => import('./public/MyAdvertisementsPage.jsx'));
const CollectedPostsPage = lazy(() => import('./public/CollectedPostsPage.jsx'));
const StaffCollectedPostsPage = lazy(() => import('./staff/StaffCollectedPostsPage.jsx'));
const CommunityReportsPage = lazy(() => import('./CommunityReportsPage.jsx'));
const CommunityCommentReportsPage = lazy(() => import('./CommunityCommentReportsPage.jsx'));

// Host Pages (lazy-loaded per route)
const HostDashboardPage = lazy(() => import('./host/HostDashboardPage.jsx'));
const HostPostTemplatesPage = lazy(() => import('./host/HostPostTemplatesPage.jsx'));
const HostRoomSheetPage = lazy(() => import('./host/HostRoomSheetPage.jsx'));
const HostManagementWorkspace = lazy(() => import('./host/HostManagementWorkspace.jsx'));
const HostPropertyCreatePage = lazy(() => import('./host/HostPropertyCreatePage.jsx'));
const HostPropertyEditPage = lazy(() => import('./host/HostPropertyEditPage.jsx'));
const HostViewingRequestsPage = lazy(() => import('./host/HostViewingRequestsPage.jsx'));
const HostSupportPage = lazy(() => import('./host/HostSupportPage.jsx'));
const HostMessagesPage = lazy(() => import('./host/messages/HostMessagesPage.jsx'));
const HostNotificationsPage = lazy(() => import('./host/HostNotificationsPage.jsx'));
const ElectricityManagementPage = lazy(() => import('./host/ElectricityManagementPage.jsx'));
const ElectricitySettingsPage = lazy(() => import('./host/ElectricitySettingsPage.jsx'));
const WaterManagementPage = lazy(() => import('./host/WaterManagementPage.jsx'));
const WaterSettingsPage = lazy(() => import('./host/WaterSettingsPage.jsx'));
const UtilityConfigurationPage = lazy(() => import('./host/UtilityConfigurationPage.jsx'));
const HostBillingPage = lazy(() => import('./host/HostBillingPage.jsx'));
const HostBillingSettingsPage = lazy(() => import('./host/HostBillingSettingsPage.jsx'));
const HostInvoiceAccountsPage = lazy(() => import('./host/HostInvoiceAccountsPage.jsx'));
const HostAdvertisementsPage = lazy(() => import('./host/HostAdvertisementsPage.jsx'));

// Staff Pages (lazy-loaded per route)
const StaffDashboardPage = lazy(() => import('./staff/StaffDashboardPage.jsx'));
const StaffServiceApplicationsPage = lazy(() => import('./staff/StaffServiceApplicationsPage.jsx'));
const StaffPropertyVerificationsPage = lazy(() => import('./staff/StaffPropertyVerificationsPage.jsx'));
const StaffPropertyVerificationDetailPage = lazy(() => import('./staff/StaffPropertyVerificationDetailPage.jsx'));
const StaffCommunityModerationPage = lazy(() => import('./staff/StaffCommunityModerationPage.jsx'));
const StaffCommunityModerationDetailPage = lazy(() => import('./staff/StaffCommunityModerationDetailPage.jsx'));
const StaffAssistanceRequestsPage = lazy(() => import('./staff/StaffAssistanceRequestsPage.jsx'));
const StaffAssistanceRequestDetailPage = lazy(() => import('./staff/StaffAssistanceRequestDetailPage.jsx'));
const StaffHostRegistrationsPage = lazy(() => import('./staff/StaffHostRegistrationsPage.jsx'));
const StaffHostRegistrationDetailPage = lazy(() => import('./staff/StaffHostRegistrationDetailPage.jsx'));
const StaffServiceComplaintsPage = lazy(() => import('./staff/StaffServiceComplaintsPage.jsx'));

// Admin Pages (lazy-loaded per route)
const AdminHostPlansPage=lazy(()=>import('./admin/AdminHostPlansPage.jsx'));
const AdminDashboardPage = lazy(() => import('./admin/AdminDashboardPage.jsx'));
const AdminAdvertisementsPage = lazy(() => import('./admin/AdminAdvertisementsPage.jsx'));

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «['/host/property', '/host/room-types', '/host/rooms'].includes(screen.path)», «screen.componentPath || screen.path».
 * Nhận «{ screen }» từ bên gọi.
 * Điểm gọi chính gồm «includes».
 * Trả về cây giao diện cho React render.
 */
export default function PortalScreens({ screen }) {
  if (['/host/property', '/host/room-types', '/host/rooms'].includes(screen.path)) {
    return <HostManagementWorkspace activePath={screen.path} />;
  }

  switch (screen.componentPath || screen.path) {
    case '/admin/host-plans':return <AdminHostPlansPage/>;
    case '/host/plan':return <HostPlanPage/>;
    case '/host/advertisements': return <HostAdvertisementsPage />;
    case '/collected-posts': return <CollectedPostsPage />;
    case '/staff/collected-posts': return <StaffCollectedPostsPage />;
    case '/staff/host-registrations': return <StaffHostRegistrationsPage />;
    case '/staff/host-registrations/detail': return <StaffHostRegistrationDetailPage />;
    // Public & Member Routes
    case '/':
      return <HomePage />;
    case '/search':
      return <SearchPage />;
    case '/map':
      return <MapSearchPage />;
    case '/properties/detail':
      return <DetailPage />;
    case '/favorites/compare':
      return <RoomComparisonPage />;
    case '/favorites':
      return <FavoritesPage />;
    case '/bookings':
      return <BookingsPage />;
    case '/community':
      return <CommunityPage />;
    case '/community/reports':
      return <CommunityReportsPage />;
    case '/messages':
      return <MessagesPage />;
    case '/services':
      return <ServicesPage />;
    case '/services/detail':
      return <ServiceDetailPage />;
    case '/notifications':
      return <NotificationsPage />;
    case '/my-bills':
      return <TenantBillsPage />;
    case '/my-advertisements':
      return <MyAdvertisementsPage />;

    // Host Routes
    case '/host':
      return <HostDashboardPage />;
    case '/host/post-templates':
      return <HostPostTemplatesPage />;
    case '/host/room-sheet':
      return <HostRoomSheetPage />;
    case '/host/property/new':
      return <HostPropertyCreatePage />;
    case '/host/property/edit':
      return <HostPropertyEditPage />;
    case '/host/viewings':
      return <HostViewingRequestsPage />;
    case '/host/support':
      return <HostSupportPage />;
    case '/host/messages':
      return <HostMessagesPage />;
    case '/host/notifications':
      return <HostNotificationsPage />;
    case '/host/utilities/electricity':
      return <ElectricityManagementPage />;
    case '/host/utilities/electricity/settings':
      return <ElectricitySettingsPage />;
    case '/host/utilities/water':
      return <WaterManagementPage />;
    case '/host/utilities/water/settings':
      return <WaterSettingsPage />;
    case '/host/utilities/settings':
      return <UtilityConfigurationPage />;
    case '/host/billing':
      return <HostBillingPage />;
    case '/host/billing/settings':
      return <HostBillingSettingsPage />;
    case '/host/billing/accounts':
      return <HostInvoiceAccountsPage />;

    // nhân viên Routes
    case '/staff':
      return <StaffDashboardPage />;
    case '/staff/service-complaints':
      return <StaffServiceComplaintsPage />;
    case '/staff/service-applications':
      return <StaffServiceApplicationsPage />;
    case '/staff/verifications':
      return <StaffPropertyVerificationsPage />;
    case '/staff/verifications/detail':
      return <StaffPropertyVerificationDetailPage />;
    case '/staff/community':
      return <StaffCommunityModerationPage />;
    case '/staff/community/detail':
      return <StaffCommunityModerationDetailPage />;
    case '/staff/assistance':
      return <StaffAssistanceRequestsPage />;
    case '/staff/assistance/detail':
      return <StaffAssistanceRequestDetailPage />;

    // Admin Routes
    case '/admin':
      return <AdminDashboardPage />;
    case '/admin/community/reports':
      return <CommunityReportsPage admin />;
    case '/admin/community/comment-reports':
      return <CommunityCommentReportsPage />;
    case '/admin/advertisements':
      return <AdminAdvertisementsPage activeSection="overview" />;
    case '/admin/advertisements/packages':
      return <AdminAdvertisementsPage activeSection="packages" />;
    case '/admin/advertisements/campaigns':
      return <AdminAdvertisementsPage activeSection="campaigns" />;
    case '/admin/advertisements/placements':
      return <AdminAdvertisementsPage activeSection="placements" />;
    case '/admin/advertisements/transactions':
      return <AdminAdvertisementsPage activeSection="transactions" />;

    default:
      return (
        <div className="session-screen">
          <h2>Không tìm thấy màn hình</h2>
          <p>Đường dẫn {screen.path} chưa được đăng ký trong hệ thống.</p>
        </div>
      );
  }
}
