/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng · loại.
 * Phụ thuộc nội bộ gồm «room-types.js», «room-amenity-tags.css».
 * Điểm đọc đầu tiên gồm «RoomTypeAmenityTags», «label», «cancelClose», «show», «hideLater», «place», «dismiss».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomTypeAmenityTags.jsx · F00232 · docs/modules/M05.md.
 */
import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check } from 'lucide-react';
import '../styles/room-amenity-tags.css';
import { ROOM_AMENITIES } from '../services/room-types.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!open», «open».
 * Nhận «{ amenities = [], name }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []», «useLayoutEffect [open]».
 * Điểm gọi chính gồm «useState», «useRef», «useId», «keys.slice», «place», «window.addEventListener».
 * Trả về cây giao diện cho React render.
 */
export default function RoomTypeAmenityTags({ amenities = [], name }) {
  /* Trạng thái «open» được cập nhật qua «setOpen». K00888 · Ban đầu false. true là đang mở, false là đang đóng. Nơi đặt lại gồm show, hideLater, dismiss. */
  const [open, setOpen] = useState(false);
  /* Trạng thái «position» được cập nhật qua «setPosition». K00889 · Nơi đặt lại gồm place. */
  const [position, setPosition] = useState({ left: 0, top: 0 });
  /* Giữ «trigger» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
  const trigger = useRef(null), popup = useRef(null), timer = useRef(null);
  const id = useId();
  const keys = [...new Set(amenities)];
  const hidden = keys.slice(3);
  /*
   * Điểm gọi chính gồm «ROOM_AMENITIES.find».
   * Nhận «key» từ bên gọi.
   * Điểm gọi trong mã gồm «RoomTypeAmenityTags».
   * H00923 được tham chiếu từ RoomTypeAmenityTags.
   */
  const label = key => ROOM_AMENITIES.find(([value]) => value === key)?.[1] || key;
  /*
   * Điểm gọi chính gồm «clearTimeout».
   * Điểm gọi trong mã gồm «show», «hideLater», «dismiss».
   * H00924 nhận thao tác từ E00851.
   */
  const cancelClose = () => clearTimeout(timer.current);
  /*
   * Điểm gọi chính gồm «cancelClose».
   * Các lời gọi cập nhật gồm «setOpen».
   * H00925 nhận thao tác từ E00846, E00848, E00850.
   */
  const show = () => { cancelClose(); setOpen(true); };
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «document.activeElement !== trigger.current».
   * Điểm gọi chính gồm «cancelClose».
   * Các lời gọi cập nhật gồm «setTimeout», «setOpen».
   * H00926 nhận thao tác từ E00847, E00852.
   */
  const hideLater = () => { cancelClose(); timer.current = setTimeout(() => { if (document.activeElement !== trigger.current) setOpen(false); }, 150); };
  /* Hiệu ứng liên quan đến «clearTimeout» với danh sách phụ thuộc rỗng. K00894 · Có nhánh dọn tài nguyên qua clearTimeout. */
  useEffect(() => () => clearTimeout(timer.current), []);
  /* Hiệu ứng liên quan đến «trigger.current.getBoundingClientRect», «popup.current.getBoundingClientRect», «Math.max» khi phụ thuộc thay đổi, gồm «open». Hàm trả về phụ trách dọn dẹp. K00895 · Có nhánh dọn tài nguyên qua window.removeEventListener, document.removeEventListener. */
  useLayoutEffect(() => {
    if (!open) return;
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!trigger.current || !popup.current», «below + rect.height <= innerHeight - 12».
     * Điểm gọi chính gồm «trigger.current.getBoundingClientRect», «popup.current.getBoundingClientRect».
     * Các lời gọi cập nhật gồm «setPosition».
     * Điểm gọi trong mã gồm «RoomTypeAmenityTags».
     * H00927 được tham chiếu từ RoomTypeAmenityTags.
     */
    const place = () => {
      if (!trigger.current || !popup.current) return;
      const anchor = trigger.current.getBoundingClientRect();
      const rect = popup.current.getBoundingClientRect();
      const below = anchor.bottom + 8;
      const top = below + rect.height <= innerHeight - 12 ? below : Math.max(12, anchor.top - rect.height - 8);
      setPosition({ left: Math.max(12, Math.min(anchor.left, innerWidth - rect.width - 12)), top });
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «event.key === 'Escape'».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «cancelClose».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const dismiss = event => {
      if (event.key === 'Escape') { cancelClose(); setOpen(false); }
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!trigger.current?.contains(event.target) && !popup.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «trigger.current.contains», «popup.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const outside = event => {
      if (!trigger.current?.contains(event.target) && !popup.current?.contains(event.target)) setOpen(false);
    };
    // Hide on scroll so a tooltip cannot remain over an unrelated row.
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «!popup.current?.contains(event.target)».
     * Nhận «event» · sự kiện từ bên gọi.
     * Điểm gọi chính gồm «popup.current.contains».
     * Các lời gọi cập nhật gồm «setOpen».
     */
    const scroll = event => { if (!popup.current?.contains(event.target)) setOpen(false); };
    place();
    window.addEventListener('resize', place);
    window.addEventListener('scroll', scroll, true);
    document.addEventListener('keydown', dismiss);
    document.addEventListener('pointerdown', outside);
    return () => {
      window.removeEventListener('resize', place);
      window.removeEventListener('scroll', scroll, true);
      document.removeEventListener('keydown', dismiss);
      document.removeEventListener('pointerdown', outside);
    };
  }, [open]);
  return <div className="rt-tags rt-amenity-preview">
    {keys.slice(0, 3).map(key => <span key={key}>{label(key)}</span>)}
    {hidden.length > 0 && <button ref={trigger} type="button" className="rt-amenity-more"
      aria-label={`Xem thêm ${hidden.length} tiện nghi của ${name}`} aria-describedby={open ? id : undefined}
      /* hiển thị phụ thuộc hidden.length > 0 · cập nhật qua setOpen. E00846 → H00925. */ onMouseEnter={show} /* hiển thị phụ thuộc hidden.length > 0 · xét document.activeElement !== trigger.current · cập nhật qua setTimeout, setOpen. E00847 → H00926. */ onMouseLeave={hideLater} /* hiển thị phụ thuộc hidden.length > 0 · cập nhật qua setOpen. E00848 → H00925. */ onFocus={show} /* hiển thị phụ thuộc hidden.length > 0 · cập nhật qua setOpen. E00849. Setter cục bộ, xem effect khi giá trị đổi. */ onBlur={() => setOpen(false)} /* hiển thị phụ thuộc hidden.length > 0 · cập nhật qua setOpen. E00850 → H00925. */ onClick={show}>
      +{hidden.length}
    </button>}
    {!keys.length && <small>Chưa cập nhật</small>}
    {open && hidden.length > 0 && createPortal(<div id={id} ref={popup} role="tooltip" className="rt-amenity-tooltip"
      style={{ left: position.left, top: position.top }} /* hiển thị phụ thuộc open && hidden.length > 0. E00851 → H00924. */ onMouseEnter={cancelClose} /* hiển thị phụ thuộc open && hidden.length > 0 · xét document.activeElement !== trigger.current · cập nhật qua setTimeout, setOpen. E00852 → H00926. */ onMouseLeave={hideLater}>
      <strong>Tiện nghi khác</strong><ul>{hidden.map(key => <li key={key}><Check size={14} aria-hidden="true" />{label(key)}</li>)}</ul>
    </div>, document.body)}
  </div>;
}
