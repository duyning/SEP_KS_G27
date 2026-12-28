/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý nhà trọ.
 * Phụ thuộc nội bộ gồm «host.js».
 * Điểm đọc đầu tiên gồm «PropertyCardCover».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * PropertyCardCover.jsx · F00210 · docs/modules/M05.md.
 */
import { useEffect, useState } from 'react';
import { House, ShieldCheck } from 'lucide-react';
import { hostApi } from '../services/host.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!id», «!controller.signal.aborted», «image».
 * Nhận «{property}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id]».
 * Điểm gọi chính gồm «useState», «catch», «then», «hostApi.propertyPhoto», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setImage».
 * Trả về cây giao diện cho React render.
 */
export default function PropertyCardCover({property}){
 const id=property.photos[0]?.documentId;const [image,setImage]=useState('');
 /* Hiệu ứng liên quan đến «setImage», «catch», «then» khi phụ thuộc thay đổi, gồm «id». Hàm trả về phụ trách dọn dẹp. K00622 · Có nhánh dọn tài nguyên qua controller.abort. */
 useEffect(()=>{
  setImage('');if(!id)return;const controller=new AbortController();let url;
  hostApi.propertyPhoto(id,controller.signal).then(blob=>{if(!controller.signal.aborted){url=URL.createObjectURL(blob);setImage(url);}}).catch(()=>{});
  return()=>{controller.abort();if(url)URL.revokeObjectURL(url);};
 },[id]);
 return <div className="hp-card-cover">{image?<img src={image} alt={`Ảnh nhà trọ ${property.name}`} /* hiển thị phụ thuộc nhánh của image · cập nhật qua setImage. E00529. Setter cục bộ, xem effect khi giá trị đổi. */ onError={()=>setImage('')}/>:<div className="hp-card-placeholder"><House size={30}/><span>{id?'Ảnh nhà trọ chưa tải được':'Chưa có ảnh nhà trọ'}</span></div>}{property.verified&&<span className="hp-verified"><ShieldCheck size={12}/>Đã xác minh</span>}</div>;
}
