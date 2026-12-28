/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của cộng đồng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «community-feed.js», «community.js».
 * Điểm đọc đầu tiên gồm «getItem», «reply».
 * community-feed.test.js · F00830 · docs/modules/M08.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFeedFilters, appendFeedPosts, retryFeedRead } from '../src/services/community-feed.js';
import { communityApi } from '../src/services/community.js';

test('a failed feed read never starts a timed API retry',async()=>{
  for(const status of [0,400,401,403,404,500,503]){
    let calls=0;
    await assert.rejects(retryFeedRead(async()=>{calls++;throw Object.assign(new Error('Unavailable'),{status});},null));
    assert.equal(calls,1);
  }
  const data={items:[{id:8}]};assert.equal(await retryFeedRead(async()=>data),data);
});

test('an aborted feed scope does not send a request',async()=>{
  const controller=new AbortController();let calls=0;
  controller.abort();
  await assert.rejects(retryFeedRead(async()=>{calls++;},controller.signal),error=>error.name==='AbortError');
  assert.equal(calls,0);
});

test('feed filters preserve supported URL values and reject unknown filter choices', () => {
  assert.deepEqual(readFeedFilters(new URLSearchParams('category=ROOMMATE&q=điều+hòa&location=tan-xa&sort=price-asc')),
    { category: 'ROOMMATE', q: 'điều hòa', location: 'tan-xa', sort: 'price-asc' });
  assert.deepEqual(readFeedFilters(new URLSearchParams('category=bad&location=bad&sort=bad&page=20')),
    { category: 'ALL', q: '', location: 'all', sort: 'newest' });
});

test('appending feed batches preserves order and removes duplicated IDs', () => {
  const existing = [{ id: 8 }, { id: 7 }];
  assert.deepEqual(appendFeedPosts(existing, [{ id: 7 }, { id: 6 }, { id: 6 }]).map(post => post.id), [8, 7, 6]);
  assert.equal(existing.length, 2);
});

test('feed API sends the cursor with filters and rejects unapproved public posts or repeated cursors', async () => {
  globalThis.localStorage = { /* Đọc hoặc tra cứu «getItem» trong phạm vi cộng đồng. */ getItem: () => null };
  globalThis.sessionStorage = { /* Đọc hoặc tra cứu «getItem» trong phạm vi cộng đồng. */ getItem: () => null };
  const counts = { ALL: 1, ROOMMATE: 1, ROOM_TRANSFER: 0, SECOND_HAND: 0 };
  const saved = { id: 1, type: 'ROOMMATE', title: 'Tìm người ở ghép', content: 'Phòng có điều hòa',
    authorName: 'Người đăng', status: 'APPROVED', price: null };
  /*
   * Xử lý «reply» trong phạm vi cộng đồng.
   * Nhận «data» từ bên gọi.
   */
  const reply = data => new Response(JSON.stringify({ success: true, data }), { status: 200 });
  globalThis.fetch = async url => {
    const params = new URL(url, 'https://local.test').searchParams;
    assert.equal(params.get('q'), 'điều hòa');
    assert.equal(params.get('cursor'), 'next');
    return reply({ items: [saved], hasMore: false, nextCursor: null, counts });
  };
  assert.equal((await communityApi.feed({ q: 'điều hòa', cursor: 'next' })).items[0].id, 1);
  globalThis.fetch = async () => reply({ items: [{ ...saved, status: 'PENDING' }], hasMore: false, nextCursor: null, counts });
  await assert.rejects(communityApi.feed(), error => error.status === 502);
  globalThis.fetch = async () => reply({ items: [], hasMore: true, nextCursor: 'next', counts });
  await assert.rejects(communityApi.feed({ cursor: 'next' }), error => error.status === 502);
});
