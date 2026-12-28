/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp các thao tác cập nhật thời gian thực cho component, hook hoặc màn hình gọi đến.
 * Phụ thuộc nội bộ gồm «auth.js», «public-catalog-version.js», «realtime-client.js».
 * Được tham chiếu từ «RoomDepositTools.jsx», «HostPlanCheckout.jsx», «useRealtime.js», «useServiceLive.js», «RoomDepositPage.jsx», «StaffPropertyVerificationDetailPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «legacyType», «dispatch», «fetch», «online», «onUnauthorized», «onEvent», «onControl».
 * realtime.js · F00597 · docs/modules/M10.md.
 */
import {getToken,clearToken} from './auth.js';
import {RealtimeClient} from './realtime-client.js';
import {invalidatePublicCatalog} from './public-catalog-version.js';

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «event.type.startsWith('message.')», «event.type.startsWith('notification.')», «event.type==='community.post.updated'».
 * Nhận «event» · sự kiện từ bên gọi.
 * Điểm gọi chính gồm «event.type.startsWith».
 * Điểm gọi trong mã gồm «onEvent».
 * H03054 được tham chiếu từ onEvent.
 */
const legacyType=event=>event.type.startsWith('message.')?'messages':event.type.startsWith('notification.')?'notifications':event.type==='community.post.updated'?'posts':event.type==='community.comment.updated'?'comments':event.type==='community.report.updated'?'reports':null;
/*
 * Điểm gọi chính gồm «window.dispatchEvent».
 * Nhận «name» · tên, «detail» từ bên gọi.
 * H03055 được tham chiếu từ onEvent, onControl.
 */
const dispatch=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
export const realtime=new RealtimeClient({
 /*
  * Điểm gọi chính gồm «fetch».
  * Nhận «...args» từ bên gọi.
  */
 fetch:(...args)=>fetch(...args),EventSource:globalThis.EventSource,getToken,
 /* Xử lý thao tác «online» trong phạm vi cập nhật thời gian thực. */
 online:()=>navigator.onLine,
 storage:typeof sessionStorage==='undefined'?null:sessionStorage,
 /* Điểm gọi chính gồm «clearToken», «window.dispatchEvent». */
 onUnauthorized:()=>{clearToken();window.dispatchEvent(new Event('hlrcs:session-expired'));},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «event.type.startsWith('room.')||event.type.startsWith('property.')», «type», «event.type.startsWith('community.')&&/^\d+$/.test(event.resource_id)».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «event.type.startsWith», «legacyType», «test», «Number».
  * Các lời gọi cập nhật gồm «invalidatePublicCatalog», «dispatch».
  */
 onEvent:event=>{if(event.type.startsWith('room.')||event.type.startsWith('property.'))invalidatePublicCatalog();const type=legacyType(event);if(type)dispatch('hlrcs:community-live',{...event,type,...(event.type.startsWith('community.')&&/^\d+$/.test(event.resource_id)?{postId:Number(event.resource_id)}:{}),...(event.type.startsWith('message.')?{conversationId:Number(event.resource_id)}:{})});},
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «event.type==='reload.required'».
  * Nhận «event» · sự kiện từ bên gọi.
  * Các lời gọi cập nhật gồm «invalidatePublicCatalog», «dispatch».
  */
 onControl:event=>{if(event.type==='reload.required'){invalidatePublicCatalog();dispatch('hlrcs:community-live',{type:'resync'});}},
});
/*
 * Điểm gọi chính gồm «realtime.start», «document.addEventListener», «window.addEventListener».
 * Nhận «identity» từ bên gọi.
 * H03061 được tham chiếu từ startCommunityRealtime.
 */
export function startRealtime(identity){
 const stop=realtime.start(identity);/* Các điều kiện ảnh hưởng đến kết quả gồm «!document.hidden». Điểm gọi chính gồm «realtime.foreground». */ const visible=()=>{if(!document.hidden)realtime.foreground();};
 /* Điểm gọi chính gồm «realtime.reconnect». */
 const online=()=>realtime.reconnect();
 document.addEventListener('visibilitychange',visible);window.addEventListener('online',online);
 return()=>{stop();document.removeEventListener('visibilitychange',visible);window.removeEventListener('online',online);};
}
/*
 * Điểm gọi chính gồm «realtime.subscribe».
 * Nhận «options», «listener» từ bên gọi.
 * H03064 được tham chiếu từ RoomDepositTools, useHostPlanCheckout.
 */
export const subscribeRealtime=(options,listener)=>realtime.subscribe(options,listener);
