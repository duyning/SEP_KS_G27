/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-search-map-redesign.cjs» cho nhà trọ, phòng và tìm kiếm.
 * check-search-map-redesign.cjs · F00114 · docs/modules/M05.md.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const OUT_DIR = path.resolve(__dirname, '..', '..', 'target', 'search-map-redesign');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = process.env.SEARCH_TEST_URL || 'http://127.0.0.1:5196';

const MOCK_ITEMS = [
  {
    propertyId: 1,
    roomTypeId: 101,
    propertyName: 'Nhà trọ An Khang',
    roomTypeName: 'Phòng Studio Tiêu Chuẩn',
    address: 'Thôn 3, Tân Xã, Thạch Thất, Hà Nội',
    price: 3200000,
    areaSqm: 26,
    verificationStatus: 'APPROVED',
    availableRooms: 3,
    imageUrl: '/api/mock-photo/1',
    amenities: ['airConditioner', 'waterHeater', 'balcony', 'flexibleHours'],
    electricityPrice: 3500,
    waterPrice: 25000,
    latitude: 21.0142,
    longitude: 105.5256,
    distanceKm: 0.42,
  },
  {
    propertyId: 1,
    roomTypeId: 102,
    propertyName: 'Nhà trọ An Khang',
    roomTypeName: 'Phòng Đơn Ban Công',
    address: 'Thôn 3, Tân Xã, Thạch Thất, Hà Nội',
    price: 2400000,
    areaSqm: 20,
    verificationStatus: 'APPROVED',
    availableRooms: 2,
    imageUrl: '/api/mock-photo/2',
    amenities: ['airConditioner', 'balcony', 'flexibleHours'],
    electricityPrice: 3500,
    waterPrice: 25000,
    latitude: 21.0142,
    longitude: 105.5256,
    distanceKm: 0.42,
  },
  {
    propertyId: 2,
    roomTypeId: 201,
    propertyName: 'Hòa Lạc Green Home',
    roomTypeName: 'Phòng Gác Lửng Khép Kín',
    address: 'Gần ĐH FPT, Tân Xã, Thạch Thất',
    price: 2700000,
    areaSqm: 24,
    verificationStatus: 'APPROVED',
    availableRooms: 4,
    imageUrl: '/api/mock-photo/3',
    amenities: ['airConditioner', 'waterHeater', 'washingMachine', 'camera'],
    electricityPrice: 3600,
    waterPrice: 28000,
    latitude: 21.0178,
    longitude: 105.5295,
    distanceKm: 0.78,
  },
  {
    propertyId: 3,
    roomTypeId: 301,
    propertyName: 'Chung cư mini Bình Yên',
    roomTypeName: 'Studio Full Nội Thất',
    address: 'Xã Bình Yên, Thạch Thất, Hà Nội',
    price: 3800000,
    areaSqm: 32,
    verificationStatus: 'APPROVED',
    availableRooms: 1,
    imageUrl: '/api/mock-photo/4',
    amenities: ['airConditioner', 'balcony', 'elevator', 'fingerprint', 'fireSafety'],
    electricityPrice: 3800,
    waterPrice: 30000,
    latitude: 21.0235,
    longitude: 105.5352,
    distanceKm: 1.55,
  },
  {
    propertyId: 4,
    roomTypeId: 401,
    propertyName: 'Nhà trọ Thạch Hòa Residence',
    roomTypeName: 'Phòng Đôi Sinh Viên',
    address: 'Thôn 1, Thạch Hòa, Thạch Thất',
    price: 2100000,
    areaSqm: 22,
    verificationStatus: 'APPROVED',
    availableRooms: 0,
    imageUrl: '/api/mock-photo/5',
    amenities: ['waterHeater', 'flexibleHours'],
    electricityPrice: 3500,
    waterPrice: 25000,
    latitude: 21.0085,
    longitude: 105.5182,
    distanceKm: 0.92,
  },
  {
    propertyId: 5,
    roomTypeId: 501,
    propertyName: 'CNC Tech Apartment',
    roomTypeName: 'Căn hộ Mini 1PN',
    address: 'Đường D1, Khu Công nghệ cao Hòa Lạc',
    price: 4200000,
    areaSqm: 35,
    verificationStatus: 'APPROVED',
    availableRooms: 2,
    imageUrl: '/api/mock-photo/6',
    amenities: ['airConditioner', 'balcony', 'elevator', 'refrigerator', 'kitchen'],
    electricityPrice: 3800,
    waterPrice: 30000,
    latitude: 21.0022,
    longitude: 105.5364,
    distanceKm: 1.85,
  },
  {
    propertyId: 6,
    roomTypeId: 601,
    propertyName: 'Nhà trọ Tân Xã Cozy',
    roomTypeName: 'Phòng Khép Kín Giá Rẻ',
    address: 'Ngõ 12, Tân Xã, Thạch Thất',
    price: 1450000,
    areaSqm: 18,
    verificationStatus: 'APPROVED',
    availableRooms: 5,
    imageUrl: '/api/mock-photo/7',
    amenities: ['flexibleHours', 'camera'],
    electricityPrice: 3500,
    waterPrice: 25000,
    latitude: 21.0156,
    longitude: 105.5221,
    distanceKm: 0.54,
  },
];

const MOCK_PHOTO_SVGS = [
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="#e6f7f4"/><rect x="40" y="60" width="260" height="280" rx="16" fill="#0d9488" fill-opacity="0.18"/><rect x="340" y="90" width="250" height="220" rx="16" fill="#0f766e" fill-opacity="0.22"/><rect x="80" y="230" width="480" height="80" rx="12" fill="#ffffff" fill-opacity="0.75"/></svg>',
  '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400"><rect width="640" height="400" fill="#f0f9ff"/><rect x="60" y="70" width="520" height="260" rx="18" fill="#0284c7" fill-opacity="0.14"/><rect x="120" y="130" width="180" height="140" rx="12" fill="#0d9488" fill-opacity="0.28"/></svg>',
];

const OSM_TILE_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 960 } });
    const pageErrors = [];
    const googleRequests = [];

    page.on('pageerror', err => pageErrors.push(err.message));
    page.on('request', req => {
      if (/maps\.googleapis\.com/i.test(req.url())) googleRequests.push(req.url());
    });

    await page.route('https://tile.openstreetmap.org/**', route =>
      route.fulfill({ contentType: 'image/png', body: OSM_TILE_PNG })
    );

    let apiMode = 'normal';
    const favoriteStore = new Map();
    let nextFavoriteId = 500;

    await page.addInitScript(() => {
      window.sessionStorage.setItem('hlrcs_access_token', 'search-e2e-token');
    });

    await page.route('**/api/**', async route => {
      const req = route.request();
      const method = req.method();
      const url = new URL(req.url());
      if (url.pathname === '/api/auth/me') {
        return route.fulfill({
          json: {
            success: true,
            data: { userId: 42, fullName: 'Nguyễn Minh Quân', email: 'quan@example.com', role: 'USER' },
          },
        });
      }
      if (url.pathname === '/api/favorites/state') {
        const ids = (url.searchParams.get('roomTypeIds') || '').split(',').filter(Boolean).map(Number);
        const items = ids
          .filter(id => favoriteStore.has(id))
          .map(id => ({ roomTypeId: id, favoriteId: favoriteStore.get(id) }));
        return route.fulfill({ json: { success: true, data: { items, total: favoriteStore.size } } });
      }
      if (url.pathname === '/api/favorites' && method === 'POST') {
        const body = req.postDataJSON();
        const favId = ++nextFavoriteId;
        favoriteStore.set(body.roomTypeId, favId);
        return route.fulfill({ json: { success: true, data: { favoriteId: favId, roomTypeId: body.roomTypeId } } });
      }
      if (url.pathname.startsWith('/api/favorites/') && method === 'DELETE') {
        const favId = Number(url.pathname.split('/').pop());
        for (const [k, v] of favoriteStore.entries()) {
          if (v === favId) favoriteStore.delete(k);
        }
        return route.fulfill({ json: { success: true, data: null } });
      }
      if (url.pathname === '/api/notifications/unread-count') {
        return route.fulfill({ json: { success: true, data: { unreadCount: 0 } } });
      }
      if (url.pathname.startsWith('/api/mock-photo/')) {
        const idx = Number(url.pathname.split('/').pop()) || 0;
        return route.fulfill({
          contentType: 'image/svg+xml',
          body: MOCK_PHOTO_SVGS[idx % MOCK_PHOTO_SVGS.length],
        });
      }
      if (url.pathname === '/api/properties/location/nearby') {
        return route.fulfill({
          json: {
            success: true,
            data: {
              places: [
                { id: 'p1', name: 'Đại học FPT Hòa Lạc', category: 'university', latitude: 21.0135, longitude: 105.5252, distanceMeters: 420 },
              ],
            },
          },
        });
      }
      if (url.pathname === '/api/properties/search') {
        if (apiMode === 'error') {
          return route.fulfill({ status: 500, json: { success: false, message: 'Không thể kết nối máy chủ.' } });
        }
        if (apiMode === 'empty') {
          return route.fulfill({ json: { success: true, data: { items: [], page: 0, size: 6, totalElements: 0, totalPages: 0 } } });
        }
        const p = url.searchParams;
        let list = [...MOCK_ITEMS];
        const q = (p.get('q') || '').trim().toLowerCase();
        if (q) {
          list = list.filter(
            item =>
              item.propertyName.toLowerCase().includes(q)
              || item.roomTypeName.toLowerCase().includes(q)
              || item.address.toLowerCase().includes(q)
          );
        }
        const loc = p.get('location') || 'all';
        if (loc === 'tan-xa') list = list.filter(i => i.address.includes('Tân Xã'));
        if (loc === 'binh-yen') list = list.filter(i => i.address.includes('Bình Yên'));
        if (loc === 'thach-hoa') list = list.filter(i => i.address.includes('Thạch Hòa'));
        if (loc === 'cnc') list = list.filter(i => i.address.includes('Công nghệ cao'));

        const price = p.get('price') || 'all';
        if (price === 'under-15') list = list.filter(i => i.price < 1500000);
        if (price === '15-25') list = list.filter(i => i.price >= 1500000 && i.price <= 2500000);
        if (price === '25-35') list = list.filter(i => i.price > 2500000 && i.price <= 3500000);
        if (price === 'above-35') list = list.filter(i => i.price > 3500000);

        const reqAmenities = (p.get('amenities') || '').split(',').filter(Boolean);
        if (reqAmenities.length) {
          list = list.filter(i => reqAmenities.every(k => i.amenities.includes(k)));
        }
        if (p.get('availableOnly') === 'true') {
          list = list.filter(i => i.availableRooms > 0);
        }
        const radiusKm = Number(p.get('radiusKm'));
        if (Number.isFinite(radiusKm) && radiusKm > 0) {
          list = list.filter(i => i.distanceKm <= radiusKm);
        }
        const sort = p.get('sort') || 'recommended';
        if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
        if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
        if (sort === 'nearest') list.sort((a, b) => a.distanceKm - b.distanceKm);

        const current = Number(p.get('page') || 0);
        const size = Number(p.get('size') || 6);
        return route.fulfill({
          json: {
            success: true,
            data: {
              items: list.slice(current * size, (current + 1) * size),
              page: current,
              size,
              totalElements: list.length,
              totalPages: Math.ceil(list.length / size),
            },
          },
        });
      }
      if (url.pathname.endsWith('/details')) {
        const id = Number(url.pathname.match(/room-types\/(\d+)/)?.[1]);
        const summary = MOCK_ITEMS.find(i => i.roomTypeId === id) || MOCK_ITEMS[0];
        return route.fulfill({
          json: {
            success: true,
            data: {
              summary,
              gallery: [],
              propertyGallery: [],
              roomTypes: [summary],
              amenities: summary.amenities,
              propertyAmenities: [],
              selectedRules: [],
              similar: [],
              reviews: { totalReviews: 0, averageRating: null, ratingCounts: [0, 0, 0, 0, 0], latest: [] },
              publicContact: null,
            },
          },
        });
      }
      return route.fulfill({ status: 404, json: { success: false } });
    });

    // 1. LIST VIEW CHECKS
    await page.goto(`${BASE_URL}/search`);
    await page.locator('.room-card').first().waitFor();
    assert.equal(await page.locator('.room-card').count(), 6);
    assert.equal(await page.locator('#resultsCount strong').innerText(), '7');

    // Screenshot desktop list view
    await page.screenshot({ path: path.join(OUT_DIR, 'list-desktop-1440.png'), fullPage: false });

    // Quick chip: Trong 1 km từ ĐH FPT
    await page.getByRole('button', { name: 'Trong 1 km từ ĐH FPT' }).click();
    await page.waitForFunction(() => document.querySelector('#resultsCount strong')?.textContent === '5');
    assert.equal(await page.getByLabel('Sắp xếp theo:', { exact: true }).inputValue(), 'nearest');

    // Open Advanced Filter Drawer & apply filter
    await page.locator('#btnToggleAdv').click();
    await page.locator('.nh-filter-drawer').waitFor();
    await page.screenshot({ path: path.join(OUT_DIR, 'filter-drawer-1440.png'), fullPage: false });
    await page.locator('#drawer-available-only').check();
    await page.locator('.nh-drawer-btn-apply').click();
    await page.waitForFunction(() => document.querySelector('#resultsCount strong')?.textContent === '4');
    assert.equal(await page.locator('#btnToggleAdv .nh-filter-count-badge').innerText(), '1');

    // Clear all filters
    await page.getByRole('button', { name: 'Xóa tất cả', exact: true }).click();
    await page.waitForFunction(() => document.querySelector('#resultsCount strong')?.textContent === '7');

    // 2. SWITCH TO MAP VIEW
    await page.getByRole('link', { name: 'Bản đồ', exact: true }).click();
    await page.waitForURL('**/map**');
    await page.locator('.nh-map-list-card').first().waitFor();
    await page.locator('.leaflet-container').waitFor();
    await page.waitForTimeout(450);

    // Check split layout ratio (~33% left, ~67% right)
    const layoutMetrics = await page.evaluate(() => {
      const left = document.querySelector('.nh-map-sidebar').getBoundingClientRect();
      const right = document.querySelector('.nh-map-canvas-wrap').getBoundingClientRect();
      return { leftW: left.width, rightW: right.width, height: right.height };
    });
    assert.ok(layoutMetrics.leftW >= 320 && layoutMetrics.leftW <= 460, `Unexpected left width: ${layoutMetrics.leftW}`);
    assert.ok(layoutMetrics.rightW > layoutMetrics.leftW * 1.5, 'Map should occupy ~66% width');
    assert.ok(layoutMetrics.height >= 540, `Map height should be >= 540px, got ${layoutMetrics.height}`);

    // Scroll map workspace cleanly into viewport below sticky navbar
    await page.locator('#resultsArea').scrollIntoViewIfNeeded();
    await page.waitForTimeout(200);

    // Click first card (Nhà trọ An Khang — multi-room property with 2 rooms at same coords)
    const firstCard = page.locator('.nh-map-list-card[data-room-id="101"]');
    await firstCard.hover();
    await page.waitForTimeout(100);
    await firstCard.locator('.nh-map-list-card-btn').click();
    await page.locator('.nh-popup-card').waitFor();
    await page.waitForTimeout(250);

    // Verify multi-room switcher in popup & selected summary bar
    assert.ok((await page.locator('.nh-popup-switcher-label').innerText()).includes('1 / 2'));
    assert.ok((await page.locator('.nh-map-selected-bar').innerText()).includes('Nhà trọ An Khang'));

    // Capture Map desktop screenshot WITH open popup & selected card
    await page.screenshot({ path: path.join(OUT_DIR, 'map-desktop-1440.png'), fullPage: false });

    // Switch to 2nd room type inside popup
    await page.getByRole('button', { name: 'Loại phòng tiếp theo' }).click();
    await page.waitForFunction(() => document.querySelector('.nh-popup-switcher-label')?.textContent?.includes('2 / 2'));
    assert.ok((await page.locator('.nh-map-selected-bar').innerText()).includes('Phòng Đơn Ban Công'));

    // Toggle favorite on map card
    const favBtn = firstCard.locator('.nh-map-fav-btn');
    await favBtn.click();
    await page.waitForFunction(
      () => document.querySelector('.nh-map-list-card[data-room-id="101"] .nh-map-fav-btn')?.getAttribute('aria-pressed') === 'true'
    );

    // Open Search Origin Dialog & verify centered modal + landmark preset
    await page.locator('.search-origin-trigger').click();
    await page.locator('dialog.nh-origin-modal').waitFor();
    const modalRect = await page.locator('dialog.nh-origin-modal').evaluate(el => el.getBoundingClientRect());
    assert.ok(modalRect.x > 100 && modalRect.y > 10, `Origin modal not centered: ${JSON.stringify(modalRect)}`);
    await page.getByRole('button', { name: 'ĐH FPT Hòa Lạc' }).click();
    await page.getByRole('button', { name: '2 km', exact: true }).click();
    await page.getByRole('button', { name: 'Áp dụng địa điểm' }).click();
    await page.waitForURL(/radiusKm=2/);
    await page.waitForFunction(() => document.getElementById('sortSelect')?.value === 'nearest');
    assert.equal(await page.getByLabel('Sắp xếp theo:', { exact: true }).inputValue(), 'nearest');

    // 3. MOBILE RESPONSIVE CHECKS (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(250);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'Mobile map horizontal overflow detected'
    );
    await page.screenshot({ path: path.join(OUT_DIR, 'map-mobile-390.png'), fullPage: false });

    // Expand mobile bottom sheet
    await page.locator('.nh-mobile-sheet-handle').click();
    await page.locator('.nh-map-sidebar.is-sheet-open').waitFor();
    await page.screenshot({ path: path.join(OUT_DIR, 'map-mobile-sheet-390.png'), fullPage: false });

    // Switch back to List view on mobile & verify filters preserved + no overflow
    await page.getByRole('link', { name: 'Danh sách', exact: true }).click();
    await page.waitForURL(/\/search.*radiusKm=2/);
    await page.locator('.room-card').first().waitFor();
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'Mobile list horizontal overflow detected'
    );
    await page.screenshot({ path: path.join(OUT_DIR, 'list-mobile-390.png'), fullPage: false });

    // 4. ERROR & RETRY CHECK
    apiMode = 'error';
    await page.reload();
    await page.getByRole('heading', { name: 'Không thể tải danh sách nhà trọ' }).waitFor();
    apiMode = 'normal';
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
    await page.locator('.room-card').first().waitFor();

    assert.deepEqual(googleRequests, [], 'Google Maps API must not be called');
    assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('; ')}`);

    console.log(
      JSON.stringify({
        passed: true,
        listView: true,
        mapView: true,
        multiRoomPopupSwitcher: true,
        drawerFilters: true,
        originDialogCentered: true,
        mapCardFavorite: true,
        mobileBottomSheet: true,
        googleMapsRequests: 0,
        pageErrors: 0,
      })
    );
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
