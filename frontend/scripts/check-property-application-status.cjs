/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-property-application-status.cjs» cho nhà trọ, phòng và tìm kiếm.
 * check-property-application-status.cjs · F00083 · docs/modules/M05.md.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

const OUT_DIR = path.resolve(__dirname, '..', '..', 'target', 'property-application-status-ui');
fs.mkdirSync(OUT_DIR, { recursive: true });

const BASE_URL = process.env.STATUS_TEST_URL || 'http://127.0.0.1:5196';
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
  'base64'
);

const MOCK_RECORDS = [
  {
    registrationId: 101,
    propertyId: null,
    name: 'Nhà trọ Eco Houtel',
    propertyType: 'Chung cư mini',
    displayStatus: 'PENDING',
    createdAt: '2026-11-25T09:15:00Z',
    reviewedAt: null,
    reasonNote: null,
    address: 'Số 18, Thôn 3, Tân Xã, Thạch Thất, Hà Nội',
    addressDetail: 'Số 18, Thôn 3',
    commune: 'Tân Xã',
    nearby: 'Cách cổng ĐH FPT Hòa Lạc 600m',
    managerName: 'Nguyễn Minh Quân',
    contactPhone: '0912345678',
    zaloPhone: '0912345678',
    description: 'Nhà trọ mới xây sạch sẽ, có bãi để xe rộng, khóa vân tay và camera an ninh 24/7.',
    amenities: ['parking', 'fingerprint', 'camera', 'wifi', 'fireSafety'],
    selectedRules: ['quietHours:23:00', 'noSmoking'],
    rules: 'Giữ vệ sinh hành lang chung.',
    photos: [
      { documentId: 501, fileName: 'mat-tien.png' },
      { documentId: 502, fileName: 'phong-mau.png' },
    ],
    documents: [
      { documentId: 601, documentType: 'OWNERSHIP', fileName: 'giay-phep-kinh-doanh.pdf' },
      { documentId: 602, documentType: 'ID_CARD', fileName: 'cccd-mat-truoc.jpg' },
      { documentId: 603, documentType: 'FIRE_SAFETY', fileName: 'chung-nhan-pccc.pdf' },
    ],
    roomTypeCount: 0,
    pendingViewingCount: 0,
    verified: false,
  },
  {
    registrationId: 102,
    propertyId: null,
    name: 'Nhà trọ Hòa Lạc Xanh',
    propertyType: 'Nhà trọ truyền thống / Phòng trọ sinh viên',
    displayStatus: 'NEEDS_SUPPLEMENT',
    createdAt: '2026-11-22T14:20:00Z',
    reviewedAt: '2026-11-23T10:00:00Z',
    reasonNote: 'Ảnh chứng nhận PCCC bị mờ góc dưới, vui lòng tải lại bản chụp rõ nét hơn.',
    requestedFields: ['fireSafety'],
    fieldNotes: {},
    address: 'Ngõ 5, Thạch Hòa, Thạch Thất',
    addressDetail: 'Ngõ 5',
    commune: 'Thạch Hòa',
    managerName: 'Nguyễn Minh Quân',
    contactPhone: '0912345678',
    amenities: ['parking', 'wifi'],
    selectedRules: [],
    photos: [{ documentId: 503, fileName: 'anh-1.png' }],
    documents: [{ documentId: 604, documentType: 'FIRE_SAFETY', fileName: 'pccc.jpg' }],
    roomTypeCount: 0,
    pendingViewingCount: 0,
    verified: false,
  },
  {
    registrationId: 103,
    propertyId: 25,
    name: 'Chung cư mini Bình Yên Park',
    propertyType: 'Chung cư mini',
    displayStatus: 'APPROVED',
    createdAt: '2026-11-18T08:00:00Z',
    reviewedAt: '2026-11-19T16:30:00Z',
    reasonNote: null,
    address: 'Thôn 1, Bình Yên, Thạch Thất',
    addressDetail: 'Thôn 1',
    commune: 'Bình Yên',
    managerName: 'Nguyễn Minh Quân',
    contactPhone: '0912345678',
    amenities: ['parking', 'elevator', 'fireSafety'],
    selectedRules: [],
    photos: [{ documentId: 504, fileName: 'cover.png' }],
    documents: [{ documentId: 605, documentType: 'OWNERSHIP', fileName: 'gpkd.pdf' }],
    roomTypeCount: 2,
    pendingViewingCount: 1,
    verified: true,
  },
  {
    registrationId: 104,
    propertyId: null,
    name: 'Nhà trọ Thử Nghiệm Cũ',
    propertyType: 'Homestay',
    displayStatus: 'REJECTED',
    createdAt: '2026-11-10T10:00:00Z',
    reviewedAt: '2026-11-11T15:00:00Z',
    reasonNote: 'Thông tin địa chỉ không trùng khớp với giấy phép kinh doanh đính kèm.',
    address: 'Hòa Lạc, Thạch Thất',
    addressDetail: 'Hòa Lạc',
    commune: 'Hòa Lạc',
    managerName: 'Nguyễn Minh Quân',
    contactPhone: '0912345678',
    amenities: [],
    selectedRules: [],
    photos: [],
    documents: [],
    roomTypeCount: 0,
    pendingViewingCount: 0,
    verified: false,
  },
];

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1440, height: 960 } });
    await context.addInitScript(() => {
      window.sessionStorage.setItem('hlrcs_access_token', 'pas-e2e-token');
    });

    const page = await context.newPage();
    const pageErrors = [];
    let propertyReadCount = 0;
    let mode = 'normal';
    let allowMoreRegistrations = true;

    page.on('pageerror', (err) => pageErrors.push(err.message));

    await page.route('**/api/**', async (route) => {
      const url = new URL(route.request().url());
      if (url.pathname === '/api/auth/me') {
        return route.fulfill({
          json: {
            success: true,
            data: { userId: 77, fullName: 'Nguyễn Minh Quân', email: 'quan@example.com', phoneNumber: '0912345678', role: 'ROOM_HOST' },
          },
        });
      }
      if (url.pathname === '/api/notifications/unread-count') {
        return route.fulfill({ json: { success: true, data: { unreadCount: 1 } } });
      }
      if (url.pathname === '/api/host/property-registrations/eligibility') {
        return route.fulfill({
          json: {
            success: true,
            data: {
              canRegister: allowMoreRegistrations,
              reason: allowMoreRegistrations ? 'ELIGIBLE' : 'PENDING',
              identityApplicationId: 9,
              hasIdentityBackImage: true,
            },
          },
        });
      }
      if (url.pathname === '/api/host/property') {
        propertyReadCount += 1;
        if (mode === 'error') {
          return route.fulfill({ status: 500, json: { success: false, message: 'Không thể kết nối máy chủ hồ sơ.' } });
        }
        if (mode === 'empty') {
          return route.fulfill({ json: { success: true, data: { records: [] } } });
        }
        return route.fulfill({ json: { success: true, data: { records: MOCK_RECORDS } } });
      }
      if (url.pathname.startsWith('/api/host/property/photos/')) {
        return route.fulfill({ contentType: 'image/png', body: TINY_PNG });
      }
      return route.fulfill({ status: 404, json: { success: false } });
    });

    // 1. PENDING STATUS VIEW ON /host/property/new?registrationId=101
    await page.goto(`${BASE_URL}/host/property/new?registrationId=101`);
    await page.getByRole('heading', { name: 'Hồ sơ đang chờ thẩm định' }).waitFor();

    // Verify shared Host Portal sidebar & topbar remain intact
    assert.equal(await page.locator('.portal-sidebar').count(), 1);
    assert.equal(await page.locator('.portal-topbar').count(), 1);

    // Verify breadcrumb, dynamic property name, badge, 3 stages, support link, and 70/30 layout
    assert.ok((await page.locator('.pas-breadcrumb').innerText()).includes('Theo dõi hồ sơ'));
    assert.ok((await page.locator('.pas-status-card').innerText()).includes('Nhà trọ Eco Houtel'));
    assert.equal(await page.locator('.pas-progress-step').count(), 3);
    assert.equal(await page.locator('.pas-support-cta').getAttribute('href'), '/host/support');

    const gridWidths = await page.evaluate(() => {
      const main = document.querySelector('.pas-col-main').getBoundingClientRect().width;
      const side = document.querySelector('.pas-col-side').getBoundingClientRect().width;
      return { main, side };
    });
    assert.ok(gridWidths.main > gridWidths.side * 1.8, `Expected ~70/30 layout, got ${JSON.stringify(gridWidths)}`);

    await page.screenshot({ path: path.join(OUT_DIR, 'status-pending-1440.png'), fullPage: false });

    // 2. READ-ONLY DETAIL DRAWER ("Xem hồ sơ đã gửi")
    await page.getByRole('button', { name: 'Xem hồ sơ đã gửi' }).click();
    await page.locator('.pas-drawer').waitFor();
    assert.ok((await page.locator('.pas-drawer').innerText()).includes('giay-phep-kinh-doanh.pdf'));
    assert.ok((await page.locator('.pas-drawer').innerText()).includes('chế độ chỉ đọc'));
    // Must NOT show edit link for PENDING application
    assert.equal(await page.locator('.pas-drawer a[href*="/host/property/edit"]').count(), 0);
    await page.screenshot({ path: path.join(OUT_DIR, 'status-drawer-1440.png'), fullPage: false });
    await page.getByRole('button', { name: 'Đóng chi tiết hồ sơ' }).click();
    await page.locator('.pas-drawer').waitFor({ state: 'detached' });

    // 3. MULTI-APPLICATION SWITCHING (NEEDS_SUPPLEMENT -> APPROVED -> REJECTED)
    await page.getByRole('tab', { name: /Nhà trọ Hòa Lạc Xanh/ }).click();
    await page.getByRole('heading', { name: 'Hồ sơ cần bổ sung thông tin' }).waitFor();
    assert.ok((await page.locator('.pas-feedback-box').innerText()).includes('Ảnh chứng nhận PCCC bị mờ'));
    assert.equal(await page.getByRole('link', { name: 'Bổ sung hồ sơ' }).getAttribute('href'), '/host/property/edit?registrationId=102');
    await page.screenshot({ path: path.join(OUT_DIR, 'status-supplement-1440.png'), fullPage: false });

    await page.getByRole('tab', { name: /Chung cư mini Bình Yên Park/ }).click();
    await page.getByRole('heading', { name: 'Hồ sơ đã được phê duyệt' }).waitFor();
    assert.equal(
      await page.locator('.pas-actions').getByRole('link', { name: 'Quản lý nhà trọ' }).getAttribute('href'),
      '/host/property?id=25'
    );

    await page.getByRole('tab', { name: /Nhà trọ Thử Nghiệm Cũ/ }).click();
    await page.getByRole('heading', { name: 'Hồ sơ chưa được phê duyệt' }).waitFor();
    assert.ok((await page.locator('.pas-feedback-box').innerText()).includes('không trùng khớp'));
    assert.equal(await page.getByRole('link', { name: 'Chỉnh sửa & Gửi lại' }).getAttribute('href'), '/host/property/edit?registrationId=104');

    // Switch back to PENDING for mobile & register-another tests
    await page.getByRole('tab', { name: /Nhà trọ Eco Houtel/ }).click();
    await page.getByRole('heading', { name: 'Hồ sơ đang chờ thẩm định' }).waitFor();

    // 4. REGISTER ANOTHER PROPERTY (Blocked vs Allowed)
    allowMoreRegistrations = false;
    await page.getByRole('button', { name: 'Đăng ký nhà trọ khác', exact: true }).click();
    await page.locator('.pas-register-another-error').waitFor();
    // Still on status view, pending application untouched
    assert.equal(await page.getByRole('heading', { name: 'Hồ sơ đang chờ thẩm định' }).count(), 1);

    // 5. MOBILE RESPONSIVE CHECK (390px)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.waitForTimeout(200);
    assert.ok(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1),
      'Mobile horizontal overflow detected'
    );
    await page.screenshot({ path: path.join(OUT_DIR, 'status-mobile-390.png'), fullPage: true });

    // Switch back to desktop & test Allowed "+ Đăng ký nhà trọ khác" -> opens fresh RegistrationWizard
    await page.setViewportSize({ width: 1440, height: 960 });
    allowMoreRegistrations = true;
    await page.getByRole('button', { name: 'Đăng ký nhà trọ khác', exact: true }).click();
    await page.locator('#name').waitFor();
    assert.equal(await page.locator('#name').inputValue(), '');

    // 6. NOT FOUND / UNAUTHORIZED ID CHECK
    await page.goto(`${BASE_URL}/host/property/new?registrationId=9999`);
    await page.getByRole('heading', { name: 'Không tìm thấy hồ sơ đăng ký này' }).waitFor();

    // 7. ERROR & RETRY CHECK + EMPTY STATE CHECK
    mode = 'error';
    await page.goto(`${BASE_URL}/host/property/new?view=status`);
    await page.getByRole('heading', { name: 'Không thể tải thông tin hồ sơ' }).waitFor();
    mode = 'empty';
    await page.getByRole('button', { name: 'Thử lại', exact: true }).click();
    await page.getByRole('heading', { name: 'Bạn chưa có hồ sơ đăng ký nhà trọ nào' }).waitFor();

    // Confirm no infinite API polling loop
    const countBeforeWait = propertyReadCount;
    await page.waitForTimeout(800);
    assert.equal(propertyReadCount, countBeforeWait, 'Unexpected repeated API requests');
    assert.deepEqual(pageErrors, [], `Page errors: ${pageErrors.join('; ')}`);

    console.log(
      JSON.stringify({
        passed: true,
        pendingView: true,
        readOnlyDrawer: true,
        multiApplicationSwitching: true,
        allStatusesVerified: ['PENDING', 'NEEDS_SUPPLEMENT', 'APPROVED', 'REJECTED'],
        registerAnotherEligibilityCheck: true,
        errorAndEmptyStates: true,
        mobileResponsive: true,
        noInfiniteLoop: true,
        pageErrors: 0,
      })
    );
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
