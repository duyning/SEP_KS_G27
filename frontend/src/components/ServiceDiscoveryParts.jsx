/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý dịch vụ.
 * Phụ thuộc nội bộ gồm «ServicePhoto.jsx», «accommodation-detail.js», «public-services.js», «service-discovery.js».
 * Được tham chiếu từ «ServicesCatalog.jsx», «ServiceCard.jsx», «ServiceDetailView.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ServiceCategoryIcon», «ServiceContact», «ServiceDiscoveryCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ServiceDiscoveryParts.jsx · F00244 · docs/modules/M04.md.
 */
import ServicePhoto from './ServicePhoto.jsx';
import {Link} from 'react-router-dom';
import {ArrowRight,Truck,WashingMachine,Sparkles,Wrench,HandHelping,MapPin,Phone,ShieldCheck,Mail} from 'lucide-react';
import {serviceCategoryKind} from '../services/service-discovery.js';
import {detailPhone} from '../services/accommodation-detail.js';
import {servicePrice} from '../services/public-services.js';
export const categoryIcons={moving:Truck,laundry:WashingMachine,cleaning:Sparkles,repair:Wrench,other:HandHelping};
/*
 * Điểm gọi chính gồm «serviceCategoryKind».
 * Nhận «{name,size=24}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export function ServiceCategoryIcon({name,size=24}){const kind=serviceCategoryKind(name),Icon=categoryIcons[kind];return <Icon className={`sv-category-icon sv-category-icon--${kind}`} size={size} strokeWidth={1.7} aria-hidden="true"/>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «typeof row.contactEmail==='string'&&/^[^\s@:?]+@[^\s@:?]+\.[^\s@:?]+$/.test(row.contactEmail)», «phone», «compact».
 * Nhận «{row,compact=false}» từ bên gọi.
 * Điểm gọi chính gồm «detailPhone», «test».
 * Trả về cây giao diện cho React render.
 */
export function ServiceContact({row,compact=false}){const phone=detailPhone(row.contactPhone),email=typeof row.contactEmail==='string'&&/^[^\s@:?]+@[^\s@:?]+\.[^\s@:?]+$/.test(row.contactEmail)?row.contactEmail:null;return <div className="sv-contact-actions">{phone?<a className="sv-button sv-button-primary" /* Đích theo href · hiển thị phụ thuộc nhánh của phone. E01022. */ href={`tel:${phone}`} aria-label={`Gọi ${row.providerName||'nhà cung cấp'}: ${phone}`}><Phone size={16}/>{compact?'Liên hệ':phone}</a>:<span className="sv-muted">Chưa cập nhật số điện thoại.</span>}{!compact&&email&&<a className="sv-button sv-button-secondary" /* «Gửi email» · Đích theo href · hiển thị phụ thuộc !compact&&email. E01023. */ href={`mailto:${email}`}><Mail size={16}/>Gửi email</a>}</div>;}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «row.pricingType==='NEGOTIABLE'».
 * Nhận «{row}» từ bên gọi.
 * Điểm gọi chính gồm «serviceCategoryKind», «toUpperCase», «join», «map», «slice», «split».
 * Trả về cây giao diện cho React render.
 */
export function ServiceDiscoveryCard({row}){return <article className={`sv-service-card sv-tone-${serviceCategoryKind(row.categoryName)}`}>
 <ServicePhoto key={`${row.serviceId}/${row.imageUrl||row.imageUrls?.[0]||''}`} url={row.imageUrl||row.imageUrls?.[0]} alt={row.serviceName}/>
 <div className="sv-card-top"><span className="sv-card-icon"><ServiceCategoryIcon name={row.categoryName} size={22}/></span><span className="sv-category-label">{row.categoryName}</span></div>
 <div className="sv-card-content"><h3><Link /* Đích theo to. E01024. */ to={`/services/detail?id=${row.serviceId}`}>{row.serviceName}</Link></h3><p className="sv-card-description">{row.description||'Nhà cung cấp chưa bổ sung mô tả dịch vụ.'}</p><div className="sv-card-meta"><p><MapPin size={17}/><span>{row.serviceArea||'Liên hệ xác nhận khu vực phục vụ'}</span></p><p><span className="sv-provider-initials" aria-hidden="true">{(row.providerName||'?').trim().split(/\s+/).slice(-2).map(part=>part[0]).join('').toUpperCase()}</span><span>{row.providerName||`Nhà cung cấp #${row.providerId}`}</span></p></div><div className="sv-card-decision"><div className="sv-card-price"><span>{row.pricingType==='NEGOTIABLE'?'BÁO GIÁ THEO NHU CẦU':'GIÁ DỊCH VỤ'}</span><strong>{servicePrice(row)}</strong>{row.pricingType==='NEGOTIABLE'&&<small>Liên hệ để xác nhận chi phí trước khi sử dụng.</small>}</div><ServiceContact row={row} compact/></div><div className="sv-card-footer"><div className="sv-reviewed"><ShieldCheck size={14}/>Thông tin đã xét duyệt</div><Link className="sv-detail-link" /* «Xem chi tiết» · Đích theo to. E01025. */ to={`/services/detail?id=${row.serviceId}`}>Xem chi tiết<ArrowRight size={16}/></Link></div></div>
 </article>;}
