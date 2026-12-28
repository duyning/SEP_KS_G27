/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của «realtime» qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «fixture», «require», «addNotificationReceivedListener», «remove», «addEventListener», «push», «state».
 * realtime.test.ts · F01226 · docs/modules/M10.md.
 */
/// <reference types="node" />
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {runInNewContext} from 'node:vm';
const ts=createRequire(import.meta.url)('typescript');
/* Điểm gọi chính gồm «ts.transpileModule», «readFileSync», «runInNewContext». */
function fixture(){
 let receive:((notice:unknown)=>void)|undefined,foreground:((next:string)=>void)|undefined;let removed=0;
 const module={exports:{}};
 const code=ts.transpileModule(readFileSync(new URL('../src/services/realtime-signals.ts',import.meta.url),'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 runInNewContext(code,{module,exports:module.exports,/* Các điều kiện ảnh hưởng đến kết quả gồm «name==='expo-notifications'». Nhận «name:string» từ bên gọi. */ require:(name:string)=>name==='expo-notifications'?{/* Tạo hoặc ghi nhận «addNotificationReceivedListener» trong phạm vi thông báo. Nhận «callback:typeof receive» từ bên gọi. */ addNotificationReceivedListener:(callback:typeof receive)=>{receive=callback;return {/* Gỡ hoặc kết thúc «remove» trong phạm vi «realtime.test.ts». */ remove:()=>{removed++;}};}}:{Platform:{OS:'android'},AppState:{currentState:'active',/* Tạo hoặc ghi nhận «addEventListener» trong phạm vi «realtime.test.ts». Nhận «_name:string», «callback:typeof foreground» từ bên gọi. */ addEventListener:(_name:string,callback:typeof foreground)=>{foreground=callback;return{/* Gỡ hoặc kết thúc «remove» trong phạm vi «realtime.test.ts». */ remove:()=>{removed++;}};}}}});
 return {api:module.exports as typeof import('../src/services/realtime-signals'),/* Điểm gọi chính gồm «receive». Nhận «data:unknown» từ bên gọi. */ push:(data:unknown)=>receive?.({request:{content:{data}}}),/* Điểm gọi chính gồm «foreground». Nhận «next:string» từ bên gọi. */ state:(next:string)=>foreground?.(next),/* Gỡ hoặc kết thúc «removed» trong phạm vi «realtime.test.ts». */ removed:()=>removed};
}
test('Expo signals filter types and stale versions, keep only metadata and clean up listeners',()=>{
 const f=fixture(),events:import('../src/services/realtime-signals').RealtimeSignal[]=[];
 const unsubscribe=f.api.subscribeRealtimeSignals(['booking.*'],event=>events.push(event));const stop=f.api.startRealtimeSignals();
 const data={type:'booking.updated',resource_id:'7',version:2,event_id:'event-7',tenantPhone:'must-not-be-published'};
 f.push(data);f.push(data);f.push({...data,version:1});f.push({...data,type:'invoice.updated'});f.push({type:'booking.updated',resource_id:'7',version:'3'});
 assert.equal(events.length,1);assert.deepEqual(Object.keys(events[0]).sort(),['eventId','resourceId','type','version']);
 unsubscribe();f.push({...data,version:3});assert.equal(events.length,1);stop();assert.equal(f.removed(),2);
});
test('foreground signals once per transition and idle time schedules no data work',t=>{
 t.mock.timers.enable({apis:['setTimeout','setInterval']});
 const f=fixture(),events:string[]=[];const unsubscribe=f.api.subscribeRealtimeSignals([],event=>events.push(event.type));const stop=f.api.startRealtimeSignals();
 t.mock.timers.tick(300000);assert.equal(events.length,0);f.state('background');f.state('active');f.state('active');assert.deepEqual(events,['foreground']);unsubscribe();stop();
});
