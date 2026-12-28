/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp thành phần giao diện xử lý yêu thích · thông báo.
 * Được tham chiếu từ «AccommodationDetailPage.jsx», «FavoritesPage.jsx», «HomeLandingPage.jsx», «SearchPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «FavoriteNotice».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 */
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «favorites.error».
 * Nhận «{favorites}» từ bên gọi.
 * FavoriteNotice.jsx · F00174 · docs/modules/M10.md.
 */
export default function FavoriteNotice({favorites}) {
  return favorites.error ? <div className="favorite-notice" role="alert"><span>{favorites.error}</span><button type="button" className="p-button" /* «Thử lại danh sách yêu thích» · hiển thị phụ thuộc nhánh của favorites.error. E00284. */ onClick={favorites.retry}>Thử lại danh sách yêu thích</button></div> : null;
}
