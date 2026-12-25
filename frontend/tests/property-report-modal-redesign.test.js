import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('PROPERTY_REPORT_REASONS defines exact 5 selectable radio options with backend reason codes, icons, and descriptions', async () => {
  const { PROPERTY_REPORT_REASONS, PROPERTY_REPORT_MAX_LENGTH } = await import(
    '../src/components/detail/property-report-utils.js'
  );

  assert.equal(PROPERTY_REPORT_MAX_LENGTH, 1000);
  assert.deepEqual(
    PROPERTY_REPORT_REASONS.map(r => [r.code, r.label, r.icon]),
    [
      ['PRICE', 'Thông tin giá thuê', 'Banknote'],
      ['LOCATION', 'Địa chỉ / vị trí không chính xác', 'MapPin'],
      ['IMAGE', 'Hình ảnh không đúng thực tế', 'Image'],
      ['CONTACT', 'Thông tin liên hệ', 'Phone'],
      ['OTHER', 'Vấn đề khác', 'Ellipsis'],
    ]
  );

  for (const item of PROPERTY_REPORT_REASONS) {
    assert.ok(item.description.length > 10);
  }
});

test('validatePropertyReport enforces required note and 1.000-char limit and returns backend reasonCode', async () => {
  const { validatePropertyReport, PROPERTY_REPORT_MAX_LENGTH } = await import(
    '../src/components/detail/property-report-utils.js'
  );

  // Empty / whitespace note must be rejected
  const emptyRes = validatePropertyReport({ reasonId: 'price', note: '   ' });
  assert.equal(emptyRes.valid, false);
  assert.match(emptyRes.noteError, /Vui lòng nhập nội dung phản ánh/);

  // Exceeding 1,000 chars must be rejected
  const longRes = validatePropertyReport({
    reasonId: 'location',
    note: 'a'.repeat(PROPERTY_REPORT_MAX_LENGTH + 1),
  });
  assert.equal(longRes.valid, false);
  assert.match(longRes.noteError, /1\.000/);

  // Valid report passes with reasonCode
  const okRes = validatePropertyReport({
    reasonId: 'image',
    note: 'Ảnh phòng trên bài đăng khác với phòng thực tế khi đi xem.',
  });
  assert.equal(okRes.valid, true);
  assert.equal(okRes.noteError, '');
  assert.equal(okRes.reasonCode, 'IMAGE');
  assert.equal(okRes.reasonLabel, 'Hình ảnh không đúng thực tế');
});

test('formatHotlineHref and formatPropertySummaryTitle format hotline from BRAND config and live property summary', async () => {
  const { formatHotlineHref, formatPropertySummaryTitle } = await import(
    '../src/components/detail/property-report-utils.js'
  );
  const { BRAND } = await import('../src/config/brand.js');

  assert.equal(formatHotlineHref(BRAND.hotline), 'tel:0912345678');
  assert.equal(
    formatPropertySummaryTitle({
      propertyName: 'Nhà trọ An Khang',
      roomTypeName: 'Studio ban công',
    }),
    'Nhà trọ An Khang – Studio ban công'
  );
});

test('PropertyReportModal submits real report via accommodationApi.report with Gửi báo cáo button and Portal centering', () => {
  const modal = read('src/components/detail/PropertyReportModal.jsx');
  const detailPage = read('src/pages/public/AccommodationDetailPage.jsx');
  const api = read('src/services/accommodations.js');
  const css = read('src/styles/property-report-modal.css');

  // Reuses shared Modal with React Portal
  assert.match(modal, /import Modal from '\.\.\/common\/Modal\.jsx'/);
  assert.match(modal, /portal\b/);
  assert.match(modal, /maxWidth="620px"/);
  assert.match(modal, /title="Báo cáo thông tin nhà trọ"/);
  assert.match(modal, /<Flag size=\{20\}/);
  assert.match(modal, /<Building2 size=\{18\}/);
  assert.match(modal, /<Send size=\{16\}/);
  assert.match(modal, /<span>Gửi báo cáo<\/span>/);
  assert.doesNotMatch(modal, /Sao chép nội dung/);

  // Real API call POST /api/properties/{propertyId}/reports
  assert.match(modal, /accommodationApi\.report\(/);
  assert.match(api, /async report\(propertyId/);
  assert.match(api, /\/reports/);

  // Uses BRAND.hotline from config instead of hardcoded phone number
  assert.match(modal, /BRAND\.hotline/);
  assert.doesNotMatch(modal, /tel:0912345678/);

  // AccommodationDetailPage mounts PropertyReportModal with propertyId, roomTypeId, user, onNotify
  assert.match(detailPage, /<PropertyReportModal/);
  assert.match(detailPage, /propertyId=\{item\.propertyId\}/);
  assert.match(detailPage, /roomTypeId=\{item\.roomTypeId\}/);

  // Scoped CSS tokens & design system dimensions
  assert.match(css, /rgba\(0,\s*0,\s*0,\s*0\.45\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /border-radius:\s*16px/);
  assert.match(css, /font-size:\s*22px/);
  assert.match(css, /min-height:\s*110px;/);
  assert.match(css, /height:\s*44px;/);
});

test('StaffDashboardPage and PropertyReportReviewModal wire end-to-end Staff review & feedback resolution flow', () => {
  const staffApi = read('src/services/staff.js');
  const reviewModal = read('src/components/staff/PropertyReportReviewModal.jsx');
  const staffDash = read('src/pages/staff/StaffDashboardPage.jsx');

  assert.match(staffApi, /async propertyReportDetail\(reportId/);
  assert.match(staffApi, /async resolvePropertyReport\(reportId/);
  assert.match(staffApi, /\/property-reports\//);

  assert.match(reviewModal, /staffApi\.propertyReportDetail/);
  assert.match(reviewModal, /staffApi\.resolvePropertyReport/);
  assert.match(reviewModal, /Xác nhận & đã xử lý/);
  assert.match(reviewModal, /Bác báo cáo/);
  assert.match(reviewModal, /Gửi phản hồi & hoàn tất/);

  assert.match(staffDash, /<PropertyReportReviewModal/);
  assert.match(staffDash, /openPropertyReport/);
  assert.match(staffDash, /Báo cáo nhà trọ/);
});
