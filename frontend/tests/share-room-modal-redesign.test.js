import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('buildShareRoomUrl creates clean public URL with propertyId/roomTypeId and strips sensitive tokens', async () => {
  const { buildShareRoomUrl, isValidShareUrl } = await import(
    '../src/components/detail/share-room-utils.js'
  );

  // Uses configured public frontend origin and ignores any extraneous path/query tokens in base URL
  const url = buildShareRoomUrl({
    propertyId: 21,
    roomTypeId: 8,
    publicBaseUrl: 'https://nesthub.vn/properties/detail?access_token=secret123&code=xyz#frag',
  });

  assert.equal(
    url,
    'https://nesthub.vn/properties/detail?propertyId=21&roomTypeId=8'
  );
  assert.equal(isValidShareUrl(url), true);
  assert.doesNotMatch(url, /access_token|secret|code=|#frag/);

  // Rejects invalid / non-http schemes
  assert.equal(
    buildShareRoomUrl({ propertyId: 1, roomTypeId: 2, publicBaseUrl: 'javascript:alert(1)' }),
    ''
  );
  assert.equal(isValidShareUrl('javascript:alert(1)'), false);
  assert.equal(isValidShareUrl(''), false);
});

test('Modal supports React Portal rendering into document.body to prevent container/reset misalignment', () => {
  const modal = read('src/components/common/Modal.jsx');
  assert.match(modal, /import\s*\{\s*createPortal\s*\}\s*from\s*'react-dom'/);
  assert.match(modal, /portal\s*=\s*false/);
  assert.match(modal, /createPortal\(modalContent,\s*document\.body\)/);
});

test('ShareRoomModal satisfies header, Room Preview Card, clean URL, copy feedback, and Portal contracts', () => {
  const shareModal = read('src/components/detail/ShareRoomModal.jsx');
  const utils = read('src/components/detail/share-room-utils.js');
  const detailPage = read('src/pages/public/AccommodationDetailPage.jsx');
  const portalCss = read('src/styles/portal.css');

  // Portal rendering + 640px centered modal + exact title/subtitle + Share2 icon
  assert.match(shareModal, /portal\b/);
  assert.match(shareModal, /maxWidth="640px"/);
  assert.match(shareModal, /title="Chia sẻ phòng trọ"/);
  assert.match(shareModal, /subtitle="Gửi liên kết để bạn bè cùng tham khảo nhà trọ\."/);
  assert.match(shareModal, /<Share2 size=\{22\}/);

  // Room Preview Card with live data (no hardcoded demo property/price) + icons + DetailImage placeholder
  assert.match(shareModal, /className="srm-preview-card"/);
  assert.match(shareModal, /<DetailImage/);
  assert.match(shareModal, /<Maximize/);
  assert.match(shareModal, /<Users/);
  assert.match(shareModal, /<Wallet/);
  assert.doesNotMatch(shareModal, /Nhà trọ An Khang|2\.200\.000/);

  // Read-only URL input with Link2 icon, no hardcoded localhost/127.0.0.1
  assert.match(shareModal, /<Link2/);
  assert.match(shareModal, /readOnly/);
  assert.doesNotMatch(shareModal, /localhost|127\.0\.0\.1/);
  assert.doesNotMatch(utils, /localhost|127\.0\.0\.1/);

  // Footer: single primary copy button + visual feedback Check / Đã sao chép + toast + manual fallback
  assert.match(shareModal, /<span>Đóng<\/span>|Đóng/);
  assert.match(shareModal, /<Copy size=\{16\}/);
  assert.match(shareModal, /<Check size=\{16\}/);
  assert.match(shareModal, /Sao chép liên kết/);
  assert.match(shareModal, /Đã sao chép/);
  assert.match(shareModal, /Đã sao chép liên kết phòng trọ\./);
  assert.match(shareModal, /copyTextWithFallback/);
  assert.match(utils, /navigator\.clipboard\.writeText/);
  assert.match(utils, /execCommand\('copy'\)/);

  // AccommodationDetailPage mounts ShareRoomModal and preserves PropertyReportModal
  assert.match(detailPage, /import ShareRoomModal from '\.\.\/..\/components\/detail\/ShareRoomModal\.jsx'/);
  assert.match(detailPage, /<ShareRoomModal/);
  assert.match(detailPage, /<PropertyReportModal/);

  // Toast z-index sits above modal overlay so copy toast is visible while modal remains open
  assert.match(portalCss, /\.portal-toast\{[^}]*z-index:10050/);
});

test('share-room-modal.css enforces centered viewport layout, design tokens, ellipsis URL, and mobile responsiveness', () => {
  const css = read('src/styles/share-room-modal.css');

  assert.match(css, /position:\s*fixed\s*!important;/);
  assert.match(css, /align-items:\s*center\s*!important;/);
  assert.match(css, /justify-content:\s*center\s*!important;/);
  assert.match(css, /rgba\(15,\s*23,\s*42,\s*0\.5\)/);
  assert.match(css, /max-width:\s*min\(640px,\s*calc\(100vw - 32px\)\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /border-radius:\s*16px/);
  assert.match(css, /width:\s*48px;[^}]*height:\s*48px;[^}]*background:\s*#e6f5f1;/s);
  assert.match(css, /width:\s*36px\s*!important;[^}]*height:\s*36px\s*!important;/s);
  assert.match(css, /background:\s*#f0faf8;[^}]*border:\s*1px solid #d5eae5;/s);
  assert.match(css, /width:\s*112px;[^}]*height:\s*88px;/s);
  assert.match(css, /text-overflow:\s*ellipsis;/);
  assert.match(css, /height:\s*44px;/);
  assert.match(css, /@media\s*\(max-width:\s*640px\)/);
  assert.match(css, /env\(safe-area-inset-bottom\)/);
});
