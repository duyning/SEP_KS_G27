/*
 * Module Bản đồ và địa chỉ · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ · vị trí · bản đồ.
 * Phụ thuộc nội bộ gồm «OpenStreetPropertyMap.jsx».
 * Được tham chiếu từ «PropertyLocationStep.jsx», «HostPropertyEditForm.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «PropertyLocationMap».
 * PropertyLocationMap.jsx · F00212 · docs/modules/M09.md.
 */
import OpenStreetPropertyMap from './OpenStreetPropertyMap.jsx';

// The shared canvas selects Google Maps when configured, with OSM fallback.
/*
 * Trả về cây giao diện cho React render.
 * Nhận «props» từ bên gọi.
 */
export default function PropertyLocationMap(props) {
  return <OpenStreetPropertyMap {...props}/>;
}
