import {getToken,clearToken} from './auth.js';
import {RealtimeClient} from './realtime-client.js';
import {invalidatePublicCatalog} from './public-catalog-version.js';

const legacyType=event=>event.type.startsWith('message.')?'messages':event.type.startsWith('notification.')?'notifications':event.type==='community.post.updated'?'posts':event.type==='community.comment.updated'?'comments':event.type==='community.report.updated'?'reports':null;
const dispatch=(name,detail)=>window.dispatchEvent(new CustomEvent(name,{detail}));
export const realtime=new RealtimeClient({
 fetch:(...args)=>fetch(...args),EventSource:globalThis.EventSource,getToken,
 online:()=>navigator.onLine,
 storage:typeof sessionStorage==='undefined'?null:sessionStorage,
 onUnauthorized:()=>{clearToken();window.dispatchEvent(new Event('hlrcs:session-expired'));},
 onEvent:event=>{if(event.type.startsWith('room.')||event.type.startsWith('property.'))invalidatePublicCatalog();const type=legacyType(event);if(type)dispatch('hlrcs:community-live',{...event,type,...(event.type.startsWith('community.')&&/^\d+$/.test(event.resource_id)?{postId:Number(event.resource_id)}:{}),...(event.type.startsWith('message.')?{conversationId:Number(event.resource_id)}:{})});},
 onControl:event=>{if(event.type==='reload.required'){invalidatePublicCatalog();dispatch('hlrcs:community-live',{type:'resync'});}},
});
export function startRealtime(identity){
 const stop=realtime.start(identity);const visible=()=>{if(!document.hidden)realtime.foreground();};
 const online=()=>realtime.reconnect();
 document.addEventListener('visibilitychange',visible);window.addEventListener('online',online);
 return()=>{stop();document.removeEventListener('visibilitychange',visible);window.removeEventListener('online',online);};
}
// Màn hình lịch xem đăng ký qua cùng kết nối thời gian thực với các màn hình khác.
export const subscribeRealtime=(options,listener)=>realtime.subscribe(options,listener);
