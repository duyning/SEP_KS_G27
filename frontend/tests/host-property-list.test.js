/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của chủ trọ · nhà trọ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «host-property-list.js».
 * host-property-list.test.js · F00852 · docs/modules/M05.md.
 */
import test from 'node:test';import assert from 'node:assert/strict';
import {filterPropertyRecords,propertyPage,propertyRecordKey} from '../src/services/host-property-list.js';
const records=Array.from({length:14},(_,index)=>({propertyId:index<8?index+1:null,registrationId:index+101,name:index===0?'Nhà trọ Bình Yên':`Cơ sở ${index}`,address:index===1?'Thôn Đồng Trúc':'Tân Xã',displayStatus:index<8?'VISIBLE':'PENDING',createdAt:`2026-10-${String(index+1).padStart(2,'0')}`,totalRooms:index<8?index: null}));
test('property overview shows at most six records and handles invalid page input',()=>{const result=propertyPage(records,2);assert.equal(result.items.length,6);assert.equal(result.items[0].propertyId,7);assert.equal(result.pages,3);assert.equal(propertyPage(records,999).items.length,2);for(const page of ['oops',-1,0,1.5,Infinity])assert.equal(propertyPage(records,page).page,1);assert.equal(propertyPage([],7).page,1);});
test('search works with Vietnamese diacritics, addresses and independent status filters',()=>{assert.equal(filterPropertyRecords(records,{search:'binh yen'}).length,1);assert.equal(filterPropertyRecords(records,{search:'dong truc'}).length,1);assert.equal(filterPropertyRecords(records,{status:'PENDING'}).length,6);assert.equal(filterPropertyRecords(records,{status:'VISIBLE',search:'Cơ sở'}).length,7);assert.equal(filterPropertyRecords(records,{search:'missing'}).length,0);});
test('sorting is deterministic, does not modify DB records, and distinguishes pending IDs',()=>{assert.equal(filterPropertyRecords(records)[0].registrationId,114);assert.equal(filterPropertyRecords(records,{sort:'ROOMS'})[0].propertyId,8);assert.equal(records[0].propertyId,1);assert.notEqual(propertyRecordKey({propertyId:1,registrationId:1}),propertyRecordKey({propertyId:null,registrationId:1}));});
