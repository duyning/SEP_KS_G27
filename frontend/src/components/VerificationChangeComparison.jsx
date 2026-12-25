/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý xác minh.
 * Phụ thuộc nội bộ gồm «property-registration.js».
 * Được tham chiếu từ «StaffPropertyVerificationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «format», «VerificationChangeComparison».
 * VerificationChangeComparison.jsx · F00265 · docs/modules/M04.md.
 */
import { AMENITIES, formatRuleLabel } from '../services/property-registration.js';
const fields = [['name', 'Tên nhà trọ'], ['propertyType', 'Loại hình'], ['description', 'Mô tả'], ['addressDetail', 'Địa chỉ chi tiết'], ['commune', 'Khu vực'], ['nearby', 'Địa điểm lân cận'], ['latitude', 'Vĩ độ'], ['longitude', 'Kinh độ'], ['managerName', 'Người quản lý'], ['contactPhone', 'Hotline'], ['zaloPhone', 'Zalo'], ['amenities', 'Tiện ích'], ['selectedRules', 'Quy định'], ['rules', 'Nội quy bổ sung']];
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Array.isArray(value)», «key === 'selectedRules'».
 * Nhận «key», «value» từ bên gọi.
 * Điểm gọi chính gồm «join», «value.map», «formatRuleLabel», «AMENITIES.find», «String».
 * Điểm gọi trong mã gồm «VerificationChangeComparison».
 * H01127 được tham chiếu từ VerificationChangeComparison.
 */
const format = (key, value) => Array.isArray(value) ? value.map(item => key === 'selectedRules' ? formatRuleLabel(item) : (AMENITIES.find(([id]) => id === item)?.[1] || item)).join(', ') : String(value || 'Chưa có');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!propertyId», «previous && current».
 * Nhận «{ previous, current, propertyId }» từ bên gọi.
 * Điểm gọi chính gồm «fields.filter», «changed.map», «format».
 * Trả về cây giao diện cho React render.
 */
export default function VerificationChangeComparison({ previous, current, propertyId }) {
  if (!propertyId) return null;
  const locationChanged = previous && current && (previous.latitude !== current.latitude || previous.longitude !== current.longitude);
  const changed = previous && current ? fields.filter(([key]) => JSON.stringify(previous[key]) !== JSON.stringify(current[key])) : [];
  return <section className="svd-change-comparison"><strong>Đề nghị cập nhật nhà trọ #{propertyId}</strong><p>Đối chiếu nội dung mới với bản đã duyệt trước đó. Phê duyệt sẽ cập nhật cùng nhà trọ, giữ nguyên loại phòng và danh sách phòng.</p>{locationChanged && <p>Vị trí ghim đã thay đổi. Đối chiếu vị trí đề nghị trên bản đồ bên dưới.</p>}{changed.length > 0 && <div className="svd-changes">{changed.map(([key, label]) => <div key={key}><h4>{label}</h4><p><small>Bản đã duyệt</small>{format(key, previous[key])}</p><p><small>Nội dung đề nghị</small>{format(key, current[key])}</p></div>)}</div>}{!changed.length && <p>Đối chiếu thêm hình ảnh và tài liệu đính kèm bên dưới.</p>}</section>;
}
