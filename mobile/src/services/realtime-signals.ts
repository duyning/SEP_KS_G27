import * as Notifications from 'expo-notifications';
import {AppState,Platform} from 'react-native';

export type RealtimeSignal={type:string;resourceId?:string;version?:number;eventId?:string};
type Listener={types:readonly string[];callback:(event:RealtimeSignal)=>void};
const listeners=new Set<Listener>();
const versions=new Map<string,number>();
function publish(event:RealtimeSignal){
 for(const listener of listeners)if(event.type==='foreground'||listener.types.some(type=>type.endsWith('*')?event.type.startsWith(type.slice(0,-1)):event.type===type))listener.callback(event);
}
export function receiveRealtimeSignal(data:unknown){
 if(!data||typeof data!=='object')return;
 const item=data as Record<string,unknown>;
 if(typeof item.type!=='string'||typeof item.resource_id!=='string'||typeof item.version!=='number'||!Number.isSafeInteger(item.version))return;
 const key=`${item.type}:${item.resource_id}`;if(item.version<=(versions.get(key)||0))return;
 versions.set(key,item.version);if(versions.size>1000)versions.delete(versions.keys().next().value!);
 publish({type:item.type,resourceId:item.resource_id,version:item.version,eventId:typeof item.event_id==='string'?item.event_id:undefined});
}
export function startRealtimeSignals(){
 versions.clear();
 const push=Platform.OS==='web'?null:Notifications.addNotificationReceivedListener(notification=>receiveRealtimeSignal(notification.request.content.data));
 let previous=AppState.currentState;
 const foreground=AppState.addEventListener('change',next=>{if(next==='active'&&previous!=='active')publish({type:'foreground'});previous=next;});
 return()=>{push?.remove();foreground.remove();versions.clear();};
}
export function subscribeRealtimeSignals(types:readonly string[],callback:Listener['callback']){
 const listener={types,callback};listeners.add(listener);return()=>{listeners.delete(listener);};
}
