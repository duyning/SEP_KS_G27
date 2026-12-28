/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của «notices» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «notices.js».
 * Điểm đọc đầu tiên gồm «getItem», «dispatchEvent».
 * notices.test.js · F00867 · docs/modules/M10.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {noticesApi,noticeDisplayText} from '../src/services/notices.js';
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
test('notice copy hides internal room and booking numbers while preserving real room names and invoice references',()=>{
 assert.equal(noticeDisplayText('Đặt cọc phòng #3'),'Đặt cọc phòng');
 assert.equal(noticeDisplayText('Lịch xem phòng #12 đã xác nhận'),'Lịch xem phòng đã xác nhận');
 assert.equal(noticeDisplayText('Lịch hẹn #4 tại Trọ An Khang'),'Lịch hẹn tại Trọ An Khang');
 assert.equal(noticeDisplayText('Hóa đơn #3 · Phòng 301 · 1.850.000 đ'),'Hóa đơn #3 · Phòng 301 · 1.850.000 đ');
});
globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi «notices.test.js». */ getItem:()=> 'notice-token'};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi «notices.test.js». */ getItem:()=>null};after(()=>Object.assign(globalThis,original));
test('notification cursor, category and subtype use authenticated API',async()=>{
 globalThis.fetch=async(url,options)=>{const parsed=new URL(url,'http://localhost');assert.equal(parsed.pathname,'/api/notifications');assert.equal(parsed.searchParams.get('kind'),'REPLY');assert.equal(parsed.searchParams.get('before'),'2026-11-20T10:00|n2');assert.equal(options.headers.Authorization,'Bearer notice-token');return new Response(JSON.stringify({success:true,data:{items:[],unreadCount:3}}));};
 assert.equal((await noticesApi.feed({category:'COMMUNITY',kind:'REPLY',before:'2026-11-20T10:00|n2'})).unreadCount,3);
});
test('read and read-all are persisted by PUT, not local-only flags',async()=>{
 const calls=[];globalThis.fetch=async(url,options)=>{calls.push([url,options.method]);return new Response(JSON.stringify({success:true,data:null}));};
 await noticesApi.read('v12');await noticesApi.readAll();assert.deepEqual(calls,[['/api/notifications/v12/read','PUT'],['/api/notifications/read-all','PUT']]);
});
test('unauthorized viewing detail is surfaced instead of a fake dialog',async()=>{
 globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Không tìm thấy thông báo'}),{status:404});
 await assert.rejects(noticesApi.viewing('v999'),error=>error.status===404);
});
test('successful read actions notify the badge and failed writes do not',async()=>{
 const previous=globalThis.window,calls=[];
 globalThis.window={/* Điểm gọi chính gồm «calls.push». Nhận «event» · sự kiện từ bên gọi. */ dispatchEvent:event=>calls.push(event.type)};
 try{
  globalThis.fetch=async()=>new Response(JSON.stringify({success:true,data:null}));
  await noticesApi.read('v12');await noticesApi.readAll();
  assert.deepEqual(calls,['hlrcs:notifications','hlrcs:notifications']);
  globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Không có quyền'}),{status:403});
  await assert.rejects(noticesApi.read('v13'),error=>error.status===403);
  assert.equal(calls.length,2);
 }finally{if(previous===undefined)delete globalThis.window;else globalThis.window=previous;}
});
