/*
 * Module Nhà trọ, phòng và tìm kiếm · Kiểm thử.
 * Bao phủ các hành vi của phòng qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «room-comparison.js».
 * Điểm đọc đầu tiên gồm «getItem», «ok», «row», «findRow».
 * room-comparison.test.js · F00887 · docs/modules/M05.md.
 */
import test,{after} from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  comparisonGroups,
  comparisonRows,
  computeComparisonSummary,
  countFavoriteStatuses,
  estimateMonthlyCost,
  filterAndSortFavorites,
  loadComparison,
  parseComparisonIds,
} from '../src/services/room-comparison.js';
const original=globalThis.fetch;
after(()=>{globalThis.fetch=original;});
globalThis.sessionStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi phòng. */ getItem:()=> 'comparison-test-token'};
globalThis.localStorage={/* Đọc hoặc tra cứu «getItem» trong phạm vi phòng. */ getItem:()=>null};
const summary={propertyId:12,roomTypeId:34,propertyName:'Công khai',roomTypeName:'Studio',address:'Tân Xã',price:2000000,areaSqm:25,verificationStatus:'APPROVED',availableRooms:1,imageUrl:null};
const favorite={favoriteId:8,roomTypeId:34,createdAt:'2026-11-05T10:00:00',available:true,accommodation:summary};
const detail={summary,gallery:[],amenities:[],propertyAmenities:[],selectedRules:[],similar:[],reviews:{totalReviews:0,averageRating:null,ratingCounts:[0,0,0,0,0],latest:[]},publicContact:null};
/*
 * Xử lý «ok» trong phạm vi phòng.
 * Nhận «data» từ bên gọi.
 */
const ok=data=>new Response(JSON.stringify({success:true,data}));

test('comparison accepts at most four unique positive safe IDs and rejects crafted oversized selections',()=>{
 assert.deepEqual(parseComparisonIds('1,2,3,4'),{ids:[1,2,3,4],error:''});
 assert.deepEqual(parseComparisonIds('1,1,2').ids,[1,2]);
 for(const value of ['1,2,3,4,5','0,2','-1,2','abc,2','1.2,2','9007199254740992,2'])assert.ok(parseComparisonIds(value).error);
});
test('reads the owned favorite before fetching current public detail, with authorization only on private API',async()=>{
 const calls=[];
 globalThis.fetch=async(url,options)=>{calls.push(url);if(url==='/api/favorites/8'){assert.equal(options.headers.Authorization,'Bearer comparison-test-token');return ok(favorite);}assert.equal(options.headers.Authorization,undefined);return ok(detail);};
 const column=await loadComparison(8);
 assert.deepEqual(calls,['/api/favorites/8','/api/properties/12/room-types/34/details']);assert.equal(column.status,'ready');assert.equal(column.data.price,2000000);
});
test('hidden or other-account favorites and newly hidden detail yield no retained private or stale summary',async()=>{
 let calls=0;globalThis.fetch=async()=>{calls++;return ok({...favorite,available:false,accommodation:null});};
 assert.deepEqual(await loadComparison(8),{favoriteId:8,status:'unavailable'});assert.equal(calls,1);
 globalThis.fetch=async()=>new Response(JSON.stringify({success:false}),{status:404});
 assert.deepEqual(await loadComparison(8),{favoriteId:8,status:'unavailable'});
 globalThis.fetch=async url=>url==='/api/favorites/8'?ok(favorite):new Response(JSON.stringify({success:false}),{status:404});
 assert.deepEqual(await loadComparison(8),{favoriteId:8,status:'unavailable'});
});
test('API errors are retryable errors; abort stays an abort',async()=>{
 globalThis.fetch=async()=>new Response(JSON.stringify({success:false,message:'Thử lại'}),{status:500});
 assert.deepEqual(await loadComparison(8),{favoriteId:8,status:'error',error:'Thử lại'});
 globalThis.fetch=async()=>{throw new DOMException('Aborted','AbortError');};
 await assert.rejects(loadComparison(8),error=>error.name==='AbortError');
});
test('cost comparison preserves missing fees and a zero deposit, highlights only actual comparable numbers',()=>{
 const columns=[{status:'ready',data:{...summary,deposit:0,capacity:null,amenities:['balcony'],propertyAmenities:[],selectedRules:[]}},
  {status:'ready',data:{...summary,price:2500000,areaSqm:30,deposit:null,capacity:2,amenities:[],propertyAmenities:[],selectedRules:[]}}];
 /*
  * Điểm gọi chính gồm «rows.find».
  * Nhận «key» từ bên gọi.
  */
 const rows=comparisonRows(columns),row=key=>rows.find(row=>row.key===key);
 assert.equal(row('price').cells[0].best,true);assert.equal(row('areaSqm').cells[1].best,true);
 assert.equal(row('deposit').cells[0].text,'0 đ');assert.equal(row('deposit').cells[1].text,'Chưa cập nhật');
 assert.equal(row('upfront').cells[0].text,'2.000.000 đ');assert.equal(row('upfront').cells[1].text,'Chưa cập nhật');assert.equal(row('upfront').cells[0].best,false);
 assert.equal(row('electricityPrice').different,false);assert.equal(row('amenity-balcony').different,true);assert.equal(row('amenity-balcony').cells[1].text,'Chưa ghi nhận');
 assert.equal(row('availableRooms').different,false);
});

test('favorites filtering and sorting handle availability counts, price/area sort, and unavailable items', () => {
  const favs = [
    { favoriteId: 1, roomTypeId: 11, createdAt: '2026-11-01T10:00:00', available: true, accommodation: { ...summary, roomTypeId: 11, price: 3200000, areaSqm: 28, availableRooms: 2 } },
    { favoriteId: 2, roomTypeId: 12, createdAt: '2026-11-05T10:00:00', available: true, accommodation: { ...summary, roomTypeId: 12, price: 2100000, areaSqm: 22, availableRooms: 0 } },
    { favoriteId: 3, roomTypeId: 13, createdAt: '2026-11-03T10:00:00', available: true, accommodation: { ...summary, roomTypeId: 13, price: 2600000, areaSqm: 34, availableRooms: 1 } },
    { favoriteId: 4, roomTypeId: 14, createdAt: '2026-11-06T10:00:00', available: false, accommodation: null },
  ];
  assert.deepEqual(countFavoriteStatuses(favs), { all: 4, available: 2, full: 1, unavailable: 1 });
  assert.deepEqual(filterAndSortFavorites(favs, { availabilityFilter: 'available', sortBy: 'newest' }).map(f => f.favoriteId), [3, 1]);
  assert.deepEqual(filterAndSortFavorites(favs, { availabilityFilter: 'full', sortBy: 'newest' }).map(f => f.favoriteId), [2]);
  assert.deepEqual(filterAndSortFavorites(favs, { availabilityFilter: 'all', sortBy: 'price-asc' }).map(f => f.favoriteId), [2, 3, 1, 4]);
  assert.deepEqual(filterAndSortFavorites(favs, { availabilityFilter: 'all', sortBy: 'price-desc' }).map(f => f.favoriteId), [1, 3, 2, 4]);
  assert.deepEqual(filterAndSortFavorites(favs, { availabilityFilter: 'all', sortBy: 'area-desc' }).map(f => f.favoriteId), [3, 1, 2, 4]);
});

test('grouped comparison enforces 6 groups, never compares mismatched water billing methods, and preserves undetermined differences', () => {
  const colA = {
    favoriteId: 1,
    status: 'ready',
    data: {
      ...summary,
      roomTypeName: 'Studio A',
      price: 2500000,
      deposit: 2500000,
      areaSqm: 25,
      electricityPrice: 3800,
      waterPrice: 30000,
      waterCalculationMethod: 'METER_BASED',
      internetPrice: 100000,
      servicePrice: 50000,
      distanceKm: 1.2,
      amenities: ['airConditioner', 'balcony'],
      propertyAmenities: ['camera', 'flexibleHours'],
      selectedRules: ['noSmoking'],
    },
  };
  const colB = {
    favoriteId: 2,
    status: 'ready',
    data: {
      ...summary,
      roomTypeName: 'Studio B',
      price: 2900000,
      deposit: 2000000,
      areaSqm: 32,
      electricityPrice: 3800,
      waterPrice: 80000,
      waterCalculationMethod: 'PER_PERSON',
      internetPrice: 100000,
      servicePrice: 70000,
      distanceKm: 0.8,
      amenities: ['airConditioner'],
      propertyAmenities: ['camera', 'fireSafety'],
      selectedRules: ['pets'],
    },
  };

  const groups = comparisonGroups([colA, colB], { origin: { originLat: 21.01354, originLng: 105.52522 } });
  assert.deepEqual(groups.map(g => g.id), ['costs', 'roomInfo', 'location', 'amenities', 'security', 'rules']);
  assert.equal(groups[0].defaultOpen, true);
  assert.equal(groups[1].defaultOpen, true);
  assert.equal(groups[2].defaultOpen, false);

  /*
   * Điểm gọi chính gồm «find», «groups.flatMap».
   * Nhận «key» từ bên gọi.
   */
  const findRow = key => groups.flatMap(g => g.rows).find(r => r.key === key);
  assert.equal(findRow('price').cells[0].best, true);
  assert.equal(findRow('deposit').cells[1].best, true);
  assert.equal(findRow('areaSqm').cells[1].best, true);
  assert.equal(findRow('distanceKm').cells[1].best, true);
  // Water methods differ (METER_BASED vs PER_PERSON) -> must NOT highlight either as better!
  assert.equal(findRow('waterPrice').cells[0].best, false);
  assert.equal(findRow('waterPrice').cells[1].best, false);
  // Same determined values -> different === false (hidden when showDifferencesOnly is on)
  assert.equal(findRow('electricityPrice').different, false);
  assert.equal(findRow('amenity-airConditioner').different, false);
  assert.equal(findRow('security-camera').different, false);
  // Undetermined rows stay visible (never turned into 'Không có' or falsely assumed identical)
  assert.equal(findRow('amenity-balcony').cells[1].text, 'Chưa cập nhật');
  assert.equal(findRow('amenity-balcony').different, true);
  assert.equal(findRow('amenity-wardrobe').different, true);
});

test('monthly cost estimator handles all water billing methods, separates deposit, and never defaults missing fees to zero', () => {
  const meterRoom = {
    price: 2500000,
    deposit: 2500000,
    electricityPrice: 3800,
    waterPrice: 30000,
    waterCalculationMethod: 'METER_BASED',
    internetPrice: 100000,
    servicePrice: 50000,
  };
  const perPersonRoom = {
    price: 2400000,
    deposit: 2400000,
    electricityPrice: 4000,
    waterPrice: 80000,
    waterCalculationMethod: 'PER_PERSON',
    internetPrice: 100000,
    servicePrice: 60000,
  };
  const incompleteRoom = {
    price: 2200000,
    deposit: null,
    electricityPrice: 3800,
    waterPrice: null,
    internetPrice: null,
    servicePrice: 50000,
  };

  const estA = estimateMonthlyCost(meterRoom, { people: 2, kwh: 100, waterCubicMeters: 5 });
  // 2,500,000 + 380,000 + 150,000 + 100,000 + 100,000 = 3,230,000 (deposit kept separate!)
  assert.equal(estA.complete, true);
  assert.equal(estA.totalMonthly, 3230000);
  assert.equal(estA.deposit, 2500000);
  assert.equal(estA.initialTotal, 5000000);

  const estB = estimateMonthlyCost(perPersonRoom, { people: 2, kwh: 100, waterCubicMeters: 5 });
  // 2,400,000 + 400,000 + 160,000 + 100,000 + 120,000 = 3,180,000
  assert.equal(estB.complete, true);
  assert.equal(estB.totalMonthly, 3180000);

  const estC = estimateMonthlyCost(incompleteRoom, { people: 1, kwh: 100, waterCubicMeters: 5 });
  assert.equal(estC.complete, false);
  assert.equal(estC.totalMonthly, null);
  assert.deepEqual(estC.missingItems, ['Tiền nước', 'Internet']);
  assert.equal(estC.partialMonthly, 2200000 + 380000 + 50000);
  assert.equal(estC.initialTotal, null);

  const summaryData = computeComparisonSummary(
    [
      { favoriteId: 1, status: 'ready', data: { ...summary, roomTypeName: 'A', ...meterRoom, areaSqm: 25 } },
      { favoriteId: 2, status: 'ready', data: { ...summary, roomTypeName: 'B', ...perPersonRoom, areaSqm: 30 } },
    ],
    { people: 2, kwh: 100, waterCubicMeters: 5 }
  );
  assert.equal(summaryData.lowestPrice.value, 2400000);
  assert.equal(summaryData.lowestPrice.diff, 100000);
  assert.equal(summaryData.largestArea.value, 30);
  assert.equal(summaryData.largestArea.diff, 5);
  assert.equal(summaryData.lowestEstimatedMonthly.value, 3180000);
  assert.equal(summaryData.lowestEstimatedMonthly.diff, 50000);
});

test('comparison page uses full-width layout, removes nested vertical table scrolling, and renders compact sticky header', () => {
  const jsx = fs.readFileSync(new URL('../src/pages/public/RoomComparisonPage.jsx', import.meta.url), 'utf8');
  const css = fs.readFileSync(new URL('../src/styles/room-comparison.css', import.meta.url), 'utf8');

  // Full-width container instead of narrow .container
  assert.doesNotMatch(jsx, /className="nh-cmp-page container"/);
  assert.match(css, /\.prototype-home\s+\.nh-cmp-page\s*\{[\s\S]*max-width:\s*1800px;/);

  // Zero nested vertical scrollbars or viewport-height table caps
  const wrapBlock = css.match(/\.nh-cmp-table-wrap\s*\{[\s\S]*?\}/);
  assert.ok(wrapBlock, 'expected .nh-cmp-table-wrap rule');
  assert.doesNotMatch(wrapBlock[0], /max-height|overflow-y\s*:\s*(auto|scroll)|overflow\s*:\s*(auto|scroll)|100vh|78vh/);

  // Capped photo height (160-200px desktop) and compact sticky header via IntersectionObserver + ResizeObserver
  assert.match(css, /\.nh-cmp-col-media\s*\{[\s\S]*height:\s*176px;/);
  assert.match(css, /\.nh-cmp-sticky-bar\s*\{[\s\S]*position:\s*fixed;/);
  assert.match(jsx, /IntersectionObserver/);
  assert.match(jsx, /ResizeObserver/);
  assert.match(jsx, /Mở tất cả/);
  assert.match(jsx, /Thu gọn tất cả/);
});
