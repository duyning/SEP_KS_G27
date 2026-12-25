/*
 * Module Khởi chạy, giao diện chung và kiểm thử · Kiểm thử.
 * Bao phủ các hành vi của dịch vụ qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «loadTs», «FixtureFile», «write», «delete», «bytes», «FixtureFormData», «append».
 * services-marketplace.test.ts · F01235 · docs/modules/M04.md.
 */
/// <reference types="node" />
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { runInNewContext } from 'node:vm';

const require = createRequire(import.meta.url);
const ts = require('typescript');

/*
 * Điểm gọi chính gồm «readFileSync», «ts.transpileModule», «runInNewContext».
 * Nhận «relPath: string», «globals: Record<string, unknown> = {}» từ bên gọi.
 */
function loadTs<T>(relPath: string, globals: Record<string, unknown> = {}): T {
  const src = readFileSync(new URL(relPath, import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    Intl,
    Math,
    Number,
    Object,
    Array,
    Map,
    Set,
    JSON,
    String,
    Boolean,
    Date,
    Error,
    ...globals,
  });
  return mod.exports as T;
}

const svc = loadTs<typeof import('../src/services/services-marketplace')>(
  '../src/services/services-marketplace.ts'
);

test('mobile service registration sends both identity sides as private, separate multipart fields', async () => {
  /* Tổ chức phương thức và trạng thái cho khởi chạy, giao diện chung và kiểm thử. */
  class FixtureFile {
    type = 'image/png';
    exists = true;
    /* Xử lý «write» trong phạm vi dịch vụ. */
    async write() {}
    /* Gỡ hoặc kết thúc «delete» trong phạm vi dịch vụ. */
    delete() {}
    /*
     * Xử lý «bytes» trong phạm vi dịch vụ.
     * Trả về Promise khi thao tác bất đồng bộ kết thúc.
     */
    async bytes() { return new Uint8Array([1]); }
  }
  const fields: { name: string; fileName: string }[] = [];
  /* Tổ chức phương thức và trạng thái cho khởi chạy, giao diện chung và kiểm thử. */
  class FixtureFormData {
    /*
     * Điểm gọi chính gồm «fields.push».
     * Nhận «name: string», «_file: unknown», «fileName: string» từ bên gọi.
     */
    append(name: string, _file: unknown, fileName: string) {
      fields.push({ name, fileName });
    }
  }
  const source = loadTs<typeof import('../src/services/services-api')>('../src/services/services-api.ts', {
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «name === 'expo-file-system'», «name === './accommodations'», «name === './auth'».
     * Nhận «name: string» từ bên gọi.
     * Xử lý lỗi qua «Error».
     */
    require: (name: string) => {
      if (name === 'expo-file-system') return { File: FixtureFile, Paths: { cache: 'cache' } };
      if (name === './accommodations') return { /* Đọc hoặc tra cứu «getApiBase» trong phạm vi dịch vụ. */ getApiBase: () => 'https://nesthub.test' };
      if (name === './auth') return { tokenStore: { /* Đọc hoặc tra cứu «get» trong phạm vi dịch vụ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ get: async () => 'test-token' } };
      if (name === 'expo/fetch') return {
        /*
         * Điểm gọi chính gồm «assert.equal».
         * Nhận «url: string», «request: RequestInit» từ bên gọi.
         * Trả về Promise khi thao tác bất đồng bộ kết thúc.
         */
        fetch: async (url: string, request: RequestInit) => {
          assert.equal(url, 'https://nesthub.test/api/service-registrations');
          assert.equal(request.method, 'POST');
          assert.equal((request.headers as Record<string, string>).Authorization, 'Bearer test-token');
          return { ok: true, status: 201, /* Xử lý «json» trong phạm vi dịch vụ. Trả về Promise khi thao tác bất đồng bộ kết thúc. */ json: async () => ({ success: true, data: { registrationId: 17 } }) };
        },
      };
      throw new Error(`Unexpected test import: ${name}`);
    },
    AbortController,
    Blob,
    FormData: FixtureFormData,
    setTimeout,
    clearTimeout,
  });
  /*
   * Xử lý «image» trong phạm vi dịch vụ.
   * Nhận «fileName: string» từ bên gọi.
   */
  const image = (fileName: string) => ({ uri: `file:///${fileName}`, fileName, mimeType: 'image/png' });
  const saved = await source.serviceApi.submitRegistration(
    { serviceName: 'Dịch vụ thử nghiệm' }, [image('cover.png')], [image('extra.png')],
    { idCardFront: image('front.png'), idCardBack: image('back.png') },
  );
  assert.equal(saved.registrationId, 17);
  assert.deepEqual(fields, [
    { name: 'details', fileName: 'details.json' },
    { name: 'image', fileName: 'cover.png' },
    { name: 'documents', fileName: 'extra.png' },
    { name: 'idCardFront', fileName: 'front.png' },
    { name: 'idCardBack', fileName: 'back.png' },
  ]);
});

test('formatServicePrice strictly follows backend pricingType and never fabricates units or free price', () => {
  assert.equal(
    svc.formatServicePrice({
      pricingType: 'FIXED',
      price: 30_000,
      priceUnit: 'kg',
      pricingLabel: '30.000 VNĐ',
    }),
    '30.000đ / kg'
  );
  // No unit from backend -> never append fake /lần or /kg
  assert.equal(
    svc.formatServicePrice({
      pricingType: 'FIXED',
      price: 150_000,
      priceUnit: null,
      pricingLabel: '150.000 VNĐ',
    }),
    '150.000đ'
  );
  assert.equal(
    svc.formatServicePrice({
      pricingType: 'FROM',
      price: 200_000,
      priceUnit: 'chuyến',
      pricingLabel: 'Từ 200.000 VNĐ',
    }),
    'Từ 200.000đ / chuyến'
  );
  assert.equal(
    svc.formatServicePrice({
      pricingType: 'NEGOTIABLE',
      price: null,
      priceUnit: null,
      pricingLabel: 'Thỏa thuận',
    }),
    'Thỏa thuận'
  );
  // Missing price is never displayed as "Miễn phí"
  assert.equal(
    svc.formatServicePrice({
      pricingType: 'FIXED',
      price: null,
      priceUnit: null,
      pricingLabel: 'Liên hệ báo giá',
    }),
    'Liên hệ báo giá'
  );
});

test('discoverServices supports accent-insensitive Vietnamese search, category, area, and price sorting', () => {
  const rows: import('../src/services/services-marketplace').ServiceListing[] = [
    {
      serviceId: 10,
      serviceName: 'Giặt Sấy An Tâm Hòa Lạc',
      categoryId: 2,
      categoryName: 'Giặt là sinh viên',
      description: 'Giặt sấy lấy ngay giao tận phòng',
      pricingType: 'FIXED',
      price: 30_000,
      serviceArea: 'Thạch Hòa',
      contactPhone: '0912345678',
      providerName: 'Sinh Viên Mẫu',
      providerId: 5,
      pricingLabel: '30.000 VNĐ',
      activeState: 'ACTIVE',
      publicEligible: true,
      imageUrls: [],
      priceUnit: 'kg',
    },
    {
      serviceId: 12,
      serviceName: 'Chuyển Trọ Xe Ba Gác Nhanh',
      categoryId: 1,
      categoryName: 'Chuyển phòng trọ',
      description: 'Chuyển đồ sinh viên giá rẻ',
      pricingType: 'FROM',
      price: 150_000,
      serviceArea: 'Tân Xã, Thạch Hòa',
      contactPhone: '0987654321',
      providerName: 'Anh Tuấn',
      providerId: 6,
      pricingLabel: 'Từ 150.000 VNĐ',
      activeState: 'ACTIVE',
      publicEligible: true,
      imageUrls: [],
      priceUnit: 'chuyến',
    },
    {
      serviceId: 15,
      serviceName: 'Sửa Điện Nước Khẩn Cấp 24/7',
      categoryId: 4,
      categoryName: 'Sửa chữa điện nước, khóa cổng',
      description: 'Sửa khóa, bóng đèn, ống nước',
      pricingType: 'NEGOTIABLE',
      price: null,
      serviceArea: 'Tất cả các khu vực',
      contactPhone: '0901234567',
      providerName: 'Thợ Minh',
      providerId: 7,
      pricingLabel: 'Thỏa thuận',
      activeState: 'ACTIVE',
      publicEligible: true,
      imageUrls: [],
    },
  ];

  // Category kind mapping
  assert.equal(svc.serviceCategoryKind('Chuyển phòng trọ'), 'moving');
  assert.equal(svc.serviceCategoryKind('Giặt là sinh viên'), 'laundry');
  assert.equal(svc.serviceCategoryKind('Dọn dẹp & Vệ sinh'), 'cleaning');
  assert.equal(svc.serviceCategoryKind('Sửa chữa điện nước, khóa cổng'), 'repair');

  // Accent-insensitive search
  const bySearch = svc.discoverServices(rows, { q: 'giat say' });
  assert.deepEqual(
    Array.from(bySearch, r => r.serviceId),
    [10]
  );

  // Area filter matches Tân Xã + "Tất cả các khu vực"
  const byTanXa = svc.discoverServices(rows, { area: 'tan-xa' });
  assert.deepEqual(
    Array.from(byTanXa, r => r.serviceId),
    [15, 12]
  );

  // Price ascending sinks NEGOTIABLE to end
  const byPriceAsc = svc.discoverServices(rows, { sort: 'price-asc' });
  assert.deepEqual(
    Array.from(byPriceAsc, r => r.serviceId),
    [10, 12, 15]
  );
});

test('validateServiceRequestForm, validateServiceComplaintForm, and validateServiceRegistrationForm match backend constraints', () => {
  const nowMs = Date.parse('2026-11-24T10:00:00+07:00');

  // Request: past schedule or short description rejected
  assert.equal(
    svc.validateServiceRequestForm(
      {
        contactName: 'Minh',
        contactPhone: '0912345678',
        description: 'quá ngắn',
        address: 'Tân Xã',
        date: '2026-11-25',
        time: '09:00',
      },
      nowMs
    ).ok,
    false
  );
  const validReq = svc.validateServiceRequestForm(
    {
      contactName: 'Minh',
      contactPhone: '+84912345678',
      description: 'Cần chuyển 1 tủ lạnh và 2 thùng đồ từ Tân Xã sang Thạch Hòa.',
      address: 'Thôn 3, Tân Xã',
      date: '2026-11-25',
      time: '09:00',
    },
    nowMs
  );
  assert.equal(validReq.ok, true);
  if (validReq.ok) {
    assert.equal(validReq.contactPhone, '0912345678');
    assert.equal(validReq.scheduledAt, '2026-11-25T09:00:00+07:00');
  }

  // Complaint: min 10 chars & max 5 images
  assert.equal(
    svc.validateServiceComplaintForm({ reasonPreset: 'Lý do khác', details: 'ngắn', imageCount: 0 }).ok,
    false
  );
  assert.equal(
    svc.validateServiceComplaintForm({
      reasonPreset: 'Thông tin không chính xác',
      details: 'Giá thực tế cao hơn giá công khai.',
      imageCount: 6,
    }).ok,
    false
  );
  assert.equal(
    svc.validateServiceComplaintForm({
      reasonPreset: 'Thông tin không chính xác',
      details: 'Giá thực tế cao hơn giá công khai.',
      imageCount: 2,
    }).ok,
    true
  );

  // Registration: FIXED requires positive price; NEGOTIABLE allows empty price
  assert.equal(
    svc.validateServiceRegistrationForm({
      applicantName: 'An Tâm',
      categoryId: 2,
      serviceName: 'Giặt Sấy An Tâm',
      description: 'Dịch vụ giặt sấy lấy ngay trong ngày cho sinh viên Hòa Lạc.',
      pricingType: 'FIXED',
      priceText: '',
      priceUnit: 'kg',
      selectedAreas: ['Thạch Hòa'],
      allAreas: false,
      customAreasText: '',
      contactPhone: '0912345678',
      contactEmail: 'antam@example.com',
      imageCount: 1,
    }).ok,
    false
  );
  assert.equal(
    svc.validateServiceRegistrationForm({
      applicantName: 'An Tâm',
      categoryId: 2,
      serviceName: 'Giặt Sấy An Tâm',
      description: 'Dịch vụ giặt sấy lấy ngay trong ngày cho sinh viên Hòa Lạc.',
      pricingType: 'NEGOTIABLE',
      priceText: '',
      priceUnit: '',
      selectedAreas: [],
      allAreas: true,
      customAreasText: '',
      contactPhone: '0912345678',
      contactEmail: '',
      imageCount: 1,
    }).ok,
    true
  );
});

test('validateServiceRatingForm distinguishes unselected (null) from explicit 0 stars and validates content & images', () => {
  const validImg = {
    uri: 'file:///a.jpg',
    fileName: 'a.jpg',
    mimeType: 'image/jpeg',
    fileSize: 200_000,
  };

  // Unselected stars === null MUST fail
  const unselected = svc.validateServiceRatingForm({
    stars: null,
    content: 'Dịch vụ ổn.',
    images: [],
  });
  assert.equal(unselected.ok, false);

  // Explicitly chosen 0 stars MUST succeed
  const zeroStar = svc.validateServiceRatingForm({
    stars: 0,
    content: 'Hẹn giờ nhưng không đến và không phản hồi.',
    images: [validImg],
  });
  assert.equal(zeroStar.ok, true);
  if (zeroStar.ok) {
    assert.equal(zeroStar.stars, 0);
  }

  // Empty content or > 3000 chars rejected
  assert.equal(
    svc.validateServiceRatingForm({ stars: 5, content: '   ', images: [] }).ok,
    false
  );
  assert.equal(
    svc.validateServiceRatingForm({ stars: 5, content: 'a'.repeat(3001), images: [] }).ok,
    false
  );

  // Max 5 images & rejects PDF/oversized image
  assert.equal(
    svc.validateServiceRatingForm({
      stars: 4,
      content: 'Đúng giờ, cẩn thận.',
      images: [validImg, validImg, validImg, validImg, validImg, validImg],
    }).ok,
    false
  );
  assert.equal(
    svc.validateServiceRatingForm({
      stars: 4,
      content: 'Đúng giờ.',
      images: [{ uri: 'file:///doc.pdf', fileName: 'doc.pdf', mimeType: 'application/pdf', fileSize: 1000 }],
    }).ok,
    false
  );
  assert.equal(
    svc.validateServiceRatingForm({
      stars: 4,
      content: 'Đúng giờ.',
      images: [{ ...validImg, fileSize: 6 * 1024 * 1024 }],
    }).ok,
    false
  );
});

test('validateServiceMediaFile enforces 5MB image and 10MB PDF/image document rules', () => {
  assert.equal(
    svc.validateServiceMediaFile(
      { fileName: 'gpkd.pdf', mimeType: 'application/pdf', fileSize: 8 * 1024 * 1024 },
      true
    ),
    null
  );
  assert.notEqual(
    svc.validateServiceMediaFile(
      { fileName: 'gpkd.pdf', mimeType: 'application/pdf', fileSize: 1000 },
      false
    ),
    null
  );
  assert.notEqual(
    svc.validateServiceMediaFile(
      { fileName: 'huge.pdf', mimeType: 'application/pdf', fileSize: 11 * 1024 * 1024 },
      true
    ),
    null
  );
  assert.notEqual(
    svc.validateServiceMediaFile(
      { fileName: 'empty.jpg', mimeType: 'image/jpeg', fileSize: 0 },
      false
    ),
    null
  );
});

test('validateRegistrationWizardStep validates each of the 3 wizard steps with inline field errors', () => {
  const baseForm = {
    applicantName: 'Nguyễn Minh',
    categoryId: 1 as number | null,
    serviceName: 'Chuyển Trọ Hòa Lạc Nhanh',
    description: 'Nhận chuyển đồ sinh viên quanh Đại học FPT, Tân Xã, Thạch Hòa bằng xe tải nhỏ.',
    pricingType: 'FROM' as const,
    priceText: '200.000',
    priceUnit: 'chuyến',
    selectedAreas: ['Tân Xã', 'Thạch Hòa'],
    allAreas: false,
    customAreasText: '',
    contactPhone: '0912345678',
    contactEmail: 'minh@example.com',
    imageCount: 1,
    images: [{ uri: 'file:///cover.jpg', fileName: 'cover.jpg', mimeType: 'image/jpeg' }],
    documents: [] as { uri: string; fileName: string; mimeType: string; fileSize?: number }[],
    identity: {
      idCardFront: { uri: 'file:///front.png', fileName: 'front.png', mimeType: 'image/png', fileSize: 2048 },
      idCardBack: { uri: 'file:///back.jpg', fileName: 'back.jpg', mimeType: 'image/jpeg', fileSize: 4096 },
    },
  };

  // Valid across all 3 steps
  assert.deepEqual({ ...svc.validateRegistrationWizardStep(1, baseForm) }, {});
  assert.deepEqual({ ...svc.validateRegistrationWizardStep(2, baseForm) }, {});
  assert.deepEqual({ ...svc.validateRegistrationWizardStep(3, baseForm) }, {});

  // Step 1 errors
  const s1Err = svc.validateRegistrationWizardStep(1, {
    ...baseForm,
    applicantName: 'A',
    serviceName: 'Ab',
    categoryId: null,
    description: 'Quá ngắn',
  });
  assert.ok(s1Err.applicantName);
  assert.ok(s1Err.serviceName);
  assert.ok(s1Err.categoryId);
  assert.ok(s1Err.description);

  const noImages = { ...baseForm, imageCount: 0, images: [] };
  assert.ok(svc.validateRegistrationWizardStep(2, noImages).images);
  assert.equal(svc.validateServiceRegistrationForm(noImages).ok, false);

  // Step 2: NEGOTIABLE skips price; missing area errors; >5 custom areas errors
  assert.deepEqual(
    {
      ...svc.validateRegistrationWizardStep(2, {
        ...baseForm,
        pricingType: 'NEGOTIABLE',
        priceText: '',
        allAreas: true,
        selectedAreas: [],
      }),
    },
    {}
  );
  const s2Err = svc.validateRegistrationWizardStep(2, {
    ...baseForm,
    pricingType: 'FIXED',
    priceText: '',
    priceUnit: 'x',
    selectedAreas: [],
    allAreas: false,
    customAreasText: '',
  });
  assert.ok(s2Err.priceText);
  assert.ok(s2Err.priceUnit);
  assert.ok(s2Err.serviceArea);

  const s2CustomErr = svc.validateRegistrationWizardStep(2, {
    ...baseForm,
    customAreasText: 'A1, A2, A3, A4, A5, A6',
  });
  assert.ok(s2CustomErr.customAreasText);

  // Step 3: invalid phone, invalid email, valid empty email, invalid doc type
  const s3Err = svc.validateRegistrationWizardStep(3, {
    ...baseForm,
    contactPhone: '12345',
    contactEmail: 'not-an-email',
    documents: [
      { uri: 'file:///x.zip', fileName: 'x.zip', mimeType: 'application/zip', fileSize: 5000 },
    ],
  });
  assert.ok(s3Err.contactPhone);
  assert.ok(s3Err.contactEmail);
  assert.ok(s3Err.documents);
  const identityErrors = svc.validateRegistrationWizardStep(3, {
    ...baseForm,
    identity: { idCardBack: { ...baseForm.identity.idCardBack, fileSize: 5 * 1024 * 1024 + 1 } },
  });
  assert.ok(identityErrors.idCardFront);
  assert.match(identityErrors.idCardBack || '', /5 MB/);
});

test('parseServiceAreaChips, formatVndDigits, and formatFileSize normalize values cleanly', () => {
  assert.deepEqual(
    Array.from(
      svc.parseServiceAreaChips({
        serviceArea: 'Tân Xã, Thạch Hòa',
        customServiceAreas: 'Thạch Hòa, KTX FPT',
      })
    ),
    ['Tân Xã', 'Thạch Hòa', 'KTX FPT']
  );
  assert.equal(svc.formatVndDigits('200000'), '200.000');
  assert.equal(svc.formatVndDigits('1.500.000đ'), '1.500.000');
  assert.equal(svc.formatFileSize(1536), '1.5 KB');
});

test('complaint presentation supports normalized outcomes and legacy states', () => {
  const complaint = {
    complaintId: 1, serviceId: 2, serviceName: 'Giặt sấy', providerName: 'Kiểm thử',
    content: 'Nội dung báo cáo kiểm thử', status: 'PENDING' as const,
    createdAt: '2026-11-28T00:00:00Z', revision: 1, moderationHidden: false,
  };
  assert.equal(svc.serviceComplaintStatusMeta({ ...complaint, responseRequested: true }).label, 'Chờ giải trình');
  assert.equal(svc.serviceComplaintStatusMeta({ ...complaint, status: 'RESOLVED', outcome: 'REMOVE' }).label, 'Đã gỡ công khai');
  assert.equal(svc.serviceComplaintStatusMeta({ ...complaint, status: 'RESOLVED', outcome: 'DISMISS' }).label, 'Đã đóng báo cáo');
  assert.equal(svc.serviceComplaintStatusMeta({ ...complaint, status: 'EXPLAINED' }).label, 'Đã giải trình');
});
