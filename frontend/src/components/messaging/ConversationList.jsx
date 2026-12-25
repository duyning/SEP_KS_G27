/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp thành phần giao diện xử lý hội thoại.
 * Phụ thuộc nội bộ gồm «messagingState.js», «messaging.js».
 * Điểm đọc đầu tiên gồm «ConversationItem», «ConversationList», «more».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * ConversationList.jsx · F00345 · docs/modules/M13.md. Các thao tác có thể đi qua A00221.
 */
import {useEffect,useRef,useState} from 'react';
import {Search,MessageSquare} from 'lucide-react';
import {useMessaging} from '../../context/messagingState.js';
import {messagingApi,messageTime} from '../../services/messaging.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «selected», «item.unreadCount», «item.unreadCount>99».
 * Nhận «{item,onChoose,selected}» từ bên gọi.
 * Điểm gọi chính gồm «toUpperCase», «item.peer.name.charAt», «messageTime».
 * Trả về cây giao diện cho React render.
 */
export function ConversationItem({item,onChoose,selected}){
 return <button type="button" className={`msg-conversation${selected?' is-selected':''}${item.unreadCount?' is-unread':''}`} /* onClick của button chuyển tới onChoose. E01728. */ onClick={()=>onChoose(item.id)}>
  <span className="msg-avatar" aria-hidden="true">{item.peer.name?.charAt(0).toUpperCase()}</span>
  <span className="msg-conversation-copy"><strong>{item.peer.name}</strong><span>{item.lastMessage}</span></span>
  <span className="msg-conversation-meta"><time dateTime={item.updatedAt}>{messageTime(item.updatedAt)}</time>{item.unreadCount>0&&<b aria-label={`${item.unreadCount} tin chưa đọc`}>{item.unreadCount>99?'99+':item.unreadCount}</b>}</span>
 </button>;
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «previous.q===q&&!previous.loading», «!c.signal.aborted», «![401,403,404].includes(e.status)&&previous.q===q&&!previous.loading».
 * Nhận «{selected,onChoose}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [q,revision,retry]».
 * Điểm gọi chính gồm «useMessaging», «useState», «useRef», «catch», «then», «messagingApi.inbox».
 * Các lời gọi cập nhật gồm «setState», «setTimeout».
 * Trả về cây giao diện cho React render.
 */
export default function ConversationList({selected,onChoose}){
 /* Trạng thái «q» được cập nhật qua «setQ». */
 const {revision}=useMessaging(),[q,setQ]=useState(''),[state,setState]=useState({items:[],loading:true}),[retry,setRetry]=useState(0),[moreBusy,setMoreBusy]=useState(false);
 /* Giữ «scope» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const scope=useRef(''),moreRequest=useRef(null);scope.current=`${q}:${revision}:${retry}`;
 /* Hiệu ứng liên quan đến «setState», «setTimeout», «catch» khi phụ thuộc thay đổi, gồm «q», «revision», «retry». Hàm trả về phụ trách dọn dẹp. K01520 · Có nhánh dọn tài nguyên qua clearTimeout, c.abort, moreRequest.current?.abort. */
 useEffect(()=>{
  const c=new AbortController();setState(previous=>previous.q===q&&!previous.loading?{...previous,refreshError:'',error:''}:{items:[],loading:true,q});
  const timer=setTimeout(()=>messagingApi.inbox(0,q,c.signal).then(data=>{if(!c.signal.aborted)setState({...data,page:0,q,loading:false});}).catch(e=>{if(!c.signal.aborted)setState(previous=>![401,403,404].includes(e.status)&&previous.q===q&&!previous.loading?{...previous,refreshError:e.message}:{items:[],loading:false,q,error:e.message});}),q?250:0);
  return()=>{clearTimeout(timer);c.abort();moreRequest.current?.abort();};
 },[q,revision,retry]);
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!c.signal.aborted&&scope.current===expected».
  * Điểm gọi chính gồm «messagingApi.inbox», «values», «map».
  * Các lời gọi cập nhật gồm «setMoreBusy», «setState».
  * Xử lý lỗi qua «e».
  * H01431 nhận thao tác từ E01733.
  */
 async function more(){setMoreBusy(true);const expected=scope.current,c=new AbortController();moreRequest.current=c;try{const data=await messagingApi.inbox(state.page+1,q,c.signal);if(!c.signal.aborted&&scope.current===expected)setState(v=>({...data,q,page:v.page+1,items:[...new Map([...v.items,...data.items].map(c=>[c.id,c])).values()]}));}catch(e){if(!c.signal.aborted&&scope.current===expected)setState(v=>({...v,moreError:e.message}));}finally{setMoreBusy(false);}}
 return <section className="msg-list" aria-label="Hội thoại">
  <label className="msg-search"><Search size={18} aria-hidden="true"/><input aria-label="Tìm người đã trò chuyện" placeholder="Tìm người đã trò chuyện" maxLength={100} value={q} /* «Tìm người đã trò chuyện» · cập nhật qua setQ. E01729. Setter cục bộ, xem effect khi giá trị đổi. */ onChange={e=>setQ(e.target.value)}/></label>
  {state.loading&&<p className="msg-state" role="status">Đang tải hội thoại…</p>}
  {state.error&&<div className="msg-state" role="alert">{state.error}<button type="button" /* «Thử lại» · hiển thị phụ thuộc state.error · cập nhật qua setRetry. E01730. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setRetry(v=>v+1)}>Thử lại</button></div>}
  {state.refreshError&&<p className="msg-error" role="status">Chưa cập nhật được hội thoại. Danh sách hiện tại vẫn được giữ.<button type="button" /* «Thử lại» · hiển thị phụ thuộc state.refreshError · cập nhật qua setRetry. E01731. Setter cục bộ, xem effect khi giá trị đổi. */ onClick={()=>setRetry(v=>v+1)}>Thử lại</button></p>}
  {!state.loading&&!state.error&&!state.items.length&&<div className="msg-state"><MessageSquare size={30} aria-hidden="true"/><p>{q?'Không tìm thấy hội thoại phù hợp.':'Chưa có hội thoại.'}</p></div>}
  <div className="msg-list-items">{state.items.map(c=><ConversationItem key={c.id} item={c} selected={selected===c.id} /* onChoose của ConversationItem chuyển tới onChoose. E01732. */ onChoose={onChoose}/>)}</div>
  {state.moreError&&<p role="alert">{state.moreError}</p>}
  {state.hasMore&&<button className="msg-load" type="button" disabled={moreBusy} /* khóa khi moreBusy · hiển thị phụ thuộc state.hasMore · xét !c.signal.aborted&&scope.current===expected · có thể gọi GET /api/messaging/conversations · cập nhật qua setMoreBusy, setState. E01733 → H01431. Đích có thể có A00221. */ onClick={more}>{moreBusy?'Đang tải…':'Xem thêm hội thoại'}</button>}
 </section>;
}
