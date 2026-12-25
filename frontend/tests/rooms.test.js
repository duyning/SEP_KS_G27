/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của «rooms» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host.js», «rooms.js».
 * Điểm đọc đầu tiên gồm «valid», «getItem».
 * rooms.test.js · F00894 · docs/modules/M05.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import { emptyRoom,editRoom,roomPayload,validateRoom,validateLeaseDates } from '../src/services/rooms.js';
import {hostApi} from '../src/services/host.js';
const types=[{roomTypeId:12,price:2400000}];
/* Điểm gọi chính gồm «emptyRoom». */
const valid=()=>({...emptyRoom('12'),roomNumber:' p.101 '});
test('room creation must select an existing linked type and has no sample room number',()=>{
  assert.equal(emptyRoom().roomNumber,'');assert.ok(validateRoom(emptyRoom(),types).roomTypeId);assert.deepEqual(validateRoom(valid(),types),{});
  assert.ok(validateRoom({...valid(),roomTypeId:'999'},types).roomTypeId);
});
test('room fields and optional integer custom prices are validated',()=>{
  for(const [key,value]of [['roomNumber','<P.101>'],['roomNumber','x'.repeat(31)],['floor',' '],['status','unknown'],['customPrice','-1'],['customPrice','1.5']])assert.ok(validateRoom({...valid(),overridePrice:true,customPrice:'2400000',[key]:value},types)[key]);
  assert.ok(validateRoom(valid(),[{roomTypeId:12,price:null}]).customPrice);
  assert.deepEqual(roomPayload(valid()),{roomTypeId:12,roomNumber:'P.101',floor:'Tầng 1',status:'VACANT',customPrice:null,leaseStartDate:null,leaseEndDate:null});
  assert.equal(editRoom({roomTypeId:12,roomNumber:'P.102',floor:'Tầng 1',status:'OCCUPIED',customPrice:2500000}).overridePrice,true);
});
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi «rooms.test.js». */ getItem:()=> 'room-token'};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi «rooms.test.js». */ getItem:()=>null};after(()=>Object.assign(globalThis,original));
const room={roomId:34,propertyId:1,roomTypeId:12,roomNumber:'P.101',floor:'Tầng 1',status:'VACANT',amenities:[]};
test('occupied status requires real chronological lease dates and vacancy clears them',()=>{
 assert.deepEqual(validateLeaseDates({status:'VACANT'}),{});
 const occupied={...valid(),status:'OCCUPIED',leaseStartDate:'2026-11-14',leaseEndDate:'2027-11-14'};
 assert.deepEqual(validateRoom(occupied,types),{});
 for(const invalid of [{leaseStartDate:''},{leaseEndDate:''},{leaseStartDate:'2026-02-30'},{leaseEndDate:'2026-11-13'}])assert.ok(Object.keys(validateRoom({...occupied,...invalid},types)).length);
 assert.equal(roomPayload(occupied).leaseEndDate,'2027-11-14');
 assert.equal(roomPayload({...occupied,status:'VACANT'}).leaseStartDate,null);
 assert.equal(editRoom({...room,status:'OCCUPIED',leaseStartDate:'2026-11-14',leaseEndDate:'2027-11-14'}).leaseEndDate,'2027-11-14');
});
test('batch status updates require complete matching server results',async()=>{
 const payload={propertyId:1,roomIds:[34,35],status:'OCCUPIED',leaseStartDate:'2026-11-14',leaseEndDate:'2027-11-14'};
 const rows=payload.roomIds.map(roomId=>({...room,roomId,status:payload.status,leaseStartDate:payload.leaseStartDate,leaseEndDate:payload.leaseEndDate}));
 globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/host/rooms/status');assert.equal(options.method,'PATCH');assert.deepEqual(JSON.parse(options.body),payload);return new Response(JSON.stringify({success:true,data:rows}));};
 assert.equal((await hostApi.updateRoomStatuses(payload)).length,2);
 globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:[rows[0]]}));
 await assert.rejects(hostApi.updateRoomStatuses(payload),error=>error.status===502);
});
test('room list, save and delete use real owner endpoints',async()=>{
  globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/host/rooms?propertyId=1&roomTypeId=12&compact=true');assert.equal(options.headers.Authorization,'Bearer room-token');return new Response(JSON.stringify({success:true,data:{properties:[],roomTypes:[],pendingRegistrationCount:0,rooms:[room]}}));};
  assert.equal((await hostApi.rooms(undefined,1,12)).rooms[0].roomId,34);
  globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/host/rooms');assert.equal(options.method,'POST');assert.deepEqual(JSON.parse(options.body),roomPayload(valid()));return new Response(JSON.stringify({success:true,data:room}));};
  assert.equal((await hostApi.saveRoom(null,roomPayload(valid()))).roomId,34);
  globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/host/rooms/34');assert.equal(options.method,'PUT');return new Response(JSON.stringify({success:true,data:room}));};await hostApi.saveRoom(34,roomPayload(valid()));
  globalThis.fetch=async(url,options)=>{assert.equal(options.method,'DELETE');return new Response(JSON.stringify({success:true,data:null}));};await hostApi.deleteRoom(34);
});
test('invalid filters and server failures never become empty room data',async()=>{
  await assert.rejects(hostApi.rooms(undefined,'bad'),error=>error.status===400);
  globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:{}}));await assert.rejects(hostApi.rooms(),error=>error.status===502);
  globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Duplicate room'}),{status:409});await assert.rejects(hostApi.saveRoom(null,roomPayload(valid())),error=>error.status===409);
});

test('room list accepts a mixed inventory with a paid deposit without rewriting its status',async()=>{
 const rooms=[room,{...room,roomId:35,status:'DEPOSITED',depositPaid:true},{...room,roomId:36,status:'OCCUPIED'}];
 const data={properties:[],roomTypes:[],pendingRegistrationCount:0,rooms};
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'/api/host/rooms?propertyId=1&compact=true');
  assert.equal(options.headers.Authorization,'Bearer room-token');
  return new Response(JSON.stringify({success:true,data}),{status:200});
 };
 assert.deepEqual(await hostApi.rooms(undefined,1),data);
});

test('room list still rejects unknown states and malformed deposited rooms',async()=>{
 for(const invalid of [{...room,status:'UNKNOWN'},{...room,status:'DEPOSITED',roomId:'34'},{...room,status:'DEPOSITED',amenities:null}]){
  globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:{properties:[],roomTypes:[],pendingRegistrationCount:0,rooms:[room,invalid]}}));
  await assert.rejects(hostApi.rooms(),error=>error.status===502);
 }
});

test('editing and changing visibility preserve a deposited room in confirmed API responses',async()=>{
 const deposited={...room,status:'DEPOSITED',depositPaid:true,publicVisible:false};
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'/api/host/rooms/34');assert.equal(options.method,'PUT');
  assert.equal(JSON.parse(options.body).status,'DEPOSITED');
  return new Response(JSON.stringify({success:true,data:deposited}));
 };
 assert.equal((await hostApi.saveRoom(34,roomPayload(editRoom(deposited)))).status,'DEPOSITED');
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'/api/host/rooms/publication');assert.equal(options.method,'PATCH');
  return new Response(JSON.stringify({success:true,data:[deposited]}));
 };
 assert.equal((await hostApi.updateRoomVisibility({propertyId:1,roomIds:[34],publicVisible:false}))[0].status,'DEPOSITED');
});

test('checkout can return a paid next-tenant reservation instead of reopening the room',async()=>{
 const payload={propertyId:1,roomIds:[34],status:'VACANT'};
 const deposited={...room,status:'DEPOSITED',depositPaid:true};
 globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:[deposited]}));
 assert.deepEqual(await hostApi.updateRoomStatuses(payload),[deposited]);
 globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:[{...deposited,depositPaid:false}]}));
 await assert.rejects(hostApi.updateRoomStatuses(payload),error=>error.status===502);
});

test('a future contract keeps its paid reservation until the scheduled move-in',async()=>{
 const payload={propertyId:1,roomIds:[34],status:'OCCUPIED',contracts:[{roomId:34,startDate:'2027-01-01',endDate:'2028-01-01'}]};
 const scheduled={...room,status:'DEPOSITED',depositPaid:true,scheduledStartDate:'2027-01-01'};
 globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:[scheduled]}));
 assert.deepEqual(await hostApi.updateRoomStatuses(payload),[scheduled]);
 for(const invalid of [{...scheduled,scheduledStartDate:null},{...scheduled,depositPaid:false}]){
  globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:[invalid]}));
  await assert.rejects(hostApi.updateRoomStatuses(payload),error=>error.status===502);
 }
});
