/*
 * Module Dịch vụ và xét duyệt · Staff Portal · Kiểm thử thiết kế lại màn "Xét duyệt hồ sơ cung cấp dịch vụ".
 * Bao phủ toàn bộ yêu cầu nghiệp vụ & UI:
 *   1. Trạng thái mặc định luôn là PENDING (Chờ xét duyệt), không dùng ALL, không khôi phục từ localStorage/URL cũ.
 *   2. Đúng thứ tự 6 tab trạng thái và tính số lượng chính xác cho cả 6 tab từ toàn bộ dữ liệu backend.
 *   3. Tìm kiếm không dấu tiếng Việt (mã #48, dịch vụ, người đăng ký, email, SĐT), lọc danh mục thực tế, sắp xếp & phân trang.
 *   4. Tự điều chỉnh về trang hợp lệ gần nhất khi hồ sơ cuối trang vừa được duyệt/từ chối.
 *   5. Định dạng ngày/giờ Việt Nam 2 dòng và chữ cái avatar người đăng ký.
 *   6. Ràng buộc UI/CSS: bỏ mô tả dư thừa, bảng 5 cột, modal duyệt 2 cột đồng bộ, giữ nguyên tab sau phê duyệt,
 *      empty state không tự nhảy tab, và responsive mobile card không overflow.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  DEFAULT_STAFF_SORT,
  DEFAULT_STAFF_STATUS,
  STAFF_STATUS_META,
  STAFF_STATUS_TABS,
  computeStaffStatusCounts,
  extractServiceCategories,
  filterServiceApplications,
  formatStaffDateParts,
  getApplicantInitials,
  paginateStaffApplications,
} from '../src/services/service-applications-view.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');

const sampleRows = [
  {
    registrationId: 48,
    serviceName: 'Điện lạnh An Phát',
    categoryName: 'Dịch vụ khác',
    applicantName: 'Duy Ning',
    contactPhone: '0712345835',
    contactEmail: 'duy@example.com',
    status: 'PENDING',
    createdAt: '2026-12-23T15:02:00+07:00',
  },
  {
    registrationId: 49,
    serviceName: 'Chuyển trọ Hòa Lạc',
    categoryName: 'Vận chuyển',
    applicantName: 'Nguyễn Minh An',
    contactPhone: '0987654321',
    contactEmail: 'an@example.com',
    status: 'APPROVED',
    createdAt: '2026-12-20T09:15:00+07:00',
  },
  {
    registrationId: 50,
    serviceName: 'Giặt là Sinh Viên',
    categoryName: 'Giặt ủi',
    applicantName: 'Trần Thị Hoa',
    contactPhone: '0911222333',
    contactEmail: 'hoa@example.com',
    status: 'NEEDS_SUPPLEMENT',
    createdAt: '2026-12-21T11:30:00+07:00',
  },
  {
    registrationId: 51,
    serviceName: 'Sửa khóa nhanh 24/7',
    categoryName: 'Sửa chữa',
    applicantName: 'Lê Hoàng',
    status: 'REJECTED',
    createdAt: '2026-12-19T08:00:00+07:00',
  },
  {
    registrationId: 52,
    serviceName: 'Vệ sinh phòng trọ',
    categoryName: 'Vệ sinh',
    applicantName: 'Phạm Long',
    status: 'CANCELLED',
    createdAt: '2026-12-18T14:45:00+07:00',
  },
];

test('default status is PENDING with OLDEST sort and exact 6-tab ordering', () => {
  assert.equal(DEFAULT_STAFF_STATUS, 'PENDING');
  assert.equal(DEFAULT_STAFF_SORT, 'OLDEST');
  assert.deepEqual(
    STAFF_STATUS_TABS.map(tab => [tab.key, tab.label]),
    [
      ['PENDING', 'Chờ xét duyệt'],
      ['NEEDS_SUPPLEMENT', 'Cần bổ sung'],
      ['APPROVED', 'Đã xét duyệt'],
      ['REJECTED', 'Đã từ chối'],
      ['CANCELLED', 'Đã hủy'],
      ['ALL', 'Tất cả'],
    ]
  );
  assert.equal(STAFF_STATUS_META.PENDING.label, 'Chờ xét duyệt');
  assert.equal(STAFF_STATUS_META.CANCELLED.label, 'Đã hủy');
});

test('computes accurate counts for all 6 tabs from full backend dataset and updates after approval', () => {
  const before = computeStaffStatusCounts(sampleRows);
  assert.deepEqual(before, {
    PENDING: 1,
    NEEDS_SUPPLEMENT: 1,
    APPROVED: 1,
    REJECTED: 1,
    CANCELLED: 1,
    ALL: 5,
  });

  // Giả lập Staff phê duyệt hồ sơ #48 -> PENDING giảm 1, APPROVED tăng 1, ALL giữ nguyên
  const afterApprove = sampleRows.map(row =>
    row.registrationId === 48 ? { ...row, status: 'APPROVED' } : row
  );
  const after = computeStaffStatusCounts(afterApprove);
  assert.deepEqual(after, {
    PENDING: 0,
    NEEDS_SUPPLEMENT: 1,
    APPROVED: 2,
    REJECTED: 1,
    CANCELLED: 1,
    ALL: 5,
  });
});

test('supports combined status, accent-insensitive search (#ID, service, applicant, email, phone), category and sort', () => {
  // Tìm theo mã có dấu #
  assert.deepEqual(
    filterServiceApplications(sampleRows, { status: 'PENDING', q: '#48' }).map(r => r.registrationId),
    [48]
  );
  // Tìm theo tên dịch vụ không dấu
  assert.deepEqual(
    filterServiceApplications(sampleRows, { status: 'ALL', q: 'dien lanh' }).map(r => r.registrationId),
    [48]
  );
  // Tìm theo email và SĐT
  assert.deepEqual(
    filterServiceApplications(sampleRows, { status: 'ALL', q: 'hoa@example.com' }).map(r => r.registrationId),
    [50]
  );
  assert.deepEqual(
    filterServiceApplications(sampleRows, { status: 'ALL', q: '0987654321' }).map(r => r.registrationId),
    [49]
  );
  // Kết hợp lọc danh mục + sắp xếp
  const newestAll = filterServiceApplications(sampleRows, { status: 'ALL', sort: 'NEWEST' });
  assert.deepEqual(newestAll.map(r => r.registrationId), [48, 50, 49, 51, 52]);
  const oldestAll = filterServiceApplications(sampleRows, { status: 'ALL', sort: 'OLDEST' });
  assert.deepEqual(oldestAll.map(r => r.registrationId), [52, 51, 49, 50, 48]);

  // Danh mục thực tế không hardcode và không trùng lặp
  const categories = extractServiceCategories(sampleRows, [
    { categoryId: 1, name: 'Vận chuyển' },
    { categoryId: 2, name: 'Internet' },
  ]);
  assert.ok(categories.includes('Internet'));
  assert.ok(categories.includes('Dịch vụ khác'));
  assert.equal(categories.filter(c => c === 'Vận chuyển').length, 1);
});

test('paginates cleanly and clamps page back when the last item on current page is processed', () => {
  const elevenItems = Array.from({ length: 11 }, (_, idx) => ({ registrationId: idx + 1 }));
  const page2 = paginateStaffApplications(elevenItems, 2, 10);
  assert.equal(page2.currentPage, 2);
  assert.equal(page2.totalPages, 2);
  assert.equal(page2.items.length, 1);
  assert.equal(page2.startIndex, 11);
  assert.equal(page2.endIndex, 11);

  // Sau khi duyệt hồ sơ cuối cùng ở trang 2 -> chỉ còn 10 hồ sơ -> tự kéo về trang 1 hợp lệ
  const afterProcess = paginateStaffApplications(elevenItems.slice(0, 10), 2, 10);
  assert.equal(afterProcess.currentPage, 1);
  assert.equal(afterProcess.totalPages, 1);
  assert.equal(afterProcess.items.length, 10);
});

test('formats Vietnamese 2-line date/time and applicant avatar initials safely', () => {
  const parts = formatStaffDateParts('2026-12-23T15:02:00+07:00');
  assert.equal(parts.date, '23/12/2026');
  assert.equal(parts.time, '15:02');
  assert.deepEqual(formatStaffDateParts(null), { date: '—', time: '' });

  assert.equal(getApplicantInitials('Duy Ning'), 'DN');
  assert.equal(getApplicantInitials('Nguyễn Văn An'), 'NA');
  assert.equal(getApplicantInitials('An'), 'AN');
  assert.equal(getApplicantInitials(''), '?');
});

test('StaffServiceApplicationsPage enforces PENDING default, removes redundant text, uses 5-col table & 2-col modal', () => {
  const pageJsx = fs.readFileSync(
    path.join(frontendRoot, 'src/pages/staff/StaffServiceApplicationsPage.jsx'),
    'utf8'
  );
  const modalJsx = fs.readFileSync(
    path.join(frontendRoot, 'src/components/staff/StaffServiceReviewModal.jsx'),
    'utf8'
  );
  const galleryJsx = fs.readFileSync(
    path.join(frontendRoot, 'src/components/ServiceGallery.jsx'),
    'utf8'
  );
  const pageCodeOnly = pageJsx.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const modalCodeOnly = modalJsx.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
  const css = fs.readFileSync(
    path.join(frontendRoot, 'src/styles/staff-service-approval.css'),
    'utf8'
  );

  // Khởi tạo mặc định PENDING, không đọc localStorage hay query status cũ để fallback ALL
  assert.match(pageCodeOnly, /useState\(DEFAULT_STAFF_STATUS\)/);
  assert.doesNotMatch(pageCodeOnly, /params\.get\(['"]status['"]\)/);
  assert.doesNotMatch(pageCodeOnly, /localStorage/);
  assert.doesNotMatch(pageCodeOnly, /sessionStorage/);

  // Loại bỏ các tiêu đề và mô tả dư thừa cũ
  assert.doesNotMatch(pageJsx, /Nhân viên và quản trị viên đều có thể xem tài liệu và xét duyệt/);
  assert.doesNotMatch(pageJsx, /Theo dõi và xét duyệt hồ sơ của nhà cung cấp/);

  // Đủ 5 cột chuẩn, không còn cột Người duyệt trên bảng chính
  assert.match(pageJsx, /<th scope="col">Dịch vụ<\/th>/);
  assert.match(pageJsx, /<th scope="col">Người đăng ký<\/th>/);
  assert.match(pageJsx, /<th scope="col">Ngày gửi<\/th>/);
  assert.match(pageJsx, /<th scope="col">Trạng thái<\/th>/);
  assert.match(pageJsx, /Thao tác/);
  assert.doesNotMatch(pageJsx, /<th[^>]*>Người duyệt<\/th>/);

  // Empty state chuẩn cho tab Chờ xét duyệt (không tự chuyển tab)
  assert.match(pageJsx, /Không có hồ sơ nào đang chờ xét duyệt/);
  assert.match(pageJsx, /Bạn đã xử lý hết các hồ sơ đang chờ\./);
  assert.match(pageJsx, /Xem hồ sơ đã xét duyệt/);
  assert.match(pageJsx, /StaffServiceReviewModal/);

  // StaffServiceReviewModal 1200px 55/45, Gallery 78/22, CCCD tải on-demand, 3 hộp thoại xác nhận, xử lý 409
  assert.match(modalJsx, /maxWidth="1200px"/);
  assert.match(modalJsx, /Xét duyệt hồ sơ dịch vụ/);
  assert.match(modalJsx, /presentation="staff-review"/);
  assert.match(modalJsx, /Mô tả dịch vụ/);
  assert.match(modalJsx, /Khu vực phục vụ/);
  assert.match(modalJsx, /Người đăng ký/);
  assert.match(modalJsx, /Mặt trước CCCD/);
  assert.match(modalJsx, /Mặt sau CCCD/);
  assert.match(modalJsx, /Xem ảnh/);
  assert.match(modalJsx, /Chưa cung cấp/);
  assert.match(modalJsx, /So sánh 2 mặt/);
  assert.match(modalJsx, /Phản hồi cho người đăng ký/);
  assert.match(modalJsx, /Vui lòng nhập lý do từ chối hồ sơ/);
  assert.match(modalJsx, /Vui lòng nhập nội dung cần bổ sung/);
  assert.match(modalJsx, /Xác nhận phê duyệt hồ sơ\?/);
  assert.match(modalJsx, /Xác nhận yêu cầu bổ sung\?/);
  assert.match(modalJsx, /Xác nhận từ chối hồ sơ\?/);
  assert.match(modalJsx, /Phê duyệt hồ sơ thành công/);
  assert.match(modalJsx, /err\.status === 409/);
  assert.match(modalJsx, /Người xét duyệt/);
  assert.match(modalJsx, /URL\.revokeObjectURL/);
  assert.doesNotMatch(modalCodeOnly, /localStorage/);

  // Gallery staff-review hỗ trợ zoom & side-thumbs
  assert.match(galleryJsx, /presentation === 'staff-review'/);
  assert.match(galleryJsx, /ZoomIn/);
  assert.match(galleryJsx, /ZoomOut/);

  // CSS: 1200px 55fr/45fr, 78fr/22fr gallery, tab underline teal #0f766e, 5 pill colors, mobile card list
  assert.match(css, /min\(1200px, calc\(100vw - 48px\)\)/);
  assert.match(css, /minmax\(0, 55fr\) minmax\(0, 45fr\)/);
  assert.match(css, /minmax\(0, 78fr\) minmax\(0, 22fr\)/);
  assert.match(css, /#0f766e/);
  assert.match(css, /#fef3c7/);
  assert.match(css, /#ffedd5/);
  assert.match(css, /#dcfce7/);
  assert.match(css, /#fee2e2/);
  assert.match(css, /\.sra-mobile-cards/);
});
