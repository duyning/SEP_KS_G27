import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const backendRoot = path.resolve(root, '..');
const readFrontend = rel => fs.readFileSync(path.join(root, rel), 'utf8');
const readBackend = rel => fs.readFileSync(path.join(backendRoot, rel), 'utf8');

test('Host Advertising helpers compute time progress, CTR, total spent, sorting, and actions accurately', async () => {
  const {
    computeCampaignTimeMetrics,
    computeCtrValue,
    formatCtrLabel,
    formatRemainingTimeText,
    formatVndAmount,
    computeHostAdStatistics,
    sortHostCampaigns,
    resolveCampaignTierBadge,
    resolveCampaignActions,
    isOrderResumablePending,
  } = await import('../src/components/host/ads/host-ad-dashboard-helpers.js');

  // Định dạng thời gian còn lại chuẩn tiếng Việt
  assert.equal(formatRemainingTimeText(6 * 86_400_000 + 12 * 3_600_000), 'Còn 6 ngày 12 giờ');
  assert.equal(formatRemainingTimeText(23 * 3_600_000 + 37 * 60_000), 'Còn 23 giờ 37 phút');
  assert.equal(formatRemainingTimeText(45 * 60_000), 'Còn 45 phút');
  assert.equal(formatRemainingTimeText(25_000), 'Còn dưới 1 phút');
  assert.equal(formatRemainingTimeText(0), 'Đã hết hạn');
  assert.equal(formatRemainingTimeText(-5000), 'Đã hết hạn');

  // CTR an toàn khi impressions = 0 (không bao giờ NaN/Infinity)
  assert.equal(computeCtrValue(0, 0), 0);
  assert.equal(formatCtrLabel(0, 0), '0%');
  assert.equal(computeCtrValue(5, 200), 2.5);
  assert.match(formatVndAmount(75000), /75[.,]000đ/);

  // Màu sắc & phần trăm thanh tiến trình thời gian còn lại
  const now = Date.parse('2026-12-25T16:46:00+07:00');
  const healthy = computeCampaignTimeMetrics(
    { status: 'ACTIVE', startAt: '2026-12-25T16:23:00', endAt: '2026-12-26T16:23:00', durationDaysSnapshot: 1 },
    now
  );
  assert.equal(healthy.tone, 'healthy');
  assert.equal(healthy.remainingPercent, 98);
  assert.equal(healthy.remainingText, 'Còn 23 giờ 37 phút');

  const warning = computeCampaignTimeMetrics(
    { status: 'ACTIVE', startAt: '2026-12-25T00:00:00', endAt: '2026-12-25T20:00:00', durationDaysSnapshot: 1 },
    now // 3h14m left of 20h = ~16%
  );
  assert.equal(warning.tone, 'warning');

  const critical = computeCampaignTimeMetrics(
    { status: 'ACTIVE', startAt: '2026-12-25T00:00:00', endAt: '2026-12-25T18:00:00', durationDaysSnapshot: 1 },
    now // 1h14m left of 18h = ~7%
  );
  assert.equal(critical.tone, 'critical');
  assert.equal(critical.isExpiringSoon, true);

  const expired = computeCampaignTimeMetrics(
    { status: 'ACTIVE', startAt: '2026-12-20T00:00:00', endAt: '2026-12-24T00:00:00', durationDaysSnapshot: 4 },
    now
  );
  assert.equal(expired.tone, 'expired');
  assert.equal(expired.remainingPercent, 0);
  assert.equal(expired.remainingText, 'Đã hết hạn');

  // Thống kê tổng quan: chỉ đếm ACTIVE hợp lệ & chỉ cộng tổng chi phí của đơn PAID
  const sampleCampaigns = [
    { campaignId: 1, status: 'ACTIVE', startAt: '2026-12-25T00:00:00', endAt: '2026-12-26T00:00:00', impressions: 3, clicks: 0 },
    { campaignId: 2, status: 'PAUSED', startAt: '2026-12-25T00:00:00', endAt: '2026-12-26T00:00:00', impressions: 10, clicks: 1 },
    { campaignId: 3, status: 'EXPIRED', startAt: '2026-12-20T00:00:00', endAt: '2026-12-21T00:00:00', impressions: 7, clicks: 1 },
  ];
  const sampleOrders = [
    { orderId: 1, paymentStatus: 'PAID', expectedAmount: 75000, expiresAt: '2026-12-25T17:00:00' },
    { orderId: 2, paymentStatus: 'PENDING', expectedAmount: 225000, expiresAt: '2026-12-25T17:15:00' },
    { orderId: 3, paymentStatus: 'EXPIRED', expectedAmount: 450000, expiresAt: '2026-12-24T17:00:00' },
    { orderId: 4, paymentStatus: 'REFUNDED', expectedAmount: 75000, expiresAt: '2026-12-24T17:00:00' },
  ];
  const stats = computeHostAdStatistics(sampleCampaigns, sampleOrders, now);
  assert.equal(stats.activeCount, 1);
  assert.equal(stats.totalImpressions, 20);
  assert.equal(stats.totalClicks, 2);
  assert.equal(stats.overallCtrPercent, 10);
  assert.equal(stats.totalSpent, 75000);

  // Chỉ đơn PENDING còn hạn mới cho "Tiếp tục thanh toán"
  assert.equal(isOrderResumablePending(sampleOrders[1], now), true);
  assert.equal(isOrderResumablePending(sampleOrders[2], now), false);

  // Thứ tự sắp xếp quản lý: EXPIRING_SOON -> ACTIVE -> PAUSED -> EXPIRED -> CANCELLED
  const unsorted = [
    { campaignId: 10, status: 'CANCELLED', startAt: '2026-12-20T00:00:00', endAt: '2026-12-21T00:00:00' },
    { campaignId: 11, status: 'EXPIRED', startAt: '2026-12-20T00:00:00', endAt: '2026-12-21T00:00:00' },
    { campaignId: 12, status: 'PAUSED', startAt: '2026-12-25T00:00:00', endAt: '2026-12-28T00:00:00' },
    { campaignId: 13, status: 'ACTIVE', startAt: '2026-12-25T00:00:00', endAt: '2026-12-30T00:00:00' },
    { campaignId: 14, status: 'ACTIVE', startAt: '2026-12-25T00:00:00', endAt: '2026-12-25T18:00:00' },
  ];
  assert.deepEqual(
    sortHostCampaigns(unsorted, now).map(c => c.campaignId),
    [14, 13, 12, 11, 10]
  );

  // Nhận diện cấp gói dựa theo displayStyle thực tế
  assert.equal(resolveCampaignTierBadge({ displayStyle: 'GOLD' }).label, 'Cao cấp');
  assert.equal(resolveCampaignTierBadge({ displayStyle: 'PURPLE' }).label, 'Nổi bật');
  assert.equal(resolveCampaignTierBadge({ displayStyle: 'TEAL' }).label, 'Cơ bản');

  // Phân quyền nút thao tác theo trạng thái
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'ACTIVE').canPause, true);
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'ACTIVE').canResume, false);
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'PAUSED').canResume, true);
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'EXPIRED').canResume, false);
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'EXPIRED').canRenew, true);
  assert.equal(resolveCampaignActions({ targetId: 1 }, 'CANCELLED').canReAdvertise, true);
});

test('HostAdvertisingDashboard replaces campaign table with modern horizontal cards, realtime sync, and no admin impression tracking', () => {
  const page = readFrontend('src/pages/host/HostAdvertisementsPage.jsx');
  const dashboard = readFrontend('src/components/host/ads/HostAdvertisingDashboard.jsx');
  const header = readFrontend('src/components/host/ads/AdvertisingPageHeader.jsx');
  const stats = readFrontend('src/components/host/ads/AdvertisingStatistics.jsx');
  const card = readFrontend('src/components/host/ads/AdvertisingCampaignCard.jsx');
  const history = readFrontend('src/components/host/ads/AdvertisingPaymentHistory.jsx');
  const empty = readFrontend('src/components/host/ads/AdvertisingEmptyState.jsx');
  const detail = readFrontend('src/components/host/ads/AdvertisingCampaignDetailModal.jsx');
  const css = readFrontend('src/styles/host-ad-dashboard.css');
  const backendSvc = readBackend('src/main/java/org/hlrcs/service/AdvertisementService.java');

  // HostAdvertisementsPage dùng trực tiếp HostAdvertisingDashboard mới
  assert.match(page, /HostAdvertisingDashboard/);
  assert.match(page, /return <HostAdvertisingDashboard \/>/);

  // Header tối giản không có dòng mô tả dài
  assert.match(header, /Quảng cáo nhà trọ/);
  assert.match(header, /Làm mới dữ liệu/);
  assert.match(header, /Tạo quảng cáo/);
  assert.doesNotMatch(header, /Đẩy nổi bật nhà trọ và loại phòng của bạn/);

  // 4 Card thống kê tổng quan
  assert.match(stats, /Đang hoạt động/);
  assert.match(stats, /Lượt hiển thị/);
  assert.match(stats, /Lượt nhấp/);
  assert.match(stats, /Tổng chi phí/);
  assert.match(stats, /CTR \{stats\.overallCtrText\}/);

  // Loại bỏ hoàn toàn <table> khỏi toàn bộ luồng Host Advertising Dashboard
  for (const src of [dashboard, card, history]) {
    assert.doesNotMatch(src, /<table\b/);
  }

  // Không bao giờ ghi nhận impression khi chủ trọ xem card trong màn quản lý
  assert.doesNotMatch(card, /useAdImpression|trackEvent/);
  assert.doesNotMatch(dashboard, /useAdImpression|trackEvent/);

  // Card chiến dịch đầy đủ thanh tiến trình, 3 cột hiệu quả, Xem tin đăng, Chi tiết, Tạm dừng/Tiếp tục, Gia hạn
  assert.match(card, /role="progressbar"/);
  assert.match(card, /lượt hiển thị/);
  assert.match(card, /lượt nhấp/);
  assert.match(card, /Xem tin đăng/);
  assert.match(card, /Chi tiết/);
  assert.match(card, /Tạm dừng/);
  assert.match(card, /Tiếp tục/);
  assert.match(card, /Gia hạn/);

  // Tab Lịch sử thanh toán có Tiếp tục thanh toán & Mua lại
  assert.match(history, /Tiếp tục thanh toán/);
  assert.match(history, /Mua lại/);

  // Empty state hiện đại (không viền nét đứt)
  assert.match(empty, /Bạn chưa có chiến dịch quảng cáo/);
  assert.match(empty, /Tạo quảng cáo đầu tiên/);
  assert.match(empty, /Không tìm thấy chiến dịch phù hợp/);
  assert.match(empty, /Chưa có giao dịch/);

  // Modal chi tiết 2 cột + hộp thoại xác nhận tạm dừng trung thực
  assert.match(detail, /Chi tiết chiến dịch quảng cáo/);
  assert.match(detail, /Tạm dừng chiến dịch quảng cáo\?/);
  assert.match(detail, /không tự động kéo dài thêm/);

  // Đồng bộ realtime + đồng hồ dùng chung 60s + Backend phát realtime khi tạm dừng/tiếp tục PROPERTY
  assert.match(dashboard, /useRealtime/);
  assert.match(dashboard, /advertisement\.order\.updated/);
  assert.match(dashboard, /property\.ad\.updated/);
  assert.match(dashboard, /subscribeUiClock/);
  assert.match(backendSvc, /property\.ad\.updated/);

  // CSS layout & responsive
  assert.match(css, /\.nh-had-stats-grid[\s\S]*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
  assert.match(css, /\.nh-had-camp-main[\s\S]*minmax\(0,\s*36fr\)\s+minmax\(0,\s*64fr\)/);
  assert.match(css, /@media \(max-width: 1200px\)/);
  assert.match(css, /@media \(max-width: 960px\)/);
  assert.match(css, /@media \(max-width: 767px\)/);
});
