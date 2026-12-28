/*
 * Module Cộng đồng và kiểm duyệt · Kiểm thử.
 * Bao phủ các hành vi của «community» qua các ca kiểm thử trong tệp.
 * Điểm đọc đầu tiên gồm «loadCommunity», «require», «getApiBase».
 * community.test.ts · F01215 · docs/modules/M08.md.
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
 * Nhận «env: Record<string, string | undefined> = {}» từ bên gọi.
 */
function loadCommunity(env: Record<string, string | undefined> = {}) {
  const src = readFileSync(new URL('../src/services/community.ts', import.meta.url), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = { exports: {} };
  runInNewContext(transpiled, {
    module: mod,
    exports: mod.exports,
    /*
     * Các điều kiện ảnh hưởng đến kết quả gồm «id === './accommodations'».
     * Nhận «id: string» từ bên gọi.
     * Xử lý lỗi qua «Error».
     */
    require: (id: string) => {
      if (id === './accommodations') {
        return { /* Đọc hoặc tra cứu «getApiBase» trong phạm vi «community.test.ts». */ getApiBase: () => 'https://api.nesthub.test' };
      }
      throw new Error(`Unexpected require: ${id}`);
    },
    process: { env },
    Intl,
    Math,
    Number,
    Object,
    Array,
    JSON,
    String,
    Boolean,
    Date,
  });
  return mod.exports as typeof import('../src/services/community');
}

const api = loadCommunity();

test('formats community prices accurately per category and never turns empty price into 0', () => {
  assert.equal(api.formatCommunityPrice(null, 'ROOM_TRANSFER'), 'Giá thương lượng');
  assert.equal(api.formatCommunityPrice(undefined, 'SECOND_HAND'), 'Giá thương lượng');
  assert.equal(api.formatCommunityPrice(0, 'SECOND_HAND'), 'Tặng miễn phí');
  assert.equal(api.formatCommunityPrice(2_500_000, 'ROOM_TRANSFER'), '2.500.000đ/tháng');
  assert.equal(api.formatCommunityPrice(1_300_000, 'ROOMMATE'), '1.300.000đ/người/tháng');
  assert.equal(api.formatCommunityPrice(350_000, 'SECOND_HAND'), '350.000đ');
  assert.equal(api.parsePostPriceInput(''), null);
  assert.equal(api.parsePostPriceInput('2.500.000'), 2_500_000);
});

test('validates Step 1 and Step 2 strictly matching backend CommunityPostRequest rules', () => {
  const step1Bad = api.validateStep1({
    type: 'ROOM_TRANSFER',
    title: 'Ngắn',
    content: 'Quá ngắn',
  });
  assert.ok(step1Bad.title);
  assert.ok(step1Bad.content);

  const step1Ok = api.validateStep1({
    type: 'ROOM_TRANSFER',
    title: 'Nhượng gấp phòng khép kín gần ĐH FPT',
    content: 'Phòng rộng 25m2 có điều hòa, nóng lạnh, ban công thoáng mát tại Tân Xã.',
  });
  assert.equal(Object.keys(step1Ok).length, 0);

  // Price 0 is rejected for ROOM_TRANSFER but valid for SECOND_HAND
  const zeroTransfer = api.validateStep2({
    type: 'ROOM_TRANSFER',
    title: 'Nhượng gấp phòng khép kín gần ĐH FPT',
    content: 'Phòng rộng 25m2 có điều hòa, nóng lạnh, ban công thoáng mát tại Tân Xã.',
    contentFormat: '',
    priceText: '0',
    location: 'Xã Tân Xã, Thạch Thất, Hà Nội',
    authorName: 'Nguyễn Minh Quân',
    authorPhone: '0987654321',
    facebookUrl: 'http://facebook.com/insecure',
    zaloInput: 'abc',
    retainedImages: [],
    retainedVideos: [],
  });
  assert.ok(zeroTransfer.price);
  assert.ok(zeroTransfer.facebookUrl);
  assert.ok(zeroTransfer.zaloInput);

  const validSecondHand = api.validateCommunityPost({
    type: 'SECOND_HAND',
    title: 'Tặng bàn học sinh viên còn mới tại Tân Xã',
    content: 'Mình ra trường cần tặng lại bàn học gỗ ép còn rất chắc chắn cho bạn sinh viên.',
    contentFormat: '',
    priceText: '0',
    location: 'Xã Tân Xã, Thạch Thất, Hà Nội',
    authorName: 'Nguyễn Minh Quân',
    authorPhone: '+84987654321',
    facebookUrl: 'https://www.facebook.com/nesthub.student',
    zaloInput: '0987654321',
    retainedImages: [],
    retainedVideos: [],
  });
  assert.equal(Object.keys(validSecondHand).length, 0);
  assert.equal(api.resolveZaloUrl('0987654321'), 'https://zalo.me/0987654321');
  assert.equal(api.resolveZaloUrl('+84987654321'), 'https://zalo.me/0987654321');
});

test('rich-text serializer produces backend-valid CommunityPostFormatting JSON and round-trips cleanly', () => {
  const content = 'Phòng 25m2 có điều hòa\nGần cổng ĐH FPT Hòa Lạc\nAn ninh 24/7';
  const format = api.buildFormatFromToolbar(content, {
    fontSize: 'large',
    bold: true,
    italic: false,
    underline: true,
    listMode: 'bullet',
  });
  assert.ok(format.startsWith('{'));
  const doc = api.readPostDocument(content, format);
  assert.equal(doc.type, 'doc');
  assert.equal(api.postDocumentText(doc).trim(), content.trim());

  const toolbar = api.extractToolbarFromDocument(content, format);
  assert.equal(toolbar.fontSize, 'large');
  assert.equal(toolbar.bold, true);
  assert.equal(toolbar.underline, true);
  assert.equal(toolbar.listMode, 'bullet');

  // Legacy format string still readable
  const legacyDoc = api.readPostDocument('Tin cộng đồng', 'default:small:bi');
  assert.equal(api.postDocumentText(legacyDoc), 'Tin cộng đồng');
});

test('media validators enforce JPG/PNG <= 5 MB and MP4 <= 50 MB & <= 3 minutes', () => {
  assert.ok(api.validatePhotoCandidate({ fileName: 'a.webp', mimeType: 'image/webp', fileSize: 1000 }).error);
  assert.ok(api.validatePhotoCandidate({ fileName: 'a.jpg', mimeType: 'image/jpeg', fileSize: 6 * 1024 * 1024 }).error);
  assert.equal(
    api.validatePhotoCandidate({ fileName: 'room.png', mimeType: 'image/png', fileSize: 2 * 1024 * 1024 }).normalizedMime,
    'image/png'
  );

  assert.ok(api.validateVideoCandidate({ fileName: 'clip.mov', mimeType: 'video/quicktime', fileSize: 5_000_000 }).error);
  assert.ok(api.validateVideoCandidate({ fileName: 'clip.mp4', mimeType: 'video/mp4', fileSize: 55 * 1024 * 1024 }).error);
  assert.ok(api.validateVideoCandidate({ fileName: 'clip.mp4', mimeType: 'video/mp4', fileSize: 10 * 1024 * 1024, durationSec: 185 }).error);
  assert.equal(
    api.validateVideoCandidate({ fileName: 'tour.mp4', mimeType: 'video/mp4', fileSize: 12 * 1024 * 1024, durationSec: 90 }).error,
    undefined
  );
});

test('ownership and moderation permissions match backend rules strictly', () => {
  assert.equal(api.canEditCommunityPost({ authorId: 7, status: 'NEED_CHANGES' }, 7), true);
  assert.equal(api.canEditCommunityPost({ authorId: 7, status: 'PENDING' }, 7), false);
  assert.equal(api.canEditCommunityPost({ authorId: 7, status: 'APPROVED' }, 7), false);
  assert.equal(api.canEditCommunityPost({ authorId: 7, status: 'NEED_CHANGES' }, 99), false);

  assert.equal(api.canDeleteCommunityPost({ authorId: 7 }, 7), true);
  assert.equal(api.canDeleteCommunityPost({ authorId: 7 }, 99), false);

  assert.equal(api.canReportCommunityPost({ authorId: 7, status: 'APPROVED' }, 99), true);
  assert.equal(api.canReportCommunityPost({ authorId: 7, status: 'APPROVED' }, 7), false);
  assert.equal(api.canReportCommunityPost({ authorId: 7, status: 'PENDING' }, 99), false);
});

test('payload builder isolates retained media to edit mode and never hardcodes support hotline', () => {
  const baseValues: import('../src/services/community').CommunityFormValues = {
    type: 'ROOMMATE',
    title: 'Tìm 1 bạn nam ở ghép gần CNC Hòa Lạc',
    content: 'Phòng rộng rãi sạch sẽ, giờ giấc tự do, chia đôi điện nước theo giá dân.',
    contentFormat: '',
    priceText: '',
    location: 'Khu Công nghệ cao Hòa Lạc, Hà Nội',
    authorName: 'Trần Văn Nam',
    authorPhone: '0912345678',
    facebookUrl: '',
    zaloInput: '0912345678',
    retainedImages: [{ id: 12, fileName: 'a.jpg' }],
    retainedVideos: [{ id: 5, fileName: 'v.mp4' }],
  };

  const createPayload = api.buildCommunityPostPayload(baseValues, false);
  assert.equal(createPayload.price, null);
  assert.equal(createPayload.zaloUrl, 'https://zalo.me/0912345678');
  assert.equal(createPayload.retainedImageIds, undefined);

  const editPayload = api.buildCommunityPostPayload(baseValues, true);
  assert.equal(editPayload.retainedImageIds?.length, 1);
  assert.equal(editPayload.retainedImageIds?.[0], 12);
  assert.equal(editPayload.retainedVideoIds?.[0], 5);

  // Support config reads strictly from env, never hardcoded
  assert.equal(api.getSupportContactConfig().hotline, null);
  const withEnv = loadCommunity({
    EXPO_PUBLIC_SUPPORT_HOTLINE: '19001234',
    EXPO_PUBLIC_SUPPORT_ZALO: '0988777666',
  });
  assert.equal(withEnv.getSupportContactConfig().hotline, '19001234');
  assert.equal(withEnv.getSupportContactConfig().zaloUrl, 'https://zalo.me/0988777666');
});
