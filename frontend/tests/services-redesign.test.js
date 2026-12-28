/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Phụ thuộc nội bộ gồm «service-discovery.js».
 * Điểm đọc đầu tiên gồm «read».
 * services-redesign.test.js · F00912 · docs/modules/M04.md.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { discoverServices } from '../src/services/service-discovery.js';

const root = path.resolve(import.meta.dirname, '..');
/*
 * Điểm gọi chính gồm «fs.readFileSync», «path.join».
 * Nhận «rel» từ bên gọi.
 */
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('discoverServices supports newest sorting alongside recommended, price-asc, price-desc, and name', () => {
  const rows = [
    { serviceId: 10, categoryId: 1, serviceName: 'B dịch vụ', price: 100000, pricingType: 'FIXED' },
    { serviceId: 25, categoryId: 1, serviceName: 'A dịch vụ', price: 50000, pricingType: 'FROM' },
    { serviceId: 18, categoryId: 1, serviceName: 'C dịch vụ', price: null, pricingType: 'NEGOTIABLE' },
  ];
  assert.deepEqual(discoverServices(rows, { sort: 'newest' }).map(r => r.serviceId), [25, 18, 10]);
  assert.deepEqual(discoverServices(rows, { sort: 'price-asc' }).map(r => r.serviceId), [25, 10, 18]);
  assert.deepEqual(discoverServices(rows, { sort: 'price-desc' }).map(r => r.serviceId), [10, 25, 18]);
});

test('Service List and Service Card enforce NestHub marketplace layout, filters, sort options, and pagination', () => {
  const catalog = read('src/components/ServicesCatalog.jsx');
  const card = read('src/components/services/ServiceCard.jsx');
  const css = read('src/styles/services-redesign.css');

  // Header copy & actions
  assert.match(catalog, /<h1>Dịch vụ<\/h1>/);
  assert.match(catalog, /Kết nối dịch vụ quanh bạn, thêm tiện lợi mỗi ngày\./);
  assert.match(catalog, /Báo cáo đã gửi/);
  assert.match(catalog, /Yêu cầu dịch vụ/);
  assert.match(catalog, /Đăng ký dịch vụ/);

  // Sort options requested in spec
  assert.match(catalog, /label:\s*'Đề xuất'/);
  assert.match(catalog, /label:\s*'Giá thấp đến cao'/);
  assert.match(catalog, /label:\s*'Giá cao đến thấp'/);
  assert.match(catalog, /label:\s*'Mới nhất'/);

  // Unified search, category chips, pagination, contact modal
  assert.match(catalog, /sv-search-bar/);
  assert.match(catalog, /sv-category-chips/);
  assert.match(catalog, /<Pagination/);
  assert.match(catalog, /<ServiceContactModal/);

  // Card required fields & buttons
  assert.match(card, /ServicePhoto/);
  assert.match(card, /ServicePrice/);
  assert.match(card, /Xem chi tiết/);
  assert.match(card, /Liên hệ/);

  // NestHub brand palette & 3/2/1 responsive grid
  assert.match(css, /--sv-primary:\s*#0f8178/i);
  assert.match(css, /--sv-bg:\s*#f7f9fc/i);
  assert.match(css, /--sv-mint:\s*#eaf7f4/i);
  assert.match(css, /--sv-text:\s*#17243a/i);
  assert.match(css, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*1fr\)/);
});

test('Service Detail enforces Breadcrumb, 65/35 two-column sticky layout, conditions, reviews, and mobile action bar', () => {
  const detail = read('src/components/services/ServiceDetailView.jsx');
  const ratings = read('src/components/ServiceRatings.jsx');
  const css = read('src/styles/services-redesign.css');

  // Breadcrumb: Trang chủ / Dịch vụ / Tên dịch vụ
  assert.match(detail, /Trang chủ/);
  assert.match(detail, /to="\/services">Dịch vụ</);
  assert.match(detail, /sv-breadcrumb-current/);

  // Left & Right column content & button hierarchy
  assert.match(detail, /Mô tả chi tiết/);
  assert.match(detail, /Thông tin &amp; điều kiện cung cấp dịch vụ/);
  assert.match(detail, /Liên hệ nhà cung cấp/);
  assert.match(detail, /Gửi yêu cầu/);
  assert.match(detail, /Báo cáo dịch vụ/);
  assert.match(detail, /sv-mobile-action-bar/);

  // 65% / 35% grid & sticky sidebar
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*65fr\)\s*minmax\(0,\s*35fr\)/);
  assert.match(css, /position:\s*sticky/);

  // Ratings: 1-5 picker, filter, upload, backend eligibility preserved
  assert.match(ratings, /\[5,\s*4,\s*3,\s*2,\s*1\]/);
  assert.match(ratings, /ServiceRatingUpload/);
  assert.match(ratings, /Gửi đánh giá/);
  assert.match(ratings, /isOwner/);
  assert.match(ratings, /data\.mine/);

  // Shell reset must not wipe Services / Ratings inner spacing
  const homeProto = read('src/styles/home-prototype.css');
  assert.match(homeProto, /:not\(:where\(\.prototype-community,\s*\.prototype-services(?:,\s*\.[a-z-]+)*\)\)/);
});
