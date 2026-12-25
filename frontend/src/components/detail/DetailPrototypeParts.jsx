/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý «DetailPrototypeParts».
 * Phụ thuộc nội bộ gồm «AvailabilityNotice.jsx», «MotionUI.jsx», «accommodation-detail.js», «detail-prototype.js», «search-origin.js».
 * Được tham chiếu từ «AccommodationRecommendations.jsx», «SearchPrototypeCard.jsx», «PropertyRoomTypes.jsx», «RoomFavoriteCard.jsx», «AccommodationDetailPage.jsx», «BookingsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «DetailImage», «DetailRules», «DetailAmenities», «DetailRatingBars», «DetailReviews», «DetailSimilar».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * DetailPrototypeParts.jsx · F00322 · docs/modules/M04.md.
 */
import { withSearchOrigin } from '../../services/search-origin.js';
import AvailabilityNotice from '../AvailabilityNotice.jsx';
import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Check,Heart,ImageOff,MapPin,Phone,UserRound} from 'lucide-react';
import {detailDate,ratingPercent} from '../../services/accommodation-detail.js';
import {MotionButton} from '../motion/MotionUI.jsx';
import {detailMoney} from '../../services/detail-prototype.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!src&&className==='host-avatar-img'», «src&&failed!==src».
 * Nhận «{src,alt,className='',...props}» từ bên gọi.
 * Điểm gọi chính gồm «useState».
 * Trả về cây giao diện cho React render.
 */
export function DetailImage({src,alt,className='',...props}){
 /* Trạng thái «failed» được cập nhật qua «setFailed». */
 const [failed,setFailed]=useState(null);
 if(!src&&className==='host-avatar-img')return <span className="host-avatar-img detail-person-avatar"><UserRound size={28}/></span>;
 return src&&failed!==src?<img {...props} src={src} alt={alt} className={className} /* hiển thị phụ thuộc nhánh của src&&failed!==src · cập nhật qua setFailed. E01560. Setter cục bộ, xem effect khi giá trị đổi. */ onError={()=>setFailed(src)}/>:<span className={`detail-photo-placeholder ${className}`} role="img" aria-label={alt||'Chưa có ảnh'}><ImageOff size={28}/><small>Chưa có ảnh</small></span>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items.length».
 * Nhận «{items}» từ bên gọi.
 * Điểm gọi chính gồm «items.map».
 */
export function DetailRules({items}){return items.length?items.map((text,index)=><li key={index}><Check size={18}/><span>{text}</span></li>):<li>Chủ trọ chưa cập nhật quy định.</li>}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items.length».
 * Nhận «{items}» từ bên gọi.
 * Điểm gọi chính gồm «items.map».
 */
export function DetailAmenities({items}){return items.length?items.map((text,index)=><div className="amenity-feature-item" key={index}><Check size={18}/><span>{text}</span></div>):<p>Chưa cập nhật tiện nghi.</p>}
/*
 * Điểm gọi chính gồm «map», «ratingPercent».
 * Nhận «{reviews}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function DetailRatingBars({reviews}){return <div className="reviews-bars-col">{[5,4,3,2,1].map(star=>{const percent=ratingPercent(reviews.ratingCounts[star-1]||0,reviews.totalReviews);return <div className="rating-bar-row" key={star}><span className="rating-bar-label">{star} sao</span><div className="rating-bar-track" role="meter" aria-label={`${star} sao`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><div className="rating-bar-fill" style={{width:`${percent}%`}}/></div><span className="rating-bar-pct">{percent}%</span></div>})}</div>}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «items.length».
 * Nhận «{items}» từ bên gọi.
 * Điểm gọi chính gồm «items.map», «★.repeat», «☆.repeat», «detailDate».
 */
export function DetailReviews({items}){return items.length?items.map(review=><article className="review-item-card" key={review.reviewId}><div className="review-card-top"><div className="reviewer-profile"><span className="reviewer-avatar detail-person-avatar"><UserRound size={24}/></span><div><div className="reviewer-name">{review.authorName||'Người dùng'}</div><div className="reviewer-cohort">Người dùng NestHub</div></div></div><div className="review-card-meta"><div className="review-stars-row" aria-label={`${review.rating} trên 5 sao`}>{'★'.repeat(review.rating)+ '☆'.repeat(5-review.rating)}</div><div className="review-date">{detailDate(review.createdAt)}</div></div></div><p className="review-text-content">{review.content||'Chưa có nội dung nhận xét.'}</p></article>):<p className="detail-empty-note">Chưa có đánh giá cho nhà trọ này.</p>}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «rooms.length», «room.availableRooms», «savedIds.includes(room.roomTypeId)».
 * Nhận «{rooms,origin,savedIds=[],onSave,isSaveBusy=()=>false}» từ bên gọi.
 * Điểm gọi chính gồm «rooms.map», «withSearchOrigin», «savedIds.includes», «isSaveBusy», «detailMoney».
 * Trả về cây giao diện cho React render.
 */
export function DetailSimilar({rooms,origin,savedIds=[],onSave,isSaveBusy=()=>false}){return <div className="similar-grid" id="similarRoomsGrid">{rooms.length?rooms.map(room=>{const url=withSearchOrigin(`/properties/detail?propertyId=${room.propertyId}&roomTypeId=${room.roomTypeId}`,origin);return <article className="room-card" key={room.roomTypeId}><div className="room-thumb-wrap"><Link /* Đích theo to · hiển thị phụ thuộc nhánh của rooms.length. E01561. */ to={url} className="room-thumb-link detail-similar-photo"><DetailImage src={room.imageUrl} alt={`${room.propertyName} – ${room.roomTypeName}`} className="room-img" loading="lazy"/></Link><span className="room-badge-top"><Check size={12}/>Hồ sơ đã xác minh</span><span className="room-badge-avail">{room.availableRooms?`Còn ${room.availableRooms} phòng`:'Hết phòng'}</span><MotionButton className={`btn-card-wishlist ${savedIds.includes(room.roomTypeId)?'active':''}`} type="button" aria-label={`${savedIds.includes(room.roomTypeId)?'Bỏ lưu':'Lưu'} ${room.propertyName} — ${room.roomTypeName}`} aria-pressed={savedIds.includes(room.roomTypeId)} disabled={isSaveBusy(room.roomTypeId)} aria-busy={isSaveBusy(room.roomTypeId)} /* khóa khi isSaveBusy(room.roomTypeId) · hiển thị phụ thuộc nhánh của rooms.length. E01562. Tra nơi truyền E03252, E03144. */ onClick={()=>onSave?.(room.roomTypeId)}><Heart size={18}/></MotionButton></div><div className="room-body"><div className="room-location"><MapPin size={14}/><span>{room.address||'Chưa cập nhật địa chỉ'}</span></div><h3 className="room-title"><Link /* «–» · Đích theo to · hiển thị phụ thuộc nhánh của rooms.length. E01563. */ to={url}>{room.propertyName} – {room.roomTypeName}</Link></h3><div className="room-amenities"><span className="amenity-pill">📐 {room.areaSqm} m²</span></div><AvailabilityNotice value={room}/><div className="room-price-row"><div><span className="price-main">{detailMoney(room.price)}</span><span className="price-unit">/tháng</span></div></div><div className="room-actions"><Link className="btn-card-detail" /* «Chi tiết phòng» · Đích theo to · hiển thị phụ thuộc nhánh của rooms.length. E01564. */ to={url}>Chi tiết phòng</Link><Link className="btn-card-contact" /* «Liên hệ chủ trọ» · Đích theo to · hiển thị phụ thuộc nhánh của rooms.length. E01565. */ to={url}><Phone size={14}/>Liên hệ chủ trọ</Link></div></div></article>}):<p className="detail-empty-note">Chưa có nhà trọ tương tự được công khai.</p>}</div>}
