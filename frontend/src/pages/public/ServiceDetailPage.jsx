/*
 * Module Dịch vụ và xét duyệt · Web React.
 * Màn hình hoặc route cho dịch vụ.
 * Phụ thuộc nội bộ gồm «ServicesCatalog.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceDetailPage».
 * ServiceDetailPage.jsx · F00515 · docs/modules/M12.md. Mở qua /services/detail. Công khai.
 */
import ServicesCatalog from '../../components/ServicesCatalog.jsx';
/* Trả về cây giao diện cho React render. */
export default function ServiceDetailPage() { return <ServicesCatalog detail />; }
