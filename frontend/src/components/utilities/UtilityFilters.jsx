/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «host-management.js».
 * Được tham chiếu từ «ElectricityManagementPage.jsx», «WaterManagementPage.jsx». Tra cứu thêm trong tài liệu đường gọi hàm.
 * Điểm đọc đầu tiên gồm «UtilityFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityFilters.jsx · F00424 · docs/modules/M01.md.
 */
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

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «statusFilter === 'ALL'», «statusFilter === 'RECORDED'», «statusFilter === 'UNRECORDED'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «sort», «sortedFloors.map», «formatFloorHeading», «STATUS_OPTIONS.map».
 * Trả về cây giao diện cho React render.
 */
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
            /* «Tìm mã phòng hoặc tên người thuê» · điểm xử lý onSearchChange. E02261. Tra nơi truyền E02667, E03033. */ onChange={e => onSearchChange(e.target.value)}
          />
        </label>

        <select
          className="ut-compact-select"
          aria-label="Lọc theo tầng"
          value={floor}
          /* «Lọc theo tầng» · điểm xử lý onFloorChange. E02262. Tra nơi truyền E02668, E03034. */ onChange={e => onFloorChange(e.target.value)}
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
          /* «Lọc theo trạng thái» · điểm xử lý onStatusFilterChange. E02263. Tra nơi truyền E02669, E03035. */ onChange={e => onStatusFilterChange(e.target.value)}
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
          /* «Tổng:» · điểm xử lý onStatusFilterChange. E02264. Tra nơi truyền E02669, E03035. */ onClick={() => onStatusFilterChange('ALL')}
        >
          Tổng: <strong>{totalCount} phòng</strong>
        </button>
        <button
          type="button"
          className={`ut-stat-chip is-recorded ${statusFilter === 'RECORDED' ? 'is-selected' : ''}`}
          /* «Đã ghi:» · điểm xử lý onStatusFilterChange. E02265. Tra nơi truyền E02669, E03035. */ onClick={() => onStatusFilterChange(statusFilter === 'RECORDED' ? 'ALL' : 'RECORDED')}
        >
          <span className="ut-chip-dot" aria-hidden="true" />
          Đã ghi: <strong>{recordedCount}</strong>
        </button>
        <button
          type="button"
          className={`ut-stat-chip is-unrecorded ${statusFilter === 'UNRECORDED' ? 'is-selected' : ''}`}
          /* «Chưa ghi:» · điểm xử lý onStatusFilterChange. E02266. Tra nơi truyền E02669, E03035. */ onClick={() => onStatusFilterChange(statusFilter === 'UNRECORDED' ? 'ALL' : 'UNRECORDED')}
        >
          <span className="ut-chip-dot" aria-hidden="true" />
          Chưa ghi: <strong>{unrecordedCount}</strong>
        </button>
      </div>
    </section>
  );
}
