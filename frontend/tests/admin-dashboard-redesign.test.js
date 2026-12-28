import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const read = rel => fs.readFileSync(path.join(root, rel), 'utf8');

test('buildDonutSegments computes accurate role distribution, exact colors, and cumulative offsets', async () => {
  const { ACCOUNT_ROLE_META, buildDonutSegments } = await import(
    '../src/components/admin/account-donut-utils.js'
  );

  assert.deepEqual(
    ACCOUNT_ROLE_META.map(m => [m.role, m.label, m.color]),
    [
      ['USER', 'Người thuê', '#0F766E'],
      ['ROOM_HOST', 'Chủ trọ', '#2563EB'],
      ['STAFF', 'Staff', '#7C3AED'],
      ['ADMIN', 'Admin', '#D97706'],
    ]
  );

  const { total, circumference, segments } = buildDonutSegments(
    [
      { role: 'USER', count: 50 },
      { role: 'ROOM_HOST', count: 30 },
      { role: 'STAFF', count: 15 },
      { role: 'ADMIN', count: 5 },
    ],
    100,
    62
  );

  assert.equal(total, 100);
  assert.equal(segments.length, 4);
  assert.deepEqual(
    segments.map(s => s.percent),
    [50, 30, 15, 5]
  );

  const totalLength = segments.reduce((sum, s) => sum + s.length, 0);
  assert.ok(Math.abs(totalLength - circumference) < 1e-6);

  // Offsets must advance monotonically by previous segment length
  assert.equal(segments[0].offset, 0);
  assert.ok(Math.abs(segments[1].offset - segments[0].length) < 1e-6);
  assert.ok(Math.abs(segments[2].offset - (segments[0].length + segments[1].length)) < 1e-6);
});

test('buildDonutSegments handles total === 0 and empty roles safely without NaN', async () => {
  const { buildDonutSegments } = await import(
    '../src/components/admin/account-donut-utils.js'
  );

  const result = buildDonutSegments([], 0, 62);
  assert.equal(result.total, 0);
  assert.equal(result.segments.length, 4);

  for (const seg of result.segments) {
    assert.equal(seg.count, 0);
    assert.equal(seg.percent, 0);
    assert.equal(seg.length, 0);
    assert.equal(seg.offset, 0);
    assert.ok(Number.isFinite(seg.ratio));
    assert.ok(Number.isFinite(seg.length));
  }
});

test('admin, staff and host pages keep their sidebars without a breadcrumb trail', async () => {
  const { createServer } = await import('vite');
  const { createElement: h } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { MemoryRouter } = await import('react-router-dom');
  const server = await createServer({ server: { middlewareMode: true, ws: false, watch: null }, appType: 'custom' });
  try {
    const { default: PortalLayout } = await server.ssrLoadModule('/src/layouts/PortalLayout.jsx');
    const { AuthProvider } = await server.ssrLoadModule('/src/context/AuthContext.jsx');
    const { screens } = await server.ssrLoadModule('/src/routing/screens.js');
    const { hostFeatureForPath } = await server.ssrLoadModule('/src/components/subscription/subscription-helpers.js');
    const portals = { admin: 'Admin Portal', host: 'Room Host Portal', staff: 'Staff Portal' };
    const pages = screens.filter(screen => Object.hasOwn(portals, screen.portal));
    assert.ok(pages.some(screen => screen.path === '/admin/host-plans'));
    for (const screen of pages) {
      const queries = screen.path === '/admin' ? ['', '?view=accounts', '?view=activity'] : [''];
      for (const query of queries) {
        const url = screen.path + query;
        const html = renderToStaticMarkup(h(MemoryRouter, { initialEntries: [url] },
          h(AuthProvider, null, h(PortalLayout, { screen }, h('article', null, screen.title)))));
        assert.doesNotMatch(html, /aria-label="Đường dẫn"/, url);
        assert.ok(html.includes(`aria-label="Điều hướng ${portals[screen.portal]}"`), url);
        if (!hostFeatureForPath(screen.path)) assert.match(html, /<main\b[^>]*><article>/, url);
      }
    }
  } finally {
    await server.close();
  }
});

test('AdminDashboardPage replaces dark-green hero and yellow alerts with clean SaaS header, 4 KPIs, unified Ops Queue, 2-col grid, Donut chart, and Staff team', () => {
  const page = read('src/pages/admin/AdminDashboardPage.jsx');

  // Old heavy hero banner, yellow warning banners, and oversight note must be gone
  assert.doesNotMatch(page, /className="ad-hero"/);
  assert.doesNotMatch(page, /className="ad-attention"/);
  assert.doesNotMatch(page, /className="ad-oversight-note"/);

  // Clean Page Header
  assert.match(page, /title:\s*'Tổng quan hệ thống'/);
  assert.match(page, /subtitle:\s*'Theo dõi hoạt động và điều phối vận hành NestHub\.'/);
  assert.match(page, /className="ad-page-header"/);
  assert.match(page, /Làm mới dữ liệu/);

  // 4 KPI Cards with real data keys + skeleton loading
  assert.match(page, /label:\s*'Tổng tài khoản'/);
  assert.match(page, /label:\s*'Nhà trọ trên hệ thống'/);
  assert.match(page, /label:\s*'Hồ sơ chờ xác minh'/);
  assert.match(page, /label:\s*'Công việc chờ phân công'/);
  assert.match(page, /ad-metric-skeleton/);

  // Unified Operations Queue Card
  assert.match(page, /<AdminServiceSummary\s+refreshSignal=\{revision\}\s*\/>/);

  // 2-Column Main Grid: Left column sections
  assert.match(page, /className="ad-overview-grid"/);
  assert.match(page, /title="Hồ sơ xác minh gần đây"/);
  assert.match(page, /title="Hoạt động kiểm duyệt gần đây"/);
  assert.match(page, /<ActivityTimeline rows=\{data\.activities\} limit=\{5\} \/>/);
  assert.match(page, /title="Truy cập nhanh"/);

  // Compact 4-column recent verifications table
  assert.match(page, /<th>Tên nhà trọ<\/th>/);
  assert.match(page, /<th>Staff phụ trách<\/th>/);
  assert.match(page, /<th>Trạng thái<\/th>/);
  assert.match(page, /<th>Thao tác<\/th>/);

  // Right column: Donut Chart + Staff Team (real status, no fake online dots)
  assert.match(page, /<AccountDonutChart\s+roles=\{data\.roles\}\s+totalAccounts=\{data\.totalAccounts\}\s*\/>/);
  assert.match(page, /title="Đội ngũ Staff"/);
  assert.doesNotMatch(page, /online-dot|is-online|Đang trực tuyến/);
});

test('AdminServiceSummary merges Service overview and Operations Queue with 3 filtered metrics and Xem hàng đợi CTA', () => {
  const ops = read('src/components/AdminServiceSummary.jsx');

  assert.match(ops, /<h2>Hàng đợi vận hành<\/h2>/);
  assert.match(ops, /label:\s*'Hồ sơ chờ duyệt'/);
  assert.match(ops, /label:\s*'Hồ sơ cần bổ sung'/);
  assert.match(ops, /label:\s*'Báo cáo cần xử lý'/);
  assert.match(ops, /to="\/admin\/operations"/);
  assert.match(ops, /Xem hàng đợi/);
  assert.match(ops, /ad-ops-skeleton/);
  assert.match(ops, /Thử lại/);

  // No old yellow warning banner classes
  assert.doesNotMatch(ops, /ad-attention|warning-banner/);
});

test('admin-dashboard.css enforces Modern Enterprise SaaS design tokens, 68%/32% grid, typography, and responsive breakpoints without dark hero gradient', () => {
  const css = read('src/styles/admin-dashboard.css');

  assert.match(css, /--ad-primary:\s*#0f766e;/i);
  assert.match(css, /--ad-bg:\s*#f5f7fa;/i);
  assert.match(css, /--ad-surface:\s*#ffffff;/i);
  assert.match(css, /--ad-border:\s*#e2e8f0;/i);
  assert.match(css, /\.ad-page-header-copy h1\s*\{[^}]*font-size:\s*26px;/s);
  assert.match(css, /\.ad-metric-value\s*\{[^}]*font-size:\s*30px;/s);
  assert.match(css, /\.ad-metrics\s*\{[^}]*grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\);/s);
  assert.match(css, /\.ad-overview-grid\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*68%\)\s*minmax\(0,\s*32%\);/s);
  assert.match(css, /@media\s*\(max-width:\s*1180px\)/);
  assert.match(css, /@media\s*\(max-width:\s*768px\)/);

  // Ensure legacy dark-green gradient hero class is removed
  assert.doesNotMatch(css, /\.ad-hero\s*\{/);
  assert.doesNotMatch(css, /\.ad-attention\s*\{/);
});
