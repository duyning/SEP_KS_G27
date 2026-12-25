/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp thành phần giao diện xử lý thông báo.
 * Phụ thuộc nội bộ gồm «availability.js», «availability.css».
 * Được tham chiếu từ «AccommodationCard.jsx», «AccommodationRecommendations.jsx», «HostAvailabilityConfirmation.jsx», «PublicPropertyCard.jsx», «RoomDetailModal.jsx», «SearchPrototypeCard.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «AvailabilityNotice».
 * AvailabilityNotice.jsx · F00146 · docs/modules/M10.md.
 */
import { Clock3, CircleCheck, TriangleAlert } from 'lucide-react';
import { availabilityPresentation } from '../services/availability.js';
import '../styles/availability.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «state === 'CURRENT'», «state === 'STALE'», «label».
 * Nhận «{ value, label }» từ bên gọi.
 * Điểm gọi chính gồm «availabilityPresentation», «state.toLowerCase».
 * Trả về cây giao diện cho React render.
 */
export default function AvailabilityNotice({ value, label }) {
  const { state, text } = availabilityPresentation(value);
  const Icon = state === 'CURRENT' ? CircleCheck : state === 'STALE' ? TriangleAlert : Clock3;
  return <p className={`availability-notice availability-${state.toLowerCase()}`}>
    <Icon size={15} aria-hidden="true"/><span>{label ? `${label}: ` : ''}{text}</span>
  </p>;
}
