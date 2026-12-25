/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của bài đăng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «post-templates.js», «room-deposits.js».
 * post-templates.test.js · F00871 · docs/modules/M08.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildPostTemplate } from '../src/services/post-templates.js';
import { publicViewingUrl } from '../src/services/room-deposits.js';

const draft = {
  propertyId: 12,
  intro: 'Nhà trọ · Liên hệ: 0912345678',
  rooms: [{ roomTypeId: 34, name: 'Studio', text: 'Giá 2.000.000 đ/tháng' }],
};
const local = { currentUrl: 'http://127.0.0.1:5173/host/post-templates', publicBaseUrl: 'https://nesthub-current.trycloudflare.com' };

test('templates opened locally use the same public origin as the deposit QR and preserve detail IDs', () => {
  const post = buildPostTemplate(draft, local);
  const origin = new URL(publicViewingUrl(12, local)).origin;
  assert.ok(post.includes(`${origin}/properties/detail?propertyId=12&roomTypeId=34`));
  assert.ok(post.includes(draft.intro));
  assert.ok(post.includes(draft.rooms[0].text));
  assert.doesNotMatch(post, /localhost|127\.0\.0\.1/);
});

test('an active public frontend origin wins over an old tunnel, just as for the QR', () => {
  const options = { ...local, currentUrl: 'https://nesthub-active.trycloudflare.com/host/post-templates' };
  assert.ok(buildPostTemplate(draft, options).includes('https://nesthub-active.trycloudflare.com/properties/detail?propertyId=12&roomTypeId=34'));
  assert.equal(new URL(publicViewingUrl(12, options)).origin, 'https://nesthub-active.trycloudflare.com');
});

test('missing or local public configuration never falls back to a localhost sharing link', () => {
  for (const publicBaseUrl of ['', 'http://localhost:5173', 'https://127.0.0.1:5173', 'https://[::1]:5173', 'https://user:password@nesthub.example']) {
    assert.throws(() => buildPostTemplate(draft, { ...local, publicBaseUrl }));
  }
});

test('old draft links are regenerated without losing contact text or unrelated external URLs', () => {
  const saved = {
    ...draft,
    intro: `${draft.intro}\nhttp://localhost:5173/viewing/12\nhttps://zalo.me/0912345678`,
    rooms: [{ ...draft.rooms[0], text: 'Ghi chú riêng\nhttp://127.0.0.1:5173/properties/detail?propertyId=12&roomTypeId=34\nhttps://old.trycloudflare.com/viewing/12' }],
  };
  const post = buildPostTemplate(saved, local);
  assert.doesNotMatch(post, /localhost|127\.0\.0\.1|old\.trycloudflare\.com/);
  assert.ok(post.includes('Ghi chú riêng'));
  assert.ok(post.includes('https://zalo.me/0912345678'));
  assert.ok(post.includes(`${local.publicBaseUrl}/viewing/12`));
  // Rendering the post does not overwrite the host's saved draft.
  assert.ok(saved.rooms[0].text.includes('127.0.0.1'));
});

test('unselected rooms stay out of the post and need no public URL configuration', () => {
  assert.equal(buildPostTemplate({ ...draft, rooms: [] }, { ...local, publicBaseUrl: '' }), '');
  const post = buildPostTemplate({ ...draft, rooms: [draft.rooms[0], { roomTypeId: 35, name: 'Loft', text: '' }] }, local);
  assert.ok(post.includes('Loft\nhttps://nesthub-current.trycloudflare.com/properties/detail?propertyId=12&roomTypeId=35'));
});
