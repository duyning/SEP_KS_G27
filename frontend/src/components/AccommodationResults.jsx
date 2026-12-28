/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý tìm phòng.
 * Phụ thuộc nội bộ gồm «AccommodationCard.jsx».
 * Điểm đọc đầu tiên gồm «AccommodationResults».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AccommodationResults.jsx · F00141 · docs/modules/M05.md.
 */
import { House, LoaderCircle } from 'lucide-react';
import AccommodationCard from './AccommodationCard.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «loading», «error», «!data?.items.length».
 * Nhận «{ data, loading, error, retry }» từ bên gọi.
 * Điểm gọi chính gồm «data.items.map».
 * Trả về cây giao diện cho React render.
 */
export default function AccommodationResults({ data, loading, error, retry }) {
  if (loading) return <div className="acc-state" role="status"><LoaderCircle className="spin" />Đang tải danh sách nhà trọ...</div>;
  if (error) return <div className="acc-state" role="alert"><p>{error}</p><button className="acc-link" /* «Thử lại» · điểm xử lý retry. E00051. */ onClick={retry}>Thử lại</button></div>;
  if (!data?.items.length) return <div className="acc-state"><House size={36} /><h3>Chưa có nhà trọ phù hợp</h3><p>Chỉ hiển thị nhà trọ đã được duyệt và đang công khai. Bạn có thể thử thay đổi bộ lọc.</p></div>;
  return <div className="acc-grid">{data.items.map(item => <AccommodationCard key={item.roomTypeId} item={item} />)}</div>;
}
