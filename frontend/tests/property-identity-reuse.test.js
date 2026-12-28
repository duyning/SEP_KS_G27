/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ · định danh qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host.js», «property-registration.js».
 * Điểm đọc đầu tiên gồm «getItem».
 * property-identity-reuse.test.js · F00874 · docs/modules/M05.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {hostApi} from '../src/services/host.js';
import {createPropertyForm,propertyDraft,restorePropertyDraft,validatePropertyStep} from '../src/services/property-registration.js';
const originalFetch=globalThis.fetch;
after(()=>globalThis.fetch=originalFetch);
test('saved CCCD satisfies the document step but is never placed in browser drafts',()=>{
 const form=createPropertyForm();
 form.documents={idCard:{name:'CCCD đã nộp',savedIdentity:true},ownership:{name:'license.pdf'},fireSafety:{name:'fire.pdf'}};
 assert.deepEqual(validatePropertyStep(form,4),{});
 const draft=JSON.stringify(propertyDraft(form));
 assert.ok(!draft.includes('savedIdentity'));assert.deepEqual(restorePropertyDraft(draft,{}).documents,{});
});
test('saved CCCD is resolved by backend and never serialized as a fake uploaded file',async()=>{
 globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi nhà trọ · định danh. */ getItem:()=>null};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi nhà trọ · định danh. */ getItem:()=>null};
 const form=createPropertyForm();form.name='Nhà trọ';
 const file=new File(['%PDF-test'],'document.pdf',{type:'application/pdf'});
 form.documents={ownership:file,fireSafety:file,idCard:{name:'CCCD đã nộp',savedIdentity:true}};
 globalThis.fetch=async(url,options)=>{
  assert.equal(url,'/api/host/property-registrations');
  assert.equal(options.body.has('idCard'),false);assert.equal(options.body.has('ownership'),true);assert.equal(options.body.has('fireSafety'),true);
  assert.equal(JSON.parse(await options.body.get('details').text()).documents,undefined);
  return new Response(JSON.stringify({success:true,data:{registrationId:25,name:form.name,status:'PENDING'}}));
 };
 await hostApi.submitRegistration(form);
 form.documents.idCard=file;
 globalThis.fetch=async(url,options)=>{
  assert.equal(options.body.get('idCard').name,'document.pdf');
  return new Response(JSON.stringify({success:true,data:{registrationId:26,name:form.name,status:'PENDING'}}));
 };
 await hostApi.submitRegistration(form);
});
