/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «AvailabilityNotice.jsx», «PortalUI.jsx», «MotionUI.jsx», «property-registration.js», «room-types.js», «utilities-v2.js».
 * Được tham chiếu từ «HomeLandingPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «publicAmenityLabel», «PublicListingImage», «PublicPropertyDetail», «PublicPropertyCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PublicPropertyCard.jsx · F00215 · docs/modules/M05.md.
 */
import AvailabilityNotice from './AvailabilityNotice.jsx';
import { MotionButton } from './motion/MotionUI.jsx';
import { useEffect, useState } from 'react';
import { ArrowRight, Building2, Check, CheckCircle2, Heart, House, ImageOff, MapPin } from 'lucide-react';
import { Modal } from './PortalUI.jsx';
import { AMENITIES, formatRuleLabel } from '../services/property-registration.js';
import { ROOM_AMENITIES, money } from '../services/room-types.js';
import { waterMethodMeta } from '../services/utilities-v2.js';
/*
 * Điểm gọi chính gồm «find».
 * Nhận «key» từ bên gọi.
 * Điểm gọi trong mã gồm «PublicPropertyDetail», «PublicPropertyCard».
 * H00735 được tham chiếu từ PublicPropertyDetail, PublicPropertyCard.
 */
export const publicAmenityLabel = key => [...ROOM_AMENITIES, ...AMENITIES].find(([id]) => id === key)?.[1] || key;
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «src && !failed».
 * Nhận «{ src, name, className = '' }» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [src]».
 * Điểm gọi chính gồm «useState».
 * Các lời gọi cập nhật gồm «setFailed».
 */
export function PublicListingImage({ src, name, className = '' }) {
  /* Trạng thái «failed» được cập nhật qua «setFailed» trong «PublicListingImage». */
  const [failed, setFailed] = useState(false); useEffect(() => setFailed(false), [src]);
  return src && !failed ? <img className={className} src={src} alt={name} loading="lazy" /* hiển thị phụ thuộc nhánh của src && !failed · cập nhật qua setFailed. E00535. Setter cục bộ, xem effect khi giá trị đổi. */ onError={() => setFailed(true)} /> : <div className={`hl-image-placeholder ${className}`}><ImageOff size={32} /><span>Chưa có hình ảnh</span></div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!property.roomTypes.length», «type.area != null», «type.capacity != null».
 * Nhận «{ property, onClose, contactNotice = false }» từ bên gọi.
 * Điểm gọi chính gồm «useState», «property.photos.map», «property.amenities.map», «publicAmenityLabel», «property.rules.map», «formatRuleLabel».
 * Trả về cây giao diện cho React render.
 */
export function PublicPropertyDetail({ property, onClose, contactNotice = false }) {
  /* Trạng thái «photo» được cập nhật qua «setPhoto». */
  const [photo, setPhoto] = useState(property.photos[0]);
  return <Modal className="hl-property-modal" title={property.name} /* «property.name» · điểm xử lý onClose. E00536. */ onClose={onClose}>
    {contactNotice && <p role="status" className="hl-contact-notice">Nhà trọ chưa cung cấp số điện thoại liên hệ trên trang công khai. Bạn có thể xem thông tin và các loại phòng bên dưới.</p>}
    <p className="hl-address"><MapPin size={15} />{property.address}</p><PublicListingImage src={photo} name={property.name} className="hl-detail-photo" />
    {property.photos.length > 1 && <div className="hl-detail-thumbs">{property.photos.map((src, index) => <MotionButton type="button" key={src} aria-label={`Xem ảnh ${index + 1}`} aria-pressed={photo === src} /* hiển thị phụ thuộc property.photos.length > 1 · cập nhật qua setPhoto. E00537. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={() => setPhoto(src)}><PublicListingImage src={src} name={`Ảnh nhà trọ ${index + 1}`} /></MotionButton>)}</div>}
    <div className="hl-detail-summary"><span><Building2 size={17} />{property.roomTypes.length} loại phòng</span><span><House size={17} />{property.totalRooms} phòng thực tế</span><span><CheckCircle2 size={17} />{property.vacantRooms} phòng trống</span></div>
    <h3>Thông tin nhà trọ</h3><p className="hl-detail-description">{property.description || 'Chưa cập nhật mô tả.'}</p><div className="hl-tags">{property.amenities.map(key => <span key={key}><Check size={12} />{publicAmenityLabel(key)}</span>)}</div>
    {property.rules.length > 0 && <><h3>Quy định nhà trọ</h3><div className="hl-tags">{property.rules.map(key => <span key={key}>{formatRuleLabel(key)}</span>)}</div></>}
    <h3>Loại phòng & Giá niêm yết</h3>{!property.roomTypes.length ? <p>Chủ trọ chưa cập nhật loại phòng.</p> : <div className="hl-detail-types">{property.roomTypes.map(type => <article key={type.roomTypeId}><div><h4>{type.name}</h4><p>{type.area != null ? `${type.area} m² · ` : ''}{type.capacity != null ? `${type.capacity} người · ` : ''}{type.vacantRooms}/{type.totalRooms} phòng trống</p><AvailabilityNotice value={type} label={type?.name}/><div className="hl-tags">{type.amenities.map(key => <span key={key}>{publicAmenityLabel(key)}</span>)}</div><p>{type.electricityPrice != null ? `Điện: ${money(type.electricityPrice)}/kWh` : ''}{type.waterPrice != null ? ` · Nước: ${money(type.waterPrice)}${waterMethodMeta(type.waterCalculationMethod).unit.slice(1)}` : ''}</p></div><strong>{type.price == null ? 'Chưa cập nhật giá' : money(type.price)}<small>/ tháng</small></strong></article>)}</div>}
    <footer><MotionButton className="hl-btn" /* «Đóng chi tiết» · điểm xử lý onClose. E00538. */ onClick={onClose}>Đóng chi tiết</MotionButton></footer>
  </Modal>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «property.vacantRooms > 0», «property.totalRooms», «saved».
 * Nhận «{ property, saved, onSave, onDetail }» từ bên gọi.
 * Điểm gọi chính gồm «property.roomTypes.flatMap», «property.roomTypes.find», «map», «tags.slice», «publicAmenityLabel», «money».
 * Trả về cây giao diện cho React render.
 */
export default function PublicPropertyCard({ property, saved, onSave, onDetail }) {
  const tags = [...new Set([...property.roomTypes.flatMap(t => t.amenities), ...property.amenities])];
  const type = property.roomTypes.find(t => t.vacantRooms > 0) || property.roomTypes[0];
  return <article className="hl-listing"><div className="hl-listing-image">
    <MotionButton className="hl-image-button" /* onClick của MotionButton chuyển tới onDetail. E00539. */ onClick={onDetail} aria-label={`Xem ${property.name}`}><PublicListingImage src={property.photos[0]} name={property.name} /></MotionButton><span className="hl-verified"><CheckCircle2 size={12} />Đã xác minh chính chủ</span><span className={`hl-availability ${property.vacantRooms > 0 ? 'vacant' : ''}`}>{property.vacantRooms > 0 ? `Còn ${property.vacantRooms} phòng` : property.totalRooms ? 'Đã hết phòng' : 'Chưa cập nhật phòng'}</span><MotionButton className={`hl-save ${saved ? 'saved' : ''}`} aria-label={`${saved ? 'Bỏ lưu' : 'Lưu'} ${property.name} trên thiết bị`} aria-pressed={saved} /* onClick của MotionButton chuyển tới onSave. E00540. */ onClick={onSave}><Heart size={17} fill={saved ? 'currentColor' : 'none'} /></MotionButton>
  </div><div className="hl-listing-content"><p className="hl-card-address"><MapPin size={12} />{property.address || property.commune || 'Hòa Lạc'}</p><h3><MotionButton /* onClick của MotionButton chuyển tới onDetail. E00541. */ onClick={onDetail}>{property.name}</MotionButton></h3><div className="hl-tags">{type?.area != null && <span>{type.area} m²</span>}{tags.slice(0, 3).map(key => <span key={key}>{publicAmenityLabel(key)}</span>)}{tags.length > 3 && <span>+{tags.length - 3}</span>}</div><AvailabilityNotice value={type} label={type?.name}/><div className="hl-card-price"><div><small>Giá tham khảo từ</small><strong>{property.minPrice == null ? 'Chưa cập nhật giá' : money(property.minPrice)}</strong>{property.minPrice != null && <small>/ tháng</small>}</div><span>{property.roomTypes.length} loại phòng<br />{property.totalRooms} phòng thực tế</span></div><div className="hl-card-actions"><MotionButton /* «Chi tiết nhà trọ» · điểm xử lý onDetail. E00542. */ onClick={onDetail}>Chi tiết nhà trọ</MotionButton><MotionButton className="hl-btn" /* «Xem loại phòng» · điểm xử lý onDetail. E00543. */ onClick={onDetail}>Xem loại phòng<ArrowRight size={14} /></MotionButton></div></div></article>;
}
