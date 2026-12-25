/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «routing» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «screens.js».
 * Điểm đọc đầu tiên gồm «inspect».
 * routing.test.js · F00895 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canAccess, landingFor, legacyTarget, screens } from '../src/routing/screens.js';

test('every source page has one explicit React migration target', () => {
  const inventory = JSON.parse(fs.readFileSync(new URL('../migration/inventory.json', import.meta.url)));
  const migrated = screens.filter(item => item.source);
  const sourceTargets = inventory.html.map(item => [item.file.replace(/^html\//, ''), item.target]);
  const extensions = [['become-host.html', '/become-host'], ['staff-host-registrations.html', '/staff/host-registrations'], ['staff-host-registration-detail.html', '/staff/host-registrations/detail']];
  assert.deepEqual(migrated.map(item => [item.source, item.path]).sort(), [...sourceTargets, ...extensions].sort());
  assert.equal(new Set(screens.map(item => item.path)).size, screens.length);
  for (const item of migrated) assert.equal(legacyTarget(item.source), item.path);
  assert.equal(screens.find(item => item.path === '/staff/service-applications').portal, 'staff');
});
test('role guards match backend host/staff/admin permissions', () => {
  for (const role of ['USER', 'ROOM_HOST', 'STAFF', 'ADMIN']) {
    assert.equal(canAccess('public', { role }), true);
    assert.equal(canAccess('member', { role }), true);
    assert.equal(canAccess('host', { role }), ['ROOM_HOST', 'ADMIN'].includes(role));
    assert.equal(canAccess('staff', { role }), ['STAFF', 'ADMIN'].includes(role));
    assert.equal(canAccess('admin', { role }), role === 'ADMIN');
  }
  assert.equal(canAccess('public', null), true);
  assert.equal(canAccess('unknown', { role: 'ADMIN' }), false);
  for (const portal of ['member', 'host', 'staff', 'admin']) {
    assert.equal(canAccess(portal, null), false);
    assert.equal(canAccess(portal, { role: 'UNKNOWN' }), false);
  }
});
test('availability merges into rooms rather than a duplicate module', () => {
  const availability = screens.find(item => item.source === 'host-room-availability.html');
  assert.equal(availability.kind, 'redirect');
  assert.equal(availability.to, '/host/rooms');
  assert.equal(screens.find(item => item.source === 'home.html').to, '/');
});
test('actor landing routes and unsupported modules are explicit', () => {
  assert.equal(landingFor({ role: 'USER' }), '/');
  assert.equal(landingFor({ role: 'ROOM_HOST' }), '/host');
  assert.equal(landingFor({ role: 'STAFF' }), '/staff');
  assert.equal(landingFor({ role: 'ADMIN' }), '/admin');
  for (const item of screens) assert.ok(['blocked', 'partial', 'connected', 'merged'].includes(item.integration), item.path);
  for (const path of ['/host/support', '/staff/assistance', '/staff/assistance/detail']) assert.equal(screens.find(item => item.path === path).integration, 'blocked', path);
  assert.equal(screens.find(item => item.path === '/staff/service-applications').integration, 'connected');
  for (const path of ['/host/support', '/staff/assistance', '/staff/assistance/detail']) {
    assert.equal(screens.find(item => item.path === path).integration, 'blocked', path);
  }
  for (const path of ['/favorites', '/become-host', '/staff/host-registrations',
    '/staff/host-registrations/detail', '/staff/service-applications', '/admin']) {
    assert.equal(screens.find(item => item.path === path).integration, 'connected', path);
  }
});
test('active source contains no prototype storage identities or unsafe HTML', () => {
  const root = new URL('../src/', import.meta.url);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «entry.isDirectory()», «/\.(jsx?|css)$/.test(entry.name)».
   * Nhận «directory» từ bên gọi.
   * Điểm gọi chính gồm «fs.readdirSync», «entry.isDirectory», «inspect», «test», «fs.readFileSync», «assert.doesNotMatch».
   */
  function inspect(directory) {
    for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
      const url = new URL(entry.name + (entry.isDirectory() ? '/' : ''), directory);
      if (entry.isDirectory()) inspect(url);
      else if (/\.(jsx?|css)$/.test(entry.name)) {
        const content = fs.readFileSync(url, 'utf8');
        assert.doesNotMatch(content, /dangerouslySetInnerHTML|\.innerHTML\s*=|hlrcs_current_user|hlrcs_accounts|currentHost\s*=/, entry.name);
        assert.doesNotMatch(content, /href=["']#['"]/, entry.name);
      }
    }
  }
  inspect(root);
});
