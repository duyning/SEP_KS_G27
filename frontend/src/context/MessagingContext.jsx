/*
 * Module Nhắn tin, sự cố và hỗ trợ · Web React.
 * Cung cấp trạng thái và thao tác dùng chung cho nhắn tin.
 * Phụ thuộc nội bộ gồm «MessagingDock.jsx», «AuthContext.jsx», «messagingState.js», «auth.js», «messaging.js», «messaging.css».
 * Được tham chiếu từ «main.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «MessagingProvider», «update», «refresh», «openId», «openTo», «close», «minimize».
 * MessagingContext.jsx · F00443 · docs/modules/M13.md.
 */
import {useEffect,useRef,useState} from 'react';
import {MessagingContext as Context} from './messagingState.js';
import {useLocation,useNavigate} from 'react-router-dom';
import {useAuth} from './AuthContext.jsx';
import {getToken} from '../services/auth.js';
import {messagingApi,messagePayload} from '../services/messaging.js';
import MessagingDock from '../components/messaging/MessagingDock.jsx';
import '../styles/messaging.css';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «user?.role === 'ROOM_HOST' || location.pathname.startsWith('/host')».
 * Nhận «{children}» từ bên gọi.
 * Hook và phụ thuộc trực tiếp gồm «useEffect [session]», «useEffect []».
 * Điểm gọi chính gồm «useAuth», «useNavigate», «useLocation», «getToken», «useRef», «useState».
 * Các lời gọi cập nhật gồm «setActive», «setDrafts», «setReferences», «setReplies», «setFiles».
 * Trả về cây giao diện cho React render.
 */
export function MessagingProvider({children}){
 const {user}=useAuth(),navigate=useNavigate(),location=useLocation();
 /* Giữ «identity» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const token=getToken(),session=`${user?.userId??''}:${token??''}`,identity=useRef(session);identity.current=session;
 /* Trạng thái «revision» được cập nhật qua «setRevision». K02127 · Nơi đặt lại gồm update, refresh. */
 const [revision,setRevision]=useState(0);
 /* Trạng thái «active» được cập nhật qua «setActive» trong «MessagingProvider». K02128 · Nơi đặt lại gồm openId, value.close. */
 const [active,setActive]=useState(null),[minimized,setMinimized]=useState(false),[drafts,setDrafts]=useState({}),[references,setReferences]=useState({});
 /* Trạng thái «replies» được cập nhật qua «setReplies» trong «MessagingProvider». K02132 · Nơi đặt lại gồm value.delivered, value.setReply. */
 const [replies,setReplies]=useState({}),[files,setFiles]=useState({});
 /* Giữ «openings» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const openings=useRef(new Set());
 /* Giữ «pendingPayloads» giữa các lần render, thay đổi current không tự yêu cầu vẽ lại. */
 const pendingPayloads=useRef(new Map()),returnFocus=useRef(null);
 /* Hiệu ứng liên quan đến «setActive», «setDrafts», «setReferences» khi phụ thuộc thay đổi, gồm «session». */
 useEffect(()=>{setActive(null);setDrafts({});setReferences({});setReplies({});setFiles({});pendingPayloads.current.clear();},[session]);
 /* Hiệu ứng liên quan đến «document.documentElement.style.setProperty», «update», «document.documentElement.style.removeProperty» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02138 · Có nhánh dọn tài nguyên qua window.visualViewport?.removeEventListener. */
 useEffect(()=>{/* Điểm gọi chính gồm «document.documentElement.style.setProperty». Điểm gọi trong mã gồm «MessagingProvider». H01911 được tham chiếu từ MessagingProvider. */ const update=()=>document.documentElement.style.setProperty('--msg-viewport-height',`${window.visualViewport?.height||window.innerHeight}px`);update();window.visualViewport?.addEventListener('resize',update);return()=>{window.visualViewport?.removeEventListener('resize',update);document.documentElement.style.removeProperty('--msg-viewport-height');};},[]);
 /* Hiệu ứng liên quan đến «includes», «clearTimeout», «setTimeout» với danh sách phụ thuộc rỗng. Hàm trả về phụ trách dọn dẹp. K02139 · Có nhánh dọn tài nguyên qua clearTimeout, window.removeEventListener. */
 useEffect(()=>{
  let timer;
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «!e.detail||['messages','resync'].includes(e.detail.type)».
   * Nhận «e» từ bên gọi.
   * Điểm gọi chính gồm «includes», «clearTimeout».
   * Các lời gọi cập nhật gồm «setTimeout», «setRevision».
   * Điểm gọi trong mã gồm «MessagingProvider».
   * H01912 được tham chiếu từ MessagingProvider.
   */
  const update=e=>{if(!e.detail||['messages','resync'].includes(e.detail.type)){clearTimeout(timer);timer=setTimeout(()=>setRevision(v=>v+1),100);}};
  window.addEventListener('hlrcs:community-live',update);
  return()=>{clearTimeout(timer);window.removeEventListener('hlrcs:community-live',update);};
 },[]);
 /* Hiệu ứng liên quan đến «openings.current.forEach», «c.abort», «openings.current.clear» khi phụ thuộc thay đổi, gồm «session». K02140 · Có nhánh dọn tài nguyên qua c.abort. */
 useEffect(()=>()=>{openings.current.forEach(c=>c.abort());openings.current.clear();},[session]);
 /*
  * Đồng bộ hoặc cập nhật «refresh» trong phạm vi nhắn tin.
  * Các lời gọi cập nhật gồm «setRevision».
  * Điểm gọi trong mã gồm «openTo».
  * H01913 được tham chiếu từ openTo.
  */
 const refresh=()=>setRevision(v=>v+1);
 const messagesPath = (user?.role === 'ROOM_HOST' || location.pathname.startsWith('/host')) ? '/host/messages' : '/messages';
 const isOnMessagesPage = location.pathname === '/messages' || location.pathname === '/host/messages';
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «isOnMessagesPage||window.matchMedia('(max-width: 700px)').matches».
  * Nhận «id» · định danh từ bên gọi.
  * Điểm gọi chính gồm «Number», «window.matchMedia», «navigate».
  * Các lời gọi cập nhật gồm «setActive», «setMinimized».
  * Điểm gọi trong mã gồm «openTo».
  * H01914 được tham chiếu từ openTo.
  */
 function openId(id){
  returnFocus.current=document.activeElement;
  setActive(Number(id));setMinimized(false);
  if(isOnMessagesPage||window.matchMedia('(max-width: 700px)').matches)navigate(`${messagesPath}?conversation=${id}`);
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!user», «expected!==identity.current||c.signal.aborted», «opened.context».
  * Nhận «recipientId», «context» · ngữ cảnh từ bên gọi.
  * Điểm gọi chính gồm «navigate», «openings.current.add», «messagingApi.open», «openId», «refresh», «openings.current.delete».
  * Các lời gọi cập nhật gồm «setReferences».
  * Trả về Promise khi thao tác bất đồng bộ kết thúc.
  */
 async function openTo(recipientId,context){
  if(!user){navigate('/login',{state:{from:messagesPath}});return;}
  const c=new AbortController(),expected=identity.current;openings.current.add(c);
  try{const opened=await messagingApi.open(recipientId,context,c.signal);
   if(expected!==identity.current||c.signal.aborted)return;
   if(opened.context)setReferences(v=>({...v,[opened.conversation.id]:opened.context}));
   openId(opened.conversation.id);refresh();return opened.conversation.id;
  }finally{openings.current.delete(c);}
 }
 const value={user,messagesPath,revision,active,minimized,drafts,references,replies,files,openTo,openId,refresh,
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «returnFocus.current?.isConnected».
   * Điểm gọi chính gồm «requestAnimationFrame», «returnFocus.current.focus».
   * Các lời gọi cập nhật gồm «setActive».
   */
  close:()=>{setActive(null);requestAnimationFrame(()=>{if(returnFocus.current?.isConnected)returnFocus.current.focus();});},/* Xử lý «minimize» trong phạm vi nhắn tin. Các lời gọi cập nhật gồm «setMinimized». */ minimize:()=>setMinimized(v=>!v),
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «reference», «biểu thức tại chỗ».
   * Nhận «id» · định danh, «text», «reference», «reply», «uploads=[]» từ bên gọi.
   * Điểm gọi chính gồm «pendingPayloads.current.get», «text.trim», «previous.files.every», «messagePayload», «crypto.randomUUID», «pendingPayloads.current.set».
   */
  prepare:(id,text,reference,reply,uploads=[])=>{const context=reference?{kind:reference.kind,referenceId:reference.referenceId}:null,previous=pendingPayloads.current.get(id);if(previous&&previous.payload.content===text.trim()&&JSON.stringify(previous.payload.context)===JSON.stringify(context)&&(previous.payload.replyToId??null)===(reply?.id??null)&&previous.files.length===uploads.length&&previous.files.every((file,i)=>file===uploads[i]))return previous.payload;const payload=messagePayload(text,context,crypto.randomUUID(),reply?.id);pendingPayloads.current.set(id,{payload,files:uploads});return payload;},
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «pendingPayloads.current.get(id)?.payload.clientMessageId===key», «v[id]===text», «v[id]===ref».
   * Nhận «id» · định danh, «key», «text», «ref», «reply», «uploads» từ bên gọi.
   * Điểm gọi chính gồm «pendingPayloads.current.get», «pendingPayloads.current.delete».
   * Các lời gọi cập nhật gồm «setDrafts», «setReferences», «setReplies», «setFiles».
   */
  delivered:(id,key,text,ref,reply,uploads)=>{if(pendingPayloads.current.get(id)?.payload.clientMessageId===key)pendingPayloads.current.delete(id);setDrafts(v=>v[id]===text?{...v,[id]:''}:v);setReferences(v=>v[id]===ref?{...v,[id]:null}:v);setReplies(v=>v[id]===reply?{...v,[id]:null}:v);setFiles(v=>v[id]===uploads?{...v,[id]:[]}:v);},
  /*
   * Đồng bộ hoặc cập nhật «setDraft» trong phạm vi nhắn tin.
   * Nhận «id» · định danh, «text» từ bên gọi.
   * Các lời gọi cập nhật gồm «setDrafts».
   */
  setDraft:(id,text)=>setDrafts(v=>({...v,[id]:text})),
  /*
   * Đồng bộ hoặc cập nhật «setReference» trong phạm vi nhắn tin.
   * Nhận «id» · định danh, «ref» từ bên gọi.
   * Các lời gọi cập nhật gồm «setReferences».
   */
  setReference:(id,ref)=>setReferences(v=>({...v,[id]:ref})),
  /*
   * Đồng bộ hoặc cập nhật «setReply» trong phạm vi nhắn tin.
   * Nhận «id» · định danh, «reply» từ bên gọi.
   * Các lời gọi cập nhật gồm «setReplies».
   */
  setReply:(id,reply)=>setReplies(v=>({...v,[id]:reply})),/* Đồng bộ hoặc cập nhật «setFiles» trong phạm vi nhắn tin. Nhận «id» · định danh, «uploads» từ bên gọi. Các lời gọi cập nhật gồm «setFiles». H01923 được tham chiếu từ MessagingProvider, value.delivered. */ setFiles:(id,uploads)=>setFiles(v=>({...v,[id]:uploads})),
 };
 return <Context.Provider value={value}>{children}{user&&active&&!isOnMessagesPage&&<MessagingDock key={`${session}:${active}`}/>}</Context.Provider>;
}
