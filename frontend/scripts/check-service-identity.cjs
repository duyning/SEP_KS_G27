/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-service-identity.cjs» cho khởi chạy, giao diện chung và kiểm thử.
 * Điểm đọc đầu tiên gồm «ok».
 * check-service-identity.cjs · F00117 · docs/modules/M04.md.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

(async () => {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const output = path.resolve(__dirname, '../../target/service-identity-ui'); fs.mkdirSync(output, { recursive: true });
  try {
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
    page.setDefaultTimeout(15000);
    const errors = []; page.on('pageerror', e => errors.push(e.message));
    await page.addInitScript(() => sessionStorage.setItem('hlrcs_access_token', 'isolated-ui-test'));
    const png = Buffer.from(await page.evaluate(() => {
      const canvas = document.createElement('canvas'); canvas.width = 320; canvas.height = 200;
      const context = canvas.getContext('2d'); context.fillStyle = '#e6f4f1'; context.fillRect(0, 0, 320, 200);
      context.fillStyle = '#0f766e'; context.font = '22px sans-serif'; context.fillText('ẢNH KIỂM THỬ', 66, 108);
      return canvas.toDataURL('image/png').split(',')[1];
    }), 'base64');
    const identity = [{ documentId: 1, documentType: 'ID_CARD_FRONT', name: 'CCCD - mặt trước.png', contentType: 'image/png' }, { documentId: 2, documentType: 'ID_CARD_BACK', name: 'CCCD - mặt sau.png', contentType: 'image/png' }];
    const row = { registrationId: 7, applicantId: 7, applicantName: 'Người kiểm thử', categoryId: 1, categoryName: 'Dọn dẹp', serviceName: 'Dọn dẹp phòng trọ', description: 'Dọn dẹp phòng trọ cho sinh viên tại Hòa Lạc.', pricingType: 'FIXED', price: 150000, serviceArea: 'Tân Xã', contactPhone: '0987654321', contactEmail: 'user@example.test', status: 'PENDING', revision: 0, operation: 'CREATE', hasImage: true, imageCount: 1, documents: identity };
    let staff = false, submitted = false, missing = false, posts = 0, failFront = false;
    await page.route('**/api/**', async route => {
      const req = route.request(), url = new URL(req.url()).pathname;
      /*
       * Điểm gọi chính gồm «route.fulfill».
       * Nhận «data» từ bên gọi.
       */
      const ok = data => route.fulfill({ json: { success: true, data } });
      if (url === '/api/auth/me') return ok({ userId: staff ? 9 : 7, role: staff ? 'STAFF' : 'USER', status: 'ACTIVE', fullName: 'Người kiểm thử', phoneNumber: '0987654321', email: 'user@example.test', capabilities: [] });
      if (url.endsWith('/categories')) return ok([{ categoryId: 1, name: 'Dọn dẹp' }]);
      if (url === '/api/services') return ok([]);
      if (url === '/api/service-registrations/current') return ok({ canRegister: !submitted, reason: submitted ? 'IN_REVIEW' : 'ELIGIBLE', registration: submitted ? row : null });
      if (url === '/api/service-registrations/mine') return ok(submitted ? [row] : []);
      if (url === '/api/service-registrations/services') return ok([]);
      if (url === '/api/service-registrations' && req.method() === 'POST') {
        const body = req.postDataBuffer().toString();
        assert.match(body, /name="idCardFront"/); assert.match(body, /name="idCardBack"/);
        assert.equal((body.match(/name="image"/g) || []).length, 1);
        posts++; submitted = true; return ok(row);
      }
      if (failFront && url.endsWith('/files/1')) { return route.fulfill({ status: 503, json: { success: false, message: 'Lỗi tải ảnh thử nghiệm' } }); }
      if (/\/image$|\/files\/\d+$|\/documents\/\d+$/.test(url)) return route.fulfill({ contentType: 'image/png', body: png });
      if (url === '/api/staff/service-applications/7') return ok({ application: { ...row, documents: missing ? [identity[0]] : identity }, history: [], currentListing: null });
      return ok([]);
    });
    const base = process.env.FRONTEND_URL || 'http://127.0.0.1:5187';
    console.log('Checking registration upload');
    await page.goto(base + '/services');
    await page.getByRole('button', { name: 'Đăng ký dịch vụ', exact: true }).click();
    await page.locator('input[name="serviceName"]').fill(row.serviceName);
    await page.locator('textarea[name="description"]').fill(row.description);
    await page.getByRole('combobox', { name: /Danh mục/ }).click();
    await page.getByRole('option', { name: 'Dọn dẹp', exact: true }).click();
    await page.locator('input[name="price"]').fill('150000');
    await page.getByRole('checkbox', { name: 'Tân Xã', exact: true }).check();
    await page.locator('input[name="image"]').setInputFiles({ name: 'service.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Gửi hồ sơ xét duyệt', exact: true }).click();
    assert.equal(posts, 0);
    assert.equal(await page.locator('input[name="idCardFront"]').getAttribute('aria-invalid'), 'true');
    assert.equal(await page.locator('input[name="idCardBack"]').getAttribute('aria-invalid'), 'true');
    for (const side of ['idCardFront', 'idCardBack']) await page.locator(`input[name="${side}"]`).setInputFiles({ name: side + '.png', mimeType: 'image/png', buffer: png });
    await page.waitForFunction(() => document.querySelectorAll('.svc-identity-side img').length === 2, null, { timeout: 15000 });
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator('.svc-identity-upload').scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      assert.ok(await page.locator('.svc-identity-upload').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      await page.screenshot({ path: path.join(output, `upload-${width}.png`) });
    }
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await page.locator('input[name="idCardFront"]').focus(); await page.keyboard.press('Tab');
    assert.ok(await page.getByRole('dialog').evaluate(el => el.contains(document.activeElement)));
    await page.screenshot({ path: path.join(output, 'upload-zoom-200.png') });
    await page.evaluate(() => { document.documentElement.style.zoom = ''; });
    await page.getByRole('button', { name: 'Gửi hồ sơ xét duyệt', exact: true }).click();
    await page.getByText('Đã gửi hồ sơ thành công.', { exact: false }).waitFor(); assert.equal(posts, 1);
    console.log('Checking staff document cards');
    staff = true; missing = true;
    await page.goto(base + '/staff/service-applications?id=7');
    await page.getByText('Thiếu ảnh hai mặt CCCD.', { exact: false }).waitFor();
    assert.equal(await page.locator('input[value="APPROVE"]').isDisabled(), true);
    assert.equal(await page.locator('input[value="SUPPLEMENT"]').isEnabled(), true);
    console.log('Checking document retry');
    missing = false; failFront = true; await page.reload();
    await page.getByRole('button', { name: 'Thử tải lại Mặt trước CCCD', exact: true }).waitFor();
    failFront = false;
    await page.getByRole('button', { name: 'Thử tải lại Mặt trước CCCD', exact: true }).click();
    await page.getByRole('img', { name: 'Ảnh thu nhỏ Mặt trước CCCD', exact: true }).waitFor();
    await page.getByText('Đã có đủ hai mặt CCCD.', { exact: false }).waitFor();
    console.log('Checking thumbnail preview');
    assert.equal(await page.locator('input[value="APPROVE"]').isEnabled(), true);
    await page.getByRole('button', { name: 'Phóng to ảnh Mặt trước CCCD', exact: true }).focus();
    await page.keyboard.press('Enter');
    await page.getByRole('img', { name: 'Mặt trước CCCD', exact: true }).waitFor();
    await page.keyboard.press('Escape');
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1000 });
      await page.locator('.service-documents-heading').scrollIntoViewIfNeeded();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.screenshot({ path: path.join(output, `staff-${width}.png`) });
    }
    await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
    await page.locator('.service-documents-heading').scrollIntoViewIfNeeded();
    assert.ok(await page.locator('.service-review-documents').evaluate(el => el.scrollWidth <= el.clientWidth + 1));
    await page.screenshot({ path: path.join(output, 'staff-zoom-200.png') });
    assert.deepEqual(errors, []);
    console.log('PASS: two-side validation, private multipart, previews, manual review gate, 375/768/1024/1440px, 200% zoom and keyboard.');
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
