/*
 * Module Dịch vụ và xét duyệt · Kiểm thử thiết kế lại Modal Chỉnh sửa hồ sơ cung cấp dịch vụ 2 cột.
 * Bao phủ:
 *   1. Tiện ích thuần service-edit-utils.js: đổ dữ liệu cũ, dirty state chính xác (cả khi hoàn tác),
 *      đổi ảnh đại diện, kế hoạch gửi ảnh imageOrder (old:X + new:Y), validation theo mode CREATE/EDIT.
 *   2. API client service-registration.js: gửi optional documents & imageOrder/retainedDocumentIds trong api.change().
 *   3. Kiểm chứng cấu trúc UI & CSS của ServiceRegistrationModal, ServiceIdentityUpload và service-profile-modal.css.
 *   4. Kiểm chứng backend ServiceChangeRequest, ServiceResubmissionRequest, ServiceRegistrationController và ServiceRegistrationService.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  MAX_SERVICE_DOCUMENTS,
  MAX_SERVICE_IMAGES,
  SERVICE_STATUS_META,
  buildImageSubmissionPlan,
  buildInitialGalleryItems,
  buildServiceFormValues,
  isServiceProfileDirty,
  promoteGalleryItemToCover,
  serializeServiceProfileState,
  validateServiceProfileModal,
} from '../src/services/service-edit-utils.js';
import { serviceRegistrationApi as api } from '../src/services/service-registration.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const frontendRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendRoot, '..');

const sampleService = {
  registrationId: 51,
  serviceId: 12,
  serviceRevision: 3,
  status: 'APPROVED',
  applicantName: 'Nguyễn Minh An',
  contactPhone: '0987654321',
  contactEmail: 'an@example.com',
  categoryId: 4,
  serviceName: 'Điện lạnh An Phát',
  description: 'Vệ sinh, bảo dưỡng và sửa chữa điều hòa tại nhà trọ khu vực Hòa Lạc.',
  pricingType: 'FIXED',
  price: 150000,
  priceUnit: 'Lần',
  serviceArea: 'Thạch Hòa, Tân Xã, Hòa Lạc',
  customServiceAreas: '',
  hasImage: true,
  imageCount: 3,
  documents: [
    { documentId: 101, documentType: 'ID_CARD_FRONT', name: 'cccd-truoc.jpg' },
    { documentId: 102, documentType: 'ID_CARD_BACK', name: 'cccd-sau.jpg' },
    { documentId: 103, documentType: 'SUPPORTING_DOCUMENT', name: 'Chung-chi-dien-lanh.pdf' },
  ],
};

test('populates existing service data accurately without overwriting contact details with logged-in user', () => {
  const form = buildServiceFormValues(sampleService, {
    fullName: 'Tài khoản khác',
    phoneNumber: '0900000000',
    email: 'other@example.com',
  });
  assert.equal(form.applicantName, 'Nguyễn Minh An');
  assert.equal(form.contactPhone, '0987654321');
  assert.equal(form.contactEmail, 'an@example.com');
  assert.equal(form.categoryId, '4');
  assert.equal(form.price, '150000');
  assert.equal(form.priceUnit, 'Lần');
  assert.equal(form.pricingType, 'FIXED');

  const gallery = buildInitialGalleryItems(sampleService);
  assert.equal(gallery.length, 3);
  assert.deepEqual(
    gallery.map(item => [item.kind, item.sourceIndex]),
    [
      ['existing', 0],
      ['existing', 1],
      ['existing', 2],
    ]
  );
});

test('tracks dirty state accurately across text, gallery order, CCCD replacement, documents and reverts cleanly', () => {
  const form = buildServiceFormValues(sampleService);
  const gallery = buildInitialGalleryItems(sampleService);
  const baseState = {
    form,
    galleryItems: gallery,
    identity: {},
    retainedDocIds: [103],
    newDocuments: [],
    note: '',
  };
  const initialSnapshot = serializeServiceProfileState(baseState);

  // Ngay khi mở modal chưa sửa gì -> không dirty
  assert.equal(isServiceProfileDirty(baseState, initialSnapshot), false);

  // Sửa giá -> dirty = true
  const editedPriceState = { ...baseState, form: { ...form, price: '200000' } };
  assert.equal(isServiceProfileDirty(editedPriceState, initialSnapshot), true);

  // Sửa rồi trả lại đúng giá ban đầu -> dirty = false
  const revertedPriceState = { ...baseState, form: { ...form, price: '150000' } };
  assert.equal(isServiceProfileDirty(revertedPriceState, initialSnapshot), false);

  // Đổi ảnh đại diện -> dirty = true
  const promoted = promoteGalleryItemToCover(gallery, gallery[2].key);
  assert.equal(promoted[0].sourceIndex, 2);
  assert.equal(isServiceProfileDirty({ ...baseState, galleryItems: promoted }, initialSnapshot), true);

  // Thay ảnh mặt trước CCCD -> dirty = true, bấm hủy thay đổi -> dirty = false
  const frontFile = new File(['jpg'], 'new-front.jpg', { type: 'image/jpeg', lastModified: 100 });
  assert.equal(
    isServiceProfileDirty({ ...baseState, identity: { idCardFront: frontFile } }, initialSnapshot),
    true
  );
  assert.equal(
    isServiceProfileDirty({ ...baseState, identity: { idCardFront: null } }, initialSnapshot),
    false
  );

  // Gỡ tài liệu cũ hoặc thêm tài liệu mới -> dirty = true
  assert.equal(isServiceProfileDirty({ ...baseState, retainedDocIds: [] }, initialSnapshot), true);
  const pdfFile = new File(['pdf'], 'giay-phep.pdf', { type: 'application/pdf', lastModified: 200 });
  assert.equal(isServiceProfileDirty({ ...baseState, newDocuments: [pdfFile] }, initialSnapshot), true);
});

test('builds exact imageOrder submission plan for preserved, reordered, removed and newly added photos', () => {
  const initialGallery = buildInitialGalleryItems(sampleService);

  // Không thay đổi ảnh nào -> imageOrder = null, newFiles = [] (backend tự giữ nguyên bộ ảnh cũ)
  const unchanged = buildImageSubmissionPlan(initialGallery, { mode: 'edit', initialImageCount: 3 });
  assert.equal(unchanged.imageOrder, null);
  assert.equal(unchanged.newFiles.length, 0);

  // Xóa ảnh thứ 2 (old:1), đưa ảnh mới lên đầu làm ảnh đại diện
  const addedPhoto = new File(['webp'], 'hero.webp', { type: 'image/webp' });
  const mixed = [
    { key: 'new-1', kind: 'new', file: addedPhoto, name: 'hero.webp' },
    initialGallery[0],
    initialGallery[2],
  ];
  const mixedPlan = buildImageSubmissionPlan(mixed, { mode: 'edit', initialImageCount: 3 });
  assert.deepEqual(mixedPlan.imageOrder, ['new:0', 'old:0', 'old:2']);
  assert.deepEqual(mixedPlan.newFiles, [addedPhoto]);

  // Chế độ CREATE không gửi imageOrder
  const createPlan = buildImageSubmissionPlan(
    [{ key: 'new-1', kind: 'new', file: addedPhoto, name: 'hero.webp' }],
    { mode: 'create', initialImageCount: 0 }
  );
  assert.equal(createPlan.imageOrder, null);
  assert.equal(createPlan.newFiles.length, 1);
});

test('edit validation allows keeping existing CCCD and photos, blocks masked phone and enforces limits', () => {
  const form = buildServiceFormValues(sampleService);
  const gallery = buildInitialGalleryItems(sampleService);
  const existingIdentity = sampleService.documents.filter(d => d.documentType.startsWith('ID_CARD_'));
  const categories = [{ categoryId: 4, name: 'Điện lạnh' }];

  // Hợp lệ khi giữ nguyên ảnh & CCCD cũ và có mô tả thay đổi
  const validErrors = validateServiceProfileModal({
    mode: 'edit',
    form,
    galleryItems: gallery,
    identity: {},
    existingIdentity,
    newDocuments: [],
    retainedGeneralCount: 1,
    note: 'Cập nhật giá và mô tả dịch vụ điện lạnh.',
    noteRequired: true,
    customUnit: false,
    categories,
  });
  assert.deepEqual(validErrors, {});

  // Bắt buộc không được nhập số điện thoại có ký tự che dấu (••••)
  const maskedPhoneErrors = validateServiceProfileModal({
    mode: 'edit',
    form: { ...form, contactPhone: '09•• •••• 678' },
    galleryItems: gallery,
    identity: {},
    existingIdentity,
    newDocuments: [],
    retainedGeneralCount: 1,
    note: 'Cập nhật số điện thoại liên hệ.',
    noteRequired: true,
    customUnit: false,
    categories,
  });
  assert.ok(maskedPhoneErrors.contactPhone);

  // Xóa hết ảnh dịch vụ -> báo lỗi bắt buộc có tối thiểu 1 ảnh
  const noImageErrors = validateServiceProfileModal({
    mode: 'edit',
    form,
    galleryItems: [],
    identity: {},
    existingIdentity,
    newDocuments: [],
    retainedGeneralCount: 1,
    note: 'Cập nhật thông tin dịch vụ.',
    noteRequired: true,
    customUnit: false,
    categories,
  });
  assert.ok(noImageErrors.image);

  assert.equal(MAX_SERVICE_IMAGES, 5);
  assert.equal(MAX_SERVICE_DOCUMENTS, 5);
  assert.equal(SERVICE_STATUS_META.APPROVED.label, 'Đã phê duyệt');
});

test('api.change sends optional verification documents and imageOrder/retainedDocumentIds in FormData', async () => {
  const saved = [globalThis.fetch, globalThis.sessionStorage, globalThis.localStorage];
  globalThis.sessionStorage = globalThis.localStorage = { getItem: () => 'provider-token' };

  const newImg = new File(['png'], 'new-service.png', { type: 'image/png' });
  const newDoc = new File(['pdf'], 'chung-chi-moi.pdf', { type: 'application/pdf' });
  const payload = {
    operation: 'UPDATE',
    serviceRevision: 3,
    details: { serviceName: 'Điện lạnh An Phát' },
    note: 'Cập nhật ảnh dịch vụ và bổ sung chứng chỉ mới.',
    retainedDocumentIds: [103],
    imageOrder: ['old:0', 'new:0'],
  };

  try {
    globalThis.fetch = async (url, options) => {
      assert.equal(url, '/api/service-registrations/services/12/changes');
      assert.equal(options.method, 'POST');
      assert.equal(options.headers.Authorization, 'Bearer provider-token');
      const sentDetails = JSON.parse(await options.body.get('details').text());
      assert.deepEqual(sentDetails.retainedDocumentIds, [103]);
      assert.deepEqual(sentDetails.imageOrder, ['old:0', 'new:0']);
      assert.equal(options.body.getAll('image').length, 1);
      assert.equal(options.body.getAll('documents').length, 1);
      assert.equal(options.body.get('documents').name, 'chung-chi-moi.pdf');
      return {
        ok: true,
        status: 200,
        json: async () => ({
          success: true,
          data: {
            registrationId: 90,
            serviceName: 'Điện lạnh An Phát',
            status: 'PENDING',
            documents: [],
            targetServiceId: 12,
            operation: 'UPDATE',
          },
        }),
      };
    };

    const res = await api.change(12, payload, [newImg], undefined, {}, [newDoc]);
    assert.equal(res.registrationId, 90);
    assert.equal(res.status, 'PENDING');
  } finally {
    [globalThis.fetch, globalThis.sessionStorage, globalThis.localStorage] = saved;
  }
});

test('UI components, CSS and backend preserve 2-column layout, fixed header/footer, CCCD safety and discard guard', () => {
  const modalJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceRegistrationModal.jsx'), 'utf8');
  const identityJsx = fs.readFileSync(path.join(frontendRoot, 'src/components/ServiceIdentityUpload.jsx'), 'utf8');
  const css = fs.readFileSync(path.join(frontendRoot, 'src/styles/service-profile-modal.css'), 'utf8');
  const controllerJava = fs.readFileSync(
    path.join(repoRoot, 'src/main/java/org/hlrcs/controller/ServiceRegistrationController.java'),
    'utf8'
  );
  const serviceJava = fs.readFileSync(
    path.join(repoRoot, 'src/main/java/org/hlrcs/service/ServiceRegistrationService.java'),
    'utf8'
  );

  // Modal 2 cột 1180px, header cố định, footer cố định, dirty indicator, discard confirmation dialog
  assert.match(modalJsx, /Chỉnh sửa hồ sơ cung cấp dịch vụ/);
  assert.match(modalJsx, /Cập nhật thông tin dịch vụ và giấy tờ khi cần\./);
  assert.match(modalJsx, /maxWidth=\{showForm \? '1180px' : '1100px'\}/);
  assert.match(modalJsx, /Có thay đổi chưa lưu/);
  assert.match(modalJsx, /Bạn muốn hủy thay đổi\?/);
  assert.match(modalJsx, /Những thay đổi chưa lưu sẽ bị mất\. Bạn có chắc chắn muốn thoát không\?/);
  assert.match(modalJsx, /Tiếp tục chỉnh sửa/);
  assert.match(modalJsx, /Lưu và gửi xét duyệt lại/);
  assert.match(modalJsx, /Ảnh đại diện/);
  assert.match(modalJsx, /Tài liệu xác minh \(tùy chọn\)/);
  assert.match(modalJsx, /URL\.revokeObjectURL/);

  // CCCD thay từng mặt độc lập, không hiển thị URL công khai, giữ nguyên ảnh cũ khi không đổi
  assert.match(identityJsx, /Chỉ tải ảnh mới nếu bạn muốn thay đổi giấy tờ đã nộp\./);
  assert.match(identityJsx, /Đã tải lên/);
  assert.match(identityJsx, /Thay ảnh/);
  assert.match(identityJsx, /Hủy thay đổi/);
  assert.match(identityJsx, /Ảnh CCCD hiện tại sẽ được giữ nguyên nếu bạn không thay đổi\./);
  assert.match(identityJsx, /URL\.revokeObjectURL/);

  // CSS chuẩn 1180px, 2 cột + vạch chia dọc, mobile full-screen + safe-area
  assert.match(css, /1180px/);
  assert.match(css, /92dvh/);
  assert.match(css, /repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(css, /env\(safe-area-inset-bottom/);

  // Backend hỗ trợ documents part và imageOrder / retainedDocumentIds
  assert.match(controllerJava, /@RequestPart\(value = "documents", required = false\)/);
  assert.match(serviceJava, /applyImageChanges/);
  assert.match(serviceJava, /retainedDocumentIds/);
});
