/*
 * Module Nhà trọ, phòng và tìm kiếm · Web React.
 * Cung cấp thành phần giao diện xử lý phòng.
 * Phụ thuộc nội bộ gồm «HostManagementShell.jsx», «MotionUI.jsx», «host.js», «room-publication.css».
 * Được tham chiếu từ «HostRoomsPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RoomPublicationPage», «toggle», «save».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * RoomPublicationPage.jsx · F00229 · docs/modules/M05.md. Các thao tác có thể đi qua A00196.
 */
import {useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import {Eye,EyeOff,ArrowLeft,ArrowRight,Check,CheckCircle2,LoaderCircle} from 'lucide-react';
import {hostApi} from '../services/host.js';
import {MotionButton} from './motion/MotionUI.jsx';
import {Modal} from './PortalUI.jsx';
import HostManagementShell from './HostManagementShell.jsx';
import '../styles/room-publication.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «rooms.length», «selected.has(room.roomId)», «room.status==='VACANT'».
 * Nhận «{property,rooms,onSaved}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect []».
 * Điểm gọi chính gồm «useState», «map», «rooms.filter», «useRef», «rooms.map», «selected.has».
 * Trả về cây giao diện cho React render.
 */
export default function RoomPublicationPage({property,rooms,onSaved}) {
 /* Trạng thái «selected» được cập nhật qua «setSelected». K00826 · Nơi đặt lại gồm toggle. */
 const [selected,setSelected]=useState(()=>new Set(rooms.filter(r=>r.publicVisible).map(r=>r.roomId)));
 /* Trạng thái «busy» được cập nhật qua «setBusy». K00827 · Ban đầu false. true là đang thực hiện thao tác, false là đã sẵn sàng nhận thao tác. Nơi đặt lại gồm save. */
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[saved,setSaved]=useState(false);
 const roomsUrl = `/host/rooms?propertyId=${property.propertyId}`;
 const saveButton = useRef(null);
 function closeSuccess() {
  setSaved(false);
  requestAnimationFrame(() => saveButton.current?.focus({preventScroll:true}));
 }
 const request=useRef();useEffect(()=>()=>request.current?.abort(),[]);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «next.has(id)».
  * Nhận «id» · định danh từ bên gọi.
  * Điểm gọi chính gồm «next.has», «next.delete», «next.add».
  * Các lời gọi cập nhật gồm «setSaved», «setSelected».
  * H00881 nhận thao tác từ E00790.
  */
 const toggle=id=>{setSaved(false);setSelected(previous=>{const next=new Set(previous);next.has(id)?next.delete(id):next.add(id);return next;});};
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «request.current», «!c.signal.aborted», «request.current===c».
  * Điểm gọi chính gồm «hostApi.publishRooms», «onSaved».
  * Các lời gọi cập nhật gồm «setBusy», «setError», «setSaved».
  * Xử lý lỗi qua «e».
  * H00882 nhận thao tác từ E00792.
  */
 async function save(){if(request.current)return;const c=new AbortController();request.current=c;setBusy(true);setError('');setSaved(false);
  try{const updated=await hostApi.publishRooms({propertyId:property.propertyId,roomIds:[...selected]},c.signal);if(!c.signal.aborted){onSaved(updated);setSaved(true);}}
  catch(e){if(!c.signal.aborted)setError(e.message);}finally{if(request.current===c)request.current=null;if(!c.signal.aborted)setBusy(false);}
 }
 const enabled=property.status==='ACTIVE';
 return <HostManagementShell activePath="/host/rooms"><section className="rp-page">
  <Link className="hm-btn hm-btn-subtle" to={roomsUrl}><ArrowLeft size={16}/>Danh sách phòng</Link>
  <header><span className="rp-icon"><Eye size={24}/></span><div><h1>Chọn phòng công khai</h1><p>{property.name}</p></div></header>
  <p>Chọn những phòng bạn muốn giới thiệu cho người thuê. Phòng không chọn vẫn được giữ trong danh sách quản lý.</p>
  <div className="rp-notice"><EyeOff size={18}/><span>Nhà trọ chỉ xuất hiện với người thuê khi hồ sơ đã được duyệt và có ít nhất một phòng được chọn công khai.</span></div>
  {!enabled&&<p role="alert">Nhà trọ cần được phê duyệt và đang hoạt động trước khi công khai phòng.</p>}
  <div className="rp-selection"><label><input type="checkbox" disabled={busy||!enabled||!rooms.length} checked={rooms.length>0&&selected.size===rooms.length} ref={el=>{if(el)el.indeterminate=selected.size>0&&selected.size<rooms.length;}} /* khóa khi busy||!enabled||!rooms.length · cập nhật qua setSelected, setSaved. E00789. */ onChange={()=>{setSelected(selected.size===rooms.length?new Set():new Set(rooms.map(r=>r.roomId)));setSaved(false);}}/>Chọn tất cả ({rooms.length})</label><strong>{selected.size} phòng được chọn</strong></div>
  {rooms.length ? <div className="rp-grid">{rooms.map(room=><label className={`rp-room ${selected.has(room.roomId)?'is-selected':''}`} key={room.roomId}>
   <input type="checkbox" aria-label={`Công khai phòng ${room.roomNumber}`} checked={selected.has(room.roomId)} disabled={busy||!enabled} /* khóa khi busy||!enabled · hiển thị phụ thuộc nhánh của rooms.length · xét next.has(id) · cập nhật qua setSaved, setSelected. E00790 → H00881. */ onChange={()=>toggle(room.roomId)}/>
   <span><strong>{room.roomNumber}</strong><small>{room.floor} · {room.roomType}</small><small>{room.status==='VACANT'?'Còn trống':'Đang thuê'}</small></span>
   <span className="rp-visibility">{selected.has(room.roomId)?<><Eye size={14}/>Công khai</>:<><EyeOff size={14}/>Riêng tư</>}</span>
  </label>)}</div>:<div className="rp-empty"><h2>Chưa có phòng để công khai</h2><p>Tạo loại phòng và danh sách phòng trước khi chọn phòng công khai.</p><Link className="hm-btn hm-btn-primary" /* «Thêm loại phòng & danh sách phòng» · Đích theo to · hiển thị phụ thuộc nhánh của rooms.length. E00791. */ to={`/host/room-types?propertyId=${property.propertyId}`}>Thêm loại phòng &amp; danh sách phòng</Link></div>}
  {error&&<p className="rp-error" role="alert">{error}</p>}
  <footer><p>{selected.size?`${selected.size}/${rooms.length} phòng sẽ hiển thị với người thuê.`:'Không có phòng nào được công khai.'}</p><MotionButton ref={saveButton} className="hm-btn hm-btn-primary" disabled={busy||!enabled||!rooms.length} onClick={save}>{busy?<LoaderCircle size={16} className="spin"/>:<Check size={16}/>}Lưu phòng công khai</MotionButton></footer>
 </section>
 {saved && (
  <Modal className="rp-success-dialog" title="Lưu thành công" onClose={closeSuccess}>
   <div className="rp-success-message" role="status">
    <CheckCircle2 size={24} aria-hidden="true" />
    <span>{selected.size
      ? <>Đã lưu <strong>{selected.size} phòng công khai</strong> tại {property.name}.</>
      : <>Đã ẩn tất cả phòng tại {property.name} khỏi trang người thuê.</>}
    </span>
   </div>
   <div className="rp-success-actions">
    <MotionButton type="button" className="hm-btn" onClick={closeSuccess}>Tiếp tục chỉnh sửa</MotionButton>
    <Link className="hm-btn hm-btn-primary" to={roomsUrl}>
     Xem danh sách phòng <ArrowRight size={16} aria-hidden="true" />
    </Link>
   </div>
  </Modal>
 )}
 </HostManagementShell>;
}
