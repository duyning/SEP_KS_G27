/*
 * Module Bản đồ và địa chỉ · Kiểm thử.
 * Bao phủ các hành vi của nhà trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «property-location.js», «property-registration.js».
 * Điểm đọc đầu tiên gồm «getItem».
 * property-location.test.js · F00875 · docs/modules/M09.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import {applyLocationSuggestion,lookupPropertyLocation,nearbyPlaces} from '../src/services/property-location.js';
import {AREAS,createPropertyForm,restorePropertyDraft,validatePropertyStep} from '../src/services/property-registration.js';
const fetch=globalThis.fetch;
after(()=>globalThis.fetch=fetch);

test('current administrative names returned by map lookup select valid registration areas',()=>{
  for(const commune of ['Hạ Bằng','Hòa Lạc']){
    const form=createPropertyForm();
    const next=applyLocationSuggestion(form,{latitude:21.0196169,longitude:105.5517238,addressDetail:'Mục Uyên, Xã Hạ Bằng, Hà Nội',commune},['latitude','longitude','addressDetail','commune']);
    assert.ok(AREAS.includes(next.commune));
    assert.equal(next.commune,commune);
    assert.deepEqual(validatePropertyStep(next,1),{});
  }
});

test('location suggestions update only editable fields and preserve missing suggestions and unrelated data',()=>{
  const form={latitude:'21',longitude:'105',addressDetail:'Old address',commune:'Thạch Hòa',nearby:'Owner note',photos:['keep'],price:2500000};
  const data={latitude:21.01,longitude:105.02,addressDetail:'OSM address',commune:null,nearby:''};
  const next=applyLocationSuggestion(form,data,['latitude','longitude','addressDetail','commune','nearby']);
  assert.equal(next.addressDetail,'OSM address');assert.equal(next.commune,'Thạch Hòa');assert.equal(next.nearby,'Owner note');assert.equal(next.latitude,'21.01');
  assert.equal(next.photos,form.photos);assert.equal(next.price,form.price);assert.equal(form.addressDetail,'Old address');
  assert.deepEqual(applyLocationSuggestion(form,data,[]),form);
  assert.equal(applyLocationSuggestion(form,data,['latitude']).latitude,'21');
});

test('remove full and short Plus Codes from suggested addresses and existing drafts', () => {
  const form = { ...createPropertyForm(), addressDetail: 'Số 12, ngõ 5' };
  const point = { latitude: 21.0196169, longitude: 105.5517238 };
  const editable = ['latitude', 'longitude', 'addressDetail'];
  const area = 'Xã Hạ Bằng, Thành phố Hà Nội';
  const suggestion = { ...point, addressDetail: `7PH72HH7+M5 ${area}` };
  const result = applyLocationSuggestion(form, suggestion, editable);
  assert.equal(result.addressDetail, area);
  assert.equal(result.latitude, String(point.latitude));
  assert.equal(result.longitude, String(point.longitude));
  assert.equal(applyLocationSuggestion(form, { addressDetail: `Số 12, 2hh7+m5, ${area}` }, editable).addressDetail, `Số 12, ${area}`);
  assert.equal(applyLocationSuggestion(form, { addressDetail: '7PH72HH7+M5' }, editable).addressDetail, form.addressDetail);
  assert.equal(applyLocationSuggestion(form, { addressDetail: '12A+12B, ngõ 5' }, editable).addressDetail, '12A+12B, ngõ 5');
  const draft = JSON.stringify({ version: 1, fields: { ...point, addressDetail: `7PH72HH7+M5,${area}` } });
  assert.equal(restorePropertyDraft(draft).addressDetail, area);
});
test('host lookup uses the authenticated existing API client; nearby reads are public and cancellable',async()=>{
  globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi nhà trọ. */ getItem:()=>null};globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi nhà trọ. */ getItem:()=>null};
  const controller=new AbortController();
  globalThis.fetch=async(url,options)=>{assert.equal(url,'/api/host/property-registrations/location/resolve');assert.equal(options.method,'POST');assert.deepEqual(JSON.parse(options.body),{input:'https://maps.app.goo.gl/example'});return new Response(JSON.stringify({success:true,data:{latitude:21,longitude:105,places:[],warnings:[]}}));};
  assert.equal((await lookupPropertyLocation('https://maps.app.goo.gl/example',controller.signal)).latitude,21);
  globalThis.fetch=async(url,options)=>{assert.ok(url.startsWith('/api/properties/location/nearby?'));assert.equal(options.signal,undefined);assert.equal(options.headers.Authorization,undefined);return new Response(JSON.stringify({success:true,data:{places:[]}}));};
  assert.deepEqual(await nearbyPlaces(21,105,controller.signal),{places:[]});
});

test('automatic maps share nearby requests and one cancelled consumer cannot cancel another map',async()=>{
  let calls=0;
  globalThis.fetch=async()=>{calls++;return new Response(JSON.stringify({success:true,data:{places:[]}}));};
  const controller=new AbortController();
  const first=nearbyPlaces(22.1234,106.1234,controller.signal);
  const second=nearbyPlaces(22.1234,106.1234);
  controller.abort();await assert.rejects(first,error=>error.name==='AbortError');
  assert.deepEqual(await second,{places:[]});
  assert.deepEqual(await nearbyPlaces(22.1234,106.1234),{places:[]});
  assert.equal(calls,1);
});
