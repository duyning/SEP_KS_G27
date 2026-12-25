/*
 * Kiểm thử đơn vị cho Modal Chi tiết bài viết Cộng đồng 2 cột (CommunityPostDetailModal):
 *   - 1 component dùng chung cho 3 loại bài viết (ROOM_TRANSFER, ROOMMATE, SECOND_HAND).
 *   - Định dạng giá tiền chuẩn Việt Nam (số tiền, Thỏa thuận, Miễn phí — không tự coi thiếu giá là miễn phí).
 *   - Trích xuất dữ liệu có kiểm soát từ nội dung thực tế của người đăng (không tạo dữ liệu giả).
 *   - Điều hướng nhắn tin đúng theo vai trò tài khoản (ROOM_HOST -> /host/messages, USER -> /messages).
 *   - Kiến trúc 3 vùng Header/Body 2 cột/Footer cố định, responsive và accessibility.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  extractAuthorProvidedDetails,
  formatDetailPrice,
  getMessageAuthorDestination,
  getPostTypeDetailConfig,
} from '../src/components/community/detail/post-detail-config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('getPostTypeDetailConfig configures distinct icon, badge colors, price unit, and tabs for all 3 types', () => {
  const transfer = getPostTypeDetailConfig('ROOM_TRANSFER');
  assert.equal(transfer.label, 'Nhượng phòng');
  assert.equal(transfer.iconName, 'House');
  assert.deepEqual(transfer.tabs.map(t => t.key), ['info', 'cost', 'comments']);

  const roommate = getPostTypeDetailConfig('ROOMMATE');
  assert.equal(roommate.label, 'Tìm người ở ghép');
  assert.equal(roommate.iconName, 'UsersRound');
  assert.equal(roommate.priceUnit, '/ người / tháng');
  assert.deepEqual(roommate.tabs.map(t => t.key), ['info', 'cost', 'comments']);

  const secondHand = getPostTypeDetailConfig('SECOND_HAND');
  assert.equal(secondHand.label, 'Đồ cũ sinh viên');
  assert.equal(secondHand.iconName, 'Package');
  assert.equal(secondHand.priceUnit, '');
  assert.deepEqual(secondHand.tabs.map(t => t.key), ['info', 'delivery', 'comments']);
});

test('formatDetailPrice handles fixed prices, negotiable (null), and free second-hand items accurately', () => {
  const room = formatDetailPrice({ type: 'ROOM_TRANSFER', price: 2500000 });
  assert.match(room.main, /^2[.,]500[.,]000đ$/);
  assert.equal(room.unit, '/ tháng');

  const roommate = formatDetailPrice({ type: 'ROOMMATE', price: 1250000 });
  assert.match(roommate.main, /^1[.,]250[.,]000đ$/);
  assert.equal(roommate.unit, '/ người / tháng');

  const freeItem = formatDetailPrice({ type: 'SECOND_HAND', price: 0 });
  assert.equal(freeItem.main, 'Miễn phí');
  assert.equal(freeItem.isFree, true);

  const negotiable = formatDetailPrice({ type: 'ROOM_TRANSFER', price: null });
  assert.equal(negotiable.main, 'Thỏa thuận');
  assert.equal(negotiable.isNegotiable, true);
  assert.equal(negotiable.isFree, false);
});

test('extractAuthorProvidedDetails reads only real author-provided fields and never fabricates missing data', () => {
  // Bài Nhượng phòng có đủ thông tin trong nội dung thật
  const richRoom = extractAuthorProvidedDetails({
    type: 'ROOM_TRANSFER',
    title: 'Nhượng phòng 24m² tại Tân Xã, gần ĐH FPT',
    price: 2500000,
    location: 'Tân Xã, Hòa Lạc',
    content: 'Phòng khép kín có điều hòa, nóng lạnh, giường, bàn học.\nNhận phòng: 01/01/2027\nTiền cọc: 2.500.000đ\nTiền điện: 3.500đ/kWh\nTiền nước: 100.000đ/người',
  });
  assert.equal(richRoom.quickFacts.length, 2);
  assert.equal(richRoom.quickFacts[0].value, '24 m²');
  assert.equal(richRoom.quickFacts[1].value, '01/01/2027');
  assert.ok(richRoom.amenities.includes('Điều hòa'));
  assert.ok(richRoom.amenities.includes('Nóng lạnh'));
  assert.ok(richRoom.costRows.some(r => r.key === 'deposit' && r.value.includes('2.500.000')));
  assert.ok(richRoom.costRows.some(r => r.key === 'electricity' && r.value.includes('3.500')));

  // Bài cũ chỉ có mô tả ngắn, KHÔNG có diện tích / ngày nhận phòng / điện nước -> không bịa dữ liệu
  const sparsePost = extractAuthorProvidedDetails({
    type: 'ROOM_TRANSFER',
    title: 'Cần nhượng gấp phòng sạch đẹp',
    price: null,
    location: 'Thạch Hòa',
    content: 'Mình chuyển công tác nên cần nhượng lại phòng yên tĩnh.',
  });
  assert.equal(sparsePost.quickFacts.length, 0);
  assert.equal(sparsePost.amenities.length, 0);
  assert.equal(sparsePost.hasExtraCosts, false);

  // Bài Đồ cũ sinh viên KHÔNG bao giờ xuất hiện tiện ích phòng trọ hay chi phí phòng
  const secondHand = extractAuthorProvidedDetails({
    type: 'SECOND_HAND',
    title: 'Thanh lý quạt bàn mini còn mới 90%',
    price: 180000,
    location: 'Tân Xã, Hòa Lạc',
    content: 'Quạt hoạt động tốt, có điều hòa trong phòng nên không dùng nữa. Nhận trực tiếp tại Tân Xã.',
  });
  assert.equal(secondHand.amenities.length, 0);
  assert.equal(secondHand.costRows.length, 0);
  assert.ok(secondHand.deliveryRows.some(r => r.key === 'area'));
  assert.ok(secondHand.quickFacts.some(f => f.key === 'delivery' && f.value === 'Nhận trực tiếp'));
});

test('getMessageAuthorDestination routes ROOM_HOST to /host/messages and regular users to /messages', () => {
  const post = { id: 42, authorId: 99 };
  assert.equal(getMessageAuthorDestination(post, null), '/login');
  assert.equal(
    getMessageAuthorDestination(post, { userId: 7, role: 'USER' }),
    '/messages?recipient=99&post=42'
  );
  assert.equal(
    getMessageAuthorDestination(post, { userId: 8, role: 'ROOM_HOST' }),
    '/host/messages?recipient=99&post=42'
  );
});

test('CommunityPostDetailModal, Gallery, Tabs, and scoped CSS satisfy layout, accessibility, and responsive contracts', () => {
  const modalSrc = readFrontend('src/components/community/detail/CommunityPostDetailModal.jsx');
  const gallerySrc = readFrontend('src/components/community/detail/PostImageGallery.jsx');
  const tabsSrc = readFrontend('src/components/community/detail/PostDetailTabs.jsx');
  const protoSrc = readFrontend('src/components/CommunityPrototype.jsx');
  const css = readFrontend('src/styles/community-post-detail-modal.css');

  // Integrated cleanly in CommunityPrototype (replacing legacy vertical modal)
  assert.match(protoSrc, /CommunityPostDetailModal/);
  assert.doesNotMatch(protoSrc, /community-detail-prototype/);

  // Header, Body, Footer, Portal, Accessibility, Owner vs Viewer actions
  assert.match(modalSrc, /createPortal/);
  assert.match(modalSrc, /role="dialog"/);
  assert.match(modalSrc, /aria-modal="true"/);
  assert.match(modalSrc, /Chi tiết bài viết/);
  assert.match(modalSrc, /Share2/);
  assert.match(modalSrc, /Bookmark/);
  assert.match(modalSrc, /Viết bình luận/);
  assert.match(modalSrc, /Nhắn tin/);
  assert.match(modalSrc, /Gọi \{post\.authorName\}/);
  assert.match(modalSrc, /Báo cáo/);
  assert.match(modalSrc, /Không thể tải thông tin bài viết/);

  // Gallery supports fullscreen Lightbox, swipe, keyboard arrows, SponsoredTierBadge, and no-image placeholder
  assert.match(gallerySrc, /CommunityImageViewer/);
  assert.match(gallerySrc, /Maximize2/);
  assert.match(gallerySrc, /ArrowLeft/);
  assert.match(gallerySrc, /onTouchStart/);
  assert.match(gallerySrc, /SponsoredTierBadge/);

  // Tabs reuse CommunityPostComments, expand/collapse button, and safety notes
  assert.match(tabsSrc, /CommunityPostComments/);
  assert.match(tabsSrc, /Xem toàn bộ bài viết/);
  assert.match(tabsSrc, /Thu gọn/);
  assert.match(tabsSrc, /Nên kiểm tra sản phẩm trực tiếp trước khi thanh toán\./);

  // Scoped CSS tokens: 1200px max-width, 90dvh, blur(4px), 52fr/48fr grid, responsive breakpoints
  assert.match(css, /width:\s*min\(1200px,\s*94vw\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /backdrop-filter:\s*blur\(4px\)/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*52fr\)\s*minmax\(0,\s*48fr\)/);
  assert.match(css, /@media \(max-width:\s*1199px\)/);
  assert.match(css, /@media \(max-width:\s*920px\)/);
  assert.match(css, /@media \(max-width:\s*767px\)/);
});
