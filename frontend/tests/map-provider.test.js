/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của bản đồ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «map-provider.js».
 * map-provider.test.js · F00862 · docs/modules/M05.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { selectMapProvider, vietmapStyleUrl, vietmapSatelliteUrl, vietmapFailureMessage } from '../src/services/map-provider.js';

test('explicit providers cannot accidentally consume a different provider key', () => {
  const keys = { VITE_GOOGLE_MAPS_API_KEY: 'google-test', VITE_VIETMAP_API_KEY: 'vietmap-test' };
  assert.equal(selectMapProvider(keys), 'vietmap');
  for (const provider of ['google','vietmap','osm']) {
    assert.equal(selectMapProvider({ ...keys, VITE_MAP_PROVIDER: provider }), provider);
  }
  assert.equal(selectMapProvider({VITE_MAP_PROVIDER:'vietmap',VITE_GOOGLE_MAPS_API_KEY:'test'}),'osm');
  assert.equal(selectMapProvider({VITE_MAP_PROVIDER:'google',VITE_VIETMAP_API_KEY:'test'}),'osm');
  assert.equal(selectMapProvider({...keys,VITE_MAP_PROVIDER:'unknown'}),'osm');
  assert.equal(selectMapProvider({}), 'osm');
  assert.equal(selectMapProvider({VITE_GOOGLE_MAPS_API_KEY:'test'}),'google');
});

test('VietMap tile failures explain key permissions and rate limits', () => {
  assert.match(vietmapFailureMessage(401), /tên miền/);
  assert.match(vietmapFailureMessage(423), /quyền Tilemap và hạn mức/);
  assert.match(vietmapFailureMessage(429), /thử lại sau/);
  assert.match(vietmapFailureMessage(), /kiểm tra quyền Tilemap/);
});

test('VietMap style and raster URLs keep coordinates/templates and encode only the key', () => {
  const key=' test&key ';
  assert.equal(vietmapStyleUrl(key),'https://maps.vietmap.vn/maps/styles/tm/style.json?apikey=test%26key');
  assert.match(vietmapStyleUrl(key,'satellite'),/\/hm\/style\.json\?apikey=test%26key$/);
  assert.equal(vietmapSatelliteUrl(key),'https://maps.vietmap.vn/maps/tiles/st/{z}/{x}/{y}.png?apikey=test%26key');
  assert.throws(()=>vietmapSatelliteUrl(' '),/Chưa cấu hình/);
  assert.throws(()=>vietmapStyleUrl(''),/Chưa cấu hình/);
});
