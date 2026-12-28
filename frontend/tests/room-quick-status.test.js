import test from 'node:test';
import assert from 'node:assert/strict';
import {roomQuickStatus,checkoutStatusMessage} from '../src/services/room-quick-status.js';

test('paid deposit offers contract handover and never a vacancy/manual deposit toggle',()=>{
  for(const room of [{status:'DEPOSITED'},{status:'VACANT',depositPaid:true},{status:'VACANT',depositStatus:'PAID'}]){
    const model=roomQuickStatus(room);
    assert.equal(model.showOrders,true);assert.deepEqual(model.actions.map(a=>a.id),['receive']);
    assert.match(model.note,/hợp đồng/);assert.ok(model.actions.every(a=>a.status!=='VACANT'&&a.status!=='DEPOSITED'));
  }
});
test('unresolved cash, transfer and review orders cannot be advertised as available or received',()=>{
  for(const depositStatus of ['PENDING_CASH_CONFIRM','WAITING_TRANSFER','REQUIRES_REVIEW']){
    const model=roomQuickStatus({status:'VACANT',depositStatus,depositExpiresAt:'2000-01-01T00:00:00Z'});
    assert.equal(model.showOrders,true);assert.deepEqual(model.actions,[]);
  }
});
test('occupied room with next deposit keeps the old tenant and routes checkout to tenancy profile',()=>{
  const model=roomQuickStatus({status:'OCCUPIED',depositPaid:true});
  assert.match(model.note,/đợt thuê cũ/);assert.match(model.label,/lượt tiếp theo/);
  assert.deepEqual(model.actions.map(a=>a.id),['confirm','checkout']);
  assert.equal(model.actions.find(a=>a.id==='confirm').status,'OCCUPIED');
  assert.ok(!model.actions.some(a=>a.status==='VACANT'||a.id==='receive'));
});
test('existing tenant remains manageable while next deposit is awaiting reconciliation',()=>{
  const model=roomQuickStatus({status:'OCCUPIED',depositStatus:'WAITING_TRANSFER'});
  assert.equal(model.showOrders,true);assert.match(model.note,/chưa|hoàn tất/);
  assert.ok(!model.actions.some(a=>a.id==='receive'));
});
test('scheduled contract does not offer a duplicate receiving flow',()=>{
  const model=roomQuickStatus({status:'DEPOSITED',depositPaid:true,scheduledStartDate:'2027-01-01'});
  assert.equal(model.showOrders,true);assert.deepEqual(model.actions,[]);assert.match(model.label,/chờ hiệu lực/);
});
test('available room still supports reconfirmation and contract-based reception',()=>{
  const model=roomQuickStatus({status:'VACANT'});
  assert.equal(model.showOrders,false);assert.equal(model.actions[0].status,'VACANT');assert.equal(model.actions[1].id,'receive');
});
test('checkout message follows authoritative returned state instead of claiming vacancy',()=>{
  assert.match(checkoutStatusMessage({status:'DEPOSITED'}),/khách tiếp theo/);
  assert.doesNotMatch(checkoutStatusMessage({status:'DEPOSITED'}),/còn trống/);
  assert.match(checkoutStatusMessage({status:'VACANT'}),/còn trống/);
  assert.doesNotMatch(checkoutStatusMessage(null),/còn trống/);
});
test('unknown room state has no actionable status changes',()=>{
  assert.deepEqual(roomQuickStatus({status:'UNKNOWN'}).actions,[]);
});
