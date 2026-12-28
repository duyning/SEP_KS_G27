/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · nhà trọ · đăng ký.
 * Điểm đọc đầu tiên gồm «HostPropertyRegistration».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPropertyRegistration.jsx · F00194 · docs/modules/M05.md.
 */
import { HousePlus } from 'lucide-react';
import { Link } from 'react-router-dom';

// Undefined means ownership has not been verified by a backend response.
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «hasProperty === false», «hasProperty === true».
 * Nhận «{ hasProperty }» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function HostPropertyRegistration({ hasProperty }) {
  return <section className="host-registration-prompt">
    <div><h2>{hasProperty === false ? 'Bạn chưa đăng ký nhà trọ' : hasProperty === true ? 'Đăng ký thêm nhà trọ' : 'Đăng ký nhà trọ của bạn'}</h2><p>Gửi thông tin và hồ sơ xác minh riêng cho từng nhà trọ bạn quản lý.</p></div>
    <Link className="p-button primary" /* «Đăng ký nhà trọ» · Đích «/host/property/new». E00387. */ to="/host/property/new"><HousePlus size={18} />Đăng ký nhà trọ</Link>
  </section>;
}
