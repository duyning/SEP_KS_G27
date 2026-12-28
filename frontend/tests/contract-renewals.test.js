import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {renewalLink,renewalDate,renewalsApi} from '../src/services/contract-renewals.js';

test('renewal links validate opaque invitation and select intent without submitting',()=>{
  const token='a'.repeat(43);
  assert.deepEqual(renewalLink(`#token=${token}&choice=DECLINE`),{token,choice:'DECLINE'});
  assert.equal(renewalLink('#token=bad').token,'');
  assert.equal(renewalLink(`#token=${token}&choice=arbitrary`).choice,'RENEW');
  assert.equal(renewalLink('#token='+token+'extra').token,'');
});
test('contract dates and deadlines are displayed in Vietnam timezone',()=>{
  assert.match(renewalDate('2027-01-31'),/31/);
  assert.match(renewalDate('2027-01-30T18:00:00Z'),/31/);
  assert.equal(renewalDate(null),'Chưa xác định');
});
const original=globalThis.fetch;after(()=>{globalThis.fetch=original;});
test('public invitation uses explicit POST body and does not send account authorization or URL token',async()=>{
  const calls=[];globalThis.fetch=async(url,options)=>{calls.push({url,options});return {ok:true,status:200,headers:new Headers(),json:async()=>({success:true,data:{status:'WAITING'}})};};
  const token='b'.repeat(43);
  await renewalsApi.open(token);assert.equal(calls.length,1);
  assert.equal(calls[0].url,'/api/contract-renewals/open');assert.equal(calls[0].options.method,'POST');
  assert.equal(calls[0].options.headers.Authorization,undefined);assert.deepEqual(JSON.parse(calls[0].options.body),{token});
  await renewalsApi.respond(token,'DECLINE');assert.equal(calls[1].url,'/api/contract-renewals/respond');
  assert.deepEqual(JSON.parse(calls[1].options.body),{token,decision:'DECLINE'});
});
