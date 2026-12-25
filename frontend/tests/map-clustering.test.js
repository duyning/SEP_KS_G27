/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của bản đồ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «map-clustering.js», «search-origin.js», «search-prototype.js».
 * map-clustering.test.js · F00860 · docs/modules/M05.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  clusterCoordinateGroups,
  filterRoomsInBounds,
  formatPinPriceLabel,
  groupRoomsByCoordinate,
} from '../src/services/map-clustering.js';
import {
  countActiveAdvancedFilters,
  countActiveDrawerExtras,
} from '../src/services/search-prototype.js';
import { FPT_ORIGIN, predefinedLocationForOrigin } from '../src/services/search-origin.js';

test('groupRoomsByCoordinate merges multiple room types sharing the same property location', () => {
  const rooms = [
    { propertyId: 1, roomTypeId: 101, propertyName: 'Nhà trọ An Khang', roomTypeName: 'Studio', price: 3200000, availableRooms: 2, latitude: 21.014, longitude: 105.525 },
    { propertyId: 1, roomTypeId: 102, propertyName: 'Nhà trọ An Khang', roomTypeName: 'Phòng đơn', price: 2400000, availableRooms: 1, latitude: 21.014, longitude: 105.525 },
    { propertyId: 2, roomTypeId: 201, propertyName: 'Nhà trọ Bình Minh', roomTypeName: 'Gác lửng', price: 2800000, availableRooms: 3, latitude: 21.022, longitude: 105.533 },
    { propertyId: 3, roomTypeId: 301, propertyName: 'Chưa có tọa độ', roomTypeName: 'Đơn', price: 1800000, availableRooms: 1, latitude: null, longitude: null },
  ];

  const groups = groupRoomsByCoordinate(rooms);
  assert.equal(groups.length, 2);
  const anKhang = groups.find(g => g.propertyNames.includes('Nhà trọ An Khang'));
  assert.equal(anKhang.rooms.length, 2);
  assert.equal(anKhang.minPrice, 2400000);
  assert.equal(anKhang.availableCount, 3);
  assert.equal(formatPinPriceLabel(anKhang.rooms), 'Từ 2,4 tr');
});

test('clusterCoordinateGroups clusters nearby pins at low zoom and expands at zoom >= 16', () => {
  const rooms = [
    { propertyId: 1, roomTypeId: 101, propertyName: 'A', roomTypeName: 'R1', price: 2100000, latitude: 21.0140, longitude: 105.5250 },
    { propertyId: 2, roomTypeId: 102, propertyName: 'B', roomTypeName: 'R2', price: 2500000, latitude: 21.0143, longitude: 105.5253 },
    { propertyId: 3, roomTypeId: 103, propertyName: 'C', roomTypeName: 'R3', price: 3100000, latitude: 21.0300, longitude: 105.5400 },
  ];
  const groups = groupRoomsByCoordinate(rooms);
  const zoomedOut = clusterCoordinateGroups(groups, 13);
  assert.ok(zoomedOut.some(item => item.kind === 'cluster' && item.propertyCount === 2 && item.minPrice === 2100000));

  const zoomedIn = clusterCoordinateGroups(groups, 16);
  assert.equal(zoomedIn.length, 3);
  assert.ok(zoomedIn.every(item => item.kind === 'pin'));
});

test('filterRoomsInBounds filters rooms cleanly to active map viewport', () => {
  const rooms = [
    { roomTypeId: 1, latitude: 21.014, longitude: 105.525 },
    { roomTypeId: 2, latitude: 21.045, longitude: 105.560 },
  ];
  const filtered = filterRoomsInBounds(rooms, { south: 21.00, north: 21.02, west: 105.51, east: 105.54 });
  assert.deepEqual(filtered.map(r => r.roomTypeId), [1]);
});

test('search filter helpers compute active counts and predefined location match', () => {
  assert.equal(predefinedLocationForOrigin(FPT_ORIGIN)?.id, 'fpt');
  assert.equal(predefinedLocationForOrigin(null), null);

  const filters = { location: 'tan-xa', price: '15-25', type: 'all', amenities: ['airConditioner', 'balcony'], availableOnly: true };
  assert.equal(countActiveDrawerExtras(filters), 3);
  assert.equal(countActiveAdvancedFilters(filters, FPT_ORIGIN), 6);
});
