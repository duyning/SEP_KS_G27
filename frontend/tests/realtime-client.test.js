/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của cập nhật thời gian thực qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «realtime-client.js».
 * Điểm đọc đầu tiên gồm «Source», «constructor», «addEventListener», «emit», «close», «settle», «fixture».
 * realtime-client.test.js · F00882 · docs/modules/M10.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {RealtimeClient} from '../src/services/realtime-client.js';

/* Tổ chức phương thức và trạng thái cho thông báo và realtime. */
class Source{
 static instances=[];
 /*
  * Điểm gọi chính gồm «Source.instances.push».
  * Nhận «url» · địa chỉ từ bên gọi.
  */
 constructor(url){this.url=url;this.readyState=1;this.handlers=new Map();Source.instances.push(this);}
 /*
  * Điểm gọi chính gồm «this.handlers.set».
  * Nhận «name» · tên, «listener» từ bên gọi.
  */
 addEventListener(name,listener){this.handlers.set(name,listener);}
 /*
  * Điểm gọi chính gồm «this.handlers.get».
  * Nhận «name» · tên, «data», «id=''» từ bên gọi.
  */
 emit(name,data,id=''){this.handlers.get(name)?.({data:JSON.stringify(data),lastEventId:id});}
 /* Gỡ hoặc kết thúc «close» trong phạm vi cập nhật thời gian thực. */
 close(){this.readyState=2;}
}
/* Đồng bộ hoặc cập nhật «settle» trong phạm vi cập nhật thời gian thực. */
const settle=()=>new Promise(resolve=>setImmediate(resolve));
/* Xử lý «fixture» trong phạm vi cập nhật thời gian thực. */
function fixture(){
 Source.instances=[];const calls=[],controls=[];
 const client=new RealtimeClient({/* Điểm gọi chính gồm «calls.push». Nhận «url» · địa chỉ, «options» từ bên gọi. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ fetch:async(url,options)=>{calls.push({url,options});return {ok:true,status:200,/* Xử lý «json» trong phạm vi cập nhật thời gian thực. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ json:async()=>({success:true,data:{enabled:true}})};},EventSource:Source,/* Đọc hoặc tra cứu «getToken» trong phạm vi token. */ getToken:()=> 'long-jwt-must-not-be-in-url',/* Điểm gọi chính gồm «controls.push». Nhận «event» · sự kiện từ bên gọi. */ onControl:event=>controls.push(event)});
 return {client,calls,controls};
}
/*
 * Điểm gọi chính gồm «String».
 * Nhận «id» · định danh, «version=1», «scope='user:1'» từ bên gọi.
 */
const event=(id,version=1,scope='user:1')=>({event_id:`uuid-${id}-${version}`,type:'booking.updated',resource_id:String(id),version,scope,occurred_at:'2026-12-10T00:00:00Z'});

test('one connection for multiple subscribers; five idle minutes schedule no API reads',async t=>{
 t.mock.timers.enable({apis:['setTimeout','setInterval']});
 const f=fixture();for(let i=0;i<20;i++)f.client.subscribe({types:['booking.*']},()=>{});
 const stop=f.client.start(1);await settle();assert.equal(Source.instances.length,1);assert.equal(f.calls.length,1);
 t.mock.timers.tick(300_000);await settle();assert.equal(f.calls.length,1);
 Source.instances[0].onerror();await settle();assert.equal(f.calls.length,1,'EventSource handles reconnect without REST fallback');
 assert.doesNotMatch(Source.instances[0].url,/jwt|Bearer|receipt/i);stop();
});
test('scope, version and duplicate event filtering',async()=>{
 const f=fixture(),received=[];f.client.subscribe({types:['booking.*'],scopes:['user:1']},item=>received.push(item));
 f.client.receive(event(10,2));f.client.receive(event(10,1));f.client.receive(event(10,2));f.client.receive(event(11,3,'user:2'));
 assert.equal(received.length,1);assert.equal(received[0].version,2);
});
test('multi-scope duplicate does not suppress the subscriber eligible for the second scope',()=>{
 const f=fixture(),received=[];f.client.subscribe({types:['booking.*'],scopes:['house:7']},item=>received.push(item));
 const shared=event(1,1,'public');f.client.receive(shared);f.client.receive({...shared,scope:'house:7',version:5});
 assert.equal(received.length,1);assert.equal(received[0].scope,'house:7');
});
test('scope registration coalesces session updates and keeps credentials out of stream URL',async()=>{
 const f=fixture();const stop=f.client.start(1);f.client.watchHouse(7);f.client.watchDeposit('COC1','private-receipt-token');await settle();
 assert.equal(f.calls.length,1);assert.equal(Source.instances.length,1);
 assert.equal(JSON.parse(f.calls[0].options.body).deposits[0].token,'private-receipt-token');assert.doesNotMatch(Source.instances[0].url,/COC1|private-receipt-token|long-jwt/);stop();
});
test('reconnect uses a cursor and replay does not trigger a snapshot reload',async()=>{
 const f=fixture(),received=[];const stop=f.client.start(1);await settle();f.client.subscribe({types:['booking.*']},item=>received.push(item));
 Source.instances[0].emit('domain',event(1,1),'cursor-one');Source.instances[0].emit('control',{type:'replay.complete'},'cursor-two');
 assert.equal(received.length,1);Source.instances[0].close();f.client.reconnect();await settle();assert.match(Source.instances[1].url,/cursor=cursor-two/);assert.equal(received.length,1);stop();
});
test('foreground is one conditional refresh; expired replay clears old versions',async()=>{
 const f=fixture(),received=[];const stop=f.client.start(1);await settle();f.client.subscribe({types:['booking.*']},item=>received.push(item));
 Source.instances[0].emit('domain',event(1,99),'c99');Source.instances[0].emit('control',{type:'reload.required'},'c0');Source.instances[0].emit('domain',event(1,1),'c1');
 assert.deepEqual(received.map(e=>e.type),['booking.updated','reload.required','booking.updated']);
 f.client.foreground();assert.equal(received.at(-1).type,'foreground');assert.equal(f.calls.length,1);stop();
});
test('one failed subscriber cannot stop delivery to another',()=>{
 const f=fixture(),received=[];f.client.subscribe({},()=>{throw new Error('consumer failure');});f.client.subscribe({},item=>received.push(item));f.client.receive(event(1));
 assert.equal(received.length,1);assert.equal(f.controls[0].type,'apply.error');
});
test('blocked session cookies cannot create a session request loop',async()=>{
 const f=fixture(),stop=f.client.start(1);await settle();
 Source.instances[0].emit('control',{type:'reauth'});await settle();
 assert.equal(f.calls.length,2);Source.instances[1].emit('control',{type:'reauth'});await settle();
 assert.equal(f.calls.length,2);assert.equal(f.controls.at(-1).type,'connection.error');stop();
});
