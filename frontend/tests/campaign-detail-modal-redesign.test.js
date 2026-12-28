import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('Campaign detail helpers split property/room titles, theme 3 tiers, calculate PAID totals, format VN schedule, and parse refund policy', async () => {
  const {
    resolveCampaignDetailTheme,
    splitCampaignDisplayTitle,
    formatCampaignSchedulePoint,
    computeCampaignPaidTotal,
    resolveOrderPaymentBadge,
    parseRefundPolicyItems,
  } = await import('../src/components/host/ads/campaign-detail-helpers.js');

  // Ánh xạ 3 cấp độ gói dựa trên displayStyle thực tế
  assert.equal(resolveCampaignDetailTheme({ displayStyle: 'GOLD' }).benefitsTitle, 'Quyền lợi gói Cao cấp');
  assert.equal(resolveCampaignDetailTheme({ displayStyle: 'PURPLE' }).benefitsTitle, 'Quyền lợi gói Nổi bật');
  assert.equal(resolveCampaignDetailTheme({ displayStyle: 'TEAL' }).benefitsTitle, 'Quyền lợi gói Cơ bản');

  // Tách tiêu đề nhà trọ vs loại phòng
  assert.deepEqual(splitCampaignDisplayTitle({ targetTitle: 'Nhà trọ An Khang', targetSubId: null }), {
    primaryTitle: 'Nhà trọ An Khang',
    parentPropertyName: '',
  });
  assert.deepEqual(
    splitCampaignDisplayTitle({ targetTitle: 'Nhà trọ An Khang — Studio ban công', targetSubId: 46 }),
    {
      primaryTitle: 'Studio ban công',
      parentPropertyName: 'Nhà trọ An Khang',
    }
  );

  // Format thời gian chạy chuẩn HH:mm · dd/MM/yyyy (VN timezone), không Invalid Date
  assert.equal(formatCampaignSchedulePoint('2026-12-25T16:23:00'), '16:23 · 25/12/2026');
  assert.equal(formatCampaignSchedulePoint(null, 'Chưa bắt đầu'), 'Chưa bắt đầu');
  assert.equal(formatCampaignSchedulePoint('invalid-date'), 'Chưa xác định');

  // Tổng đã trả chỉ cộng các giao dịch PAID thực tế
  const orders = [
    { orderId: 1, paymentStatus: 'PAID', expectedAmount: 75000 },
    { orderId: 2, paymentStatus: 'PAID', expectedAmount: 420000 },
    { orderId: 3, paymentStatus: 'PENDING', expectedAmount: 300000 },
    { orderId: 4, paymentStatus: 'FAILED', expectedAmount: 150000 },
    { orderId: 5, paymentStatus: 'EXPIRED', expectedAmount: 75000 },
    { orderId: 6, paymentStatus: 'REFUNDED', expectedAmount: 75000 },
  ];
  assert.equal(computeCampaignPaidTotal(orders), 495000);
  assert.equal(computeCampaignPaidTotal([]), 0);

  // Badge trạng thái thanh toán tiếng Việt
  assert.equal(resolveOrderPaymentBadge('PAID').label, 'Đã thanh toán');
  assert.equal(resolveOrderPaymentBadge('PENDING').label, 'Chờ thanh toán');
  assert.equal(resolveOrderPaymentBadge('FAILED').label, 'Thanh toán thất bại');
  assert.equal(resolveOrderPaymentBadge('REFUNDED').label, 'Đã hoàn tiền');

  // Phân tách các mục chính sách dừng & hoàn tiền mà không sửa nội dung gốc
  const policyItems = parseRefundPolicyItems(
    '1. Hủy trước khi thanh toán: Hủy miễn phí.\n2. Dừng chiến dịch đang chạy: Không tự động hoàn tiền.'
  );
  assert.equal(policyItems.length, 2);
  assert.equal(policyItems[0].heading, '1. Hủy trước khi thanh toán');
  assert.equal(policyItems[0].body, 'Hủy miễn phí.');
});

test('Redesigned AdvertisingCampaignDetailModal eliminates removed blocks and enforces 2-column 1100px SaaS layout & accordion policy', () => {
  const modal = readFrontend('src/components/host/ads/AdvertisingCampaignDetailModal.jsx');
  const dashboard = readFrontend('src/components/host/ads/HostAdvertisingDashboard.jsx');
  const css = readFrontend('src/styles/campaign-detail-modal.css');

  // Loại bỏ hoàn toàn các thành phần cũ theo Section 2
  const modalCode = modal.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.doesNotMatch(
    modalCode,
    /Mã chiến dịch|Liên hệ \/ Xem chi tiết|Thống kê theo ngày|HT ·|nh-had-daily-bars/
  );

  // Các section chuẩn bắt buộc có trong giao diện mới
  assert.match(modal, /Chi tiết chiến dịch quảng cáo/);
  assert.match(modal, /Hiệu quả quảng cáo/);
  assert.match(modal, /Lượt hiển thị/);
  assert.match(modal, /Lượt nhấp/);
  assert.match(modal, /CTR/);
  assert.match(modal, /Thời gian chạy/);
  assert.match(modal, /Bắt đầu/);
  assert.match(modal, /Kết thúc/);
  assert.match(modal, /Thanh toán/);
  assert.match(modal, /Tổng đã trả/);
  assert.match(modal, /Chưa có giao dịch/);
  assert.match(modal, /Xem tất cả giao dịch/);
  assert.match(modal, /Chính sách dừng và hoàn tiền/);
  assert.match(modal, /useState\(false\)/); // Accordion mặc định đóng
  assert.match(modal, /aria-expanded=\{open\}/);
  assert.match(modal, /Gia hạn ngay/);
  assert.match(modal, /Không thể tải thông tin chiến dịch\./);
  assert.match(modal, /CampaignDetailSkeleton/);

  // Bảo toàn accessibility & chống tracking impression từ modal quản trị
  assert.match(modal, /role="dialog"/);
  assert.match(modal, /aria-modal="true"/);
  assert.match(modal, /document\.body\.style\.overflow = 'hidden'/);
  assert.doesNotMatch(modal, /useAdImpression|trackEvent/);

  // Chống race condition khi đóng/mở liên tục chiến dịch khác nhau
  assert.match(dashboard, /detailRequestVersionRef/);
  assert.match(dashboard, /detailAbortRef/);

  // CSS: min(1100px, 94vw), max-height 90dvh, 40/60 grid, 3 metric colors, responsive 1199 / 900 / 767 & 35/65 mobile footer
  assert.match(css, /width:\s*min\(1100px,\s*94vw\)/);
  assert.match(css, /max-height:\s*90dvh/);
  assert.match(css, /grid-template-columns:\s*minmax\(0,\s*40fr\)\s+minmax\(0,\s*60fr\)/);
  assert.match(css, /#ecfdf5/);
  assert.match(css, /#f3f0ff/);
  assert.match(css, /#eaf3ff/);
  assert.match(css, /grid-template-columns:\s*35fr\s+65fr/);
  assert.match(css, /safe-area-inset-bottom/);
});
