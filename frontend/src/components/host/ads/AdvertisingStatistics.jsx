/*
 * Module Quản lý Quảng cáo Nhà trọ · 4 Card thống kê tổng quan nằm ngang:
 *   1. Đang hoạt động (Megaphone · mint) -> bấm để lọc nhanh chiến dịch đang hoạt động.
 *   2. Lượt hiển thị (Eye · blue) -> tooltip giải thích hiển thị thực tế trong vùng nhìn.
 *   3. Lượt nhấp (MousePointerClick · purple) + badge CTR (tooltip giải thích công thức).
 *   4. Tổng chi phí (Wallet · amber) -> bấm để mở tab Lịch sử thanh toán.
 */
import { Eye, Megaphone, MousePointerClick, Wallet } from 'lucide-react';
import { formatVndAmount } from './host-ad-dashboard-helpers.js';

export default function AdvertisingStatistics({
  stats,
  loading = false,
  onFilterActive,
  onOpenTransactions,
}) {
  if (loading) {
    return (
      <section className="nh-had-stats-grid" aria-busy="true" aria-label="Đang tải thống kê quảng cáo">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="nh-had-stat-card is-skeleton">
            <div className="nh-had-skel" style={{ width: 56, height: 56, borderRadius: 14 }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div className="nh-had-skel" style={{ width: '58%', height: 14, borderRadius: 6 }} />
              <div className="nh-had-skel" style={{ width: '74%', height: 26, borderRadius: 8 }} />
            </div>
          </div>
        ))}
      </section>
    );
  }

  return (
    <section className="nh-had-stats-grid" aria-label="Thống kê quảng cáo nhà trọ">
      {/* 1. Đang hoạt động */}
      <button
        type="button"
        className="nh-had-stat-card is-clickable"
        title="Nhấn để lọc các chiến dịch đang hoạt động"
        onClick={onFilterActive}
      >
        <span className="nh-had-stat-icon is-teal" aria-hidden="true">
          <Megaphone size={24} strokeWidth={2} />
        </span>
        <div className="nh-had-stat-copy">
          <span className="nh-had-stat-label">Đang hoạt động</span>
          <strong className="nh-had-stat-value">
            {stats.activeCount} <span>chiến dịch</span>
          </strong>
        </div>
      </button>

      {/* 2. Lượt hiển thị */}
      <div
        className="nh-had-stat-card"
        title="Tổng lượt hiển thị thực tế khi quảng cáo xuất hiện trong vùng nhìn của người tìm phòng"
      >
        <span className="nh-had-stat-icon is-blue" aria-hidden="true">
          <Eye size={24} strokeWidth={2} />
        </span>
        <div className="nh-had-stat-copy">
          <span className="nh-had-stat-label">Lượt hiển thị</span>
          <strong className="nh-had-stat-value">
            {stats.totalImpressions.toLocaleString('vi-VN')}
          </strong>
        </div>
      </div>

      {/* 3. Lượt nhấp + CTR badge */}
      <div
        className="nh-had-stat-card"
        title="CTR = Tổng lượt nhấp / Tổng lượt hiển thị × 100%"
      >
        <span className="nh-had-stat-icon is-purple" aria-hidden="true">
          <MousePointerClick size={24} strokeWidth={2} />
        </span>
        <div className="nh-had-stat-copy">
          <span className="nh-had-stat-label">Lượt nhấp</span>
          <div className="nh-had-stat-value-row">
            <strong className="nh-had-stat-value">
              {stats.totalClicks.toLocaleString('vi-VN')}
            </strong>
            <span className="nh-had-ctr-pill">CTR {stats.overallCtrText}</span>
          </div>
        </div>
      </div>

      {/* 4. Tổng chi phí */}
      <button
        type="button"
        className="nh-had-stat-card is-clickable"
        title="Tổng số tiền đã xác nhận thanh toán thành công · Nhấn để xem Lịch sử thanh toán"
        onClick={onOpenTransactions}
      >
        <span className="nh-had-stat-icon is-amber" aria-hidden="true">
          <Wallet size={24} strokeWidth={2} />
        </span>
        <div className="nh-had-stat-copy">
          <span className="nh-had-stat-label">Tổng chi phí</span>
          <strong className="nh-had-stat-value">{formatVndAmount(stats.totalSpent)}</strong>
        </div>
      </button>
    </section>
  );
}
