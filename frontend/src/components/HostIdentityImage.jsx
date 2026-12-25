/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · định danh.
 * Phụ thuộc nội bộ gồm «host-applications.js».
 * Được tham chiếu từ «HostAccountApplicationForm.jsx», «PropertyVerificationStep.jsx», «BecomeHostPrototype.jsx», «HostOnboardingPage.jsx», «StaffHostDetailTemplate.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «HostIdentityImage», «IdentitySide».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostIdentityImage.jsx · F00187 · docs/modules/M04.md. Khi effect chạy, đối chiếu A00101.
 */
import {useEffect,useState} from 'react';
import {hostApplicationApi} from '../services/host-applications.js';
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «side».
 * Nhận «{id,present,backPresent=false,side}» từ bên gọi.
 * Trả về cây giao diện cho React render.
 */
export default function HostIdentityImage({id,present,backPresent=false,side}){
 if(side)return <IdentitySide id={id} present={present} side={side}/>;
 return <div className="host-identity-pair"><section><strong>Mặt trước CCCD</strong><IdentitySide id={id} present={present} side="front"/></section>{backPresent&&<section><strong>Mặt sau CCCD</strong><IdentitySide id={id} present side="back"/></section>}</div>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!present», «!controller.signal.aborted», «error».
 * Nhận «{id,present,side}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [id,present,side,revision]».
 * Điểm gọi chính gồm «useState», «catch», «then», «hostApplicationApi.identityImage», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setError», «setUrl».
 * Trả về cây giao diện cho React render.
 */
function IdentitySide({id,present,side}){
 /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «IdentitySide». */
 const [url,setUrl]=useState(''),[error,setError]=useState(''),[revision,setRevision]=useState(0);
 /* Hiệu ứng liên quan đến «setError», «setUrl», «catch» khi phụ thuộc thay đổi, gồm «id», «present», «side», «revision». Hàm trả về phụ trách dọn dẹp. K00421 · Có nhánh dọn tài nguyên qua controller.abort. Đường gọi có thể tới A00101. */
 useEffect(()=>{
  if(!present)return;const controller=new AbortController();let objectUrl='';setError('');setUrl('');
  hostApplicationApi.identityImage(id,controller.signal,side).then(blob=>{if(!controller.signal.aborted){objectUrl=URL.createObjectURL(blob);setUrl(objectUrl);}}).catch(e=>{if(!controller.signal.aborted)setError(e.message);});
  return()=>{controller.abort();if(objectUrl)URL.revokeObjectURL(objectUrl);};
 },[id,present,side,revision]);
 if(!present)return <p>Hồ sơ này chưa có ảnh định danh</p>;
 if(error)return <div role="alert"><p>{error}</p><button type="button" /* «Tải lại ảnh» · cập nhật qua setRevision. E00347. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setRevision(value=>value+1)}>Tải lại ảnh</button></div>;
 return url?<img className="host-identity-image" src={url} alt={`Ảnh ${side==='back'?'mặt sau':'mặt trước'} CCCD trong hồ sơ`}/>:<p role="status">Đang tải ảnh định danh…</p>;
}
