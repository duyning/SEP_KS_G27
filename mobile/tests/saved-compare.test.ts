/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của «saved-compare» qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «accommodations.ts», «favorites.ts».
 * Điểm đọc đầu tiên gồm «loadTs», «require», «getApiBase», «requestJson», «get», «makeSavedItem», «makeDetail».
 * saved-compare.test.ts · F01233 · docs/modules/M04.md.
 */
/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';
import type { FavoriteItem, FavoritesApi } from '../src/services/favorites';
import type { AccommodationDetail } from '../src/services/accommodations';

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
    Date,
    Error,
    AbortController,
    setTimeout,
    clearTimeout,
  });
  return mod.exports as T;
}

const savedRooms = loadTs<typeof import('../src/services/saved-rooms')>(
  '../src/services/saved-rooms.ts'
);
const roomSearch = loadTs<typeof import('../src/services/room-search')>(
  '../src/services/room-search.ts'
);
const roomComparison = loadTs<typeof import('../src/services/room-comparison')>(
  '../src/services/room-comparison.ts',
  {
    './room-utilities': loadTs('../src/services/room-utilities.ts'),
    './accommodations': {
      AMENITY_LABELS: {
        airConditioner: 'Điều hòa',
        waterHeater: 'Bình nóng lạnh',
        balcony: 'Ban công riêng',
      },
    },
    './room-search': roomSearch,
    './property-registration': loadTs('../src/services/property-registration.ts'),
  }
);
const favoritesModels = loadTs<typeof import('../src/services/favorites')>(
  '../src/services/favorites.ts',
  {
    './accommodations': {},
    './config': { /* Đọc hoặc tra cứu «getApiBase» trong phạm vi «saved-compare.test.ts». */ getApiBase: () => 'https://api.example.test' },
    './http': {
      /*
       * Xử lý «requestJson» trong phạm vi «saved-compare.test.ts».
       * Xử lý lỗi qua «Error».
       */
      requestJson: async () => {
        throw new Error('unexpected HTTP');
      },
    },
  }
);
const { FavoritesStore } = loadTs<typeof import('../src/services/favorites-store')>(
  '../src/services/favorites-store.ts',
  {
    './favorites': favoritesModels,
    './auth': { tokenStore: { /* Đọc hoặc tra cứu «get» trong phạm vi «saved-compare.test.ts». Trả về Promise khi thao tác bất đồng bộ kết thúc. */ get: async () => 'token-A' } },
  }
);

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «available».
 * Nhận «favoriteId: number», «roomTypeId: number», «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi trong mã gồm «save».
 * H05954 được tham chiếu từ api.save.
 */
function makeSavedItem(
  favoriteId: number,
  roomTypeId: number,
  overrides: Partial<FavoriteItem> & {
    propertyName?: string;
    roomTypeName?: string;
    address?: string;
    price?: number;
    areaSqm?: number;
  } = {}
): FavoriteItem {
  const available = overrides.available ?? true;
  return {
    favoriteId,
    roomTypeId,
    createdAt: overrides.createdAt,
    available,
    accommodation: available
      ? {
          propertyId: 10,
          roomTypeId,
          propertyName: overrides.propertyName ?? `Nhà trọ ${roomTypeId}`,
          roomTypeName: overrides.roomTypeName ?? `Phòng ${roomTypeId}`,
          address: overrides.address ?? 'Thạch Hòa, Thạch Thất, Hà Nội',
          price: overrides.price ?? 2_500_000,
          areaSqm: overrides.areaSqm ?? 22,
          availableRooms: 2,
          verificationStatus: 'APPROVED',
        }
      : null,
  };
}

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «'capacity' in overrides», «'deposit' in overrides», «'electricityPrice' in overrides».
 * Nhận «roomTypeId: number», «overrides: Partial<AccommodationDetail> = {}» từ bên gọi.
 */
function makeDetail(
  roomTypeId: number,
  overrides: Partial<AccommodationDetail> = {}
): AccommodationDetail {
  return {
    summary: {
      propertyId: roomTypeId * 10,
      roomTypeId,
      propertyName: `Nhà trọ ${roomTypeId}`,
      roomTypeName: `Studio ${roomTypeId}`,
      address: 'Tân Xã, Thạch Thất, Hà Nội',
      price: 3_000_000,
      areaSqm: 24,
      capacity: 2,
      availableRooms: 2,
      verificationStatus: 'APPROVED',
      availabilityConfirmedAt: '2026-10-15T10:00:00Z',
      availabilityStale: false,
      distanceKm: 0.8,
      ...overrides.summary,
    },
    capacity: 'capacity' in overrides ? overrides.capacity : 2,
    deposit: 'deposit' in overrides ? overrides.deposit : 3_000_000,
    electricityPrice: 'electricityPrice' in overrides ? overrides.electricityPrice : 3_500,
    waterPrice: 'waterPrice' in overrides ? overrides.waterPrice : 25_000,
    internetPrice: 'internetPrice' in overrides ? overrides.internetPrice : 100_000,
    servicePrice: 'servicePrice' in overrides ? overrides.servicePrice : 0,
    amenities: overrides.amenities ?? ['airConditioner', 'waterHeater'],
    propertyAmenities: overrides.propertyAmenities ?? ['parking', 'camera'],
    selectedRules: overrides.selectedRules ?? ['noSmoking'],
    rules: 'rules' in overrides ? overrides.rules : undefined,
    nearby: overrides.nearby ?? 'Gần Đại học FPT Hòa Lạc',
    publishedAt: 'publishedAt' in overrides ? overrides.publishedAt : '2026-09-01T00:00:00Z',
    gallery: overrides.gallery ?? [],
    propertyGallery: overrides.propertyGallery ?? [],
    roomTypes: overrides.roomTypes ?? [],
    reviews:
      'reviews' in overrides
        ? overrides.reviews
        : { averageRating: 4.8, totalReviews: 12, ratingCounts: [0, 0, 1, 2, 9] },
  };
}

test('filterAndSortSavedRooms supports Vietnamese accent-insensitive search and newest saved order', () => {
  const items: FavoriteItem[] = [
    makeSavedItem(10, 1, {
      propertyName: 'Nhà trọ Bình Minh',
      roomTypeName: 'Phòng gác lửng',
      address: 'Tân Xã, Thạch Thất',
      price: 2_800_000,
      areaSqm: 20,
      createdAt: '2026-10-01T08:00:00Z',
    }),
    makeSavedItem(11, 2, {
      propertyName: 'Trọ Hòa Lạc Xanh',
      roomTypeName: 'Studio Ban Công',
      address: 'Thạch Hòa, Thạch Thất',
      price: 3_600_000,
      areaSqm: 28,
      createdAt: '2026-10-10T09:00:00Z',
    }),
    makeSavedItem(12, 3, {
      available: false,
      createdAt: '2026-10-12T09:00:00Z',
    }),
  ];

  // Newest sort strictly uses saved timestamp (including unavailable item)
  const newest = savedRooms.filterAndSortSavedRooms(items, '', 'newest');
  assert.deepEqual(
    Array.from(newest, i => i.roomTypeId),
    [3, 2, 1]
  );

  // Price ascending sinks unavailable room to the end
  const priceAsc = savedRooms.filterAndSortSavedRooms(items, '', 'price-asc');
  assert.deepEqual(
    Array.from(priceAsc, i => i.roomTypeId),
    [1, 2, 3]
  );

  // Area descending sinks unavailable room to the end
  const areaDesc = savedRooms.filterAndSortSavedRooms(items, '', 'area-desc');
  assert.deepEqual(
    Array.from(areaDesc, i => i.roomTypeId),
    [2, 1, 3]
  );

  // Accent-insensitive Vietnamese search matches "hoa lac" and "gac lung"
  const byArea = savedRooms.filterAndSortSavedRooms(items, 'hoa lac', 'newest');
  assert.deepEqual(
    Array.from(byArea, i => i.roomTypeId),
    [2]
  );
  const byType = savedRooms.filterAndSortSavedRooms(items, 'gac lung', 'newest');
  assert.deepEqual(
    Array.from(byType, i => i.roomTypeId),
    [1]
  );

  // Only available items count toward compare eligibility
  assert.equal(savedRooms.countEligibleForCompare(items), 2);
});

test('buildComparisonSections returns 7 structured groups with honest missing values and objective highlights', () => {
  const detailA = makeDetail(1, {
    summary: {
      propertyId: 10,
      roomTypeId: 1,
      propertyName: 'Nhà trọ A',
      roomTypeName: 'Phòng A',
      address: 'Tân Xã',
      price: 2_500_000,
      areaSqm: 22,
      capacity: 2,
      availableRooms: 3,
      verificationStatus: 'APPROVED',
      distanceKm: 0.5,
    },
    deposit: 2_500_000,
    electricityPrice: 3_500,
    waterPrice: 20_000,
    internetPrice: 0,
    servicePrice: undefined,
    amenities: ['airConditioner', 'balcony'],
    propertyAmenities: ['parking', 'drying'],
    selectedRules: ['quietHours:22:30', 'noSmoking', 'noUnsafeStoves', 'residenceRegistration', 'cleanliness', 'noPets', 'unknownRule'],
    rules: 'Đóng cổng sau 23 giờ.',
    reviews: { averageRating: 4.7, totalReviews: 6, ratingCounts: [0, 0, 0, 2, 4] },
  });

  const detailB = makeDetail(2, {
    summary: {
      propertyId: 20,
      roomTypeId: 2,
      propertyName: 'Nhà trọ B',
      roomTypeName: 'Phòng B',
      address: 'Thạch Hòa',
      price: 3_200_000,
      areaSqm: 30,
      capacity: 2,
      availableRooms: 1,
      verificationStatus: 'PENDING',
      distanceKm: 1.4,
    },
    deposit: 3_200_000,
    electricityPrice: 3_500,
    waterPrice: undefined,
    internetPrice: 100_000,
    servicePrice: undefined,
    amenities: ['airConditioner'],
    propertyAmenities: ['parking', 'elevator'],
    selectedRules: [],
    rules: undefined,
    reviews: { averageRating: null, totalReviews: 0, ratingCounts: [] },
  });

  const columns = [
    {
      ref: {
        propertyId: 10,
        roomTypeId: 1,
        propertyName: 'Nhà trọ A',
        roomTypeName: 'Phòng A',
        price: 2_500_000,
      },
      status: 'ready' as const,
      data: detailA,
    },
    {
      ref: {
        propertyId: 20,
        roomTypeId: 2,
        propertyName: 'Nhà trọ B',
        roomTypeName: 'Phòng B',
        price: 3_200_000,
      },
      status: 'ready' as const,
      data: detailB,
    },
  ];

  const sections = roomComparison.buildComparisonSections(columns, true, false);
  assert.deepEqual(
    Array.from(sections, s => s.id),
    ['pricing', 'roomInfo', 'location', 'roomAmenities', 'propertyAmenities', 'rules', 'trust']
  );
  assert.equal(
    sections.find(s => s.id === 'propertyAmenities')?.rows.find(r => r.key === 'prop-drying')?.label,
    'Sân phơi đồ có mái che'
  );
  assert.equal(
    sections.find(s => s.id === 'rules')?.rows[0]?.cells[0]?.text,
    [
      'Giờ trật tự từ 22:30',
      'Không hút thuốc trong nhà',
      'Nghiêm cấm bếp than/ga mini',
      'Đăng ký tạm trú đầy đủ',
      'Giữ vệ sinh chung',
      'Không nuôi thú cưng',
      'Đóng cổng sau 23 giờ.',
    ].join('\n')
  );

  // Price highlights min (room A); equal electricity price highlights NEITHER
  const pricing = sections.find(s => s.id === 'pricing')!;
  const priceRow = pricing.rows.find(r => r.key === 'price')!;
  assert.equal(priceRow.cells[0].best, true);
  assert.equal(priceRow.cells[1].best, false);

  const elecRow = pricing.rows.find(r => r.key === 'electricityPrice')!;
  assert.equal(elecRow.cells[0].best, false);
  assert.equal(elecRow.cells[1].best, false);
  assert.equal(elecRow.different, false);

  // Missing water price shows honest missing label, never 0 or fabricated unit
  const waterRow = pricing.rows.find(r => r.key === 'waterPrice')!;
  assert.equal(waterRow.cells[1].text, roomComparison.MISSING_LABEL);
  assert.equal(waterRow.cells[1].missing, true);

  // Undeclared amenity is marked unknown ("Chưa cập nhật"), NOT "Không có"
  const roomAmenities = sections.find(s => s.id === 'roomAmenities')!;
  const balconyRow = roomAmenities.rows.find(r => r.key === 'room-balcony')!;
  assert.equal(balconyRow.cells[0].kind, 'yes');
  assert.equal(balconyRow.cells[1].kind, 'unknown');
  assert.equal(balconyRow.cells[1].text, roomComparison.UNDECLARED_AMENITY_LABEL);

  // Trust section shows honest "Chưa có đánh giá" when totalReviews === 0
  const trust = sections.find(s => s.id === 'trust')!;
  const ratingRow = trust.rows.find(r => r.key === 'rating')!;
  assert.equal(ratingRow.cells[0].text, '4.7/5 (6 lượt)');
  assert.equal(ratingRow.cells[1].text, 'Chưa có đánh giá');

  // onlyDifferences=true removes identical rows AND hides empty sections
  const diffOnly = roomComparison.buildComparisonSections(columns, true, true);
  for (const section of diffOnly) {
    assert.ok(section.rows.length > 0);
    assert.ok(section.rows.every(r => r.different));
  }
  const diffPricing = diffOnly.find(s => s.id === 'pricing')!;
  assert.equal(
    diffPricing.rows.some(r => r.key === 'electricityPrice'),
    false
  );
  assert.equal(
    diffPricing.rows.some(r => r.key === 'servicePrice'),
    false
  );
});

test('FavoritesStore save increments total/items immediately and loadAll fetches every page', async () => {
  const rows = Array.from({ length: 18 }, (_, i) => makeSavedItem(i + 101, i + 1));
  const fetchedPages: number[] = [];
  const api: FavoritesApi = {
    /*
     * Điểm gọi chính gồm «fetchedPages.push», «rows.slice».
     * Nhận «page» · trang kết quả từ bên gọi.
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    list: async page => {
      fetchedPages.push(page);
      return {
        items: rows.slice(page * 15, (page + 1) * 15),
        page,
        size: 15,
        totalElements: rows.length,
        totalPages: Math.ceil(rows.length / 15),
      };
    },
    /*
     * Xử lý «states» trong phạm vi «saved-compare.test.ts».
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    states: async () => ({}),
    /*
     * Điểm gọi chính gồm «makeSavedItem», «rows.unshift».
     * Nhận «roomTypeId» từ bên gọi.
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    save: async roomTypeId => {
      const created = makeSavedItem(999, roomTypeId, { createdAt: '2026-11-24T10:00:00Z' });
      rows.unshift(created);
      return created;
    },
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «idx >= 0».
     * Nhận «favoriteId» từ bên gọi.
     * Điểm gọi chính gồm «rows.findIndex», «rows.splice».
     */
    remove: async favoriteId => {
      const idx = rows.findIndex(r => r.favoriteId === favoriteId);
      if (idx >= 0) rows.splice(idx, 1);
    },
  };

  const store = new FavoritesStore(true, api, async () => 'token-A', () => {}, 'account-A');
  await store.loadAll();
  assert.deepEqual(fetchedPages, [0, 1]);
  assert.equal(store.getSnapshot().items.length, 18);
  assert.equal(store.getSnapshot().total, 18);

  // Saving a brand-new room increments total and prepends to items immediately
  await store.toggle(77);
  assert.equal(store.getSnapshot().total, 19);
  assert.equal(store.getSnapshot().states[77], 999);
  assert.equal(store.getSnapshot().items[0].roomTypeId, 77);

  // Removing it decrements total back to 18
  await store.toggle(77);
  assert.equal(store.getSnapshot().total, 18);
  assert.equal(store.getSnapshot().states[77], undefined);
});
