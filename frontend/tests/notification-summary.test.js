/*
 * Module Thông báo và realtime · Kiểm thử.
 * Bao phủ các hành vi của thông báo qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «notification-summary.js».
 * Điểm đọc đầu tiên gồm «getItem», «reply».
 * notification-summary.test.js · F00868 · docs/modules/M10.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {notificationSummary} from '../src/services/notification-summary.js';
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi thông báo. */ getItem:()=> 'notification-token'};
globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi thông báo. */ getItem:()=>null};
after(()=>Object.assign(globalThis,original));
/*
 * Xử lý «reply» trong phạm vi thông báo.
 * Nhận «data» từ bên gọi.
 */
const reply=data=>new Response(JSON.stringify({success:true,data}));

test('member bell counts general notices even when the community inbox is empty',async()=>{
 const paths=[];globalThis.fetch=async(url,options)=>{
  paths.push(url);assert.equal(options.headers.Authorization,'Bearer notification-token');
  return reply(url==='/api/notifications/counts'?{UNREAD:4}:0);
 };
 assert.deepEqual(await notificationSummary(true),{general:4,community:0,total:4});
 assert.deepEqual(paths.sort(),['/api/community/notifications/unread-count','/api/notifications/counts']);
});
test('bell sums the two independent inboxes',async()=>{
 globalThis.fetch=async url=>reply(url==='/api/notifications/counts'?{UNREAD:2}:3);
 assert.deepEqual(await notificationSummary(true),{general:2,community:3,total:5});
});
test('staff/admin never call the member-only community endpoint',async()=>{
 globalThis.fetch=async url=>{assert.equal(url,'/api/notifications/counts');return reply({UNREAD:6});};
 assert.deepEqual(await notificationSummary(false),{general:6,community:0,total:6});
});
test('unavailable counts stay an error instead of a false zero',async()=>{
 globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Không tải được thông báo'}),{status:503});
 await assert.rejects(notificationSummary(false),error=>error.status===503);
});
