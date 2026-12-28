/*
 * Module Xem phòng và lịch hẹn · Kiểm thử.
 * Bao phủ các hành vi của lịch xem phòng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «viewings.js».
 * Điểm đọc đầu tiên gồm «getItem».
 * viewing-offers.test.js · F00926 · docs/modules/M11.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {hasViewingOffer,canRespondViewingOffer,viewingApi} from '../src/services/viewings.js';

test('only a pending, unexpired availability offer can be answered',()=>{
  const current={status:'PENDING',offerFrom:'2099-01-01T10:00:00',offerExpiresAt:'2099-01-01T09:30:00'};
  assert.equal(hasViewingOffer(current),true); assert.equal(canRespondViewingOffer(current),true);
  for(const item of [null,{...current,status:'APPROVED'},{...current,offerFrom:null},{...current,offerExpiresAt:'invalid'}])
    assert.equal(canRespondViewingOffer(item),false);
  assert.equal(canRespondViewingOffer({...current,offerExpiresAt:'2000-01-01T09:30:00'}),false);
});

test('availability and accept/decline APIs preserve explicit snapshots and offer revisions',async()=>{
  const previous=globalThis.fetch, session=globalThis.sessionStorage, local=globalThis.localStorage, calls=[];
  globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi lịch xem phòng. */ getItem:()=>null};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi lịch xem phòng. */ getItem:()=>null};
  globalThis.fetch=async(url,options)=>{calls.push({url:String(url),method:options.method,body:JSON.parse(options.body)});return new Response(JSON.stringify({success:true,data:{}}),{headers:{'content-type':'application/json'}});};
  try{
    const batch={from:'2099-01-01T10:00',to:'2099-01-01T11:00',approvals:[],offers:[{bookingId:7,expectedScheduledDate:'2099-01-01T15:00',expectedOfferRevision:2}],vacanciesConfirmed:true};
    await viewingApi.applyAvailability(batch);
    await viewingApi.respondOffer(7,{revision:3,accept:true}); await viewingApi.respondOffer(7,{revision:3,accept:false});
    assert.ok(calls[0].url.endsWith('/api/host/viewings/availability'));assert.deepEqual(calls[0].body,batch);
    assert.ok(calls[1].url.endsWith('/api/viewings/7/offer-response'));assert.deepEqual(calls[1].body,{revision:3,accept:true});
    assert.deepEqual(calls[2].body,{revision:3,accept:false});assert.ok(calls.every(call=>call.method==='POST'));
  }finally{globalThis.fetch=previous;globalThis.sessionStorage=session;globalThis.localStorage=local;}
});
