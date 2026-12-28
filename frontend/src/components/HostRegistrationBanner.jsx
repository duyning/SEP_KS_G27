/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Web React.
 * Cung cấp thành phần giao diện xử lý chủ trọ · đăng ký.
 * Phụ thuộc nội bộ gồm «AuthContext.jsx», «host-registration-banner.css».
 * Được tham chiếu từ «PublicNavbar.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «ContinuousMessage», «measure», «HostRegistrationBanner».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * HostRegistrationBanner.jsx · F00196 · docs/modules/M04.md.
 */
import {Link} from 'react-router-dom';
import {useLayoutEffect,useRef,useState} from 'react';
import {ArrowUpRight,Phone} from 'lucide-react';
import {useAuth} from '../context/AuthContext.jsx';
import '../styles/host-registration-banner.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «group===1», «group===0&&index===0», «group===0&&index>0».
 * Nhận «{message}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useLayoutEffect [message]».
 * Điểm gọi chính gồm «useRef», «useState», «measure», «observer.observe», «document.fonts.ready.then», «map».
 * Trả về cây giao diện cho React render.
 */
function ContinuousMessage({message}){
 /* Giữ «viewport» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const viewport=useRef(),firstCopy=useRef();
 /* Trạng thái «layout» được cập nhật qua «setLayout». K00483 · Nơi đặt lại gồm measure. */
 const [layout,setLayout]=useState({copies:1,duration:20});
 /* Hiệu ứng liên quan đến «Math.max», «Math.ceil», «setLayout» khi phụ thuộc thay đổi, gồm «message». Hàm trả về phụ trách dọn dẹp. K00484 · Có nhánh dọn tài nguyên qua observer.disconnect. */
 useLayoutEffect(()=>{
  let active=true;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!active», «!width||!available», «previous.copies===copies&&Math.abs(previous.duration-duration)<0.01».
   * Điểm gọi chính gồm «firstCopy.current.getBoundingClientRect», «viewport.current.getBoundingClientRect».
   * Các lời gọi cập nhật gồm «setLayout».
   * Điểm gọi trong mã gồm «ContinuousMessage».
   * H00629 được tham chiếu từ ContinuousMessage.
   */
  const measure=()=>{
   if(!active)return;
   const width=firstCopy.current?.getBoundingClientRect().width,available=viewport.current?.getBoundingClientRect().width;
   if(!width||!available)return;
   const copies=Math.max(1,Math.ceil(available/width)),duration=width*copies/42;
   setLayout(previous=>previous.copies===copies&&Math.abs(previous.duration-duration)<0.01?previous:{copies,duration});
  };
  measure();const observer=new ResizeObserver(measure);
  observer.observe(viewport.current);observer.observe(firstCopy.current);
  document.fonts?.ready.then(measure);
  return()=>{active=false;observer.disconnect();};
 },[message]);
 return <div ref={viewport} className="host-entry-viewport"><div className="host-entry-track" style={{'--host-entry-duration':`${layout.duration}s`}}>{[0,1].map(group=><div className="host-entry-group" key={group} aria-hidden={group===1?true:undefined}>{Array.from({length:layout.copies},(_,index)=><span className="host-entry-copy" key={index} ref={group===0&&index===0?firstCopy:undefined} aria-hidden={group===0&&index>0?true:undefined}>{message}<span className="host-entry-separator" aria-hidden="true">•</span></span>)}</div>)}</div></div>;
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «eligible», «user».
 * Điểm gọi chính gồm «useAuth».
 * Trả về cây giao diện cho React render.
 */
export default function HostRegistrationBanner(){
 const {user}=useAuth();
 const eligible=!user||user.role==='USER';
 const message='Bạn có nhà trọ tại Hòa Lạc? Trở thành đối tác NestHub và quản lý nhà trọ ngay trên hệ thống.';
 return <aside className="host-entry-banner" aria-label={eligible?'Đăng ký trở thành chủ trọ':'Thông tin Hòa Lạc'}>
  <div className="host-entry-inner">
   <span className="host-entry-badge">Hòa Lạc Campus</span>
   {eligible?<ContinuousMessage message={message}/>:<div className="host-entry-viewport"><span>Kết nối cộng đồng thuê trọ tại Hòa Lạc</span></div>}
   {eligible?<Link className="host-entry-link" /* «Đăng ký làm chủ trọ» · Đích theo to · hiển thị phụ thuộc nhánh của eligible. E00391. */ to={user?'/become-host':'/login'} state={user?undefined:{from:'/become-host'}}>Đăng ký làm chủ trọ<ArrowUpRight size={16} aria-hidden="true"/></Link>:<a className="host-entry-contact" /* «0912 345 678» · Đích theo href · hiển thị phụ thuộc nhánh của eligible. E00392. */ href="tel:0912345678"><Phone size={14} aria-hidden="true"/>0912 345 678</a>}
  </div>
 </aside>;
}
