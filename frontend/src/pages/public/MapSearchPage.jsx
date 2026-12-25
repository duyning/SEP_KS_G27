/*
 * Module Bản đồ và địa chỉ · Web React.
 * Màn hình hoặc route cho bản đồ · tìm kiếm.
 * Phụ thuộc nội bộ gồm «SearchPage.jsx».
 * Được tham chiếu từ «PortalScreens.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MapSearchPage».
 * MapSearchPage.jsx · F00510 · docs/modules/M09.md. Mở qua /map. Công khai.
 */
import SearchPage from './SearchPage.jsx';

/* Trả về cây giao diện cho React render. */
export default function MapSearchPage() {
  return <SearchPage mapView/>;
}
