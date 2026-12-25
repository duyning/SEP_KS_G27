import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('HOA_LAC_FIXED_POIS stores all 9 verified Hòa Lạc POIs (3 existing + 6 new) with exact coordinates and metadata', async () => {
  const { HOA_LAC_FIXED_POIS } = await import('../src/config/hoaLacFixedPois.js');

  assert.equal(HOA_LAC_FIXED_POIS.length, 9);
  assert.deepEqual(
    HOA_LAC_FIXED_POIS.map(p => ({
      id: p.id,
      name: p.name,
      category: p.category,
      categoryLabel: p.categoryLabel,
      latitude: p.latitude,
      longitude: p.longitude,
      icon: p.icon,
      color: p.color,
      googleMapsUrl: p.googleMapsUrl,
    })),
    [
      // 3 địa điểm cố định đợt 1 (giữ nguyên)
      {
        id: 'poi-big-trend',
        name: 'Siêu thị Big Trend',
        category: 'supermarket',
        categoryLabel: 'Siêu thị',
        latitude: 21.0090919,
        longitude: 105.517973,
        icon: 'shopping-cart',
        color: '#059669',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0090919,105.517973',
      },
      {
        id: 'poi-petrolimex',
        name: 'Trạm xăng dầu Petrolimex',
        category: 'fuel',
        categoryLabel: 'Trạm xăng',
        latitude: 21.011602,
        longitude: 105.5184466,
        icon: 'fuel',
        color: '#2563EB',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.011602,105.5184466',
      },
      {
        id: 'poi-ga-ri-phu-binh-2',
        name: 'Nhà hàng Gà Ri Phú Bình 2',
        category: 'restaurant',
        categoryLabel: 'Ăn uống',
        latitude: 21.0042827,
        longitude: 105.5193727,
        icon: 'utensils',
        color: '#EA580C',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0042827,105.5193727',
      },
      // 6 địa điểm cố định mới bổ sung đợt 2
      {
        id: 'poi-may-lang-thang-cafe',
        name: 'Mây Lang Thang Cafe',
        category: 'cafe',
        categoryLabel: 'Quán cà phê',
        latitude: 21.0008138,
        longitude: 105.520821,
        icon: 'coffee',
        color: '#92400E',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0008138,105.520821',
      },
      {
        id: 'poi-koki-chicken',
        name: 'KoKi ChicKen',
        category: 'restaurant',
        categoryLabel: 'Ăn uống',
        latitude: 21.0146861,
        longitude: 105.5190971,
        icon: 'utensils',
        color: '#EA580C',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0146861,105.5190971',
      },
      {
        id: 'poi-nha-hang-379-minh-nga-1',
        name: 'Nhà hàng 379 Minh Nga 1',
        category: 'restaurant',
        categoryLabel: 'Nhà hàng',
        latitude: 21.0207577,
        longitude: 105.5201907,
        icon: 'utensils',
        color: '#EA580C',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0207577,105.5201907',
      },
      {
        id: 'poi-ohio-bbq-hoa-lac',
        name: 'Ohio BBQ Hòa Lạc',
        category: 'restaurant',
        categoryLabel: 'Nhà hàng',
        latitude: 21.0237685,
        longitude: 105.5200895,
        icon: 'utensils',
        color: '#EA580C',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0237685,105.5200895',
      },
      {
        id: 'poi-t-mart',
        name: 'Siêu thị T-Mart',
        category: 'supermarket',
        categoryLabel: 'Siêu thị',
        latitude: 21.0252486,
        longitude: 105.5197357,
        icon: 'shopping-cart',
        color: '#059669',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0252486,105.5197357',
      },
      {
        id: 'poi-cho-hoa-lac',
        name: 'Chợ Hòa Lạc',
        category: 'market',
        categoryLabel: 'Chợ',
        latitude: 21.0270926,
        longitude: 105.5187454,
        icon: 'store',
        color: '#7C3AED',
        googleMapsUrl: 'https://www.google.com/maps/search/?api=1&query=21.0270926,105.5187454',
      },
    ]
  );
});

test('POI_FILTER_GROUPS separates Siêu thị and Chợ with zero duplicate group keys and accurate category resolution', async () => {
  const { POI_FILTER_GROUPS, resolvePoiFilterGroup } = await import(
    '../src/config/hoaLacFixedPois.js'
  );

  const keys = POI_FILTER_GROUPS.map(group => group.key);
  assert.equal(new Set(keys).size, keys.length);
  for (const requiredKey of [
    'education',
    'transport',
    'food',
    'cafe',
    'supermarket',
    'market',
    'fuel',
    'health',
    'bank',
  ]) {
    assert.ok(keys.includes(requiredKey), `Missing filter group: ${requiredKey}`);
  }

  assert.equal(resolvePoiFilterGroup('supermarket'), 'supermarket');
  assert.equal(resolvePoiFilterGroup('market'), 'market');
  assert.equal(resolvePoiFilterGroup('marketplace'), 'market');
  assert.equal(resolvePoiFilterGroup('cafe'), 'cafe');
  assert.equal(resolvePoiFilterGroup('restaurant'), 'food');
  assert.equal(resolvePoiFilterGroup('fuel'), 'fuel');
});

test('mergeFixedAndDynamicPois deduplicates accurately without merging differently named adjacent shops', async () => {
  const {
    HOA_LAC_FIXED_POIS,
    mergeFixedAndDynamicPois,
    formatStraightLineDistance,
    buildPoiDirectionsUrl,
  } = await import('../src/config/hoaLacFixedPois.js');

  const dynamicFromOsm = [
    // Duplicate by ID
    { id: 'poi-big-trend', name: 'Big Trend', category: 'supermarket', latitude: 21.009, longitude: 105.517 },
    // Duplicate by normalized name + category
    { id: 'osm-101', name: 'Sieu thi T-Mart', category: 'supermarket', latitude: 21.0253, longitude: 105.5197 },
    // Duplicate unnamed generic OSM node right next to Petrolimex (<= 45m, same group)
    { id: 'osm-202', name: 'Trạm xăng', category: 'fuel', latitude: 21.01162, longitude: 105.51845 },
    // Exact coordinate overlap (<= 10m) in same category (duplicate OSM way/node for Chợ Hòa Lạc)
    { id: 'osm-203', name: 'Khu chợ trung tâm', category: 'market', latitude: 21.027095, longitude: 105.51875 },
    // Differently named neighboring restaurant ~35m away from KoKi ChicKen along QL21 -> MUST BE KEPT!
    { id: 'osm-304', name: 'Bún Chả Cô Hoa Hòa Lạc', category: 'restaurant', latitude: 21.01498, longitude: 105.51912 },
    // Distinct valid dynamic POI (cafe) -> MUST BE KEPT!
    { id: 'osm-305', name: 'Highlands Coffee Hòa Lạc', category: 'cafe', latitude: 21.0135, longitude: 105.5255 },
  ];

  // Case 1: No room selected -> 9 fixed + 2 valid non-duplicate dynamic = 11; straightLineMeters must be null
  const noRoomMerged = mergeFixedAndDynamicPois(HOA_LAC_FIXED_POIS, dynamicFromOsm, null);
  assert.equal(noRoomMerged.length, 11);
  assert.ok(noRoomMerged.every(p => p.straightLineMeters === null));
  assert.equal(noRoomMerged[0].id, 'poi-big-trend');
  assert.equal(noRoomMerged[8].id, 'poi-cho-hoa-lac');
  assert.deepEqual(
    noRoomMerged.slice(9).map(p => p.id),
    ['osm-304', 'osm-305']
  );

  // Case 2: Room selected -> real straight-line distance computed via Haversine for all 9 fixed POIs
  const selectedRoomPoint = [21.0105, 105.5182];
  const withRoomMerged = mergeFixedAndDynamicPois(HOA_LAC_FIXED_POIS, [], selectedRoomPoint);
  assert.equal(withRoomMerged.length, 9);
  for (const poi of withRoomMerged) {
    assert.ok(Number.isFinite(poi.straightLineMeters) && poi.straightLineMeters > 0);
  }

  // Distance formatting rules (< 1km in meters, >= 1km in km)
  assert.equal(formatStraightLineDistance(348.6), '349 m');
  assert.equal(formatStraightLineDistance(1250), '1,3 km');

  // Directions URL with and without selected room origin
  assert.equal(
    buildPoiDirectionsUrl(21.0090919, 105.517973, null),
    'https://www.google.com/maps/dir/?api=1&destination=21.0090919,105.517973'
  );
  assert.equal(
    buildPoiDirectionsUrl(21.0090919, 105.517973, selectedRoomPoint),
    'https://www.google.com/maps/dir/?api=1&origin=21.0105,105.5182&destination=21.0090919,105.517973'
  );
});

test('NearbyMapPlaces, SearchMapWorkspace, and accommodation-map.css satisfy zoom label, category icon, popup, filter, z-index, and clean-HTML contracts', () => {
  const nearby = read('src/components/NearbyMapPlaces.jsx');
  const workspace = read('src/components/search/SearchMapWorkspace.jsx');
  const css = read('src/styles/accommodation-map.css');

  // Uses HOA_LAC_FIXED_POIS & mergeFixedAndDynamicPois (single config source)
  assert.match(nearby, /HOA_LAC_FIXED_POIS/);
  assert.match(nearby, /mergeFixedAndDynamicPois/);
  assert.match(nearby, /POI_FILTER_GROUPS/);

  // Zoom-aware label rendering (zoom >= 16) and icon mappings for all categories including market & cafe
  assert.match(nearby, /POI_LABEL_MIN_ZOOM\s*=\s*16/);
  assert.match(nearby, /useMapEvents/);
  assert.match(nearby, /Store/);
  assert.match(nearby, /Coffee/);
  assert.match(nearby, /ShoppingCart/);
  assert.match(nearby, /Utensils/);
  assert.match(nearby, /Fuel/);

  // Filter master toggle & checkbox inputs
  assert.match(nearby, /Tất cả tiện ích/);
  assert.match(nearby, /type="checkbox"/);

  // Leaflet [latitude, longitude] order & tooltip & popup actions
  assert.match(nearby, /position=\{\[place\.latitude,\s*place\.longitude\]\}/);
  assert.match(nearby, /<Tooltip/);
  assert.match(nearby, /<Popup[\s\S]*?minWidth=\{240\}[\s\S]*?maxWidth=\{300\}/);
  assert.match(nearby, /Tiện ích xung quanh nhà trọ/);
  assert.match(nearby, /Mở Google Maps/);
  assert.match(nearby, /Chỉ đường/);
  assert.match(nearby, /\(đường thẳng\)/);

  // Lower z-index than room price pins so POIs never obscure property price markers
  assert.match(nearby, /zIndexOffset=\{isSelected \? 120 : -120\}/);

  // Safe React rendering (no dangerouslySetInnerHTML)
  assert.doesNotMatch(nearby, /dangerouslySetInnerHTML/);

  // SearchMapWorkspace passes selectedRoomPoint & fallback Hòa Lạc center, without adding POIs to rooms list
  assert.match(workspace, /<NearbyMapPlaces[\s\S]*?selectedRoomPoint=/);
  assert.match(workspace, /AREA_CENTERS\['Tân Xã'\]/);

  // CSS: 34x34px badge marker, cafe soft cream, selected highlight, zoom label pill, 12px popup radius
  assert.match(css, /\.nh-poi-marker \.nh-poi-badge\s*\{[^}]*width:34px;\s*height:34px;/);
  assert.match(css, /\.nh-poi-marker \.nh-poi-badge\[data-category="cafe"\]/);
  assert.match(css, /\.nh-poi-marker\.is-selected \.nh-poi-badge/);
  assert.match(css, /\.nh-poi-zoom-label\s*\{/);
  assert.match(css, /\.nh-poi-leaflet-popup \.leaflet-popup-content-wrapper\s*\{[^}]*border-radius:12px;/);
});
