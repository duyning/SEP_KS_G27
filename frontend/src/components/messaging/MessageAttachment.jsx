/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý tin nhắn.
 * Phụ thuộc nội bộ gồm «PortalUI.jsx», «messaging.js».
 * Được tham chiếu từ «MessageThread.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «LocalMessageFile», «MessageAttachment».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * MessageAttachment.jsx · F00351 · docs/modules/M13.md.
 */
import {useEffect,useRef,useState} from 'react';
import {Image as ImageIcon,Play,RefreshCw} from 'lucide-react';
import {messagingApi} from '../../services/messaging.js';
import {Modal} from '../PortalUI.jsx';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «file.type==='video/mp4'».
 * Nhận «{file}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [file]».
 * Điểm gọi chính gồm «useState», «URL.createObjectURL».
 * Các lời gọi cập nhật gồm «setUrl».
 */
export function LocalMessageFile({file}){
 /* Trạng thái «url» · địa chỉ được cập nhật qua «setUrl» trong «LocalMessageFile». */
 const [url,setUrl]=useState('');
 /* Hiệu ứng liên quan đến «URL.createObjectURL», «setUrl», «URL.revokeObjectURL» khi phụ thuộc thay đổi, gồm «file». Hàm trả về phụ trách dọn dẹp. */
 useEffect(()=>{const url=URL.createObjectURL(file);setUrl(url);return()=>URL.revokeObjectURL(url);},[file]);
 return file.type==='video/mp4'?<video src={url} muted preload="metadata" aria-label={file.name}/>:<img src={url} alt={file.name}/>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «video», «!window.IntersectionObserver», «!enabled».
 * Nhận «{conversationId,file,onResize}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [video]», «useEffect [enabled,conversationId,file.id,retry]».
 * Điểm gọi chính gồm «useRef», «useState», «observer.observe», «catch», «then», «messagingApi.attachment».
 * Các lời gọi cập nhật gồm «setEnabled», «setState».
 * Trả về cây giao diện cho React render.
 */
export default function MessageAttachment({conversationId,file,onResize}){
 /* Giữ «root» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const root=useRef(null),[enabled,setEnabled]=useState(false),[state,setState]=useState({}),[retry,setRetry]=useState(0),[expanded,setExpanded]=useState(false);
 const video=file.type==='VIDEO';
 /* Hiệu ứng liên quan đến «setEnabled», «entries.some», «observer.disconnect» khi phụ thuộc thay đổi, gồm «video». Hàm trả về phụ trách dọn dẹp. K01599 · Có nhánh dọn tài nguyên qua observer.disconnect. */
 useEffect(()=>{
  if(video)return;
  if(!window.IntersectionObserver){setEnabled(true);return;}
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setEnabled(true);observer.disconnect();}});
  observer.observe(root.current);return()=>observer.disconnect();
 },[video]);
 /* Hiệu ứng liên quan đến «setState», «catch», «then» khi phụ thuộc thay đổi, gồm «enabled», «conversationId», «file.id», «retry». Hàm trả về phụ trách dọn dẹp. K01600 · Có nhánh dọn tài nguyên qua c.abort. */
 useEffect(()=>{
  if(!enabled)return;const c=new AbortController();let url;
  setState({loading:true});
  messagingApi.attachment(conversationId,file.id,c.signal).then(blob=>{if(!c.signal.aborted){url=URL.createObjectURL(blob);setState({url});}}).catch(error=>{if(!c.signal.aborted)setState({error:error.message});});
  return()=>{c.abort();if(url)URL.revokeObjectURL(url);};
 },[enabled,conversationId,file.id,retry]);
 return <div className={`msg-attachment${video?' is-video':''}`} ref={root}>
  {!state.url&&<button type="button" aria-label={`${state.error?'Tải lại':video?'Xem video':'Tải ảnh'}: ${file.fileName}`} /* khóa khi state.loading · hiển thị phụ thuộc !state.url · cập nhật qua setEnabled, setRetry. E01805. */ onClick={()=>{setEnabled(true);setRetry(v=>v+1);}} disabled={state.loading}>
   {state.error?<RefreshCw size={20}/>:video?<Play size={24}/>:<ImageIcon size={24}/>}<span>{state.loading?'Đang tải…':state.error?'Không tải được tệp. Thử lại':video?'Xem video':file.fileName}</span>
  </button>}
  {state.url&&(video?<video src={state.url} controls playsInline preload="metadata" /* «file.fileName» · hiển thị phụ thuộc nhánh của video. E01806. Tra nơi truyền E01827. */ onLoadedMetadata={onResize} aria-label={file.fileName}/>:<button type="button" className="msg-image-open" aria-label={`Xem ảnh: ${file.fileName}`} /* hiển thị phụ thuộc nhánh của video · cập nhật qua setExpanded. E01807. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setExpanded(true)}><img src={state.url} alt={file.fileName} /* hiển thị phụ thuộc nhánh của video. E01808. Tra nơi truyền E01827. */ onLoad={onResize}/></button>)}
  {expanded&&state.url&&<Modal title="Ảnh trong hội thoại" /* «Ảnh trong hội thoại» · hiển thị phụ thuộc expanded&&state.url · cập nhật qua setExpanded. E01809. Setter cục bộ, xem effect khi giá trị đổi. */ onClose={()=>setExpanded(false)} className="msg-photo-modal"><img src={state.url} alt={file.fileName}/></Modal>}
 </div>;
}
