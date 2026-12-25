/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «conditional-read» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «auth.js».
 * Điểm đọc đầu tiên gồm «storage», «getItem», «setItem», «removeItem».
 * conditional-read.test.js · F00838 · docs/modules/M04.md.
 */
import {test,after} from 'node:test';
import assert from 'node:assert/strict';
import {request,saveToken} from '../src/services/auth.js';
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
/* Xử lý «storage» trong phạm vi «conditional-read.test.js». */
const storage=()=>{const values=new Map();return{/* Điểm gọi chính gồm «values.get». Nhận «key» từ bên gọi. */ getItem:key=>values.get(key)||null,/* Điểm gọi chính gồm «values.set». Nhận «key», «value» từ bên gọi. */ setItem:(key,value)=>values.set(key,value),/* Điểm gọi chính gồm «values.delete». Nhận «key» từ bên gọi. */ removeItem:key=>values.delete(key)};};
globalThis.sessionStorage=storage();globalThis.localStorage=storage();
after(()=>Object.assign(globalThis,original));
test('304 reuses a separate snapshot and a token change discards private validators',async()=>{
 saveToken('first-user',false);let calls=0;
 globalThis.fetch=async(_url,options)=>{
  if(++calls===1){assert.equal(options.headers['If-None-Match'],undefined);return new Response(JSON.stringify({success:true,data:{items:[{id:1}]}}),{headers:{ETag:'"v1"'}});}
  if(calls===2){assert.equal(options.headers['If-None-Match'],'"v1"');return new Response(null,{status:304});}
  assert.equal(options.headers['If-None-Match'],undefined);return new Response(JSON.stringify({success:true,data:{items:[{id:2}]}}),{headers:{ETag:'"v2"'}});
 };
 const first=await request('/conditional-fixture',{basePath:'/api/host'});first.items[0].id=999;
 assert.equal((await request('/conditional-fixture',{basePath:'/api/host'})).items[0].id,1);
 saveToken('second-user',false);assert.equal((await request('/conditional-fixture',{basePath:'/api/host'})).items[0].id,2);
 assert.equal(calls,3);
});
