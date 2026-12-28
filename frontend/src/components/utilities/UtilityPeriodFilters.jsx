/*
 * Module Điện, nước và phí dịch vụ · Web React.
 * Cung cấp thành phần giao diện xử lý điện nước.
 * Phụ thuộc nội bộ gồm «host-management.js».
 * Điểm đọc đầu tiên gồm «UtilityPeriodFilters».
 * Sự kiện UI và điều kiện tại từng điểm gắn được liệt kê trong docs/UI_EVENT_MAPPING.md.
 * UtilityPeriodFilters.jsx · F00429 · docs/modules/M01.md.
 */
import { Building2, Calendar, Layers, RotateCcw, Search } from 'lucide-react';
import { compareFloorNames, formatFloorHeading } from '../../services/host-management.js';

const STATUS_OPTIONS = [
  { value: 'ALL', label: 'Tất cả trạng thái' },
  { value: 'UNRECORDED', label: 'Chưa ghi' },
  { value: 'DIRTY', label: 'Chưa lưu' },
  { value: 'SAVED', label: 'Đã lưu' },
  { value: 'FINALIZED', label: 'Đã chốt' },
  { value: 'NEEDS_ATTENTION', label: 'Cần kiểm tra / Thiếu chỉ số đầu' },
  { value: 'FUTURE_LEASE', label: 'Chưa đến ngày thuê' },
];

/*
 * Các điều kiện ảnh hưởng đến kết quả gồm «p.status !== 'ACTIVE'».
 * Nhận «giá trị theo khai báo» từ bên gọi.
 * Điểm gọi chính gồm «sort», «Boolean», «search.trim», «String», «properties.map», «sortedFloors.map».
 * Trả về cây giao diện cho React render.
 */
export default function UtilityPeriodFilters({
  properties = [],
  propertyId,
  month,
  floors = [],
  floor,
  search,
  statusFilter,
  onlyUnfinalized,
  onPropertyChange,
  onMonthChange,
  onFloorChange,
  onSearchChange,
  onStatusFilterChange,
  onToggleUnfinalized,
  onResetFilters,
}) {
  const sortedFloors = [...floors].sort(compareFloorNames);
  const hasLocalFilter = Boolean(floor || search.trim() || statusFilter !== 'ALL' || onlyUnfinalized);

  return (
    <section className="ut-filters-card" aria-label="Bộ lọc quản lý điện nước">
      <div className="ut-filters-row">
        <label className="ut-filter-field is-property">
          <span>
            <Building2 size={13} aria-hidden="true" /> Nhà trọ
          </span>
          <select
            aria-label="Chọn nhà trọ"
            value={String(propertyId ?? '')}
            /* «Chọn nhà trọ» · điểm xử lý onPropertyChange. E02285. */ onChange={e => onPropertyChange(e.target.value)}
          >
            {properties.map(p => (
              <option key={p.propertyId} value={String(p.propertyId)}>
                {p.name}
                {p.status !== 'ACTIVE' ? ' (Tạm ẩn)' : ''}
              </option>
            ))}
          </select>
        </label>

        <label className="ut-filter-field is-month">
          <span>
            <Calendar size={13} aria-hidden="true" /> Tháng ghi
          </span>
          <input
            type="month"
            aria-label="Chọn tháng ghi"
            value={month}
            min="1900-01"
            max="9998-12"
            /* «Chọn tháng ghi» · điểm xử lý onMonthChange. E02286. */ onChange={e => onMonthChange(e.target.value)}
          />
        </label>

        <label className="ut-filter-field is-floor">
          <span>
            <Layers size={13} aria-hidden="true" /> Tầng / Khu vực
          </span>
          <select aria-label="Lọc theo tầng" value={floor} /* «Lọc theo tầng» · điểm xử lý onFloorChange. E02287. */ onChange={e => onFloorChange(e.target.value)}>
            <option value="">Tất cả tầng ({sortedFloors.length})</option>
            {sortedFloors.map(f => (
              <option key={f} value={f}>
                {formatFloorHeading(f)}
              </option>
            ))}
          </select>
        </label>

        <label className="ut-filter-field is-status">
          <span>Trạng thái</span>
          <select
            aria-label="Lọc theo trạng thái"
            value={statusFilter}
            /* «Lọc theo trạng thái» · điểm xử lý onStatusFilterChange. E02288. */ onChange={e => onStatusFilterChange(e.target.value)}
          >
            {STATUS_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </label>

        <label className="ut-filter-field is-search">
          <span>Tìm kiếm</span>
          <div className="ut-search-input">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              aria-label="Tìm mã phòng hoặc tên người thuê"
              placeholder="Mã phòng, tên người thuê..."
              value={search}
              /* «Tìm mã phòng hoặc tên người thuê» · điểm xử lý onSearchChange. E02289. */ onChange={e => onSearchChange(e.target.value)}
            />
          </div>
        </label>
      </div>

      <div className="ut-filters-subbar">
        <label className="ut-inline-checkbox">
          <input
            type="checkbox"
            checked={onlyUnfinalized}
            /* onChange của input chuyển tới onToggleUnfinalized. E02290. */ onChange={e => onToggleUnfinalized(e.target.checked)}
          />
          <span>Chỉ hiện phòng chưa chốt</span>
        </label>

        {hasLocalFilter && (
          <button type="button" className="ut-reset-link" /* hiển thị phụ thuộc hasLocalFilter. E02291. */ onClick={onResetFilters}>
            <RotateCcw size={13} aria-hidden="true" />
            <span>Xóa bộ lọc</span>
          </button>
        )}
      </div>
    </section>
  );
}
