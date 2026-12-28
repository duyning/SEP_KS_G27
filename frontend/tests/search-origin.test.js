/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của tìm kiếm qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «accommodations.js», «room-comparison.js», «search-origin.js», «search-prototype.js».
 * Điểm đọc đầu tiên gồm «data».
 * search-origin.test.js · F00896 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { accommodationQuery } from '../src/services/accommodations.js';
import { comparisonRows } from '../src/services/room-comparison.js';
import {
  LOCATION_SOURCES,
  PREDEFINED_LOCATIONS,
  SEARCH_CAMPUSES,
  describeSelectedLocation,
  formatDistance,
  matchPredefinedLocations,
  nextSuggestedRadii,
  parseCoordinatePair,
  parseRadiusKm,
  parseSearchOrigin,
  predefinedLocationForOrigin,
  readSearchOrigin,
  resolveGeolocationError,
  searchCampusForOrigin,
  withSearchOrigin,
} from '../src/services/search-origin.js';
import {
  buildSelectedLocationFromFilters,
  readSearchFilters,
  updateSearchFilters,
} from '../src/services/search-prototype.js';

test('a change of origin resets paging and preserves filters across routes', () => {
  const old = new URLSearchParams('page=3&price=15-25&availableOnly=true&compare=7,8');
  const origin = parseSearchOrigin('0', '105.52522');
  const next = updateSearchFilters(old, { ...origin, radiusKm: 1, sort: 'nearest' });
  const filters = readSearchFilters(next);
  assert.equal(filters.page, 1);
  assert.deepEqual(readSearchOrigin(next), origin);
  const request = new URLSearchParams(accommodationQuery(filters));
  for (const [key, value] of Object.entries({ originLat: '0', originLng: '105.52522', radiusKm: '1',
    sort: 'nearest', price: '15-25', availableOnly: 'true' })) assert.equal(request.get(key), value);
  assert.equal(next.get('compare'), '7,8');
  const detail = withSearchOrigin('/properties/detail?propertyId=1&roomTypeId=2#host-contact', origin);
  assert.equal(detail, '/properties/detail?propertyId=1&roomTypeId=2&originLat=0&originLng=105.52522#host-contact');
  const cleared = readSearchFilters(updateSearchFilters(next, { originLat: null, originLng: null, radiusKm: null }));
  assert.equal(cleared.sort, 'newest');
  assert.equal(cleared.radiusKm, undefined);
});

test('invalid and missing coordinates never become zero-distance results', () => {
  for (const [lat, lng] of [[null, 0], ['', 0], ['NaN', 0], [90.01, 0], [0, -181], ['0x12', 0]]) {
    assert.equal(parseSearchOrigin(lat, lng), null);
  }
  assert.deepEqual(parseSearchOrigin(-90, 180), { originLat: -90, originLng: 180 });
  /*
   * Xử lý «data» trong phạm vi tìm kiếm.
   * Nhận «distanceKm» từ bên gọi.
   */
  const data = distanceKm => ({ status: 'ready', data: { distanceKm, amenities: [], propertyAmenities: [] } });
  const row = comparisonRows([data(0), data(1.2345), data(null)]).find(item => item.key === 'distanceKm');
  assert.deepEqual(row.cells.map(cell => cell.text), ['0 km', '1,23 km', 'Chưa có dữ liệu']);
  assert.equal(row.cells[1].text, formatDistance(1.2345));
});

test('campus labels are recovered from shared coordinates without replacing a custom pin', () => {
  for (const campus of SEARCH_CAMPUSES) {
    const url = withSearchOrigin('/map?radiusKm=3&price=15-25', campus.origin);
    const params = new URL(url, 'http://example.test').searchParams;
    assert.equal(searchCampusForOrigin(readSearchOrigin(params)), campus);
    assert.equal(readSearchFilters(params).radiusKm, 3);
  }
  assert.equal(searchCampusForOrigin(parseSearchOrigin('21.0135', '105.5265')), undefined);
});

test('inline predefined locations cover all 6 verified landmarks and Vietnamese search', () => {
  assert.equal(PREDEFINED_LOCATIONS.length, 6);
  for (const place of PREDEFINED_LOCATIONS) {
    assert.equal(predefinedLocationForOrigin(place.origin)?.id, place.id);
  }
  assert.ok(matchPredefinedLocations('fpt').some(item => item.id === 'fpt'));
  assert.ok(matchPredefinedLocations('quoc gia').some(item => item.id === 'vnu'));
  assert.ok(matchPredefinedLocations('tai chinh').some(item => item.id === 'aof'));
  assert.ok(matchPredefinedLocations('dh mo').some(item => item.id === 'hou'));
  assert.ok(matchPredefinedLocations('cong nghe cao').some(item => item.id === 'cnc'));
  assert.ok(matchPredefinedLocations('tan xa').some(item => item.id === 'tanxa'));
  assert.deepEqual(matchPredefinedLocations('khong-ton-tai-xyz'), []);
  assert.deepEqual(parseCoordinatePair('21.01354, 105.52522'), { originLat: 21.01354, originLng: 105.52522 });
  assert.equal(parseCoordinatePair('95, 105'), null);
});

test('custom radius validation rejects zero, negative, non-numeric, and values above 50 km', () => {
  assert.deepEqual(parseRadiusKm(''), { valid: true, value: null, error: '' });
  assert.deepEqual(parseRadiusKm('2'), { valid: true, value: 2, error: '' });
  assert.deepEqual(parseRadiusKm('1.5'), { valid: true, value: 1.5, error: '' });
  assert.deepEqual(parseRadiusKm('2,75'), { valid: true, value: 2.75, error: '' });
  assert.deepEqual(parseRadiusKm('50'), { valid: true, value: 50, error: '' });
  for (const bad of ['0', '-1', '-0.5', 'abc', '2km', '50.01', '51', 'NaN']) {
    const result = parseRadiusKm(bad);
    assert.equal(result.valid, false, `Expected invalid for ${bad}`);
    assert.ok(result.error.length > 0);
  }
  assert.deepEqual(nextSuggestedRadii(1), [2, 3, null]);
  assert.deepEqual(nextSuggestedRadii(5), [10, 20, null]);
  assert.deepEqual(nextSuggestedRadii(25), [null]);
});

test('unified location state preserves non-GPS sources in URL and keeps current GPS out of URL', () => {
  const searchedParams = updateSearchFilters(
    new URLSearchParams('price=15-25&amenities=airConditioner'),
    {
      originLat: 21.0185,
      originLng: 105.5291,
      radiusKm: 3,
      locationSource: LOCATION_SOURCES.SEARCHED_PLACE,
      originName: 'Chợ Tân Xã',
      sort: 'nearest',
    }
  );
  const parsed = readSearchFilters(searchedParams);
  assert.equal(parsed.locationSource, LOCATION_SOURCES.SEARCHED_PLACE);
  assert.equal(parsed.originName, 'Chợ Tân Xã');
  assert.equal(parsed.radiusKm, 3);
  const selected = buildSelectedLocationFromFilters(parsed);
  assert.equal(describeSelectedLocation(selected, parsed.radiusKm), 'Chợ Tân Xã · Trong bán kính 3 km');

  // Clearing location preserves price and amenities
  const resetLocationParams = updateSearchFilters(searchedParams, {
    originLat: null,
    originLng: null,
    radiusKm: null,
    locationSource: null,
    originName: null,
    sort: null,
  });
  const afterReset = readSearchFilters(resetLocationParams);
  assert.equal(afterReset.price, '15-25');
  assert.deepEqual(afterReset.amenities, ['airConditioner']);
  assert.equal(afterReset.originLat, undefined);
  assert.equal(afterReset.radiusKm, undefined);

  // Ephemeral GPS stays outside URL params
  const gpsLocation = buildSelectedLocationFromFilters(afterReset, {
    originLat: 21.015,
    originLng: 105.522,
    label: 'Vị trí hiện tại',
  });
  assert.equal(gpsLocation.source, LOCATION_SOURCES.CURRENT_LOCATION);
  assert.equal(describeSelectedLocation(gpsLocation, null), 'Vị trí hiện tại · Không giới hạn bán kính');
  assert.equal(resetLocationParams.has('originLat'), false);
});

test('geolocation errors cover unsupported, insecure context, denied, unavailable, and timeout', () => {
  assert.match(resolveGeolocationError(null, { supported: false }), /không hỗ trợ/i);
  assert.match(resolveGeolocationError(null, { supported: true, isSecureContext: false }), /HTTPS/i);
  assert.match(resolveGeolocationError({ code: 1 }), /từ chối/i);
  assert.match(resolveGeolocationError({ code: 2 }), /Không thể xác định/i);
  assert.match(resolveGeolocationError({ code: 3 }), /Hết thời gian/i);
});
