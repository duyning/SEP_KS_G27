/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ.
 * Phụ thuộc nội bộ gồm «HostEmptyState.jsx».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «ElectricitySettingsPage.jsx», «HostBillingPage.jsx», «HostRoomTypesPage.jsx», «HostRoomsPage.jsx», «HostViewingRequestsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostSetupRequired».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostSetupRequired.jsx · F00197 · docs/modules/M04.md.
 */
import HostEmptyState from './HostEmptyState.jsx';

const content={
 types:{title:'Cần đăng ký nhà trọ trước khi tạo loại phòng',description:'Sau khi nhà trọ được duyệt, bạn có thể thiết lập giá, tiện nghi và tạo danh sách phòng tại đây.'},
 rooms:{title:'Chưa có nhà trọ để quản lý phòng',description:'Đăng ký nhà trọ trước. Sau khi được duyệt, tạo loại phòng cùng danh sách phòng tại Loại phòng & Giá.'},
 viewings:{title:'Chưa có nhà trọ để nhận lịch xem phòng',description:'Đăng ký và hoàn tất xét duyệt nhà trọ để người thuê có thể gửi yêu cầu xem phòng.'},
};
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «pending».
 * Nhận «{kind='types',pendingCount=0}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function HostSetupRequired({kind='types',pendingCount=0}){
 const view=content[kind];const pending=pendingCount>0;
 return <HostEmptyState title={pending?'Hồ sơ nhà trọ chưa được phê duyệt':view.title}
  description={pending?`Bạn có ${pendingCount} hồ sơ chưa hoàn tất xét duyệt. Kiểm tra phản hồi và bổ sung thông tin nếu được yêu cầu.`:view.description}
  /* «pending?'Hồ sơ nhà trọ chưa được phê duyệt':view.title» · Đích theo action. E00393. */ action={{to:pending?'/host/property':'/host/property/new',label:pending?'Theo dõi hồ sơ':'Đăng ký nhà trọ'}} pending={pending}/>;
}
