/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «service-price.js».
 * Được tham chiếu từ «ServiceRegistrationModal.jsx», «ServiceCard.jsx», «ServiceDetailView.jsx», «StaffServiceApplicationsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServicePrice».
 * ServicePrice.jsx · F00253 · docs/modules/M04.md.
 */
import { servicePriceText } from '../services/service-price.js';
/*
 * Điểm gọi chính gồm «servicePriceText».
 * Nhận «{ service }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function ServicePrice({ service }) {
 return <>{servicePriceText(service)}{service.priceUnit && service.price != null && service.pricingType !== 'NEGOTIABLE' && <small className="svc-price-unit"> / {service.priceUnit}</small>}</>;
}
