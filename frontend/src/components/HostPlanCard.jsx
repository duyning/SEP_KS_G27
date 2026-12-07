import {Check,Lock,Minus} from 'lucide-react';
import {featureNames} from './HostPlans.jsx';
export const planFeatures=p=>Object.keys(featureNames).filter(key=>p[({SHEET_SYNC:'sheetSync',UTILITY_BILLING:'utilityBilling',E_INVOICE:'einvoice',ROOM_DEPOSIT:'roomDeposit'})[key]]||(key==='E_INVOICE'&&p.eInvoice));
export const planLimits=p=>[['maxProperties','nhà trọ'],['maxRooms','phòng'],['maxImages','ảnh / loại phòng']].map(([key,label])=>p[key]==null?`Không giới hạn ${label}`:`${p[key]} ${label}`).join(' · ');
export default function HostPlanCard({plan,current,admin,onEdit,onToggle,busy}){
 const free=plan.code==='FREE_DEFAULT'||plan.type==='FREE',features=planFeatures(plan);
 return <article className={`hp-catalog-card ${current?'is-current':''} ${free?'is-free':'is-paid'}`}>
  <div className="hp-card-top"><span className="hp-pill">{free?<><Lock size={13}/> Mặc định · Khóa</>:plan.active?'Đang cung cấp':'Ngừng cung cấp'}</span>{current&&<span className="hp-current-label">Đang sử dụng</span>}</div>
  <h2>{plan.name}</h2><p className="hp-card-description">{plan.description||'Quản lý nhà trọ với các tính năng phù hợp nhu cầu.'}</p>
  <div className="hp-card-price"><strong>{Number(plan.price||0).toLocaleString('vi-VN')}<small>đ</small></strong><span>{free?'Miễn phí · Không thời hạn':`/ ${plan.durationDays} ngày`}</span></div>
  <p className="hp-card-limits">{planLimits(plan)}</p>
  <ul className="hp-feature-list"><li><Check size={17}/><span>Đăng ký nhà trọ, quản lý phòng</span></li>{Object.entries(featureNames).map(([key,label])=><li className={features.includes(key)?'':'is-muted'} key={key}>{features.includes(key)?<Check size={17}/>:<Minus size={17}/>}<span>{label}</span></li>)}</ul>
  <div className="hp-card-footer">{admin?<><button className="hp-secondary" onClick={()=>onEdit(plan)} disabled={busy}>{free?'Sửa mô tả và hạn mức':'Chỉnh sửa'}</button>{!free&&<button className="hp-text-button" onClick={()=>onToggle(plan)} disabled={busy}>{plan.active?'Ngừng cung cấp':'Mở cung cấp lại'}</button>}</>:<a className={`hp-button ${current?'hp-secondary':''}`} href="/host/support">{current?'Liên hệ hỗ trợ':'Liên hệ nâng cấp'}</a>}</div>
 </article>;
}
