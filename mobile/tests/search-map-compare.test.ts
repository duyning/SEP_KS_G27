/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của tìm kiếm · bản đồ qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «loadTs», «require».
 * search-map-compare.test.ts · F01234 · docs/modules/M05.md.
 */
/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/*
 * Điểm gọi chính gồm «readFileSync», «ts.transpileModule», «runInNewContext».
 * Nhận «relPath: string», «mocks: Record<string, unknown> = {}» từ bên gọi.
 */
function loadTs<T>(relPath: string, mocks: Record<string, unknown> = {}): T {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «id in mocks».
     * Nhận «id: string» từ bên gọi.
     * Xử lý lỗi qua «Error».
     */
    require: (id: string) => {
      if (id in mocks) return mocks[id];
      throw new Error(`Unexpected require: ${id}`);
    },
    URL,
    URLSearchParams,
    Intl,
    Math,
    Number,
    Object,
    Array,
    Map,
    Set,
    JSON,
    String,
    Boolean,
  });
  return mod.exports as T;
}

const roomSearch = loadTs<typeof import('../src/services/room-search')>(
  '../src/services/room-search.ts'
);
const mapSearch = loadTs<typeof import('../src/services/map-search')>(
  '../src/services/map-search.ts'
);
const roomComparison = loadTs<typeof import('../src/services/room-comparison')>(
  '../src/services/room-comparison.ts',
  {
    './room-utilities': loadTs('../src/services/room-utilities.ts'),
    './accommodations': {
      AMENITY_LABELS: {
        airConditioner: 'Điều hòa',
        waterHeater: 'Bình nóng lạnh',
        balcony: 'Ban công',
      },
    },
    './room-search': roomSearch,
    './property-registration': loadTs('../src/services/property-registration.ts'),
  }
);

const sampleRooms: import('../src/services/accommodations').AccommodationSummary[] = [
  {
    propertyId: 10,
    roomTypeId: 101,
    propertyName: 'Nhà trọ An Khang',
    roomTypeName: 'Phòng Studio Tiêu Chuẩn',
    address: 'Thôn 3, Tân Xã, Thạch Thất, Hà Nội',
    price: 3_200_000,
    areaSqm: 25,
    capacity: 2,
    verificationStatus: 'APPROVED',
    availableRooms: 2,
    amenities: ['airConditioner', 'balcony'],
    latitude: 21.0138,
    longitude: 105.5256,
    distanceKm: 0.45,
  },
  {
    propertyId: 10,
    roomTypeId: 102,
    propertyName: 'Nhà trọ An Khang',
    roomTypeName: 'Studio Ban công',
    address: 'Thôn 3, Tân Xã, Thạch Thất, Hà Nội',
    price: 2_200_000,
    areaSqm: 25,
    capacity: 2,
    verificationStatus: 'APPROVED',
    availableRooms: 1,
    amenities: ['airConditioner', 'waterHeater'],
    latitude: 21.0138,
    longitude: 105.5256,
    distanceKm: 0.45,
  },
  {
    propertyId: 20,
    roomTypeId: 201,
    propertyName: 'Nhà trọ Minh Đức',
    roomTypeName: 'Phòng khép kín gác lửng',
    address: 'Thạch Hòa, Thạch Thất, Hà Nội',
    price: 1_800_000,
    areaSqm: 20,
    capacity: 2,
    verificationStatus: 'APPROVED',
    availableRooms: 3,
    amenities: ['waterHeater'],
    latitude: 21.0141,
    longitude: 105.5259,
    distanceKm: 0.72,
  },
  {
    propertyId: 30,
    roomTypeId: 301,
    propertyName: 'Nhà trọ Chưa Ghim',
    roomTypeName: 'Phòng đơn',
    address: 'Bình Yên, Thạch Thất, Hà Nội',
    price: 1_500_000,
    areaSqm: 16,
    capacity: 1,
    verificationStatus: 'APPROVED',
    availableRooms: 0,
    amenities: [],
    latitude: undefined,
    longitude: undefined,
  },
];

test('multiple room types in the same property collapse into a single map marker with accurate lowest filtered price', () => {
  const groups = mapSearch.groupRoomsByPropertyCoordinate(sampleRooms);
  assert.equal(groups.length, 2); // An Khang (101+102) + Minh Đức (201); #301 has no coordinates
  assert.equal(mapSearch.countUnlocatedRooms(sampleRooms), 1);

  const anKhang = groups.find(g => g.propertyId === 10);
  assert.ok(anKhang);
  assert.equal(anKhang.roomTypeCount, 2);
  assert.equal(anKhang.minPrice, 2_200_000);
  assert.equal(anKhang.availableRoomsTotal, 3);
  assert.equal(anKhang.verified, true);
  assert.match(anKhang.priceLabel, /^Từ 2[,.]2 tr$/);

  // If filter excludes the cheaper room, marker price updates strictly from filtered rooms
  const filteredGroups = mapSearch.groupRoomsByPropertyCoordinate([sampleRooms[0]]);
  assert.equal(filteredGroups[0].minPrice, 3_200_000);
  assert.match(filteredGroups[0].priceLabel, /^3[,.]2 tr$/);
});

test('coordinate validation rejects missing, NaN, zero, and out-of-range coordinates without fabricating pins', () => {
  assert.equal(mapSearch.extractRoomCoordinates({ latitude: undefined, longitude: 105.5 }), null);
  assert.equal(mapSearch.extractRoomCoordinates({ latitude: 0, longitude: 0 }), null);
  assert.equal(mapSearch.extractRoomCoordinates({ latitude: 95, longitude: 105.5 }), null);
  assert.equal(mapSearch.extractRoomCoordinates({ latitude: Number.NaN, longitude: 105.5 }), null);
  const valid = mapSearch.extractRoomCoordinates({ latitude: 21.01354, longitude: 105.52522 });
  assert.ok(valid);
  assert.equal(valid.latitude, 21.01354);
  assert.equal(valid.longitude, 105.52522);
});

test('nearby properties cluster at low zoom and expand into individual pins at zoom >= 16', () => {
  const threeCloseRooms: typeof sampleRooms = [
    sampleRooms[0],
    sampleRooms[2],
    {
      ...sampleRooms[2],
      propertyId: 25,
      roomTypeId: 251,
      propertyName: 'Nhà trọ Hòa Bình',
      latitude: 21.0142,
      longitude: 105.526,
    },
  ];
  const groups = mapSearch.groupRoomsByPropertyCoordinate(threeCloseRooms);
  assert.equal(groups.length, 3);

  const zoomedOut = mapSearch.clusterMapGroups(groups, 13);
  assert.equal(zoomedOut.length, 1);
  assert.equal(zoomedOut[0].kind, 'cluster');
  if (zoomedOut[0].kind === 'cluster') {
    assert.equal(zoomedOut[0].propertyCount, 3);
    assert.equal(zoomedOut[0].minPrice, 1_800_000);
  }

  const zoomedIn = mapSearch.clusterMapGroups(groups, 16);
  assert.equal(zoomedIn.length, 3);
  assert.ok(zoomedIn.every(item => item.kind === 'pin'));
});

test('viewport bounds filter restricts results cleanly to visible coordinates', () => {
  const inside = mapSearch.filterRoomsInMapBounds(sampleRooms, {
    north: 21.0139,
    south: 21.0137,
    east: 105.5257,
    west: 105.5255,
  });
  assert.deepEqual(
    inside.map(r => r.roomTypeId),
    [101, 102]
  );
});

test('extended search filters normalize origin/radius, custom prices, and local refinements accurately', () => {
  // Nearest sort without origin falls back safely; with origin it is preserved
  const noOrigin = roomSearch.normalizeFilters({ sort: 'nearest' });
  assert.notEqual(noOrigin.sort, 'nearest');

  const nearFpt = roomSearch.normalizeFilters({
    originLat: roomSearch.FPT_ORIGIN.originLat,
    originLng: roomSearch.FPT_ORIGIN.originLng,
    originLabel: roomSearch.FPT_ORIGIN.originLabel,
    radiusKm: 2,
    sort: 'nearest',
    minPrice: 3_000_000,
    maxPrice: 1_500_000, // reversed should auto-swap
    minArea: 22,
    minCapacity: 2,
    verifiedOnly: true,
  });
  assert.equal(nearFpt.sort, 'nearest');
  assert.equal(nearFpt.minPrice, 1_500_000);
  assert.equal(nearFpt.maxPrice, 3_000_000);
  assert.equal(roomSearch.isFptNearbyActive(nearFpt), true);
  assert.equal(roomSearch.hasLocalRefinements(nearFpt), true);

  const refined = roomSearch.applyLocalRefinements(sampleRooms, nearFpt);
  assert.deepEqual(
    refined.map(r => r.roomTypeId),
    [102] // 2.2M, 25m2, 2 people, APPROVED (101 is 3.2M > 3M; 201 is 20m2 < 22m2; 301 is 16m2)
  );
});

test('room comparison enforces max 4 limit, highlights best values, and never fabricates missing fields', () => {
  let list: import('../src/services/room-comparison').CompareRoomRef[] = [];
  for (const room of sampleRooms) {
    const res = roomComparison.toggleCompareRoom(list, roomComparison.toCompareRoomRef(room));
    assert.equal(res.action, 'added');
    list = res.next;
  }
  assert.equal(list.length, 4);

  // 5th room is rejected by limit
  const fifth = roomComparison.toggleCompareRoom(list, {
    propertyId: 99,
    roomTypeId: 999,
    propertyName: 'Extra',
    roomTypeName: 'Extra',
    price: 2_000_000,
  });
  assert.equal(fifth.action, 'limit');
  assert.equal(fifth.next.length, 4);

  // Toggling existing removes it
  const removed = roomComparison.toggleCompareRoom(list, list[0]);
  assert.equal(removed.action, 'removed');
  assert.equal(removed.next.length, 3);

  const rows = roomComparison.buildComparisonRows([
    {
      ref: roomComparison.toCompareRoomRef(sampleRooms[0]),
      status: 'ready',
      data: {
        summary: sampleRooms[0],
        gallery: [],
        propertyGallery: [],
        capacity: 2,
        deposit: 3_200_000,
        electricityPrice: 3800,
        waterPrice: undefined,
        amenities: ['airConditioner'],
        propertyAmenities: [],
        selectedRules: [],
        roomTypes: [],
      },
    },
    {
      ref: roomComparison.toCompareRoomRef(sampleRooms[1]),
      status: 'ready',
      data: {
        summary: sampleRooms[1],
        gallery: [],
        propertyGallery: [],
        capacity: 2,
        deposit: undefined,
        electricityPrice: 3500,
        waterPrice: 100_000,
        amenities: ['airConditioner', 'balcony'],
        propertyAmenities: [],
        selectedRules: [],
        roomTypes: [],
      },
    },
  ]);

  const priceRow = rows.find(r => r.key === 'price');
  assert.ok(priceRow);
  assert.equal(priceRow.cells[0].best, false);
  assert.equal(priceRow.cells[1].best, true); // 2.2M < 3.2M

  const depositRow = rows.find(r => r.key === 'deposit');
  assert.ok(depositRow);
  assert.equal(depositRow.cells[1].missing, true);
  assert.equal(depositRow.cells[1].text, 'Chưa có thông tin');
});

test('room search opens the system map in search mode on the LAN or HTTPS deployment', () => {
  const mapPath = '/mobile-property-map.html?mode=search';
  assert.equal(mapSearch.searchMapPageUrl(undefined, 'http://10.0.2.2:8081', true), 'http://10.0.2.2:5173' + mapPath);
  assert.equal(mapSearch.searchMapPageUrl('https://nesthub.example/mobile-property-map.html?lat=21#pin', '', false),
    'https://nesthub.example' + mapPath);
  assert.equal(mapSearch.searchMapPageUrl(undefined, 'http://10.0.2.2:8081', false), null);
  assert.equal(mapSearch.searchMapPageUrl('http://nesthub.example/mobile-property-map.html', '', false), null);
  assert.equal(mapSearch.searchMapPageUrl('https://nesthub.example/other-page', '', true), null);
});
