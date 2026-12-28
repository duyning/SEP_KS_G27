/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của vận hành · cộng đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «staff-community-view.js».
 * staff-community-view.test.js · F00915 · docs/modules/M08.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readModerationFilters,moderationSummary,filterModerationPosts} from '../src/services/staff-community-view.js';
const posts=[{id:1,type:'ROOM_TRANSFER',status:'PENDING',title:'Nhượng phòng',authorName:'Nguyễn An',location:'Tân Xã',createdAt:'2026-10-20T10:00:00'},{id:2,type:'ROOMMATE',status:'NEED_CHANGES',title:'Tìm bạn',authorName:'Lan',location:'Bình Yên',createdAt:'2026-10-21T10:00:00'},{id:3,type:'SECOND_HAND',status:'APPROVED',title:'Bàn học',authorName:'Bảo',createdAt:'2026-10-22T10:00:00'},{id:4,type:'ROOM_TRANSFER',status:'REJECTED',title:'Phòng trọ',authorName:'An',createdAt:'2026-10-23T10:00:00'}];
test('moderation defaults to the pending queue and keeps explicit all-status deep links',()=>{assert.deepEqual(readModerationFilters(new URLSearchParams()),{q:'',category:'ALL',status:'PENDING',sort:'newest',page:1});assert.equal(readModerationFilters(new URLSearchParams('status=ALL&page=2')).status,'ALL');assert.equal(readModerationFilters(new URLSearchParams('status=invalid&page=-1')).page,1)});
test('moderation counts backend statuses across all categories, independently from active filters',()=>{assert.deepEqual(moderationSummary(posts),{total:4,pending:1,needsChanges:1,processed:2,pendingByType:{ROOM_TRANSFER:1,ROOMMATE:0,SECOND_HAND:0}});assert.equal(moderationSummary([]).total,0)});
test('moderation combines search/category/status and FIFO without mutating the server response',()=>{assert.deepEqual(filterModerationPosts(posts,{q:'nguyen',category:'ROOM_TRANSFER',status:'PENDING'}).map(p=>p.id),[1]);assert.deepEqual(filterModerationPosts(posts,{status:'PROCESSED'}).map(p=>p.id),[4,3]);assert.deepEqual(filterModerationPosts(posts,{status:'ALL',sort:'oldest'}).map(p=>p.id),[1,2,3,4]);assert.deepEqual(posts.map(p=>p.id),[1,2,3,4]);assert.deepEqual(filterModerationPosts(posts,{q:'Không có'}),[])});
