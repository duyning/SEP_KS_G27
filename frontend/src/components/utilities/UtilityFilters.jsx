import { Search } from 'lucide-react';
import { compareFloorNames, formatFloorHeading } from '../../services/host-management.js';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'RECORDED', label: 'Đã ghi / Đã chốt' },
  { value: 'UNRECORDED', label: 'Chưa ghi' },
  { value: 'DIRTY', label: 'Chưa lưu' },
  { value: 'FINALIZED', label: 'Đã chốt' },
  { value: 'NEEDS_ATTENTION', label: 'Cần kiểm tra / Thiếu chỉ số đầu' },
  { value: 'FUTURE_LEASE', label: 'Chưa đến ngày thuê' },
];

export default function UtilityFilters({
  search,
  floor,
  floors = [],
  statusFilter,
  totalCount = 0,
  recordedCount = 0,
  unrecordedCount = 0,
  onSearchChange,
  onFloorChange,
  onStatusFilterChange,
}) {
  const sortedFloors = [...floors].sort(compareFloorNames);

  return (
    <section className="ut-compact-filter-bar" aria-label="Tìm kiếm và lọc phòng">
      <div className="ut-compact-filter-left">
        <label className="ut-search-field ui-focus-field">
          <Search size={15} aria-hidden="true" />
          <input
            type="search"
            aria-label="Tìm mã phòng hoặc tên người thuê"
            placeholder="Tìm phòng (VD: P.101)..."
            value={search}
            onChange={e => onSearchChange(e.target.value)}
          />
        </label>

        <select
          className="ut-compact-select"
          aria-label="Lọc theo tầng"
          value={floor}
          onChange={e => onFloorChange(e.target.value)}
        >
          <option value="">Tất cả tầng</option>
          {sortedFloors.map(f => (
            <option key={f} value={f}>
              {formatFloorHeading(f)}
            </option>
          ))}
        </select>

        <select
          className="ut-compact-select"
          aria-label="Lọc theo trạng thái"
          value={statusFilter}
          onChange={e => onStatusFilterChange(e.target.value)}
        >
          {STATUS_OPTIONS.map(opt => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>

      <div className="ut-compact-stats-chips" aria-label="Thống kê nhanh">
        <button
          type="button"
          className={`ut-stat-chip is-total ${statusFilter === 'ALL' ? 'is-selected' : ''}`}
          onClick={() => onStatusFilterChange('ALL')}
        >
          Tổng: <strong>{totalCount} phòng</strong>
        </button>
        <button
          type="button"
          className={`ut-stat-chip is-recorded ${statusFilter === 'RECORDED' ? 'is-selected' : ''}`}
          onClick={() => onStatusFilterChange(statusFilter === 'RECORDED' ? 'ALL' : 'RECORDED')}
        >
          <span className="ut-chip-dot" aria-hidden="true" />
          Đã ghi: <strong>{recordedCount}</strong>
        </button>
        <button
          type="button"
          className={`ut-stat-chip is-unrecorded ${statusFilter === 'UNRECORDED' ? 'is-selected' : ''}`}
          onClick={() => onStatusFilterChange(statusFilter === 'UNRECORDED' ? 'ALL' : 'UNRECORDED')}
        >
          <span className="ut-chip-dot" aria-hidden="true" />
          Chưa ghi: <strong>{unrecordedCount}</strong>
        </button>
      </div>
    </section>
  );
}
