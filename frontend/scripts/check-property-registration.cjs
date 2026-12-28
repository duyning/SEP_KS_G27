/*
 * Module Nhà trọ, phòng và tìm kiếm · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-property-registration.cjs» cho nhà trọ, phòng và tìm kiếm.
 * Điểm đọc đầu tiên gồm «main», «capture», «captureStep».
 * check-property-registration.cjs · F00093 · docs/modules/M05.md.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const base = process.env.FRONTEND_URL || 'http://127.0.0.1:5173';
const output = process.env.CHECK_OUTPUT || path.resolve(__dirname, '../migration/property-registration-check');
/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «request.method() !== 'GET' && /\/api\/host/.test(request.url())», «width === 390», «[1536,390].includes(width)».
 * Điểm gọi chính gồm «fs.mkdirSync», «chromium.launch», «browser.newPage», «page.on», «errors.push», «request.method».
 * Các lời gọi cập nhật gồm «setInputFiles».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function main() {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1536, height: 1000 } });
    const errors = [];
    const propertyWrites = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('request', request => { if (request.method() !== 'GET' && /\/api\/host/.test(request.url())) propertyWrites.push(request.url()); });
    /*
     * Điểm gọi chính gồm «page.evaluate», «document.activeElement.blur», «window.scrollTo», «page.waitForFunction», «page.screenshot», «path.join».
     * Nhận «name» · tên từ bên gọi.
     * Điểm gọi trong mã gồm «main», «captureStep».
     * H00251 được tham chiếu từ main, captureStep.
     */
    const capture = async name => {
      await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo({ top: 0, behavior: 'instant' }); });
      await page.waitForFunction(() => window.scrollY === 0);
      await page.screenshot({ path: path.join(output, name), fullPage: true, animations: 'disabled' });
    };
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «width === 390».
     * Nhận «name» · tên từ bên gọi.
     * Điểm gọi chính gồm «page.setViewportSize», «assert.ok», «page.evaluate», «capture».
     * Điểm gọi trong mã gồm «main».
     * H00252 được tham chiếu từ main.
     */
    const captureStep = async name => {
      for (const width of [1536, 768, 390]) {
        await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Step overflow at ${width}`);
        await capture(`${name}-${width}.png`);
      }
      await page.setViewportSize({ width: 1536, height: 1000 });
    };
    await page.goto(`${base}/login`);
    await page.locator('#loginIdentifier').fill('host@hlrcs.com');
    await page.locator('#loginPassword').fill('123456');
    await page.locator('#loginForm button[type=submit]').click();
    await page.waitForURL(`${base}/host`);
    await page.goto(`${base}/host/property/new`);
    await page.locator('#name').waitFor();
    assert.equal(await page.locator('.portal-nav-link[aria-current="page"]').count(), 1);
    for (const width of [1920,1536,1366,1024,768,390]) {
      await page.setViewportSize({ width, height: width === 390 ? 844 : 1000 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), `Overflow at ${width}`);
      if ([1536,390].includes(width)) await capture(`registration-${width}.png`);
    }
    await page.setViewportSize({ width: 1536, height: 1000 });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#name-error').waitFor();
    assert.equal(await page.locator('#name').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.evaluate(() => document.activeElement.id), 'name');
    await page.locator('#name').fill('Nhà trọ kiểm thử giao diện');
    await page.locator('#description').fill('Nhà trọ sạch sẽ, an ninh, không gian thoáng mát và khu để xe riêng.');
    await page.locator('#managerName').fill('Nguyễn Văn An');
    await page.locator('#contactPhone').fill('123');
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#contactPhone-error').waitFor();
    await page.locator('#contactPhone').fill('0912345678');
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#commune').waitFor();
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#commune-error').waitFor();
    await page.locator('#commune').selectOption('Tân Xã');
    await page.locator('#addressDetail').fill('Số 18, ngõ 4, thôn 2');
    assert.equal(await page.locator('.registration-location-map .leaflet-marker-icon').count(), 0);
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#location-error').waitFor();
    await page.locator('#property-location-map').click({ position: { x: 220, y: 160 } });
    await page.locator('.registration-location-map .leaflet-marker-icon').waitFor();
    const selectedLatitude = await page.locator('#latitude').inputValue();
    const pin = await page.locator('.registration-location-map .leaflet-marker-icon').boundingBox();
    await page.mouse.move(pin.x + pin.width / 2, pin.y + 15);
    await page.mouse.down();
    await page.mouse.move(pin.x + pin.width / 2 + 60, pin.y + 55, { steps: 12 });
    await page.mouse.up();
    assert.notEqual(await page.locator('#latitude').inputValue(), selectedLatitude);
    await page.getByRole('button', { name: 'Thạch Hòa', exact: true }).click();
    assert.equal(await page.locator('#commune').inputValue(), 'Thạch Hòa');
    assert.equal(await page.locator('#latitude').inputValue(), '21.008500');
    await page.getByRole('button', { name: 'Tân Xã', exact: true }).click();
    await page.getByRole('button', { name: 'Phóng to', exact: true }).click();
    await page.getByRole('button', { name: 'Thu nhỏ', exact: true }).click();
    await captureStep('registration-location');
    await page.locator('.registration-manual-coordinates summary').click();
    await page.locator('#latitude').fill('91');
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#latitude-error').waitFor();
    await page.locator('#latitude').fill('21.0188');
    await page.locator('#longitude').fill('105.5215');
    await page.locator('#longitude').blur();
    assert.equal(await page.locator('.registration-location-map .leaflet-marker-icon').count(), 1);
    await page.getByRole('button', { name: 'Quay lại', exact: true }).click();
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    assert.equal(await page.locator('#latitude').inputValue(), '21.0188');
    assert.equal(await page.locator('#longitude').inputValue(), '105.5215');
    await page.locator('.registration-location-map .leaflet-marker-icon').waitFor();
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.getByRole('checkbox', { name: 'Wifi 6 toàn tòa nhà', exact: true }).check();
    await page.getByRole('checkbox', { name: 'Giữ trật tự sau 23h', exact: true }).check();
    await captureStep('registration-amenities');
    await page.locator('.registration-other-rules summary').click();
    await page.locator('#rules').fill('Giữ vệ sinh chung, không gây ồn sau 23 giờ.');
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#photos-error').waitFor();
    await page.locator('#photos').setInputFiles({ name: 'invalid.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('<svg></svg>') });
    await page.getByText('Chỉ chấp nhận ảnh JPG, PNG hoặc WEBP.', { exact: true }).waitFor();
    const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jz2kAAAAASUVORK5CYII=', 'base64');
    await page.locator('#photos').setInputFiles([{ name: 'test-front.png', mimeType: 'image/png', buffer: png }, { name: 'test-parking.png', mimeType: 'image/png', buffer: png }]);
    assert.equal(await page.locator('.registration-photos img').count(), 2);
    const transfer = await page.evaluateHandle(encoded => {
      const bytes = Uint8Array.from(atob(encoded), character => character.charCodeAt(0));
      const data = new DataTransfer();
      data.items.add(new File([bytes], 'test-dropped.png', { type: 'image/png' }));
      return data;
    }, png.toString('base64'));
    await page.locator('.registration-upload').dispatchEvent('drop', { dataTransfer: transfer });
    await transfer.dispose();
    assert.equal(await page.locator('.registration-photos img').count(), 3);
    await page.getByRole('button', { name: 'Đặt làm ảnh đại diện', exact: true }).first().click();
    assert.equal(await page.locator('.registration-photos figure').first().locator('img').getAttribute('alt'), 'test-parking.png');
    await page.waitForFunction(() => Array.from(document.querySelectorAll('.registration-photos img')).every(image => image.complete && image.naturalWidth > 0));
    await captureStep('registration-images');
    await page.getByRole('button', { name: 'Xóa ảnh test-front.png', exact: true }).click({ force: true });
    await page.getByRole('button', { name: 'Xóa ảnh test-dropped.png', exact: true }).click({ force: true });
    assert.equal(await page.locator('.registration-photos img').count(), 1);
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#ownership').waitFor();
    await captureStep('registration-documents');
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#ownership-error').waitFor();
    await page.locator('#ownership').setInputFiles({ name: 'test.exe', mimeType: 'application/octet-stream', buffer: Buffer.from('test') });
    await page.locator('#ownership-error').filter({ hasText: 'Chỉ chấp nhận PDF' }).waitFor();
    for (const id of ['ownership','idCard']) await page.locator(`#${id}`).setInputFiles({ name: `test-${id}.pdf`, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\nTest-only file\n%%EOF') });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#termsAccepted').waitFor();
    assert.equal(await page.locator('.registration-review-section').count(), 5);
    await page.locator('.registration-review-section').first().getByRole('button', { name: 'Chỉnh sửa', exact: true }).click();
    await page.locator('#name').fill('Nhà trọ kiểm thử giao diện đã sửa');
    await page.getByRole('button', { name: 'Lưu & Kiểm tra lại', exact: true }).click();
    await page.locator('#termsAccepted').waitFor();
    await page.getByRole('button', { name: 'Gửi xét duyệt', exact: true }).click();
    await page.locator('#termsAccepted-error').waitFor();
    await page.locator('#termsAccepted').check();
    // Intercept mutations: backend persistence is covered by isolated integration tests, never test-write MySQL.
    let submissionMode = 'error';
    let pending = null;
    let releaseSubmission;
    await page.route('**/api/host/property-registrations', async route => {
      assert.equal(route.request().method(), 'POST');
      assert.match(route.request().headers()['content-type'], /multipart\/form-data; boundary=/);
      if (submissionMode === 'error') return route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ success: false, message: 'Test-only save failure' }) });
      await new Promise(resolve => { releaseSubmission = resolve; });
      pending = { registrationId: 123, name: 'Nhà trọ kiểm thử giao diện đã sửa', status: 'PENDING', createdAt: '2026-10-22T09:00:00' };
      return route.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, data: pending }) });
    });
    await page.route('**/api/host/property-registrations/current', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ success: true, data: pending }) }));
    await page.getByRole('button', { name: 'Gửi xét duyệt', exact: true }).click();
    await page.getByRole('alert').filter({ hasText: 'Test-only save failure' }).waitFor();
    assert.equal(await page.locator('.registration-pending').count(), 0);
    assert.equal(new URL(page.url()).pathname, '/host/property/new');
    await captureStep('registration-review');
    await page.getByRole('button', { name: 'Lưu bản nháp', exact: true }).click();
    await page.getByRole('status').filter({ hasText: 'Đã lưu bản nháp' }).waitFor();
    const draft = await page.evaluate(() => Object.keys(sessionStorage).filter(key => key.startsWith('hlrcs:property-draft:')).map(key => JSON.parse(sessionStorage.getItem(key))));
    assert.equal(draft.length, 1);
    assert.equal('documents' in draft[0].fields, false);
    assert.equal('photos' in draft[0].fields, false);
    assert.equal('termsAccepted' in draft[0].fields, false);
    await page.reload();
    await page.getByRole('status').filter({ hasText: 'Đã khôi phục bản nháp' }).waitFor();
    assert.equal(await page.locator('#name').inputValue(), 'Nhà trọ kiểm thử giao diện đã sửa');
    await page.route('https://tile.openstreetmap.org/**', route => route.abort());
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('.registration-map-error').waitFor();
    await page.locator('.registration-location-map .leaflet-marker-icon').waitFor();
    assert.equal(await page.locator('#latitude').inputValue(), '21.0188');
    assert.equal(await page.locator('#longitude').inputValue(), '105.5215');
    // Test-only bitmap responses check retry recovery, not geographical map accuracy.
    await page.unroute('https://tile.openstreetmap.org/**');
    await page.route('https://tile.openstreetmap.org/**', route => route.fulfill({ contentType: 'image/png', body: png }));
    await page.locator('.registration-map-error').getByRole('button', { name: 'Thử lại', exact: true }).click();
    await page.waitForFunction(() => !document.querySelector('.registration-map-error') && Array.from(document.querySelectorAll('.leaflet-tile')).some(image => image.complete && image.naturalWidth > 0));
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#photos').setInputFiles({ name: 'test-front.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    for (const id of ['ownership','idCard']) await page.locator(`#${id}`).setInputFiles({ name: `test-${id}.pdf`, mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.7\nTest-only file\n%%EOF') });
    await page.getByRole('button', { name: 'Tiếp tục', exact: true }).click();
    await page.locator('#termsAccepted').check();
    submissionMode = 'hold';
    await page.getByRole('button', { name: 'Gửi xét duyệt', exact: true }).click();
    await page.getByRole('button', { name: 'Đang gửi hồ sơ...', exact: true }).waitFor();
    assert.ok(await page.getByRole('button', { name: 'Đang gửi hồ sơ...', exact: true }).isDisabled());
    assert.equal(propertyWrites.length, 2);
    await page.locator('.registration-grid form').dispatchEvent('submit');
    assert.equal(propertyWrites.length, 2);
    assert.equal(typeof releaseSubmission, 'function');
    releaseSubmission();
    await page.locator('.registration-pending').waitFor();
    await captureStep('registration-pending');
    assert.equal(await page.getByRole('button', { name: 'Gửi xét duyệt', exact: true }).count(), 0);
    assert.equal(await page.evaluate(() => Object.keys(sessionStorage).filter(key => key.startsWith('hlrcs:property-draft:')).length), 0);
    await page.reload();
    await page.locator('.registration-pending').waitFor();
    assert.equal(await page.locator('#name').count(), 0);
    assert.ok(await page.locator('.registration-pending').getByText('#123', { exact: true }).isVisible());
    assert.equal(propertyWrites.length, 2);
    assert.deepEqual(errors, []);
    console.log(JSON.stringify({ passed: true, frontendValidation: 'all six steps', map: 'click, drag, quick pin, zoom, manual coordinates, restore and controlled tile failure/retry', responsiveWidths: [1920,1536,1366,1024,768,390], drafts: 'text only, account-scoped, restored', submission: 'failure retains form; pending only after success, guarded duplicate and reload', interceptedPropertyWrites: propertyWrites.length, pageErrors: errors }, null, 2));
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
