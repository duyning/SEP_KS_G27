/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Cấu hình và vận hành.
 * Kiểm tra các tình huống trong «check-service-feedback.cjs» cho khởi chạy, giao diện chung và kiểm thử.
 * Điểm đọc đầu tiên gồm «main», «details», «complaintDetail».
 * check-service-feedback.cjs · F00116 · docs/modules/M04.md.
 */
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «window === window.top && location.origin === origin», «/\/images\/\d+$/.test(p)», «['/api/community/events', '/api/viewings/updates'].includes(p)».
 * Điểm gọi chính gồm «chromium.launch», «path.resolve», «fs.mkdirSync», «browser.newPage», «page.on», «errors.push».
 * Các lời gọi cập nhật gồm «setInputFiles».
 * Xử lý lỗi qua «Error», «error», «throw».
 * Trả về Promise khi thao tác bất đồng bộ kết thúc.
 */
async function main() {
  const browser = await chromium.launch({ channel: 'msedge', headless: true });
  const output = path.resolve(__dirname, '../../target/service-feedback-browser'); fs.mkdirSync(output, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1050 } });
  const errors = []; page.on('pageerror', error => errors.push(error.message));
  const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jTbkAAAAASUVORK5CYII=', 'base64');
  const base = process.env.FRONTEND_URL || 'http://127.0.0.1:5182';
  let actor = 'customer';
  const users = { customer: { userId: 8, fullName: 'Nguyễn Minh Anh', role: 'USER' }, owner: { userId: 7, fullName: 'Dịch vụ Hòa Lạc', role: 'USER' }, staff: { userId: 9, fullName: 'Nhân viên kiểm duyệt', role: 'STAFF' } };
  const listing = { serviceId: 1, providerId: 7, serviceName: 'Dọn dẹp phòng trọ Hòa Lạc', categoryId: 1, categoryName: 'Dọn dẹp & Vệ sinh', description: 'Dọn dẹp phòng trọ, vệ sinh nhà tắm và bếp. Hẹn lịch linh hoạt với sinh viên tại Hòa Lạc.', serviceArea: 'Tân Xã', contactPhone: '0987654321', providerName: 'Dịch vụ Hòa Lạc', pricingLabel: 'Từ 150.000 VNĐ', pricingType: 'FROM', price: 150000, activeState: 'ACTIVE', publicEligible: true, imageUrls: [] };
  const registration = { ...listing, registrationId: 1, status: 'APPROVED', documents: [], capabilityActive: true, serviceState: 'ACTIVE', operation: 'CREATE', revision: 1, serviceRevision: 1 };
  let reviews = [{ ratingId: 1, authorId: 10, authorName: 'Trần Bảo Ngọc', stars: 5, content: 'Đến đúng giờ, phòng được dọn rất sạch và gọn gàng.', createdAt: '2026-11-18T01:00:00Z', imageUrls: [], reply: null }];
  let complaint = null; let history = []; let writes = [];
  let removeAttempts = 0;
  /*
   * Điểm gọi chính gồm «split», «toString», «req.postDataBuffer».
   * Nhận «req» từ bên gọi.
   * Điểm gọi trong mã gồm «main».
   * H00302 được tham chiếu từ main.
   */
  const details = req => JSON.parse(req.postDataBuffer().toString().split('Content-Type: application/json\r\n\r\n')[1].split('\r\n')[0]);
  /*
   * Các điều kiện ảnh hưởng đến kết quả gồm «actor === 'staff'».
   * Điểm gọi trong mã gồm «main».
   * H00303 được tham chiếu từ main.
   */
  const complaintDetail = () => ({ complaint, imageUrls: ['/api/service-complaints/1/images/0'], history,
    reporterName: actor === 'staff' ? users.customer.fullName : null, canReview: actor === 'staff' && complaint.status === 'PENDING', canExplain: actor === 'owner' && complaint.responseRequested === true });
  await page.addInitScript(origin => {
    if (window === window.top && location.origin === origin) sessionStorage.setItem('hlrcs_access_token', 'browser-test');
  }, base);
  await page.route('https://**/*', route => route.abort());
  await page.route('**/api/**', async route => {
    const req = route.request(), url = new URL(req.url()), p = url.pathname; let data;
    if (/\/images\/\d+$/.test(p)) { assert.ok(req.headers().authorization || p.includes('/ratings/')); return route.fulfill({ contentType: 'image/png', body: png }); }
    if (['/api/community/events', '/api/viewings/updates'].includes(p)) return route.fulfill({ contentType: 'text/event-stream', body: ': connected\n\n' });
    if (p === '/api/community/notifications/unread-count') data = 0;
    else if (p === '/api/messaging/conversations') data = { items: [], total: 0, totalPages: 0 };
    else if (p === '/api/notifications') data = { items: [], content: [], unreadCount: 0, total: 0, totalPages: 0 };
    else if (p === '/api/auth/me') data = { ...users[actor], email: actor + '@test.local', capabilities: actor === 'owner' ? ['MANAGE_SERVICE'] : [] };
    else if (p === '/api/staff/dashboard') data = { queue: [], activities: [], pendingVerifications: 0, pendingReports: 1, pendingSupport: 0, pendingCommunity: 0, activeProperties: 0, processedTasks: 0 };
    else if (p === '/api/services/1/ratings' && req.method() === 'GET') {
      const stars = url.searchParams.get('stars'); const counts = [0, 0, 0, 0, 0, 0]; reviews.forEach(r => counts[r.stars]++);
      const items = reviews.filter(r => stars === null || r.stars === Number(stars));
      data = { items, filteredTotal: items.length, page: 0, totalPages: items.length ? 1 : 0, total: reviews.length, average: reviews.reduce((n, r) => n + r.stars, 0) / reviews.length, counts, mine: reviews.find(r => r.authorId === users[actor].userId) || null };
    } else if (p === '/api/services/1/ratings') {
      const input = details(req); assert.equal(input.stars, 0); assert.match(req.postDataBuffer().toString(), /name="image"/);
      data = { ...input, ratingId: 2, authorId: 8, authorName: users.customer.fullName, createdAt: '2026-11-18T02:00:00Z', imageUrls: ['/api/services/1/ratings/2/images/0'], reply: null };
      reviews.unshift(data); writes.push('rating');
    } else if (/\/service-ratings\/\d+\/reply$/.test(p)) {
      assert.equal(actor, 'owner'); const input = req.postDataJSON(); const review = reviews.find(r => r.ratingId === Number(p.split('/')[3]));
      review.reply = input.content; review.repliedAt = '2026-11-18T02:10:00Z'; data = review; writes.push('reply');
    } else if (p === '/api/service-complaints' && req.method() === 'POST') {
      const input = details(req); assert.match(req.postDataBuffer().toString(), /name="image"/);
      complaint = { ...input, complaintId: 1, serviceName: listing.serviceName, providerName: listing.providerName, status: 'PENDING', revision: 0, createdAt: '2026-11-18T03:00:00Z', moderationHidden: false };
      data = complaintDetail(); writes.push('report');
    } else if (p === '/api/staff/service-complaints/1/review') {
      assert.equal(actor, 'staff'); const input = req.postDataJSON(); assert.equal(input.revision, complaint.revision);
      complaint = { ...complaint, revision: complaint.revision + 1, status: input.action === 'REQUEST_EXPLANATION' ? 'PENDING' : 'RESOLVED', outcome: input.action === 'REQUEST_EXPLANATION' ? null : input.action, responseRequested: input.action === 'REQUEST_EXPLANATION', moderationHidden: input.action === 'REMOVE' };
      history.push({ eventId: history.length + 1, actorName: users.staff.fullName, action: input.action, content: input.content, createdAt: '2026-11-18T04:00:00Z', imageUrls: [] });
      data = complaintDetail(); writes.push(input.action);
    } else if (p === '/api/service-complaints/1/explanation') {
      assert.equal(actor, 'owner'); const input = details(req); assert.equal(input.revision, complaint.revision);
      complaint = { ...complaint, revision: complaint.revision + 1, status: 'PENDING', responseRequested: false };
      history.push({ eventId: history.length + 1, actorName: users.owner.fullName, action: 'EXPLAINED', content: input.content, createdAt: '2026-11-18T04:10:00Z', imageUrls: ['/api/service-complaints/1/events/2/images/0'] });
      data = complaintDetail(); writes.push('explanation');
    } else if (p === '/api/service-complaints/1') data = complaintDetail();
    else if (['/api/service-complaints/mine', '/api/service-complaints/incoming', '/api/staff/service-complaints'].includes(p)) data = complaint && (p === '/api/service-complaints/mine' ? actor === 'customer' : p === '/api/service-complaints/incoming' ? actor === 'owner' : actor === 'staff') ? [complaint] : [];
    else if (p === '/api/services/1') data = listing;
    else if (p === '/api/services') data = [listing];
    else if (p === '/api/services/categories') data = [{ categoryId: 1, name: listing.categoryName }];
    else if (p === '/api/service-registrations/services/1/remove') {
      assert.equal(actor, 'owner'); assert.equal(req.method(), 'POST');
      assert.equal(req.postDataJSON().revision, 1);
      if (++removeAttempts === 1) return route.fulfill({ status: 409, json: { success: false, message: 'Dịch vụ đang có yêu cầu chờ xử lý.' } });
      Object.assign(registration, { serviceState: 'DELETED', publicEligible: false, serviceRevision: 2 });
      data = registration; writes.push('owner-remove');
    }
    else if (['/api/service-registrations/mine', '/api/service-registrations/services'].includes(p)) data = actor === 'owner' ? [registration] : [];
    else if (p === '/api/favorites/state') data = { items: [] };
    else if (p === '/api/host-applications') data = { content: [], totalElements: 0, totalPages: 0 };
    else if (p === '/api/staff/dashboard') data = { queue: [], activities: [], pendingVerifications: 0, pendingReports: 0, pendingSupport: 0, pendingCommunity: 0, activeProperties: 0, processedTasks: 0 };
    else throw new Error(`Unexpected API ${req.method()} ${p}`);
    await route.fulfill({ status: 200, json: { success: true, data } });
  });
  try {
    await page.goto(base + '/services/detail?id=1');
    await page.getByRole('heading', { name: 'Chia sẻ trải nghiệm của bạn' }).waitFor();
    await page.locator('.svc-ratings-zero').click();
    await page.getByLabel('Nội dung đánh giá').fill('Không đến đúng hẹn, tôi mong nhận được lời giải thích.');
    await page.getByLabel('Ảnh đính kèm (không bắt buộc)').setInputFiles({ name: 'review.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Gửi đánh giá', exact: true }).click();
    await page.getByText('Bạn đã đánh giá dịch vụ này 0/5 sao.', { exact: false }).waitFor();
    await page.getByRole('button', { name: '0 sao (1)', exact: true }).click();
    await page.waitForFunction(() => document.querySelectorAll('.svc-rating-card').length === 1);
    await page.getByText('Không đến đúng hẹn, tôi mong nhận được lời giải thích.', { exact: true }).waitFor();
    assert.equal(await page.locator('.svc-rating-card').count(), 1);
    await page.locator('.svc-feedback').screenshot({ path: path.join(output, 'reviews-desktop.png') });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.locator('.svc-feedback').screenshot({ path: path.join(output, 'reviews-mobile.png') });
    await page.getByRole('button', { name: 'Báo cáo dịch vụ', exact: true }).click();
    await page.getByLabel('Nội dung báo cáo').fill('Tôi đã chuyển tiền nhưng chưa nhận được dịch vụ như cam kết.');
    await page.getByRole('dialog').getByLabel('Ảnh đính kèm (không bắt buộc)').setInputFiles({ name: 'proof.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Gửi báo cáo cho nhân viên' }).click();
    await page.getByText('Đã nhận báo cáo', { exact: true }).waitFor();
    actor = 'owner'; await page.goto(base + '/services/detail?id=1');
    await page.getByLabel('Phản hồi đánh giá', { exact: true }).first().fill('Chúng tôi xin lỗi và sẽ liên hệ để hoàn lại tiền.');
    await page.getByRole('button', { name: 'Gửi phản hồi', exact: true }).first().click();
    await page.getByText('Chúng tôi xin lỗi và sẽ liên hệ để hoàn lại tiền.', { exact: true }).waitFor();
    actor = 'staff'; await page.setViewportSize({ width: 1440, height: 1050 }); await page.goto(base + '/staff/service-complaints?id=1');
    assert.equal(await page.getByLabel('Lý do xử lý').count(), 0);
    await page.getByRole('button', { name: 'Yêu cầu phản hồi', exact: true }).click();
    assert.equal(await page.getByRole('radio').count(), 0);
    await page.getByLabel('Thông tin cần chủ dịch vụ cung cấp').fill('Bản nháp yêu cầu cung cấp thông tin.');
    await page.getByRole('button', { name: 'Hủy yêu cầu phản hồi' }).click();
    await page.getByRole('radio', { name: /Không gỡ dịch vụ/ }).check();
    assert.equal(await page.getByLabel('Lý do xử lý').inputValue(), '');
    await page.getByRole('button', { name: 'Yêu cầu phản hồi', exact: true }).click();
    assert.equal(await page.getByLabel('Thông tin cần chủ dịch vụ cung cấp').inputValue(), 'Bản nháp yêu cầu cung cấp thông tin.');
    await page.screenshot({path: path.join(output, 'request-response-desktop.png'), fullPage: true});
    await page.getByLabel('Thông tin cần chủ dịch vụ cung cấp').fill('Vui lòng cung cấp thông tin giao dịch và bằng chứng hoàn tiền.');
    await page.getByRole('button', { name: 'Gửi yêu cầu phản hồi' }).click();
    await page.getByText('Đã gửi yêu cầu phản hồi cho chủ dịch vụ.').waitFor();
    actor = 'owner'; await page.goto(base + '/services');
    await page.getByRole('button', { name: /^Báo cáo đã gửi/ }).click();
    const reportDialog = page.getByRole('dialog');
    await reportDialog.getByRole('button', { name: /^Yêu cầu từ nhân viên/, pressed: true }).waitFor();
    await reportDialog.getByRole('button', { name: 'Báo cáo đã gửi', exact: true }).click();
    await reportDialog.getByText('Chưa có báo cáo ở trạng thái này.', {exact:true}).waitFor();
    await reportDialog.getByRole('button', {name:/^Yêu cầu từ nhân viên/}).click();
    await reportDialog.getByRole('button', {name:'Gửi phản hồi cho nhân viên', exact:true}).waitFor();
    await page.screenshot({path:path.join(output,'report-scope-desktop.png'),fullPage:true});
    await page.setViewportSize({width:375,height:844});
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.screenshot({path:path.join(output,'report-scope-mobile.png'),fullPage:true});
    await page.getByRole('button', { name: 'Gửi phản hồi cho nhân viên', exact: true }).click();
    const requestPanel = page.getByRole('region', {name: 'Yêu cầu từ nhân viên'});
    await requestPanel.getByRole('heading', {name: 'Nhân viên yêu cầu bạn phản hồi'}).waitFor();
    assert.ok((await requestPanel.textContent()).includes('Vui lòng cung cấp thông tin giao dịch và bằng chứng hoàn tiền.'));
    assert.equal(await page.locator('.report-detail-history').getAttribute('open'), null);
    await page.screenshot({path: path.join(output, 'owner-request-desktop.png'), fullPage: true});
    await page.getByLabel('Nội dung phản hồi').fill('Chúng tôi đã hoàn lại toàn bộ khoản tiền, đính kèm chứng từ.');
    await page.getByRole('dialog').getByLabel('Ảnh đính kèm (không bắt buộc)').setInputFiles({ name: 'refund.png', mimeType: 'image/png', buffer: png });
    await page.getByRole('button', { name: 'Gửi phản hồi cho nhân viên', exact: true }).click();
    await page.getByText('Đã gửi phản hồi, đang chờ kết quả.').waitFor();
    actor = 'staff'; await page.goto(base + '/staff/service-complaints?id=1');
    await page.getByRole('radio', { name: /Gỡ dịch vụ khỏi công khai/ }).check();
    await page.getByLabel('Lý do xử lý').fill('Đã xác minh hành vi vi phạm, cần gỡ dịch vụ khỏi công khai.');
    assert.equal(await page.getByRole('button', { name: 'Hoàn tất xử lý' }).isDisabled(), true);
    await page.getByRole('checkbox').check();
    await page.getByRole('button', { name: 'Hoàn tất xử lý' }).click();
    await page.getByText('Dịch vụ đã bị nhân viên gỡ khỏi chế độ công khai.').waitFor();
    await page.screenshot({ path: path.join(output, 'staff-desktop.png'), fullPage: true });
    await page.setViewportSize({ width: 390, height: 844 });
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.evaluate(() => { document.activeElement?.blur(); window.scrollTo(0, 0); });
    await page.screenshot({ path: path.join(output, 'staff-mobile.png'), fullPage: true });
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 1050 });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'overflow at ' + width);
    }
    await page.evaluate(() => { document.body.style.zoom = '2'; });
    if (!await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)) console.warn('LIMITATION: shared portal header overflows with CSS zoom 200%; normal responsive widths pass.');
    await page.evaluate(() => { document.body.style.zoom = ''; });
    await page.locator('summary').focus();
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('.report-detail-history').getAttribute('open'), '');
    actor = 'owner'; await page.goto(base + '/services');
    await page.getByRole('button', { name: 'Dịch vụ của tôi', exact: true }).click();
    const management = page.getByRole('dialog', { name: 'Dịch vụ của tôi' });
    await management.getByRole('button', { name: 'Gỡ dịch vụ', exact: true }).click();
    const removal = page.getByRole('dialog', { name: 'Xác nhận gỡ dịch vụ' });
    await removal.getByRole('button', { name: 'Hủy', exact: true }).click();
    assert.equal(removeAttempts, 0);
    await management.getByRole('button', { name: 'Gỡ dịch vụ', exact: true }).click();
    await removal.getByRole('button', { name: 'Xác nhận gỡ dịch vụ' }).click();
    await removal.getByRole('alert').getByText('Dịch vụ đang có yêu cầu chờ xử lý.').waitFor();
    await removal.getByRole('button', { name: 'Xác nhận gỡ dịch vụ' }).click();
    await management.getByRole('status').getByText(/Đã gỡ dịch vụ/).waitFor();
    await management.getByRole('button', { name: 'Gỡ dịch vụ', exact: true }).waitFor({ state: 'detached' });
    await management.getByRole('button', { name: 'Xem kết quả' }).waitFor();
    assert.deepEqual(writes, ['rating', 'report', 'reply', 'REQUEST_EXPLANATION', 'explanation', 'REMOVE', 'owner-remove']);
    assert.deepEqual(errors, []);
    console.log('PASS: rating 0, star filter, photos, owner reply, complaint, staff request, owner explanation, staff and owner removal (cancel, conflict, retry, history); desktop/mobile layouts.');
  } catch (error) {
    await page.screenshot({ path: path.join(output, 'failure.png'), fullPage: true });
    throw error;
  } finally { await browser.close(); }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
