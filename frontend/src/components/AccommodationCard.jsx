/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý tìm phòng.
 * Phụ thuộc nội bộ gồm «AvailabilityNotice.jsx», «accommodations.css».
 * Được tham chiếu từ «AccommodationResults.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «rent», «AccommodationPhoto», «AccommodationCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * AccommodationCard.jsx · F00137 · docs/modules/M05.md.
 */
import AvailabilityNotice from './AvailabilityNotice.jsx';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ImageOff, MapPin, ShieldCheck } from 'lucide-react';
import '../styles/accommodations.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «value == null».
 * Nhận «value» từ bên gọi.
 * Điểm gọi chính gồm «format».
 * Điểm gọi trong mã gồm «AccommodationCard».
 * H00331 được tham chiếu từ AccommodationCard.
 */
export const rent = value => value == null ? 'Chưa cập nhật giá' : `${new Intl.NumberFormat('vi-VN').format(value)} đ`;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.imageUrl && failedUrl !== item.imageUrl».
 * Nhận «{ item }» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 */
export function AccommodationPhoto({ item }) {
  /* Trạng thái «failedUrl» được cập nhật qua «setFailedUrl». */
  const [failedUrl, setFailedUrl] = useState(null);
  return item.imageUrl && failedUrl !== item.imageUrl
    ? <img src={item.imageUrl} alt={`${item.propertyName} - ${item.roomTypeName}`} loading="lazy" /* hiển thị phụ thuộc nhánh của item.imageUrl && failedUrl !== item.imageUrl · cập nhật qua setFailedUrl. E00010. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailedUrl(item.imageUrl)} />
    : <div className="acc-no-photo"><ImageOff size={32} /><span>Chưa có ảnh phòng</span></div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «item.availableRooms > 0».
 * Nhận «{ item }» từ bên gọi.
 * Điểm gọi chính gồm «rent».
 * Trả về cây giao diện cho React render.
 */
export default function AccommodationCard({ item }) {
  const detailUrl = `/properties/detail?propertyId=${item.propertyId}&roomTypeId=${item.roomTypeId}`;
  return <article className="acc-card">
    <Link className="acc-photo" /* Đích theo to. E00011. */ to={detailUrl} aria-label={`Xem ${item.propertyName} - ${item.roomTypeName}`}><AccommodationPhoto item={item} />
      {item.verificationStatus === 'APPROVED' && <span className="acc-verified"><ShieldCheck size={14} />Đã xác minh</span>}
      <span className="acc-vacancy">{item.availableRooms > 0 ? `Còn ${item.availableRooms} phòng trống` : 'Hết phòng'}</span>
    </Link>
    <div className="acc-card-body"><span className="acc-area">{item.areaSqm} m²</span><h3><Link /* Đích theo to. E00012. */ to={detailUrl}>{item.propertyName}</Link></h3><p className="acc-type">{item.roomTypeName}</p><p className="acc-address"><MapPin size={15} />{item.address || 'Chưa cập nhật địa chỉ'}</p>
      <AvailabilityNotice value={item}/>
      <div className="acc-card-footer"><div><strong>{rent(item.price)}</strong><small>/tháng</small></div><Link className="acc-link" /* «Xem phòng» · Đích theo to. E00013. */ to={detailUrl}>Xem phòng</Link></div>
    </div>
  </article>;
}
