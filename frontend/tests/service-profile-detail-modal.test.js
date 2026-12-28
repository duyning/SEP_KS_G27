/*
 * Module Dịch vụ và xét duyệt · Kiểm thử thiết kế lại Modal Xem chi tiết hồ sơ cung cấp dịch vụ 2 cột (1100px · 42/58).
 * Bao phủ:
 *   1. Định dạng thời gian gửi/duyệt chuẩn "HH:mm · dd/MM/yyyy" và mapping trạng thái thực tế từ backend.
 *   2. Phân tách tài liệu xác minh: 2 mặt CCCD nằm ngang (Mặt trước CCCD / Mặt sau CCCD) + tài liệu bổ sung.
 *   3. Loại bỏ hoàn toàn các thành phần dư thừa / trùng lặp (subtitle cũ, banner chờ duyệt trùng lặp, badge thứ hai).
 *   4. Bố cục 2 cột 42fr/58fr, gallery có nút ChevronLeft/ChevronRight nổi + bộ đếm + lightbox, nút Hủy hồ sơ & Đóng,
 *      hộp thoại "Xác nhận hủy hồ sơ?" và bảo mật CCCD riêng tư.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  SERVICE_STATUS_META,
  formatDetailDateTime,
  partitionProfileDocuments,
} from '../src/services/service-edit-utils.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');

test('maps every real backend registration status to exact Vietnamese label and tone', () => {
  assert.deepEqual(SERVICE_STATUS_META.PENDING, { label: 'Chờ xét duyệt', tone: 'pending' });
  assert.deepEqual(SERVICE_STATUS_META.APPROVED, { label: 'Đã phê duyệt', tone: 'approved' });
  assert.deepEqual(SERVICE_STATUS_META.NEEDS_SUPPLEMENT, { label: 'Cần bổ sung', tone: 'supplement' });
  assert.deepEqual(SERVICE_STATUS_META.REJECTED, { label: 'Bị từ chối', tone: 'rejected' });
  assert.deepEqual(SERVICE_STATUS_META.CANCELLED, { label: 'Đã hủy', tone: 'muted' });
});

test('formats submitted/reviewed timestamps as HH:mm · dd/MM/yyyy and handles invalid inputs safely', () => {
  const sample = new Date(2026, 11, 23, 15, 2, 0);
  assert.equal(formatDetailDateTime(sample), '15:02 · 23/12/2026');
  assert.equal(formatDetailDateTime(new Date(2026, 0, 5, 8, 9, 0)), '08:09 · 05/01/2026');
  assert.equal(formatDetailDateTime(null), '');
  assert.equal(formatDetailDateTime('invalid-date'), '');
});

test('partitions verification documents into horizontal CCCD pair first and extra supporting documents below', () => {
  const docs = [
    { documentId: 3, documentType: 'SUPPORTING_DOCUMENT', name: 'chung-chi-hanh-nghe.pdf' },
    { documentId: 2, documentType: 'ID_CARD_BACK', name: 'sau.png' },
    { documentId: 1, documentType: 'ID_CARD_FRONT', name: 'truoc.png' },
    { documentId: 4, documentType: 'SUPPORTING_DOCUMENT', name: 'giay-phep-kd.jpg' },
  ];
  const { identityDocs, extraDocs } = partitionProfileDocuments(docs);
  assert.deepEqual(
    identityDocs.map(d => [d.documentId, d.displayLabel]),
    [
      [1, 'Mặt trước CCCD'],
      [2, 'Mặt sau CCCD'],
    ]
  );
  assert.deepEqual(
    extraDocs.map(d => d.documentId),
    [3, 4]
  );
});

test('ServiceRegistrationModal Detail View removes duplicate banners/subtitles and uses 1100px 42/58 layout', () => {
  const modalJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceRegistrationModal.jsx'), 'utf8');
  const galleryJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceGallery.jsx'), 'utf8');
  const cancelJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceCancellation.jsx'), 'utf8');
  const css = fs.readFileSync(path.join(frontendRoot, 'src/styles/service-profile-modal.css'), 'utf8');

  // Loại bỏ các nội dung dư thừa & trùng lặp trong Detail View
  assert.doesNotMatch(modalJsx, /Theo dõi thông tin và tiến độ xét duyệt hồ sơ của bạn/);
  assert.doesNotMatch(modalJsx, /Hồ sơ đã được gửi và đang chờ nhân viên xét duyệt\. Bạn có thể theo dõi kết quả tại đây/);

  // Header gọn 1100px, chỉ 1 badge trạng thái, footer có Hủy hồ sơ (trái) và Đóng (phải), toast một lần
  assert.match(modalJsx, /maxWidth=\{showForm \? '1180px' : '1100px'\}/);
  assert.match(modalJsx, /presentation="profile-detail"/);
  assert.match(modalJsx, /svc-floating-toast/);
  assert.match(modalJsx, /svc-pdetail-meta-list/);
  assert.match(modalJsx, /Tài liệu xác minh \(\{row\.documents\.length\}\)/);
  assert.match(modalJsx, /svc-pdetail-cccd-row/);
  assert.match(modalJsx, /Xem thêm tài liệu/);
  assert.match(modalJsx, /Lý do từ chối/);
  assert.match(modalJsx, /Hồ sơ cần bổ sung/);
  assert.match(modalJsx, /svc-detail-cancel-btn/);
  assert.match(modalJsx, /svc-detail-close-btn/);

  // Gallery Detail: 4:3 cover, ChevronLeft/ChevronRight nổi trên ảnh, bộ đếm 1/n, lightbox, revokeObjectURL
  assert.match(galleryJsx, /ProfileDetailGallery/);
  assert.match(galleryJsx, /svc-pdetail-nav-btn is-prev/);
  assert.match(galleryJsx, /svc-pdetail-nav-btn is-next/);
  assert.match(galleryJsx, /svc-pdetail-counter/);
  assert.match(galleryJsx, /svc-pdetail-thumbs/);
  assert.match(galleryJsx, /URL\.revokeObjectURL/);

  // Hộp thoại xác nhận Hủy hồ sơ tách biệt hoàn toàn với Đóng modal
  assert.match(cancelJsx, /Xác nhận hủy hồ sơ\?/);
  assert.match(cancelJsx, /Bạn có chắc chắn muốn hủy hồ sơ cung cấp dịch vụ/);
  assert.match(cancelJsx, /Quay lại/);
  assert.match(cancelJsx, /Xác nhận hủy/);

  // CSS: 1100px, 90dvh, 42fr / 58fr, gap 28px, responsive mobile full-screen & safe-area
  assert.match(css, /min\(1100px, calc\(100vw - 48px\)\)/);
  assert.match(css, /90dvh/);
  assert.match(css, /minmax\(0, 42fr\) minmax\(0, 58fr\)/);
  assert.match(css, /gap: 28px/);
  assert.match(css, /aspect-ratio: 4 \/ 3/);
});
