/*
 * Module Gói chủ trọ và quản trị · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · gói sử dụng.
 * Phụ thuộc nội bộ gồm «HostPlans.jsx».
 * Điểm đọc đầu tiên gồm «planFeatures», «planLimits», «HostPlanCard».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPlanCard.jsx · F00192 · docs/modules/M07.md.
 */
import {Check,Lock,Minus} from 'lucide-react';
import {featureNames} from './HostPlans.jsx';
/*
 * Điểm gọi chính gồm «filter».
 * Nhận «p» từ bên gọi.
 * Điểm gọi trong mã gồm «HostPlanCard».
 * H00602 được tham chiếu từ HostPlanCard.
 */
export const planFeatures=p=>Object.keys(featureNames).filter(key=>p[({SHEET_SYNC:'sheetSync',UTILITY_BILLING:'utilityBilling',E_INVOICE:'einvoice',ROOM_DEPOSIT:'roomDeposit'})[key]]||(key==='E_INVOICE'&&p.eInvoice));
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «p[key]==null».
 * Nhận «p» từ bên gọi.
 * Điểm gọi chính gồm «join», «map».
 * Điểm gọi trong mã gồm «HostPlanCard».
 * H00603 được tham chiếu từ HostPlanCard.
 */
export const planLimits=p=>[['maxProperties','nhà trọ'],['maxRooms','phòng'],['maxImages','ảnh / loại phòng']].map(([key,label])=>p[key]==null?`Không giới hạn ${label}`:`${p[key]} ${label}`).join(' · ');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «current», «free», «plan.active».
 * Nhận «{plan,current,admin,onEdit,onToggle,busy}» từ bên gọi.
 * Điểm gọi chính gồm «planFeatures», «toLocaleString», «Number», «planLimits», «map», «features.includes».
 * Trả về cây giao diện cho React render.
 */
export default function HostPlanCard({plan,current,admin,onEdit,onToggle,busy}){
 const free=plan.code==='FREE_DEFAULT'||plan.type==='FREE',features=planFeatures(plan);
 return <article className={`hp-catalog-card ${current?'is-current':''} ${free?'is-free':'is-paid'}`}>
  <div className="hp-card-top"><span className="hp-pill">{free?<><Lock size={13}/> Mặc định · Khóa</>:plan.active?'Đang cung cấp':'Ngừng cung cấp'}</span>{current&&<span className="hp-current-label">Đang sử dụng</span>}</div>
  <h2>{plan.name}</h2><p className="hp-card-description">{plan.description||'Quản lý nhà trọ với các tính năng phù hợp nhu cầu.'}</p>
  <div className="hp-card-price"><strong>{Number(plan.price||0).toLocaleString('vi-VN')}<small>đ</small></strong><span>{free?'Miễn phí · Không thời hạn':`/ ${plan.durationDays} ngày`}</span></div>
  <p className="hp-card-limits">{planLimits(plan)}</p>
  <ul className="hp-feature-list"><li><Check size={17}/><span>Đăng ký nhà trọ, quản lý phòng</span></li>{Object.entries(featureNames).map(([key,label])=><li className={features.includes(key)?'':'is-muted'} key={key}>{features.includes(key)?<Check size={17}/>:<Minus size={17}/>}<span>{label}</span></li>)}</ul>
  <div className="hp-card-footer">{admin?<><button className="hp-secondary" /* khóa khi busy · hiển thị phụ thuộc nhánh của admin. E00368. */ onClick={()=>onEdit(plan)} disabled={busy}>{free?'Sửa mô tả và hạn mức':'Chỉnh sửa'}</button>{!free&&<button className="hp-text-button" /* khóa khi busy · hiển thị phụ thuộc !free. E00369. */ onClick={()=>onToggle(plan)} disabled={busy}>{plan.active?'Ngừng cung cấp':'Mở cung cấp lại'}</button>}</>:<a className={`hp-button ${current?'hp-secondary':''}`} /* Đích «/host/support» · hiển thị phụ thuộc nhánh của admin. E00370. */ href="/host/support">{current?'Liên hệ hỗ trợ':'Liên hệ nâng cấp'}</a>}</div>
 </article>;
}
