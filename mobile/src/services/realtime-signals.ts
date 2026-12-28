/*
 * Module Thông báo và realtime · Mobile Expo.
 * Cung cấp các thao tác cập nhật thời gian thực cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «_layout.tsx», «use-realtime-resource.ts». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeSignal», «Listener», «publish», «receiveRealtimeSignal», «startRealtimeSignals», «subscribeRealtimeSignals».
 * realtime-signals.ts · F01180 · docs/modules/M10.md.
 */
import * as Notifications from 'expo-notifications';
import {AppState,Platform} from 'react-native';

/* Khai báo cấu trúc dữ liệu dùng cho cập nhật thời gian thực. */
export type RealtimeSignal={type:string;resourceId?:string;version?:number;eventId?:string};
/* Khai báo cấu trúc dữ liệu dùng cho thông báo và realtime. */
type Listener={types:readonly string[];callback:(event:RealtimeSignal)=>void};
const listeners=new Set<Listener>();
const versions=new Map<string,number>();
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «type.endsWith('*')».
 * Nhận «event:RealtimeSignal» từ bên gọi.
 * Điểm gọi chính gồm «listener.types.some», «type.endsWith», «event.type.startsWith», «type.slice», «listener.callback».
 * Điểm gọi trong mã gồm «receiveRealtimeSignal», «startRealtimeSignals».
 * H05499 được tham chiếu từ receiveRealtimeSignal, startRealtimeSignals.
 */
function publish(event:RealtimeSignal){
 for(const listener of listeners)if(event.type==='foreground'||listener.types.some(type=>type.endsWith('*')?event.type.startsWith(type.slice(0,-1)):event.type===type))listener.callback(event);
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «!data||typeof data!=='object'», «biểu thức tại chỗ», «item.version<=(versions.get(key)||0)».
 * Nhận «data:unknown» từ bên gọi.
 * Điểm gọi chính gồm «versions.get», «versions.set», «versions.delete», «next», «versions.keys», «publish».
 * Điểm gọi trong mã gồm «startRealtimeSignals».
 * H05500 được tham chiếu từ startRealtimeSignals.
 */
export function receiveRealtimeSignal(data:unknown){
 if(!data||typeof data!=='object')return;
 const item=data as Record<string,unknown>;
 if(typeof item.type!=='string'||typeof item.resource_id!=='string'||typeof item.version!=='number'||!Number.isSafeInteger(item.version))return;
 const key=`${item.type}:${item.resource_id}`;if(item.version<=(versions.get(key)||0))return;
 versions.set(key,item.version);if(versions.size>1000)versions.delete(versions.keys().next().value!);
 publish({type:item.type,resourceId:item.resource_id,version:item.version,eventId:typeof item.event_id==='string'?item.event_id:undefined});
}
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «Platform.OS==='web'», «next==='active'&&previous!=='active'».
 * Điểm gọi chính gồm «versions.clear», «Notifications.addNotificationReceivedListener», «receiveRealtimeSignal», «AppState.addEventListener», «publish».
 * H05501 được tham chiếu từ AppBootstrapShell.
 */
export function startRealtimeSignals(){
 versions.clear();
 const push=Platform.OS==='web'?null:Notifications.addNotificationReceivedListener(notification=>receiveRealtimeSignal(notification.request.content.data));
 let previous=AppState.currentState;
 const foreground=AppState.addEventListener('change',next=>{if(next==='active'&&previous!=='active')publish({type:'foreground'});previous=next;});
 return()=>{push?.remove();foreground.remove();versions.clear();};
}
/*
 * Điểm gọi chính gồm «listeners.add».
 * Nhận «types:readonly string[]», «callback:Listener['callback']» từ bên gọi.
 * H05502 được tham chiếu từ useRealtimeResource.
 */
export function subscribeRealtimeSignals(types:readonly string[],callback:Listener['callback']){
 const listener={types,callback};listeners.add(listener);return()=>{listeners.delete(listener);};
}
