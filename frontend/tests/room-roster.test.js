import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {rosterApi,rosterImportProblem} from '../src/services/room-roster.js';
const original={fetch:globalThis.fetch,sessionStorage:globalThis.sessionStorage,localStorage:globalThis.localStorage};
globalThis.sessionStorage={getItem:()=> 'owner-token'};globalThis.localStorage={getItem:()=>null};after(()=>Object.assign(globalThis,original));
test('import reports the missing review step instead of silently preventing confirmation',()=>{
  const preview={rooms:[{roomId:1}],issues:[]};const options={terms:'Điều khoản đã thống nhất',paymentDay:5,existingContractsSigned:false};
  assert.equal(rosterImportProblem(preview,options).field,'existingContractsSigned');
  assert.equal(rosterImportProblem(preview,{...options,existingContractsSigned:true}),null);
  assert.equal(rosterImportProblem(preview,{...options,terms:'',existingContractsSigned:true}),null);
  assert.equal(rosterImportProblem(preview,{...options,existingContractsSigned:true,paymentDay:1.5}).field,'paymentDay');
  assert.ok(rosterImportProblem(null,options).message);
  assert.ok(rosterImportProblem({rooms:[],issues:[]},options).message);
});
test('import submits the workbook and terms and exposes committed room and contract results',async()=>{
  const outcome={created:1,skipped:0,contractIds:[22],createdRooms:[{roomId:1,roomNumber:'101',status:'OCCUPIED',contractId:22,contractStatus:'ACTIVE'}]};
  const options={terms:'Điều khoản đã thống nhất',paymentDay:5,existingContractsSigned:true};let submitted;
  globalThis.fetch=async(url,request)=>{submitted={url,request};return {ok:true,status:200,headers:new Headers(),json:async()=>({success:true,data:outcome})};};
  assert.deepEqual(await rosterApi.import(7,new Blob(['synthetic workbook']),options),outcome);
  assert.equal(submitted.url,'/api/host/room-roster/7/import');assert.equal(submitted.request.method,'POST');
  assert.deepEqual(JSON.parse(await submitted.request.body.get('options').text()),options);assert.ok(submitted.request.body.get('file'));
});
test('import does not report success without a saved room and contract receipt',async()=>{
  globalThis.fetch=async()=>({ok:true,status:200,headers:new Headers(),json:async()=>({success:true,data:{created:1,skipped:0,contractIds:[22]}})});
  await assert.rejects(()=>rosterApi.import(7,new Blob(['synthetic workbook']),{terms:'Đã kiểm tra',paymentDay:5,existingContractsSigned:true}),/Chưa xác nhận đầy đủ/);
});
