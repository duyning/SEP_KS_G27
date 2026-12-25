/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «OperationsLink».
 * Phụ thuộc nội bộ gồm «AuthContext.jsx», «operations-navigation.js».
 * Được tham chiếu từ «AdminServiceSummary.jsx», «StaffServiceListUI.jsx», «Breadcrumb.jsx», «AdminDashboardPage.jsx», «CollectedPostsPage.jsx», «StaffAssistanceRequestDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «OperationsLink».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * OperationsLink.jsx · F00204 · docs/modules/M04.md.
 */
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { operationsDestination } from '../routing/operations-navigation.js';

/*
 * Điểm gọi chính gồm «useAuth», «operationsDestination».
 * Nhận «{ to, ...props }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function OperationsLink({ to, ...props }) {
  const { user } = useAuth();
  return <Link {...props} /* Đích theo to. E00490 → H02610. */ to={operationsDestination(user?.role, to)} />;
}
