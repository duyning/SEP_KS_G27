/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · nhà trọ.
 * Phụ thuộc nội bộ gồm «host-property-selector.css».
 * Điểm đọc đầu tiên gồm «HostPropertySelector».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostPropertySelector.jsx · F00195 · docs/modules/M05.md.
 */
import {useEffect} from 'react';
import {Link,useLocation,useSearchParams} from 'react-router-dom';
import {Building2,MapPin} from 'lucide-react';
import '../styles/host-property-selector.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «management&&properties.length&&!params.get('propertyId')», «!typeId», «!properties.length||(!management&&properties.length<2)».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [management,properties,params,setParams,defaultPropertyId]».
 * Điểm gọi chính gồm «useSearchParams», «useLocation», «params.get», «next.set», «String», «next.delete».
 * Các lời gọi cập nhật gồm «setParams».
 * Trả về cây giao diện cho React render.
 */
export default function HostPropertySelector({properties,allowAll=false,management=false,defaultPropertyId,showScopeNote=true,compact=false,children}){
 const [params,setParams]=useSearchParams();
 const location=useLocation();
 /* Hiệu ứng liên quan đến «params.get», «next.set», «String» khi phụ thuộc thay đổi, gồm «management», «properties», «params», «setParams», «defaultPropertyId». */
 useEffect(()=>{
  if(management&&properties.length&&!params.get('propertyId')){
   const typeId=params.get('roomTypeId');
   const next=new URLSearchParams(params);next.set('propertyId',String(defaultPropertyId||properties[0].propertyId));
   if(!typeId)next.delete('roomTypeId');
   setParams(next,{replace:true});
  }
 },[management,properties,params,setParams,defaultPropertyId]);
 if(!properties.length||(!management&&properties.length<2))return null;
 const value=params.get('propertyId')||(allowAll?'ALL':String(defaultPropertyId||properties[0].propertyId));
 const property=properties.find(item=>String(item.propertyId)===value);
 const selector=<label className="host-property-selector">{management?`Chuyển nhà trọ (${properties.length} cơ sở)`:'Nhà trọ đang quản lý'}
  <select aria-label="Chọn nhà trọ" value={value} /* «Chọn nhà trọ» · cập nhật qua setParams. E00388. */ onChange={event=>{
   const next=new URLSearchParams(params);next.delete('roomTypeId');
   if(event.target.value==='ALL')next.delete('propertyId');else next.set('propertyId',event.target.value);
   setParams(next);
  }}>{allowAll&&<option value="ALL">Tất cả nhà trọ</option>}{properties.map(property=><option key={property.propertyId} value={property.propertyId}>{property.name}{!compact&&property.address?` · ${property.address}`:''}</option>)}</select>
 </label>;
 if(!management)return selector;
 const status=<span className={`hmc-status ${property?.status==='ACTIVE'?'active':''}`}>{property?.status==='ACTIVE'?'Đang hoạt động':'Chưa hoạt động'}</span>;
 const title=<h2>{property?.name||'Nhà trọ không khả dụng'}</h2>;
 return <section className={`host-management-context${compact?' hmc-compact':''}`} aria-label="Nhà trọ đang quản lý">
  <div className="hmc-heading"><span className="hmc-icon"><Building2 size={24}/></span><div>
   <span className="hmc-eyebrow">{compact?'Nhà trọ đang quản lý':'ĐANG QUẢN LÝ NHÀ TRỌ'}</span>
   {compact?<div className="hmc-title-line">{title}{status}</div>:title}
   <p><MapPin size={14}/>{property?.address||'Chưa cập nhật địa chỉ'}</p>
  </div>{!compact&&status}</div>
  {selector}
  <footer>{showScopeNote&&<p>Danh sách, số liệu và thao tác chỉ áp dụng cho nhà trọ đang chọn.</p>}
   <nav aria-label="Quản lý nhà trọ đang chọn">{[['/host/room-types','Loại phòng & Giá'],['/host/rooms','Danh sách phòng']].map(([path,label])=><Link key={path} /* Đích theo to. E00389. */ to={`${path}?propertyId=${value}`} aria-current={location.pathname===path?'page':undefined}>{label}</Link>)}<Link /* «Hồ sơ nhà trọ ↗» · Đích theo to. E00390. */ to={`/host/property?propertyId=${value}`}>Hồ sơ nhà trọ ↗</Link></nav>
   {children}
  </footer>
 </section>;
}
