/*
 * Module Thông báo và realtime · Web React.
 * Cung cấp các thao tác cập nhật thời gian thực cho component, hook hoặc màn hình gọi đến.
 * Được tham chiếu từ «realtime.js», «realtime-client.test.js». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «RealtimeClient», «constructor», «start», «stop», «subscribe», «watchHouse», «watchDeposit».
 */
/* Tổ chức phương thức và trạng thái cho cập nhật thời gian thực. realtime-client.js · F00596 · docs/modules/M10.md. */
/** One EventSource per application. Reconnection belongs to EventSource, not a REST polling loop. */
export class RealtimeClient {
 /*
  * Xử lý «constructor» trong phạm vi cập nhật thời gian thực.
  * Nhận «giá trị theo khai báo» từ bên gọi.
  */
 constructor({fetch,EventSource,getToken=()=>null,onUnauthorized=()=>{},onEvent=()=>{},onControl=()=>{},storage=null,online=()=>true}){
  Object.assign(this,{fetch,EventSource,getToken,onUnauthorized,onEvent,onControl,storage,online});
  this.listeners=new Set();this.houses=new Map();this.deposits=new Map();this.seen=new Set();this.generation=0;this.active=false;this.cursor='';this.identity='guest';this.reauthAttempts=0;
 }
 /*
  * Điểm gọi chính gồm «this.stop», «String», «this.storage.getItem», «this.scheduleSession».
  * Nhận «identity='guest'» từ bên gọi.
  * Xử lý lỗi qua «catch».
  */
 start(identity='guest'){
  this.stop();this.active=true;this.identity=String(identity??'guest');
  try{this.cursor=this.storage?.getItem(`nesthub-live-cursor:${this.identity}`)||'';}catch{this.cursor='';}
  this.scheduleSession();return()=>this.stop();
 }
 /* Điểm gọi chính gồm «this.source.close», «this.controller.abort». */
 stop(){this.active=false;this.generation++;this.source?.close();this.source=null;this.controller?.abort();this.controller=null;}
 /*
  * Điểm gọi chính gồm «this.listeners.add».
  * Nhận «{types=[],scopes=null,foreground=true}={}», «listener» từ bên gọi.
  */
 subscribe({types=[],scopes=null,foreground=true}={},listener){
  const registration={types,scopes,foreground,listener,versions:new Map(),seen:new Set()};this.listeners.add(registration);
  return()=>this.listeners.delete(registration);
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!Number.isSafeInteger(key)||key<1».
  * Nhận «id» · định danh từ bên gọi.
  * Điểm gọi chính gồm «Number», «this.houses.set», «this.houses.get», «this.scheduleSession».
  */
 watchHouse(id){const key=Number(id);if(!Number.isSafeInteger(key)||key<1)return()=>{};this.houses.set(key,(this.houses.get(key)||0)+1);this.scheduleSession();return()=>{const count=(this.houses.get(key)||1)-1;count?this.houses.set(key,count):this.houses.delete(key);this.scheduleSession();};}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!code||!token».
  * Nhận «code» · mã, «token» từ bên gọi.
  * Điểm gọi chính gồm «this.deposits.get», «this.deposits.set», «this.scheduleSession».
  */
 watchDeposit(code,token){if(!code||!token)return()=>{};const current=this.deposits.get(code);this.deposits.set(code,{code,token,count:(current?.count||0)+1});this.scheduleSession();return()=>{const entry=this.deposits.get(code);if(!entry)return;if(--entry.count<=0)this.deposits.delete(code);this.scheduleSession();};}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!this.active||this.sessionQueued», «this.active».
  * Điểm gọi chính gồm «queueMicrotask», «this.open».
  */
 scheduleSession(){if(!this.active||this.sessionQueued)return;this.sessionQueued=true;queueMicrotask(()=>{this.sessionQueued=false;if(this.active)void this.open();});}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!this.active||!this.online()», «token», «!this.active||generation!==this.generation».
  * Gọi POST /api/live/session → RealtimeController.session hoặc GET /api/live/stream → RealtimeController.stream.
  * Điểm gọi chính gồm «this.online», «this.controller.abort», «this.getToken», «this.fetch», «this.houses.keys», «map».
  * Xử lý lỗi qua «Error», «catch», «error».
  * H03047 · A00286.
  */
 async open(){
  if(!this.active||!this.online())return;
  const generation=++this.generation;this.controller?.abort();
  const controller=new AbortController();this.controller=controller;const token=this.getToken();
  try{
   const response=await this.fetch('/api/live/session',{method:'POST',credentials:'same-origin',signal:controller.signal,headers:{'Content-Type':'application/json',...(token?{Authorization:`Bearer ${token}`}:{})},body:JSON.stringify({houses:[...this.houses.keys()],deposits:[...this.deposits.values()].map(({code,token})=>({code,token}))})});
   if(!this.active||generation!==this.generation)return;
   if([401,403].includes(response.status)&&token){this.stop();this.onUnauthorized();return;}
   const body=await response.json();if(!response.ok||!body?.success)throw new Error(body?.message||'Kênh cập nhật chưa sẵn sàng.');
   if(!body.data.enabled){this.source?.close();this.source=null;this.onControl({type:'disabled'});return;}
   this.source?.close();const source=new this.EventSource('/api/live/stream'+(this.cursor?`?cursor=${encodeURIComponent(this.cursor)}`:''),{withCredentials:true});this.source=source;
   /*
    * Xử lý «current» trong phạm vi cập nhật thời gian thực.
    * Điểm gọi trong mã gồm «open».
    * H03048 được tham chiếu từ open.
    */
   const current=()=>this.active&&this.source===source;
   source.addEventListener('domain',frame=>{if(!current())return;this.remember(frame.lastEventId);let event;try{event=JSON.parse(frame.data);}catch{return;}this.receive(event);});
   source.addEventListener('control',frame=>{if(!current())return;this.remember(frame.lastEventId);let event;try{event=JSON.parse(frame.data);}catch{return;}
    if(event.type==='reauth'){source.close();this.source=null;if(this.reauthAttempts++<1)this.scheduleSession();else this.onControl({type:'connection.error',message:'Không thể mở phiên realtime. Hãy kiểm tra quyền dùng cookie và làm mới trang.'});return;}
    if(['ready','replay.complete'].includes(event.type))this.reauthAttempts=0;
    if(event.type==='disabled'){source.close();this.source=null;}
    this.onControl(event);
    if(event.type==='reload.required'){this.seen.clear();for(const entry of this.listeners){entry.versions.clear();entry.seen.clear();}}
    if(['ready','reload.required'].includes(event.type))this.notify(event.type);
   });
   // Native EventSource uses retry + Last-Event-ID on connection errors. No data API is called here.
   source.onerror=()=>this.onControl({type:'connection.error'});
  }catch(error){if(this.active&&generation===this.generation&&!controller.signal.aborted)this.onControl({type:'connection.error',message:error.message});}
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!cursor».
  * Nhận «cursor» từ bên gọi.
  * Điểm gọi chính gồm «this.storage.setItem».
  * Xử lý lỗi qua «catch».
  */
 remember(cursor){if(!cursor)return;this.cursor=cursor;try{this.storage?.setItem(`nesthub-live-cursor:${this.identity}`,cursor);}catch{/* Replay still works in this tab. */}}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «biểu thức tại chỗ», «!this.seen.has(event.event_id)», «this.seen.size>1000».
  * Nhận «event» · sự kiện từ bên gọi.
  * Điểm gọi chính gồm «this.seen.has», «this.seen.add», «this.seen.delete», «next», «this.seen.values», «this.onEvent».
  * Xử lý lỗi qua «error».
  */
 receive(event){
  if(!event||typeof event.event_id!=='string'||typeof event.type!=='string'||typeof event.scope!=='string'||!Number.isSafeInteger(event.version)||event.version<1)return;
  if(!this.seen.has(event.event_id)){this.seen.add(event.event_id);if(this.seen.size>1000)this.seen.delete(this.seen.values().next().value);this.onEvent(event);}
  for(const entry of this.listeners){
   if(entry.types.length&&!entry.types.some(type=>type.endsWith('*')?event.type.startsWith(type.slice(0,-1)):type===event.type))continue;
   if(entry.scopes&&!entry.scopes.includes(event.scope))continue;
   const key=`${event.scope}:${event.type}:${event.resource_id}`;
   if(event.version<=(entry.versions.get(key)||0)||entry.seen.has(event.event_id))continue;
   entry.versions.set(key,event.version);entry.seen.add(event.event_id);
   if(entry.seen.size>1000)entry.seen.delete(entry.seen.values().next().value);
   if(entry.versions.size>2000)entry.versions.delete(entry.versions.keys().next().value);
   try{Promise.resolve(entry.listener(event)).catch(error=>this.onControl({type:'apply.error',message:error.message}));}catch(error){this.onControl({type:'apply.error',message:error.message});}
  }
 }
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «entry.foreground».
  * Nhận «type» · loại từ bên gọi.
  * Điểm gọi chính gồm «catch», «Promise.resolve», «entry.listener», «this.onControl».
  * Xử lý lỗi qua «error».
  */
 notify(type){for(const entry of this.listeners)if(entry.foreground)try{Promise.resolve(entry.listener({type})).catch(error=>this.onControl({type:'apply.error',message:error.message}));}catch(error){this.onControl({type:'apply.error',message:error.message});}}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «!this.active», «!this.source||this.source.readyState===2».
  * Điểm gọi chính gồm «this.notify», «this.scheduleSession».
  */
 foreground(){if(!this.active)return;this.notify('foreground');if(!this.source||this.source.readyState===2){this.reauthAttempts=0;this.scheduleSession();}}
 /*
  * Các điều kiện ảnh hưởng đến kết quả gồm «this.active&&(!this.source||this.source.readyState===2)».
  * Điểm gọi chính gồm «this.scheduleSession».
  */
 reconnect(){if(this.active&&(!this.source||this.source.readyState===2))this.scheduleSession();}
}
